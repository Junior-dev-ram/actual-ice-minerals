// src/lib/server/db.ts
import bcrypt from 'bcryptjs';

export type UserRole = 'admin' | 'staff' | 'customer';

export type UserRecord = {
  id: string;
  email: string;
  phone: string;
  name: string;
  location: string;
  passwordHash: string;
  role: UserRole;
  permissions: string[];
  emailVerified: boolean;
  status: 'active' | 'deactivated' | 'locked';
  failedLoginAttempts: number;
  lockoutUntil: number | null; // Timestamp ms
  loyaltyPoints: number;
  referralCode: string;
  createdAt: string;
  updatedAt: string;
};

export type PasswordResetRecord = {
  id: string;
  userId: string;
  email: string;
  token: string;
  expiresAt: number; // Timestamp ms
  used: boolean;
  createdAt: string;
};

export type AuthLogRecord = {
  id: string;
  userId: string | null;
  email: string;
  eventType:
    | 'LOGIN_SUCCESS'
    | 'LOGIN_FAILED'
    | 'ACCOUNT_LOCKED'
    | 'SIGNUP'
    | 'EMAIL_VERIFIED'
    | 'PASSWORD_RESET_REQUEST'
    | 'PASSWORD_RESET_SUCCESS'
    | 'STAFF_CREATED'
    | 'STAFF_STATUS_CHANGED';
  ipAddress: string;
  userAgent: string;
  details: string;
  timestamp: string;
};

export type AdminNotificationRecord = {
  id: string;
  orderId: string;
  customerName: string;
  customerPhone: string;
  totalAmount: number;
  itemCount: number;
  title: string;
  message: string;
  read: boolean;
  createdAt: string;
};

export type PaymentRecord = {
  id: string;
  orderId: string;
  paystackReference: string;
  channel: 'momo' | 'bank' | 'card' | 'pod_cash';
  amount: number;
  currency: string;
  status: 'pending' | 'success' | 'failed' | 'abandoned';
  customerEmail: string;
  customerPhone?: string;
  provider?: string; // MTN, Telecel, AirtelTigo, Bank Name
  paystackResponse?: any;
  createdAt: string;
  verifiedAt?: string;
};

export type ServerOrderRecord = {
  id: string;
  trackingNumber: string;
  customerId?: string;
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  items: Array<{
    productId: string;
    productName: string;
    category: string;
    unitPrice: number;
    quantity: number;
    subtotal: number;
    selectedOption?: string;
  }>;
  subtotal: number;
  deliveryFee: number;
  discount: number;
  totalAmount: number;
  deliveryType: 'pickup';
  pickupLocation: string;
  specialInstructions?: string;
  paymentMethod: string;
  paymentStatus: 'pending' | 'paid' | 'failed';
  paystackReference?: string;
  status: 'pending' | 'paid' | 'preparing' | 'ready_for_pickup' | 'completed' | 'cancelled';
  createdAt: string;
  readyAt?: string;
  completedAt?: string;
  updatedAt?: string;
};

// Global persistence store (compatible with PostgreSQL model)
class AppDatabase {
  private users: Map<string, UserRecord> = new Map();
  private passwordResets: Map<string, PasswordResetRecord> = new Map();
  private authLogs: AuthLogRecord[] = [];
  private adminNotifications: AdminNotificationRecord[] = [];
  private orders: Map<string, ServerOrderRecord> = new Map();
  private isSeeded = false;

  constructor() {
    this.seedAdminAccount();
  }

