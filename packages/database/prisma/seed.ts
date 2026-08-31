import { PrismaClient, UserRole, UserStatus, WaterType, BottleSize, OrderStatus, PaymentMethod, PaymentStatus, BottleReturnStatus, VehicleType } from '@prisma/client';
import crypto from 'crypto';

const prisma = new PrismaClient();

async function main() {
  console.log('💧 Starting Actual Ice Mineral Company Database Seed...');

  // 1. Create Branches
  const branchHq = await prisma.branch.upsert({
    where: { code: 'AIM-HQ' },
    update: {},
    create: {
      code: 'AIM-HQ',
      name: 'Actual Ice Mineral Company - Main Bottling Plant & HQ',
      phone: '+233 24 123 4567',
      email: 'hq@actualicemineral.com',
      addressLine1: 'Kwesimintsim Highway, Opposite Risen Christ Church',
      city: 'Kwesimintsim, Takoradi',
      stateProvince: 'Western Region',
      country: 'Ghana',
      latitude: 4.908200,
      longitude: -1.782500,
      isActive: true,
    },
  });

  const branchDepot = await prisma.branch.upsert({
    where: { code: 'AIM-DEPOT' },
    update: {},
    create: {
      code: 'AIM-DEPOT',
      name: 'Actual Ice Mineral Company - Market Circle Depot',
      phone: '+233 20 987 6543',
      email: 'depot@actualicemineral.com',
      addressLine1: 'Collins Avenue, Near Market Circle',
      city: 'Takoradi',
      stateProvince: 'Western Region',
      country: 'Ghana',
      latitude: 4.887500,
      longitude: -1.754000,
      isActive: true,
    },
  });

  console.log('✅ Branches seeded.');

  // 2. Create Delivery Zones
  const zoneA = await prisma.deliveryZone.upsert({
    where: { branchId_zoneCode: { branchId: branchHq.id, zoneCode: 'ZONE-A' } },
    update: {},
    create: {
      branchId: branchHq.id,
      name: 'Zone A - Kwesimintsim, Anaji & Effiakuma',
      zoneCode: 'ZONE-A',
      baseDeliveryFee: 8.00,
      surgeMultiplier: 1.00,
      estimatedDeliveryMins: 25,
    },
  });

  const zoneB = await prisma.deliveryZone.upsert({
    where: { branchId_zoneCode: { branchId: branchDepot.id, zoneCode: 'ZONE-B' } },
    update: {},
    create: {
      branchId: branchDepot.id,
      name: 'Zone B - Market Circle, Airport Ridge & Beach Road',
      zoneCode: 'ZONE-B',
      baseDeliveryFee: 10.00,
      surgeMultiplier: 1.00,
      estimatedDeliveryMins: 35,
    },
  });

  console.log('✅ Delivery zones seeded.');

  // 3. Create Products (Actual Ice Mineral Company Product Line)
  const productsData = [
    {
      sku: 'AIM-DISP-5GAL-REFILL',
      name: '5-Gallon Dispenser Bottle Refill (18.9L Filling)',
      waterType: WaterType.NATURAL_MINERAL,
      bottleSize: BottleSize.DISPENSER_5_GALLON,
      description: 'Hygienic refill / filling of 5-gallon natural mineral water dispenser bottles with free bottle swap.',
      unitPrice: 5.00,
      costPrice: 1.80,
      bottleDepositFee: 50.00,
      isBottleReturnable: true,
      loyaltyPointsEarned: 1,
    },
    {
      sku: 'AIM-SACHET-BAG-60',
      name: 'Sachet Water Bag (60 x 500ml Filtered Sachets)',
      waterType: WaterType.PURIFIED_TABLE,
      bottleSize: BottleSize.SACHET_BAG_60PCS,
      description: 'Hygienically micro-filtered fresh drinking sachet water bag (60 sachets per bag).',
      unitPrice: 6.00,
      costPrice: 2.50,
      bottleDepositFee: 0.00,
      isBottleReturnable: false,
      loyaltyPointsEarned: 1,
    },
  ];

  const seededProducts = [];
  for (const prod of productsData) {
    const p = await prisma.product.upsert({
      where: { sku: prod.sku },
      update: {},
      create: prod,
    });
    seededProducts.push(p);

    // Seed inventory for Kwesimintsim HQ Plant
    await prisma.branchInventory.upsert({
      where: { branchId_productId: { branchId: branchHq.id, productId: p.id } },
      update: {},
      create: {
        branchId: branchHq.id,
        productId: p.id,
        stockFullBottles: 450,
        stockEmptyBottles: 180,
        stockDamagedBottles: 3,
        reorderThreshold: 60,
        optimalStockLevel: 600,
      },
    });

    // Seed inventory for Market Circle Depot
    await prisma.branchInventory.upsert({
      where: { branchId_productId: { branchId: branchDepot.id, productId: p.id } },
      update: {},
      create: {
        branchId: branchDepot.id,
        productId: p.id,
        stockFullBottles: 190,
        stockEmptyBottles: 75,
        stockDamagedBottles: 2,
        reorderThreshold: 30,
        optimalStockLevel: 250,
      },
    });
  }

  console.log('✅ Products & Branch Inventory seeded.');

  // 4. Create Staff (Super Admin Dad, Dispatcher)
  const superAdmin = await prisma.user.upsert({
    where: { phoneNumber: '+233240000001' },
    update: {},
    create: {
      phoneNumber: '+233240000001',
      email: 'owner@actualicemineral.com',
      fullName: 'Chief Kofi (Owner - Actual Ice Mineral Company)',
      role: UserRole.SUPER_ADMIN,
      status: UserStatus.ACTIVE,
      branchId: branchHq.id,
      isPhoneVerified: true,
      isEmailVerified: true,
      referralCode: 'AIM-OWNER',
    },
  });

  const dispatcher = await prisma.user.upsert({
    where: { phoneNumber: '+233240000002' },
    update: {},
    create: {
      phoneNumber: '+233240000002',
      email: 'dispatch@actualicemineral.com',
      fullName: 'Ama Boateng (Kwesimintsim Dispatcher)',
      role: UserRole.DISPATCHER,
      status: UserStatus.ACTIVE,
      branchId: branchHq.id,
      isPhoneVerified: true,
      isEmailVerified: true,
      referralCode: 'AIM-DISPATCH',
    },
  });

  // 5. Create Drivers
  const driverUser1 = await prisma.user.upsert({
    where: { phoneNumber: '+233241111111' },
    update: {},
    create: {
      phoneNumber: '+233241111111',
      email: 'kwame.driver@actualicemineral.com',
      fullName: 'Kwame Asante',
      role: UserRole.DRIVER,
      status: UserStatus.ACTIVE,
      branchId: branchHq.id,
      isPhoneVerified: true,
      isEmailVerified: true,
    },
  });

  await prisma.driver.upsert({
    where: { userId: driverUser1.id },
    update: {},
    create: {
      userId: driverUser1.id,
      branchId: branchHq.id,
      licenseNumber: 'GH-WR-2024-4192',
      licenseExpiryDate: new Date('2028-12-31'),
      vehicleType: VehicleType.DELIVERY_VAN,
      vehiclePlateNumber: 'WR-2841-22',
      maxBottleCapacity: 80,
      isAvailable: true,
      currentLatitude: 4.908500,
      currentLongitude: -1.782000,
      ratingAverage: 4.96,
      totalCompletedOrders: 428,
    },
  });

  const driverUser2 = await prisma.user.upsert({
    where: { phoneNumber: '+233242222222' },
    update: {},
    create: {
      phoneNumber: '+233242222222',
      email: 'ibrahim.driver@actualicemineral.com',
      fullName: 'Ibrahim Salifu',
      role: UserRole.DRIVER,
      status: UserStatus.ACTIVE,
      branchId: branchDepot.id,
      isPhoneVerified: true,
      isEmailVerified: true,
    },
  });

  await prisma.driver.upsert({
    where: { userId: driverUser2.id },
    update: {},
    create: {
      userId: driverUser2.id,
      branchId: branchDepot.id,
      licenseNumber: 'GH-WR-2023-1102',
      licenseExpiryDate: new Date('2027-06-30'),
      vehicleType: VehicleType.TRICYCLE_CARGO,
      vehiclePlateNumber: 'WR-9140-23',
      maxBottleCapacity: 35,
      isAvailable: true,
      currentLatitude: 4.888000,
      currentLongitude: -1.753500,
      ratingAverage: 4.89,
      totalCompletedOrders: 310,
    },
  });

  console.log('✅ Drivers & Staff seeded.');

  // 6. Create Sample Customers in Kwesimintsim & Takoradi
  const customer1 = await prisma.user.upsert({
    where: { email: 'grace.addo@gmail.com' },
    update: {},
    create: {
      phoneNumber: '+233553333333',
      email: 'grace.addo@gmail.com',
      fullName: 'Grace Addo',
      role: UserRole.CUSTOMER,
      status: UserStatus.ACTIVE,
      isEmailVerified: true,
      loyaltyPoints: 18,
      referralCode: 'AIM-GRACE',
      customerProfile: {
        create: {
          customerType: 'INDIVIDUAL',
          emptyBottlesHeld: 4,
          clvScore: 480.00,
        },
      },
    },
  });

  const address1 = await prisma.customerAddress.create({
    data: {
      userId: customer1.id,
      label: 'Home',
      recipientName: 'Grace Addo',
      recipientPhone: '+233553333333',
      addressLine1: 'Plot 12, Anaji Estate Extension',
      landmarkDirections: 'Near Anaji Chochoe Junction, green gate with white pillars',
      city: 'Anaji, Takoradi',
      zoneId: zoneA.id,
      latitude: 4.921400,
      longitude: -1.776500,
      isDefault: true,
    },
  });

  const customer2 = await prisma.user.upsert({
    where: { email: 'ops@westernlogistics.gh' },
    update: {},
    create: {
      phoneNumber: '+233504444444',
      email: 'ops@westernlogistics.gh',
      fullName: 'Western Logistics Ltd (Takoradi Port Office)',
      role: UserRole.CUSTOMER,
      status: UserStatus.ACTIVE,
      isEmailVerified: true,
      loyaltyPoints: 50,
      referralCode: 'AIM-WESTERN',
      customerProfile: {
        create: {
          customerType: 'COMMERCIAL',
          companyName: 'Western Logistics Ltd',
          creditLimit: 3000.00,
          outstandingBalance: 420.00,
          emptyBottlesHeld: 18,
          clvScore: 3200.00,
        },
      },
    },
  });

  const address2 = await prisma.customerAddress.create({
    data: {
      userId: customer2.id,
      label: 'Harbour Office',
      recipientName: 'Operations Reception',
      recipientPhone: '+233504444444',
      addressLine1: 'Harbour Commercial Complex, 2nd Floor, Harbour Road',
      landmarkDirections: 'Directly opposite Takoradi Port Gate 3',
      city: 'Takoradi Harbour Area',
      zoneId: zoneB.id,
      latitude: 4.882100,
      longitude: -1.748200,
      isDefault: true,
    },
  });

  console.log('✅ Customers & Addresses seeded.');

  // 7. Create Sample Orders
  const order1 = await prisma.order.create({
    data: {
      orderNumber: 'AIM-202608-10023',
      customerId: customer1.id,
      branchId: branchHq.id,
      addressId: address1.id,
      driverId: driverUser1.id,
      status: OrderStatus.OUT_FOR_DELIVERY,
      paymentStatus: PaymentStatus.PAID,
      paymentMethod: PaymentMethod.MOBILE_MONEY,
      subtotal: 60.00,
      deliveryFee: 8.00,
      discountAmount: 0.00,
      depositAmount: 0.00,
      taxAmount: 0.00,
      totalAmount: 68.00,
      emptyBottlesExpected: 3,
      emptyBottlesReturned: 0,
      bottleReturnStatus: BottleReturnStatus.PENDING_COLLECTION,
      scheduledDeliveryDate: new Date(),
      scheduledTimeSlot: '10:00 - 12:00',
      customerNotes: 'Please ring bell upon arrival, 3 empty bottles ready on porch',
      items: {
        create: [
          {
            productId: seededProducts[0].id, // 5-Gal
            unitPrice: 20.00,
            unitCost: 8.00,
            quantity: 3,
            lineTotal: 60.00,
            isExchangeBottle: true,
          },
        ],
      },
      statusLogs: {
        create: [
          { newStatus: OrderStatus.CONFIRMED, reason: 'Order placed via Customer App' },
          { newStatus: OrderStatus.ASSIGNED_TO_DRIVER, reason: 'Assigned to Kwame Asante (Van WR-2841-22)' },
          { newStatus: OrderStatus.OUT_FOR_DELIVERY, reason: 'Driver departed Kwesimintsim Highway plant' },
        ],
      },
    },
  });

  console.log('✅ Orders seeded.');

  // 8. Create Expenses for P&L Reporting
  await prisma.expense.createMany({
    data: [
      {
        branchId: branchHq.id,
        recordedBy: superAdmin.id,
        category: 'FUEL',
        title: 'Diesel for Delivery Van WR-2841-22 (Total Kwesimintsim)',
        amount: 320.00,
        expenseDate: new Date(),
        notes: 'Full tank for Kwesimintsim to Anaji dispatch run',
      },
      {
        branchId: branchHq.id,
        recordedBy: superAdmin.id,
        category: 'PACKAGING',
        title: 'Caps and Safety Shrink Seal Film (5000 units)',
        amount: 800.00,
        expenseDate: new Date(),
        notes: 'Delivered to Kwesimintsim Bottling Plant',
      },
    ],
  });

  console.log('✅ Financial expenses seeded.');
  console.log('🎉 Actual Ice Mineral Company Database Seeded Successfully!');
}

main()
  .catch((e) => {
    console.error('❌ Error during seed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
