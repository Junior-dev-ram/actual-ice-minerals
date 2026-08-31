import { FastifyInstance, FastifyPluginAsync } from 'fastify';
import { z } from 'zod';
import { mockStore, MockOrder } from '../../mock-store';
import crypto from 'crypto';

const createOrderSchema = z.object({
  customerId: z.string().optional().default('cust-1'),
  branchId: z.string().optional().default('b-1'),
  items: z.array(
    z.object({
      productId: z.string(),
      quantity: z.number().int().positive(),
      isExchangeBottle: z.boolean().default(true),
    })
  ).min(1),
  paymentMethod: z.enum(['CASH_ON_DELIVERY', 'MOBILE_MONEY', 'CARD', 'CORPORATE_CREDIT']).default('CASH_ON_DELIVERY'),
  scheduledDate: z.string().optional(),
  timeSlot: z.string().optional().default('09:00 - 12:00'),
  customerNotes: z.string().optional(),
  address: z.object({
    label: z.string().default('Home'),
    addressLine1: z.string(),
    landmark: z.string().optional(),
    city: z.string().default('Accra'),
    lat: z.number().default(5.5600),
    lng: z.number().default(-0.2057),
  }).optional(),
});

const updateStatusSchema = z.object({
  status: z.enum(['PENDING', 'CONFIRMED', 'ASSIGNED', 'OUT_FOR_DELIVERY', 'DELIVERED', 'CANCELLED']),
  emptyBottlesReturned: z.number().int().nonnegative().optional(),
  driverNotes: z.string().optional(),
});

const assignDriverSchema = z.object({
  driverId: z.string(),
});

export const orderRoutes: FastifyPluginAsync = async (server: FastifyInstance) => {
  // List Orders
  server.get('/', async (req, reply) => {
    const { status, driverId, customerId } = req.query as {
      status?: string;
      driverId?: string;
      customerId?: string;
    };

    let filtered = [...mockStore.orders];

    if (status && status !== 'ALL') {
      filtered = filtered.filter((o) => o.status === status);
    }
    if (driverId) {
      filtered = filtered.filter((o) => o.driverId === driverId);
    }
    if (customerId) {
      filtered = filtered.filter((o) => o.customerId === customerId);
    }

    return reply.send({
      success: true,
      totalCount: filtered.length,
      orders: filtered,
    });
  });

  // Get Single Order
  server.get('/:id', async (req, reply) => {
    const { id } = req.params as { id: string };
    const order = mockStore.orders.find((o) => o.id === id || o.orderNumber === id);

    if (!order) {
      return reply.status(404).send({ success: false, error: 'Order not found' });
    }

    return reply.send({ success: true, order });
  });

  // Create Order
  server.post('/', async (req, reply) => {
    const dto = createOrderSchema.parse(req.body);

    const customer = mockStore.customers.find((c) => c.id === dto.customerId) || mockStore.customers[0];
    const orderNumber = `AIM-${new Date().toISOString().slice(0, 7).replace('-', '')}-${crypto.randomInt(10000, 99999)}`;

    let subtotal = 0;
    let depositAmount = 0;
    let emptyBottlesExpected = 0;

    const orderItems = dto.items.map((itemDto) => {
      const product = mockStore.products.find((p) => p.id === itemDto.productId) || mockStore.products[0];
      const lineTotal = product.unitPrice * itemDto.quantity;
      subtotal += lineTotal;

      if (product.isBottleReturnable) {
        if (itemDto.isExchangeBottle) {
          emptyBottlesExpected += itemDto.quantity;
        } else {
          depositAmount += product.bottleDepositFee * itemDto.quantity;
        }
      }

      // Deduct stock
      product.stockCount = Math.max(0, product.stockCount - itemDto.quantity);

      return {
        productId: product.id,
        productName: product.name,
        unitPrice: product.unitPrice,
        quantity: itemDto.quantity,
        isExchangeBottle: itemDto.isExchangeBottle,
        lineTotal,
      };
    });

    const deliveryFee = 10.0;
    const totalAmount = subtotal + deliveryFee + depositAmount;

    const newOrder: MockOrder = {
      id: `ord-${Date.now()}`,
      orderNumber,
      customerId: customer.id,
      customerName: customer.fullName,
      customerPhone: customer.phone,
      branchId: dto.branchId || 'b-1',
      driverId: null,
      status: 'CONFIRMED',
      paymentStatus: dto.paymentMethod === 'CASH_ON_DELIVERY' ? 'PENDING' : 'PAID',
      paymentMethod: dto.paymentMethod,
      subtotal,
      deliveryFee,
      depositAmount,
      totalAmount,
      emptyBottlesExpected,
      emptyBottlesReturned: 0,
      scheduledDate: dto.scheduledDate || new Date().toISOString().slice(0, 10),
      timeSlot: dto.timeSlot,
      customerNotes: dto.customerNotes,
      address: dto.address || customer.defaultAddress,
      items: orderItems,
      createdAt: new Date().toISOString(),
    };

    mockStore.orders.unshift(newOrder);

    // Add loyalty points
    customer.loyaltyPoints += Math.floor(subtotal / 10);

    return reply.status(201).send({
      success: true,
      message: 'Order placed successfully',
      order: newOrder,
    });
  });

  // Assign Driver
  server.post('/:id/assign-driver', async (req, reply) => {
    const { id } = req.params as { id: string };
    const { driverId } = assignDriverSchema.parse(req.body);

    const order = mockStore.orders.find((o) => o.id === id);
    if (!order) return reply.status(404).send({ success: false, error: 'Order not found' });

    const driver = mockStore.drivers.find((d) => d.id === driverId);
    if (!driver) return reply.status(404).send({ success: false, error: 'Driver not found' });

    order.driverId = driver.id;
    order.driverName = driver.name;
    order.driverPhone = driver.phone;
    order.status = 'ASSIGNED';
    driver.activeOrderId = order.id;

    return reply.send({
      success: true,
      message: `Order assigned to driver ${driver.name}`,
      order,
    });
  });

  // Update Status & Bottle Reconciliation
  server.patch('/:id/status', async (req, reply) => {
    const { id } = req.params as { id: string };
    const { status, emptyBottlesReturned } = updateStatusSchema.parse(req.body);

    const order = mockStore.orders.find((o) => o.id === id);
    if (!order) return reply.status(404).send({ success: false, error: 'Order not found' });

    order.status = status;

    if (emptyBottlesReturned !== undefined) {
      order.emptyBottlesReturned = emptyBottlesReturned;
    }

    if (status === 'DELIVERED') {
      order.paymentStatus = 'PAID';
      if (order.driverId) {
        const driver = mockStore.drivers.find((d) => d.id === order.driverId);
        if (driver) {
          driver.completedOrders += 1;
          driver.activeOrderId = undefined;
        }
      }
    }

    return reply.send({
      success: true,
      message: `Order status updated to ${status}`,
      order,
    });
  });
};
