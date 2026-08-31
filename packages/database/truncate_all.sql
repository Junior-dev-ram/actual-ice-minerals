-- Truncate all tables in safe order (leaf tables first, then parents)
-- Uses RESTART IDENTITY to reset auto-increment sequences
-- Uses CASCADE to handle any remaining FK refs

TRUNCATE TABLE
  audit_logs,
  ai_bi_saved_queries,
  ai_messages,
  ai_conversations,
  loyalty_transactions,
  order_reviews,
  order_status_logs,
  payments,
  invoices,
  order_items,
  orders,
  driver_locations_history,
  inventory_transactions,
  branch_inventory,
  expenses,
  customer_addresses,
  customer_profiles,
  drivers,
  users,
  products,
  delivery_zones,
  branches
RESTART IDENTITY CASCADE;
