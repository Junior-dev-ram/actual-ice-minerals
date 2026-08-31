-- ============================================================================
-- ACTUAL ICE MINERALS - PRODUCTION DATABASE SCHEMA (POSTGRESQL 15+)
-- High-Performance, Scalable, ACID-Compliant Water Delivery System
-- ============================================================================

-- Enable Required Extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";
CREATE EXTENSION IF NOT EXISTS "postgis"; -- Spatial queries, delivery zones & real-time tracking

-- ============================================================================
-- 1. ENUMS & DOMAIN TYPES
-- ============================================================================

CREATE TYPE user_role AS ENUM (
    'SUPER_ADMIN',
    'BRANCH_MANAGER',
    'DISPATCHER',
    'DRIVER',
    'SUPPORT_AGENT',
    'CUSTOMER'
);

CREATE TYPE user_status AS ENUM (
    'PENDING_VERIFICATION',
    'ACTIVE',
    'SUSPENDED',
    'DEACTIVATED'
);

CREATE TYPE water_type AS ENUM (
    'NATURAL_MINERAL',
    'PURIFIED_TABLE',
    'DISTILLED',
    'ALKALINE_IONIZED',
    'SPARKLING'
);

CREATE TYPE bottle_size AS ENUM (
    'DISPENSER_5_GALLON', -- 18.9L Returnable Bottle
    'BOTTLE_20_LITER',
    'BOTTLE_10_LITER',
    'PACK_1_5_LITER_X12',
    'PACK_750_ML_X24',
    'PACK_500_ML_X24',
    'SACHET_BAG_60PCS'
);

CREATE TYPE order_status AS ENUM (
    'PENDING_PAYMENT',
    'CONFIRMED',
    'ASSIGNED_TO_DRIVER',
    'PICKED_UP',
    'OUT_FOR_DELIVERY',
    'ARRIVED_AT_LOCATION',
    'DELIVERED',
    'CANCELLED',
    'REFUNDED',
    'FAILED_DELIVERY'
);

CREATE TYPE payment_method AS ENUM (
    'CASH_ON_DELIVERY',
    'MOBILE_MONEY',
    'CREDIT_DEBIT_CARD',
    'BANK_TRANSFER',
    'LOYALTY_POINTS',
    'CORPORATE_CREDIT'
);

CREATE TYPE payment_status AS ENUM (
    'PENDING',
    'AUTHORIZED',
    'PAID',
    'FAILED',
    'REFUNDED',
    'PARTIALLY_REFUNDED'
);

CREATE TYPE bottle_return_status AS ENUM (
    'NOT_APPLICABLE',
    'PENDING_COLLECTION',
    'COLLECTED_FULL',
    'COLLECTED_PARTIAL',
    'DAMAGED_LOST'
);

CREATE TYPE vehicle_type AS ENUM (
    'MOTORCYCLE_BOX',
    'TRICYCLE_CARGO',
    'PICKUP_TRUCK',
    'DELIVERY_VAN',
    'HEAVY_TRUCK'
);

CREATE TYPE notification_channel AS ENUM (
    'PUSH',
    'SMS',
    'WHATSAPP',
    'EMAIL',
    'IN_APP'
);

-- ============================================================================
-- 2. CORE SYSTEM & MULTI-BRANCH TABLES
-- ============================================================================

