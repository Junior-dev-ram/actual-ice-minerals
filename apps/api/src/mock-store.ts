// ============================================================================
// ACTUAL ICE MINERAL COMPANY - IN-MEMORY DATA STORE
// Location: Kwesimintsim Highway, Opposite Risen Christ Church, Takoradi
// ============================================================================

export interface MockBranch {
  id: string;
  code: string;
  name: string;
  phone: string;
  city: string;
  latitude: number;
  longitude: number;
  isActive: boolean;
}

export interface MockProduct {
  id: string;
  sku: string;
  name: string;
  waterType: string;
  bottleSize: string;
  description: string;
  unitPrice: number;
  costPrice: number;
  bottleDepositFee: number;
  isBottleReturnable: boolean;
  stockCount: number;
  imageUrl?: string;
}

export interface MockDriver {
  id: string;
  name: string;
  phone: string;
  branchId: string;
  vehicleType: string;
  vehiclePlate: string;
  isAvailable: boolean;
  currentLat: number;
  currentLng: number;
  rating: number;
  completedOrders: number;
  activeOrderId?: string;
}

export interface MockCustomer {
  id: string;
  fullName: string;
  phone: string;
  email: string;
  customerType: 'INDIVIDUAL' | 'COMMERCIAL';
  companyName?: string;
  emptyBottlesHeld: number;
  loyaltyPoints: number;
  clvScore: number;
  defaultAddress: {
    id: string;
    label: string;
    addressLine1: string;
    landmark: string;
    city: string;
    lat: number;
    lng: number;
  };
}

export interface MockOrder {
  id: string;
  orderNumber: string;
  customerId: string;
  customerName: string;
  customerPhone: string;
  branchId: string;
  driverId: string | null;
  driverName?: string;
  driverPhone?: string;
  status: 'PENDING' | 'CONFIRMED' | 'ASSIGNED' | 'OUT_FOR_DELIVERY' | 'DELIVERED' | 'CANCELLED';
  paymentStatus: 'PENDING' | 'PAID' | 'FAILED';
  paymentMethod: 'CASH_ON_DELIVERY' | 'MOBILE_MONEY' | 'CARD' | 'CORPORATE_CREDIT';
  subtotal: number;
  deliveryFee: number;
  depositAmount: number;
  totalAmount: number;
  emptyBottlesExpected: number;
  emptyBottlesReturned: number;
  scheduledDate: string;
  timeSlot: string;
  customerNotes?: string;
  address: {
    label: string;
    addressLine1: string;
    landmark?: string;
    city: string;
    lat: number;
    lng: number;
  };
  items: Array<{
    productId: string;
    productName: string;
    unitPrice: number;
    quantity: number;
    isExchangeBottle: boolean;
    lineTotal: number;
  }>;
  createdAt: string;
}

export interface MockExpense {
  id: string;
  branchId: string;
  category: 'FUEL' | 'MAINTENANCE' | 'SALARIES' | 'SUPPLIES' | 'UTILITIES';
  title: string;
  amount: number;
  date: string;
}

class InMemoryStore {
  public branches: MockBranch[] = [
    {
      id: 'b-1',
      code: 'AIM-HQ',
      name: 'Actual Ice Mineral Company - Main Bottling Plant & HQ',
      phone: '+233 24 123 4567',
      city: 'Kwesimintsim Highway, Opposite Risen Christ Church, Takoradi',
      latitude: 4.908200,
      longitude: -1.782500,
      isActive: true,
    },
    {
      id: 'b-2',
      code: 'AIM-DEPOT',
      name: 'Actual Ice Mineral Company - Market Circle Depot',
      phone: '+233 20 987 6543',
      city: 'Collins Avenue, Market Circle, Takoradi',
      latitude: 4.887500,
      longitude: -1.754000,
      isActive: true,
    },
  ];

  public products: MockProduct[] = [
    {
      id: 'prod-1',
      sku: 'AIM-DISP-5GAL-REFILL',
      name: '5-Gallon Dispenser Bottle Refill (18.9L Filling)',
      waterType: 'NATURAL_MINERAL',
      bottleSize: 'DISPENSER_5_GALLON',
      description: 'Hygienic refill / filling of 5-gallon natural mineral water dispenser bottles with free bottle swap.',
      unitPrice: 5.0,
      costPrice: 1.8,
      bottleDepositFee: 50.0,
      isBottleReturnable: true,
      stockCount: 450,
      imageUrl: '/images/dispenser-bottle.jpg',
    },
    {
      id: 'prod-2',
      sku: 'AIM-SACHET-BAG-60',
      name: 'Sachet Water Bag (60 x 500ml Sachets)',
      waterType: 'PURIFIED_TABLE',
      bottleSize: 'SACHET_BAG_60PCS',
      description: 'Hygienically micro-filtered fresh drinking sachet water bag (60 sachets per bag).',
      unitPrice: 6.0,
      costPrice: 2.5,
      bottleDepositFee: 0.0,
      isBottleReturnable: false,
      stockCount: 650,
      imageUrl: '/images/sachet-water.jpg',
    },
  ];

  public drivers: MockDriver[] = [
    {
      id: 'drv-1',
      name: 'Kwame Asante',
      phone: '+233 24 111 1111',
      branchId: 'b-1',
      vehicleType: 'DELIVERY_VAN',
      vehiclePlate: 'WR-2841-22',
      isAvailable: true,
      currentLat: 4.908500,
      currentLng: -1.782000,
      rating: 4.96,
      completedOrders: 428,
      activeOrderId: 'ord-101',
    },
    {
      id: 'drv-2',
      name: 'Ibrahim Salifu',
      phone: '+233 24 222 2222',
      branchId: 'b-2',
      vehicleType: 'TRICYCLE_CARGO',
      vehiclePlate: 'WR-9140-23',
      isAvailable: true,
      currentLat: 4.888000,
      currentLng: -1.753500,
      rating: 4.89,
      completedOrders: 310,
    },
    {
      id: 'drv-3',
      name: 'Emmanuel Osei',
      phone: '+233 24 333 3333',
      branchId: 'b-1',
      vehicleType: 'PICKUP_TRUCK',
      vehiclePlate: 'WR-7811-21',
      isAvailable: false,
      currentLat: 4.912000,
      currentLng: -1.775000,
      rating: 4.92,
      completedOrders: 355,
    },
  ];

  public customers: MockCustomer[] = [];

  public orders: MockOrder[] = [];

  public expenses: MockExpense[] = [];
}

export const mockStore = new InMemoryStore();