  /**
   * Automatically seed the admin account on first launch using env vars
   */
  public async seedAdminAccount(): Promise<void> {
    if (this.isSeeded) return;

    const adminEmail = (process.env.ADMIN_SEED_EMAIL || 'actualice3322@gmail.com').toLowerCase().trim();
    const adminPassword = process.env.ADMIN_SEED_PASSWORD || 'juniorram';

    // Check if admin already exists
    const existing = this.findUserByEmail(adminEmail);
    if (!existing) {
      const passwordHash = await bcrypt.hash(adminPassword, 10);
      const adminUser: UserRecord = {
        id: 'usr_admin_seed_01',
        email: adminEmail,
        phone: '+233 24 492 7765',
        name: 'Actual Man (Administrator)',
        location: 'Kwesimintsim Highway Main Purification Depot, Takoradi',
        passwordHash,
        role: 'admin',
        permissions: ['manage_orders', 'manage_staff', 'adjust_pricing', 'view_metrics', 'view_logs', 'export_manifest'],
        emailVerified: true,
        status: 'active',
        failedLoginAttempts: 0,
        lockoutUntil: null,
        loyaltyPoints: 10000,
        referralCode: 'ACTUALMAN',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      this.users.set(adminUser.id, adminUser);
      console.log(`🛡️ [DB SEED] Admin account seeded: ${adminEmail} (Role: admin)`);
    }

    this.isSeeded = true;
  }

  // --- User Queries ---
  public async getUsers(): Promise<UserRecord[]> {
    await this.seedAdminAccount();
    return Array.from(this.users.values());
  }

  public findUserById(id: string): UserRecord | undefined {
    return this.users.get(id);
  }

  public findUserByEmail(email: string): UserRecord | undefined {
    const clean = email.trim().toLowerCase();
    for (const u of this.users.values()) {
      if (u.email.toLowerCase() === clean) return u;
    }
    return undefined;
  }

  public findUserByPhone(phone: string): UserRecord | undefined {
    const clean = phone.replace(/\D/g, '');
    for (const u of this.users.values()) {
      const uPhoneClean = u.phone.replace(/\D/g, '');
      if (uPhoneClean && clean && (uPhoneClean.endsWith(clean) || clean.endsWith(uPhoneClean))) {
        return u;
      }
    }
    return undefined;
  }

  public findUserByIdentifier(identifier: string): UserRecord | undefined {
    const clean = identifier.trim().toLowerCase();
    if (clean.includes('@')) {
      return this.findUserByEmail(clean);
    }
    return this.findUserByPhone(clean) || this.findUserByEmail(clean);
  }

  public saveUser(user: UserRecord): UserRecord {
    user.updatedAt = new Date().toISOString();
    this.users.set(user.id, user);
    return user;
  }

  // --- Password Reset Queries ---
  public savePasswordReset(reset: PasswordResetRecord): PasswordResetRecord {
    this.passwordResets.set(reset.token, reset);
    return reset;
  }

  public findPasswordResetByToken(token: string): PasswordResetRecord | undefined {
    return this.passwordResets.get(token);
  }

  // --- Audit Log Queries ---
  public logAuthEvent(event: Omit<AuthLogRecord, 'id' | 'timestamp'>): void {
    const logEntry: AuthLogRecord = {
      id: `log_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      timestamp: new Date().toISOString(),
      ...event,
    };
    this.authLogs.unshift(logEntry);
    if (this.authLogs.length > 500) {
      this.authLogs.pop();
    }
  }

  public getAuthLogs(limit = 100): AuthLogRecord[] {
    return this.authLogs.slice(0, limit);
  }

  private payments: Map<string, PaymentRecord> = new Map();

  // --- Order & Admin Notifications ---
  public saveOrder(order: ServerOrderRecord): ServerOrderRecord {
    order.updatedAt = new Date().toISOString();
    this.orders.set(order.id, order);
    return order;
  }

  public findOrderById(id: string): ServerOrderRecord | undefined {
    return this.orders.get(id);
  }

  public findOrderByReference(reference: string): ServerOrderRecord | undefined {
    for (const ord of this.orders.values()) {
      if (ord.paystackReference === reference) return ord;
    }
    return undefined;
  }

  public getOrders(): ServerOrderRecord[] {
    return Array.from(this.orders.values()).sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }

  // --- Payment Table Queries ---
  public savePayment(payment: PaymentRecord): PaymentRecord {
    this.payments.set(payment.paystackReference, payment);
    return payment;
  }

  public findPaymentByReference(reference: string): PaymentRecord | undefined {
    return this.payments.get(reference);
  }

  public findPaymentByOrderId(orderId: string): PaymentRecord | undefined {
    for (const p of this.payments.values()) {
      if (p.orderId === orderId) return p;
    }
    return undefined;
  }

  public getPayments(): PaymentRecord[] {
    return Array.from(this.payments.values()).sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }

  public createAdminNotification(notif: Omit<AdminNotificationRecord, 'id' | 'createdAt'>): AdminNotificationRecord {
    const newNotif: AdminNotificationRecord = {
      id: `notif_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      createdAt: new Date().toISOString(),
      ...notif,
    };
    this.adminNotifications.unshift(newNotif);
    if (this.adminNotifications.length > 200) {
      this.adminNotifications.pop();
    }
    return newNotif;
  }

  public getAdminNotifications(): AdminNotificationRecord[] {
    return this.adminNotifications;
  }

  public markAdminNotificationRead(id: string): void {
    const target = this.adminNotifications.find((n) => n.id === id);
    if (target) target.read = true;
  }

  public markAllAdminNotificationsRead(): void {
    this.adminNotifications.forEach((n) => (n.read = true));
  }

  // --- Expenses Management ---
  private expenses: ExpenseRecord[] = [
    {
      id: 'exp_01',
      branchId: 'takoradi_main',
      category: 'SUPPLIES',
      title: 'Virgin Polyethylene Sachet Rolls (500kg)',
      amount: 1450.0,
      expenseDate: '2026-08-28',
      recordedBy: 'Admin',
      notes: 'Monthly food-grade roll film supply for sachet bagging machine',
      createdAt: new Date('2026-08-28T09:00:00Z').toISOString(),
    },
    {
      id: 'exp_02',
      branchId: 'takoradi_main',
      category: 'UTILITIES',
      title: 'Electricity ECG Plant Commercial Tariff',
      amount: 880.0,
      expenseDate: '2026-08-25',
      recordedBy: 'Admin',
      notes: 'Industrial purification RO filters & high-pressure pump power',
      createdAt: new Date('2026-08-25T14:30:00Z').toISOString(),
    },
    {
      id: 'exp_03',
      branchId: 'takoradi_main',
      category: 'FUEL',
      title: 'Tricycle Delivery Fleet Diesel/Petrol',
      amount: 380.0,
      expenseDate: '2026-08-29',
      recordedBy: 'Dispatch Lead',
      notes: 'Bulk refueling for Kwesimintsim & Takoradi deliveries',
      createdAt: new Date('2026-08-29T08:15:00Z').toISOString(),
    },
    {
      id: 'exp_04',
      branchId: 'takoradi_main',
      category: 'MAINTENANCE',
      title: 'UV Sterilizer Quartz Sleeve & Ozone Generator Service',
      amount: 260.0,
      expenseDate: '2026-08-20',
      recordedBy: 'Admin',
      notes: 'Preventive sanitation maintenance as per FDA Ghana standards',
      createdAt: new Date('2026-08-20T11:00:00Z').toISOString(),
    },
    {
      id: 'exp_05',
      branchId: 'takoradi_main',
      category: 'SALARIES',
      title: 'Packaging & Loading Shift Crew Weekly Stipends',
      amount: 950.0,
      expenseDate: '2026-08-30',
      recordedBy: 'Admin',
      notes: 'Plant operational team weekly distribution',
      createdAt: new Date('2026-08-30T17:00:00Z').toISOString(),
    },
  ];

  public getExpenses(): ExpenseRecord[] {
    return [...this.expenses].sort(
      (a, b) => new Date(b.expenseDate).getTime() - new Date(a.expenseDate).getTime()
    );
  }

  public addExpense(expense: Omit<ExpenseRecord, 'id' | 'createdAt'>): ExpenseRecord {
    const newExpense: ExpenseRecord = {
      id: `exp_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      createdAt: new Date().toISOString(),
      ...expense,
    };
    this.expenses.unshift(newExpense);
    return newExpense;
  }

  // --- Inventory Management ---
  private inventory: InventoryItemRecord[] = [
    {
      id: 'inv_01',
      productId: 'prod_sachet_bag_01',
      name: '500ml Pure Mineral Sachet Bag (60 pcs)',
      sku: 'AIM-SACHET-60',
      category: 'sachet',
      stockFull: 340,
      stockEmpty: 0,
      reorderThreshold: 80,
      unitCost: 1.10,
      sellingPrice: 1.80,
      unit: 'bags',
      location: 'Depot Warehouse Bay A',
      lastRestockedAt: new Date('2026-08-30T06:00:00Z').toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: 'inv_02',
      productId: 'prod_dispenser_20l_01',
      name: '20L Commercial Dispenser Bottle Refill',
      sku: 'AIM-DISP-20L',
      category: 'dispenser',
      stockFull: 125,
      stockEmpty: 68,
      reorderThreshold: 30,
      unitCost: 0.50,
      sellingPrice: 0.95,
      unit: 'bottles',
      location: 'Depot Warehouse Bay B',
      lastRestockedAt: new Date('2026-08-29T10:00:00Z').toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: 'inv_03',
      productId: 'prod_dispenser_new_bottle_01',
      name: '20L Food-Grade Polycarbonate Empty Bottle (New)',
      sku: 'AIM-BTL-20L-NEW',
      category: 'bottles',
      stockFull: 85,
      stockEmpty: 0,
      reorderThreshold: 20,
      unitCost: 18.00,
      sellingPrice: 28.00,
      unit: 'bottles',
      location: 'Depot Warehouse Bay C',
      lastRestockedAt: new Date('2026-08-26T15:00:00Z').toISOString(),
      updatedAt: new Date().toISOString(),
    },
  ];

  public getInventory(): InventoryItemRecord[] {
    return this.inventory;
  }

  public restockInventory(productId: string, quantity: number, notes?: string): InventoryItemRecord | undefined {
    const item = this.inventory.find((i) => i.productId === productId || i.id === productId);
    if (!item) return undefined;
    item.stockFull += quantity;
    item.lastRestockedAt = new Date().toISOString();
    item.updatedAt = new Date().toISOString();
    return item;
  }

  public adjustDamage(productId: string, quantity: number, reason?: string): InventoryItemRecord | undefined {
    const item = this.inventory.find((i) => i.productId === productId || i.id === productId);
    if (!item) return undefined;
    item.stockFull = Math.max(0, item.stockFull - quantity);
    item.updatedAt = new Date().toISOString();
    return item;
  }
}

export type ExpenseCategory = 'FUEL' | 'UTILITIES' | 'SUPPLIES' | 'MAINTENANCE' | 'SALARIES' | 'OTHER';

export type ExpenseRecord = {
  id: string;
  branchId: string;
  category: ExpenseCategory;
  title: string;
  amount: number;
  expenseDate: string;
  recordedBy: string;
  notes?: string;
  createdAt: string;
};

export type InventoryItemRecord = {
  id: string;
  productId: string;
  name: string;
  sku: string;
  category: string;
  stockFull: number;
  stockEmpty: number;
  reorderThreshold: number;
  unitCost: number;
  sellingPrice: number;
  unit: string;
  location?: string;
  lastRestockedAt?: string;
  updatedAt: string;
};

// Export singleton database instance
export const db = new AppDatabase();