CREATE TABLE branches (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    code VARCHAR(20) UNIQUE NOT NULL, -- e.g., 'AIM-HQ', 'AIM-NORTH'
    name VARCHAR(100) NOT NULL,
    phone VARCHAR(20) NOT NULL,
    email VARCHAR(100),
    address_line1 VARCHAR(255) NOT NULL,
    city VARCHAR(100) NOT NULL,
    state_province VARCHAR(100),
    country VARCHAR(100) DEFAULT 'Ghana',
    latitude DECIMAL(10, 8) NOT NULL,
    longitude DECIMAL(11, 8) NOT NULL,
    location GEOGRAPHY(Point, 4326) GENERATED ALWAYS AS (ST_SetSRID(ST_MakePoint(longitude, latitude), 4326)) STORED,
    is_active BOOLEAN DEFAULT TRUE,
    operating_hours JSONB DEFAULT '{"open": "07:00", "close": "19:00", "working_days": [1,2,3,4,5,6]}',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE delivery_zones (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    branch_id UUID NOT NULL REFERENCES branches(id) ON DELETE CASCADE,
    name VARCHAR(100) NOT NULL,
    zone_code VARCHAR(20) NOT NULL,
    polygon GEOGRAPHY(Polygon, 4326) NOT NULL, -- Spatial geo-fence for pricing & dispatch
    base_delivery_fee DECIMAL(10, 2) DEFAULT 0.00,
    surge_multiplier DECIMAL(3, 2) DEFAULT 1.00,
    estimated_delivery_minutes INT DEFAULT 45,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(branch_id, zone_code)
);

-- ============================================================================
-- 3. USERS, CUSTOMERS & PROFILES
-- ============================================================================

CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    phone_number VARCHAR(20) UNIQUE NOT NULL,
    email VARCHAR(255) UNIQUE,
    password_hash VARCHAR(255), -- NULL for OTP-only customers
    full_name VARCHAR(150) NOT NULL,
    role user_role NOT NULL DEFAULT 'CUSTOMER',
    status user_status NOT NULL DEFAULT 'ACTIVE',
    branch_id UUID REFERENCES branches(id) ON DELETE SET NULL, -- for staff assignment
    avatar_url TEXT,
    preferred_language VARCHAR(10) DEFAULT 'en', -- 'en', 'fr', 'tw', 'yo', 'ha', etc.
    referral_code VARCHAR(20) UNIQUE,
    referred_by UUID REFERENCES users(id) ON DELETE SET NULL,
    loyalty_points INT DEFAULT 0 CHECK (loyalty_points >= 0),
    is_phone_verified BOOLEAN DEFAULT FALSE,
    is_email_verified BOOLEAN DEFAULT FALSE,
    last_login_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE customer_profiles (
    user_id UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    customer_type VARCHAR(20) DEFAULT 'INDIVIDUAL', -- 'INDIVIDUAL', 'COMMERCIAL', 'OFFICE', 'FACTORY'
    company_name VARCHAR(150),
    tax_identification_number VARCHAR(50),
    credit_limit DECIMAL(12, 2) DEFAULT 0.00,
    outstanding_balance DECIMAL(12, 2) DEFAULT 0.00,
    empty_bottles_held INT DEFAULT 0 CHECK (empty_bottles_held >= 0),
    bottle_deposit_balance DECIMAL(10, 2) DEFAULT 0.00,
    notes TEXT,
    clv_score DECIMAL(10, 2) DEFAULT 0.00, -- Customer Lifetime Value (updated by BI agent)
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE customer_addresses (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    label VARCHAR(50) DEFAULT 'Home', -- 'Home', 'Work', 'Warehouse', 'Mom''s House'
    recipient_name VARCHAR(150),
    recipient_phone VARCHAR(20),
    address_line1 VARCHAR(255) NOT NULL,
    address_line2 VARCHAR(255),
    landmark_directions TEXT, -- Crucial for non-standard addresses / rural roads
    city VARCHAR(100) NOT NULL,
    zone_id UUID REFERENCES delivery_zones(id) ON DELETE SET NULL,
    latitude DECIMAL(10, 8) NOT NULL,
    longitude DECIMAL(11, 8) NOT NULL,
    location GEOGRAPHY(Point, 4326) GENERATED ALWAYS AS (ST_SetSRID(ST_MakePoint(longitude, latitude), 4326)) STORED,
    is_default BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================================
-- 4. DRIVERS, VEHICLES & REAL-TIME TELEMETRY
-- ============================================================================

CREATE TABLE drivers (
    user_id UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    branch_id UUID NOT NULL REFERENCES branches(id),
    license_number VARCHAR(50) UNIQUE NOT NULL,
    license_expiry_date DATE NOT NULL,
    vehicle_type vehicle_type NOT NULL,
    vehicle_plate_number VARCHAR(30) NOT NULL,
    max_bottle_capacity INT NOT NULL DEFAULT 50,
    is_available BOOLEAN DEFAULT FALSE,
    current_latitude DECIMAL(10, 8),
    current_longitude DECIMAL(11, 8),
    current_location GEOGRAPHY(Point, 4326),
    rating_average DECIMAL(3, 2) DEFAULT 5.00,
    total_ratings_count INT DEFAULT 0,
    total_completed_orders INT DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE driver_locations_history (
    id BIGSERIAL PRIMARY KEY,
    driver_id UUID NOT NULL REFERENCES drivers(user_id) ON DELETE CASCADE,
    order_id UUID, -- NULL if idling/moving between deliveries
    latitude DECIMAL(10, 8) NOT NULL,
    longitude DECIMAL(11, 8) NOT NULL,
    location GEOGRAPHY(Point, 4326) NOT NULL,
    speed_kmh DECIMAL(5, 2),
    bearing DECIMAL(5, 2),
    battery_level INT,
    recorded_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================================
-- 5. PRODUCTS, INVENTORY & PRICING
-- ============================================================================

CREATE TABLE products (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    sku VARCHAR(50) UNIQUE NOT NULL,
    name VARCHAR(150) NOT NULL,
    water_type water_type NOT NULL,
    bottle_size bottle_size NOT NULL,
    description TEXT,
    unit_price DECIMAL(10, 2) NOT NULL,
    cost_price DECIMAL(10, 2) NOT NULL, -- For automated P&L statements
    bottle_deposit_fee DECIMAL(10, 2) DEFAULT 0.00, -- Charge if new bottle needed
    is_bottle_returnable BOOLEAN DEFAULT TRUE,
    loyalty_points_earned INT DEFAULT 1,
    image_url TEXT,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE branch_inventory (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    branch_id UUID NOT NULL REFERENCES branches(id) ON DELETE CASCADE,
    product_id UUID NOT NULL REFERENCES products(id) ON DELETE RESTRICT,
    stock_full_bottles INT NOT NULL DEFAULT 0 CHECK (stock_full_bottles >= 0),
    stock_empty_bottles INT NOT NULL DEFAULT 0 CHECK (stock_empty_bottles >= 0),
    stock_damaged_bottles INT NOT NULL DEFAULT 0 CHECK (stock_damaged_bottles >= 0),
    reorder_threshold INT NOT NULL DEFAULT 20,
    optimal_stock_level INT NOT NULL DEFAULT 100,
    last_restocked_at TIMESTAMPTZ,
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(branch_id, product_id)
);

CREATE TABLE inventory_transactions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    branch_id UUID NOT NULL REFERENCES branches(id),
    product_id UUID NOT NULL REFERENCES products(id),
    performed_by UUID NOT NULL REFERENCES users(id),
    transaction_type VARCHAR(50) NOT NULL, -- 'PRODUCTION', 'DISPATCH', 'RETURN_FROM_CUSTOMER', 'DAMAGED_WRITEOFF', 'AUDIT_ADJUSTMENT'
    quantity_change_full INT NOT NULL DEFAULT 0,
    quantity_change_empty INT NOT NULL DEFAULT 0,
    reference_id UUID, -- order_id or supplier_order_id
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================================
-- 6. ORDERS, LINE ITEMS & DISPATCH
-- ============================================================================

CREATE TABLE orders (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    order_number VARCHAR(30) UNIQUE NOT NULL, -- e.g., 'AIM-202608-10023'
    customer_id UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    branch_id UUID NOT NULL REFERENCES branches(id),
    address_id UUID NOT NULL REFERENCES customer_addresses(id),
    driver_id UUID REFERENCES drivers(user_id) ON DELETE SET NULL,
    
    status order_status NOT NULL DEFAULT 'PENDING_PAYMENT',
    payment_status payment_status NOT NULL DEFAULT 'PENDING',
    payment_method payment_method NOT NULL DEFAULT 'CASH_ON_DELIVERY',
    
    subtotal DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
    delivery_fee DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
    discount_amount DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
    deposit_amount DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
    tax_amount DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
    total_amount DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
    
    empty_bottles_expected INT DEFAULT 0,
    empty_bottles_returned INT DEFAULT 0,
    bottle_return_status bottle_return_status DEFAULT 'PENDING_COLLECTION',
    
    scheduled_delivery_date DATE NOT NULL,
    scheduled_time_slot VARCHAR(50), -- e.g., '09:00 - 12:00'
    actual_delivery_time TIMESTAMPTZ,
    
    customer_notes TEXT,
    driver_delivery_notes TEXT,
    proof_of_delivery_signature_url TEXT,
    proof_of_delivery_photo_url TEXT,
    
    is_offline_created BOOLEAN DEFAULT FALSE,
    offline_sync_id VARCHAR(64) UNIQUE,
    source_channel VARCHAR(30) DEFAULT 'MOBILE_APP', -- 'MOBILE_APP', 'WEB_ADMIN', 'WHATSAPP_AI', 'SMS', 'PHONE_CALL'
    
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE order_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    product_id UUID NOT NULL REFERENCES products(id),
    unit_price DECIMAL(10, 2) NOT NULL,
    unit_cost DECIMAL(10, 2) NOT NULL,
    quantity INT NOT NULL CHECK (quantity > 0),
    line_total DECIMAL(10, 2) NOT NULL,
    is_exchange_bottle BOOLEAN DEFAULT TRUE, -- If false, customer buys bottle outright with deposit
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE order_status_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    previous_status order_status,
    new_status order_status NOT NULL,
    changed_by UUID REFERENCES users(id),
    reason TEXT,
    latitude DECIMAL(10, 8),
    longitude DECIMAL(11, 8),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================================
-- 7. PAYMENTS, TRANSACTIONS & INVOICING
-- ============================================================================

CREATE TABLE payments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    customer_id UUID NOT NULL REFERENCES users(id),
    gateway VARCHAR(50) NOT NULL, -- 'PAYSTACK', 'STRIPE', 'FLUTTERWAVE', 'MTN_MOMO', 'VODAFONE_CASH', 'MANUAL_CASH'
    gateway_reference VARCHAR(100) UNIQUE,
    amount DECIMAL(10, 2) NOT NULL,
    currency VARCHAR(10) DEFAULT 'GHS',
    status payment_status NOT NULL DEFAULT 'PENDING',
    idempotency_key VARCHAR(100) UNIQUE,
    gateway_metadata JSONB,
    paid_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE invoices (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    invoice_number VARCHAR(50) UNIQUE NOT NULL, -- e.g., 'INV-2026-00912'
    order_id UUID UNIQUE REFERENCES orders(id) ON DELETE RESTRICT,
    customer_id UUID NOT NULL REFERENCES users(id),
    pdf_url TEXT,
    issue_date DATE NOT NULL DEFAULT CURRENT_DATE,
    due_date DATE NOT NULL DEFAULT CURRENT_DATE,
    total_amount DECIMAL(10, 2) NOT NULL,
    is_emailed BOOLEAN DEFAULT FALSE,
    is_whatsapp_sent BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================================
-- 8. EXPENSE TRACKING & P&L
-- ============================================================================

CREATE TABLE expenses (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    branch_id UUID NOT NULL REFERENCES branches(id),
    recorded_by UUID NOT NULL REFERENCES users(id),
    category VARCHAR(50) NOT NULL, -- 'FUEL', 'VEHICLE_MAINTENANCE', 'SALARIES', 'SUPPLIER_WATER', 'PACKAGING', 'ELECTRICITY', 'RENT', 'OTHER'
    title VARCHAR(150) NOT NULL,
    amount DECIMAL(12, 2) NOT NULL CHECK (amount > 0),
    expense_date DATE NOT NULL DEFAULT CURRENT_DATE,
    receipt_url TEXT,
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================================
-- 9. RATINGS, REVIEWS & LOYALTY
-- ============================================================================

CREATE TABLE order_reviews (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    order_id UUID UNIQUE NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    customer_id UUID NOT NULL REFERENCES users(id),
    driver_id UUID REFERENCES drivers(user_id),
    rating INT NOT NULL CHECK (rating BETWEEN 1 AND 5),
    water_quality_rating INT CHECK (water_quality_rating BETWEEN 1 AND 5),
    delivery_speed_rating INT CHECK (delivery_speed_rating BETWEEN 1 AND 5),
    driver_politeness_rating INT CHECK (driver_politeness_rating BETWEEN 1 AND 5),
    comment TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE loyalty_transactions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    order_id UUID REFERENCES orders(id) ON DELETE SET NULL,
    points_change INT NOT NULL, -- Positive for earning, negative for redeeming
    reason VARCHAR(100) NOT NULL, -- 'ORDER_COMPLETED', 'FREE_10TH_DELIVERY_REDEEM', 'REFERRAL_BONUS'
    running_balance INT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================================
-- 10. AI AGENTS, CHATS, MEMORY & AUDIT LOGS
-- ============================================================================

CREATE TABLE ai_conversations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    agent_type VARCHAR(30) NOT NULL, -- 'CUSTOMER_SUPPORT', 'ADMIN_BI_ANALYST'
    session_channel VARCHAR(30) DEFAULT 'APP_CHAT', -- 'APP_CHAT', 'WHATSAPP', 'SMS_VOICE', 'ADMIN_PANEL'
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE ai_messages (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    conversation_id UUID NOT NULL REFERENCES ai_conversations(id) ON DELETE CASCADE,
    sender_type VARCHAR(20) NOT NULL, -- 'USER', 'ASSISTANT', 'SYSTEM', 'TOOL'
    content TEXT NOT NULL,
    tool_calls JSONB,
    tool_results JSONB,
    tokens_used INT,
    audio_transcript TEXT, -- If input was speech-to-text
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE ai_bi_saved_queries (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    admin_id UUID NOT NULL REFERENCES users(id),
    natural_query TEXT NOT NULL, -- "Show me monthly revenue for Zone B"
    generated_sql TEXT NOT NULL,
    chart_config JSONB, -- ECharts/Recharts schema specification
    is_pinned BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE audit_logs (
    id BIGSERIAL PRIMARY KEY,
    user_id UUID REFERENCES users(id) ON DELETE SET NULL,
    action VARCHAR(100) NOT NULL, -- e.g., 'UPDATE_PRODUCT_PRICE', 'CANCEL_ORDER', 'FORCE_REFUND'
    entity_type VARCHAR(50) NOT NULL, -- 'orders', 'products', 'users'
    entity_id VARCHAR(100) NOT NULL,
    old_values JSONB,
    new_values JSONB,
    ip_address VARCHAR(50),
    user_agent TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================================
-- 11. PERFORMANCE INDEXES & SPATIAL ACCELERATORS
-- ============================================================================

-- Spatial Indexes (GIST)
CREATE INDEX idx_branches_location ON branches USING GIST (location);
CREATE INDEX idx_delivery_zones_polygon ON delivery_zones USING GIST (polygon);
CREATE INDEX idx_customer_addresses_location ON customer_addresses USING GIST (location);
CREATE INDEX idx_drivers_current_location ON drivers USING GIST (current_location);
CREATE INDEX idx_driver_locations_history_spatial ON driver_locations_history USING GIST (location);
CREATE INDEX idx_driver_locations_history_time ON driver_locations_history (driver_id, recorded_at DESC);

-- Order Queries & Filtering
CREATE INDEX idx_orders_customer_id ON orders (customer_id);
CREATE INDEX idx_orders_driver_id ON orders (driver_id);
CREATE INDEX idx_orders_status ON orders (status);
CREATE INDEX idx_orders_payment_status ON orders (payment_status);
CREATE INDEX idx_orders_scheduled_date ON orders (scheduled_delivery_date);
CREATE INDEX idx_orders_branch_status ON orders (branch_id, status, scheduled_delivery_date);

-- Inventory & Stock
CREATE INDEX idx_branch_inventory_lookup ON branch_inventory (branch_id, product_id);
CREATE INDEX idx_inventory_tx_created ON inventory_transactions (branch_id, product_id, created_at DESC);

-- Analytics & Financial Reports
CREATE INDEX idx_expenses_branch_date ON expenses (branch_id, expense_date);
CREATE INDEX idx_payments_order_status ON payments (order_id, status);
CREATE INDEX idx_audit_logs_entity ON audit_logs (entity_type, entity_id);
CREATE INDEX idx_ai_messages_conv ON ai_messages (conversation_id, created_at ASC);

-- ============================================================================
-- 12. AUTOMATED TRIGGERS & BUSINESS LOGIC
-- ============================================================================

-- Auto-update updated_at timestamp
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_users_updated_at BEFORE UPDATE ON users FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE TRIGGER trg_branches_updated_at BEFORE UPDATE ON branches FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE TRIGGER trg_products_updated_at BEFORE UPDATE ON products FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE TRIGGER trg_orders_updated_at BEFORE UPDATE ON orders FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE TRIGGER trg_branch_inventory_updated_at BEFORE UPDATE ON branch_inventory FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- Auto-log order status transitions
CREATE OR REPLACE FUNCTION log_order_status_change()
RETURNS TRIGGER AS $$
BEGIN
    IF (OLD.status IS DISTINCT FROM NEW.status) THEN
        INSERT INTO order_status_logs (order_id, previous_status, new_status, reason)
        VALUES (NEW.id, OLD.status, NEW.status, 'Status updated automatically or via API');
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_order_status_logger AFTER UPDATE OF status ON orders FOR EACH ROW EXECUTE FUNCTION log_order_status_change();
