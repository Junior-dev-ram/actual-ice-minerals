// ============================================================================
// ACTUAL ICE MINERALS - SHARED DOMAIN TYPES & CONTRACTS
// ============================================================================

export type UserRole = 
  | 'SUPER_ADMIN'
  | 'BRANCH_MANAGER'
  | 'DISPATCHER'
  | 'DRIVER'
  | 'SUPPORT_AGENT'
  | 'CUSTOMER';

export type UserStatus = 
  | 'PENDING_VERIFICATION'
  | 'ACTIVE'
  | 'SUSPENDED'
  | 'DEACTIVATED';

export type WaterType = 
  | 'NATURAL_MINERAL'
  | 'PURIFIED_TABLE'
  | 'DISTILLED'
  | 'ALKALINE_IONIZED'
  | 'SPARKLING';

export type BottleSize = 
  | 'DISPENSER_5_GALLON'
  | 'BOTTLE_20_LITER'
  | 'BOTTLE_10_LITER'
  | 'PACK_1_5_LITER_X12'
  | 'PACK_750_ML_X24'
  | 'PACK_500_ML_X24'
  | 'SACHET_BAG_60PCS';

export type OrderStatus = 
  | 'PENDING_PAYMENT'
  | 'CONFIRMED'
  | 'ASSIGNED_TO_DRIVER'
  | 'PICKED_UP'
  | 'OUT_FOR_DELIVERY'
  | 'ARRIVED_AT_LOCATION'
  | 'DELIVERED'
  | 'CANCELLED'
  | 'REFUNDED'
  | 'FAILED_DELIVERY';

export type PaymentMethod = 
  | 'CASH_ON_DELIVERY'
  | 'MOBILE_MONEY'
  | 'CREDIT_DEBIT_CARD'
  | 'BANK_TRANSFER'
  | 'LOYALTY_POINTS'
  | 'CORPORATE_CREDIT';

export type PaymentStatus = 
  | 'PENDING'
  | 'AUTHORIZED'
  | 'PAID'
  | 'FAILED'
  | 'REFUNDED'
  | 'PARTIALLY_REFUNDED';

export type BottleReturnStatus = 
  | 'NOT_APPLICABLE'
  | 'PENDING_COLLECTION'
  | 'COLLECTED_FULL'
  | 'COLLECTED_PARTIAL'
  | 'DAMAGED_LOST';

export type VehicleType = 
  | 'MOTORCYCLE_BOX'
  | 'TRICYCLE_CARGO'
  | 'PICKUP_TRUCK'
  | 'DELIVERY_VAN'
  | 'HEAVY_TRUCK';

// -----------------------------------------------------------------------------
// USER & AUTH DTOs
// -----------------------------------------------------------------------------

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}

export interface UserSummary {
  id: string;
  phoneNumber: string;
  email: string | null;
  fullName: string;
  role: UserRole;
  status: UserStatus;
  branchId: string | null;
  loyaltyPoints: number;
  avatarUrl: string | null;
  preferredLanguage: string;
}

export interface RequestOtpDto {
  email: string;
}

export interface VerifyOtpDto {
  email: string;
  otpCode: string;
  fullName?: string;
  referralCode?: string;
}

export interface LoginWithPasswordDto {
  email: string;
  password: string;
}

// -----------------------------------------------------------------------------
// ORDER DTOs
// -----------------------------------------------------------------------------

export interface CreateOrderItemDto {
  productId: string;
  quantity: number;
  isExchangeBottle: boolean; // true if customer gives empty bottle, false if deposit charged
}

export interface CreateOrderDto {
  addressId: string;
  items: CreateOrderItemDto[];
  paymentMethod: PaymentMethod;
  scheduledDeliveryDate: string; // ISO format: YYYY-MM-DD
  scheduledTimeSlot?: string;
  customerNotes?: string;
  sourceChannel?: 'MOBILE_APP' | 'WEB_ADMIN' | 'WHATSAPP_AI' | 'SMS' | 'PHONE_CALL';
  idempotencyKey?: string;
}

export interface OrderDetailDto {
  id: string;
  orderNumber: string;
  customerId: string;
  customerName: string;
  customerPhone: string;
  branchId: string;
  driverId: string | null;
  driverName?: string;
  driverPhone?: string;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  paymentMethod: PaymentMethod;
  subtotal: number;
  deliveryFee: number;
  discountAmount: number;
  depositAmount: number;
  taxAmount: number;
  totalAmount: number;
  emptyBottlesExpected: number;
  emptyBottlesReturned: number;
  bottleReturnStatus: BottleReturnStatus;
  scheduledDeliveryDate: string;
  scheduledTimeSlot: string | null;
  deliveryAddress: {
    label: string;
    recipientName: string;
    recipientPhone: string;
    addressLine1: string;
    addressLine2?: string;
    landmarkDirections?: string;
    city: string;
    latitude: number;
    longitude: number;
  };
  items: Array<{
    id: string;
    productId: string;
    productName: string;
    waterType: WaterType;
    bottleSize: BottleSize;
    unitPrice: number;
    quantity: number;
    lineTotal: number;
    isExchangeBottle: boolean;
  }>;
  createdAt: string;
}

// -----------------------------------------------------------------------------
// REAL-TIME WEBSOCKET EVENTS
// -----------------------------------------------------------------------------

export interface DriverLocationUpdateEvent {
  driverId: string;
  latitude: number;
  longitude: number;
  speedKmh?: number;
  bearing?: number;
  timestamp: string;
}

export interface OrderStatusChangedEvent {
  orderId: string;
  orderNumber: string;
  previousStatus: OrderStatus;
  newStatus: OrderStatus;
  timestamp: string;
}

// -----------------------------------------------------------------------------
// AI AGENT INTERFACES
// -----------------------------------------------------------------------------

export interface BiAgentQueryRequest {
  naturalQuery: string;
  contextBranchId?: string;
  dateRange?: {
    startDate: string;
    endDate: string;
  };
}

export interface BiAgentQueryResponse {
  answerMarkdown: string;
  generatedSql?: string;
  chartType?: 'line' | 'bar' | 'pie' | 'metric_card' | 'table';
  chartData?: Array<Record<string, any>>;
  actionableInsights: string[];
  confidenceScore: number;
}
