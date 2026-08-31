import { PrismaClient, OrderStatus, PaymentStatus, PaymentMethod, BottleReturnStatus } from '@prisma/client';
import { CreateOrderDto, OrderDetailDto } from '@actual-ice/types';
import crypto from 'crypto';

export class OrderService {
  constructor(private prisma: PrismaClient) {}

  /**
   * Generates a human-friendly unique order number (e.g., AIM-202608-48291)
   */
  private generateOrderNumber(): string {
    const yearMonth = new Date().toISOString().slice(0, 7).replace('-', '');
    const randomSuffix = crypto.randomInt(10000, 99999);
    return `AIM-${yearMonth}-${randomSuffix}`;
  }

  /**
   * Creates a new water delivery order with transactional inventory checks & bottle management
   */
  async createOrder(customerId: string, dto: CreateOrderDto): Promise<OrderDetailDto> {
    return await this.prisma.$transaction(async (tx) => {
      // 1. Validate Customer & Address
      const address = await tx.customerAddress.findFirst({
        where: { id: dto.addressId, userId: customerId },
        include: { zone: { include: { branch: true } } },
      });

      if (!address) {
        throw new Error('Selected delivery address was not found or does not belong to your account.');
      }

      const branchId = address.zone?.branchId;
      if (!branchId) {
        throw new Error('Address is currently outside active delivery zones.');
      }

      // 2. Fetch and validate products & stock
      const productIds = dto.items.map((i) => i.productId);
      const products = await tx.product.findMany({
        where: { id: { in: productIds }, isActive: true },
      });

      if (products.length !== productIds.length) {
        throw new Error('One or more selected products are invalid or no longer available.');
      }

      const productMap = new Map(products.map((p) => [p.id, p]));

      // 3. Compute Totals & Bottle Deposits
      let subtotal = 0;
      let depositAmount = 0;
      let emptyBottlesExpected = 0;

      const orderItemsData = [];

      for (const itemDto of dto.items) {
        const product = productMap.get(itemDto.productId)!;
        const lineTotal = Number(product.unitPrice) * itemDto.quantity;
        subtotal += lineTotal;

        // If customer is not exchanging an empty bottle, charge a deposit fee
        if (product.isBottleReturnable) {
          if (itemDto.isExchangeBottle) {
            emptyBottlesExpected += itemDto.quantity;
          } else {
            depositAmount += Number(product.bottleDepositFee) * itemDto.quantity;
          }
        }

        orderItemsData.push({
          productId: product.id,
          unitPrice: product.unitPrice,
          unitCost: product.costPrice,
          quantity: itemDto.quantity,
          lineTotal,
          isExchangeBottle: itemDto.isExchangeBottle,
        });

        // 4. Reserve/Deduct Inventory atomically
        const inventory = await tx.branchInventory.findUnique({
          where: { branchId_productId: { branchId, productId: product.id } },
        });

        if (!inventory || inventory.stockFullBottles < itemDto.quantity) {
          throw new Error(`Insufficient stock for product "${product.name}". Available: ${inventory?.stockFullBottles ?? 0}`);
        }

        await tx.branchInventory.update({
          where: { branchId_productId: { branchId, productId: product.id } },
          data: {
            stockFullBottles: { decrement: itemDto.quantity },
          },
        });

        // Record inventory audit transaction
        await tx.inventoryTransaction.create({
          data: {
            branchId,
            productId: product.id,
            performedBy: customerId,
            transactionType: 'DISPATCH_RESERVATION',
            quantityChangeFull: -itemDto.quantity,
            notes: `Order reservation for customer ${customerId}`,
          },
        });
      }

      const deliveryFee = Number(address.zone?.baseDeliveryFee || 0);
      const discountAmount = 0; // Can plug promo engine here
      const taxAmount = 0; // Tax calculation per region
      const totalAmount = subtotal + deliveryFee + depositAmount + taxAmount - discountAmount;

      const orderNumber = this.generateOrderNumber();

      // 5. Create Order Record
      const order = await tx.order.create({
        data: {
          orderNumber,
          customerId,
          branchId,
          addressId: dto.addressId,
          status: OrderStatus.CONFIRMED,
          paymentStatus: dto.paymentMethod === 'CASH_ON_DELIVERY' ? PaymentStatus.PENDING : PaymentStatus.PENDING,
          paymentMethod: dto.paymentMethod,
          subtotal,
          deliveryFee,
          discountAmount,
          depositAmount,
          taxAmount,
          totalAmount,
          emptyBottlesExpected,
          emptyBottlesReturned: 0,
          bottleReturnStatus: emptyBottlesExpected > 0 ? BottleReturnStatus.PENDING_COLLECTION : BottleReturnStatus.NOT_APPLICABLE,
          scheduledDeliveryDate: new Date(dto.scheduledDeliveryDate),
          scheduledTimeSlot: dto.scheduledTimeSlot,
          customerNotes: dto.customerNotes,
          sourceChannel: dto.sourceChannel || 'MOBILE_APP',
          items: {
            create: orderItemsData,
          },
          statusLogs: {
            create: {
              newStatus: OrderStatus.CONFIRMED,
              changedBy: customerId,
              reason: 'Order placed by customer',
            },
          },
        },
        include: {
          customer: true,
          address: true,
          items: { include: { product: true } },
        },
      });

      // 6. Map to DTO output
      return {
        id: order.id,
        orderNumber: order.orderNumber,
        customerId: order.customerId,
        customerName: order.customer.fullName,
        customerPhone: order.customer.phoneNumber,
        branchId: order.branchId,
        driverId: order.driverId,
        status: order.status,
        paymentStatus: order.paymentStatus,
        paymentMethod: order.paymentMethod,
        subtotal: Number(order.subtotal),
        deliveryFee: Number(order.deliveryFee),
        discountAmount: Number(order.discountAmount),
        depositAmount: Number(order.depositAmount),
        taxAmount: Number(order.taxAmount),
        totalAmount: Number(order.totalAmount),
        emptyBottlesExpected: order.emptyBottlesExpected,
        emptyBottlesReturned: order.emptyBottlesReturned,
        bottleReturnStatus: order.bottleReturnStatus,
        scheduledDeliveryDate: order.scheduledDeliveryDate.toISOString().slice(0, 10),
        scheduledTimeSlot: order.scheduledTimeSlot,
        deliveryAddress: {
          label: order.address.label,
          recipientName: order.address.recipientName || order.customer.fullName,
          recipientPhone: order.address.recipientPhone || order.customer.phoneNumber,
          addressLine1: order.address.addressLine1,
          addressLine2: order.address.addressLine2 || undefined,
          landmarkDirections: order.address.landmarkDirections || undefined,
          city: order.address.city,
          latitude: Number(order.address.latitude),
          longitude: Number(order.address.longitude),
        },
        items: order.items.map((i) => ({
          id: i.id,
          productId: i.productId,
          productName: i.product.name,
          waterType: i.product.waterType,
          bottleSize: i.product.bottleSize,
          unitPrice: Number(i.unitPrice),
          quantity: i.quantity,
          lineTotal: Number(i.lineTotal),
          isExchangeBottle: i.isExchangeBottle,
        })),
        createdAt: order.createdAt.toISOString(),
      };
    });
  }
}
