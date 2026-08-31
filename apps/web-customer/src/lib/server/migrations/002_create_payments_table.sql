-- Database Migration for Paystack Payments & Orders
-- Actual Ice Mineral Water Platform (PostgreSQL)

-- 1. Create payments table
CREATE TABLE IF NOT EXISTS payments (
  id VARCHAR(64) PRIMARY KEY,
  order_id VARCHAR(64) NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  paystack_reference VARCHAR(128) UNIQUE NOT NULL,
  channel VARCHAR(32) NOT NULL, -- 'momo', 'bank', 'card', 'pod_cash'
  amount NUMERIC(10, 2) NOT NULL,
  currency VARCHAR(8) DEFAULT 'GHS',
  status VARCHAR(32) NOT NULL DEFAULT 'pending', -- 'pending', 'success', 'failed', 'abandoned'
  customer_email VARCHAR(255) NOT NULL,
  customer_phone VARCHAR(64),
  provider VARCHAR(64), -- 'MTN', 'Telecel', 'AirtelTigo', 'Bank Name'
  paystack_response JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  verified_at TIMESTAMP WITH TIME ZONE
);

-- 2. Indexes for fast lookup
CREATE INDEX IF NOT EXISTS idx_payments_order_id ON payments(order_id);
CREATE INDEX IF NOT EXISTS idx_payments_reference ON payments(paystack_reference);
CREATE INDEX IF NOT EXISTS idx_payments_status ON payments(status);

-- 3. Add paystack_reference column to orders if not exists
ALTER TABLE orders ADD COLUMN IF NOT EXISTS paystack_reference VARCHAR(128);
ALTER TABLE orders ADD COLUMN IF NOT EXISTS payment_status VARCHAR(32) DEFAULT 'pending';
