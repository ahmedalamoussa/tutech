-- ============================================================================
-- TUTECH E-COMMERCE DATABASE SCHEMA
-- Currency: Tunisian Dinar (DT / TND)
-- ============================================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================================================
-- 1. USERS TABLE
-- ============================================================================
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email VARCHAR(255) UNIQUE NOT NULL,
  full_name VARCHAR(255),
  role VARCHAR(50) NOT NULL DEFAULT 'customer' CHECK (role IN ('admin', 'customer')),
  last_login TIMESTAMP DEFAULT NULL,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Index for frequent lookups
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role ON users(role);

-- ============================================================================
-- 2. PRODUCTS TABLE
-- ============================================================================
CREATE TABLE products (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(255) NOT NULL,
  category VARCHAR(100) NOT NULL,
  -- Categories: t-shirt, jeans, jacket, dress, shoes, accessories, etc.
  price DECIMAL(10, 3) NOT NULL,
  -- Price in Tunisian Dinar (DT)
  description TEXT,
  image_url VARCHAR(500),
  stock_quantity INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Indexes for common queries
CREATE INDEX idx_products_category ON products(category);
CREATE INDEX idx_products_price ON products(price);

-- ============================================================================
-- 3. ORDERS TABLE
-- ============================================================================
CREATE TABLE orders (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE RESTRICT,
  quantity INTEGER NOT NULL CHECK (quantity > 0),
  total_price DECIMAL(10, 3) NOT NULL,
  -- total_price = price * quantity at time of purchase
  status VARCHAR(50) NOT NULL DEFAULT 'pending' 
    CHECK (status IN ('pending', 'confirmed', 'shipped', 'delivered', 'cancelled')),
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Indexes for queries
CREATE INDEX idx_orders_user_id ON orders(user_id);
CREATE INDEX idx_orders_product_id ON orders(product_id);
CREATE INDEX idx_orders_created_at ON orders(created_at);

-- ============================================================================
-- 4. AGENT LOGS TABLE
-- ============================================================================
-- Stores all agent actions for visibility and debugging
CREATE TABLE agent_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  agent_name VARCHAR(100) NOT NULL,
  -- 'price_ninja' or 'client_recovery'
  action_type VARCHAR(100) NOT NULL,
  -- Examples: 'price_alert', 'email_sent', 'user_flagged', 'comparison_run'
  user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  product_id UUID REFERENCES products(id) ON DELETE SET NULL,
  message TEXT,
  -- JSON data for additional context
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMP DEFAULT NOW()
);

-- Indexes for querying logs
CREATE INDEX idx_agent_logs_agent_name ON agent_logs(agent_name);
CREATE INDEX idx_agent_logs_action_type ON agent_logs(action_type);
CREATE INDEX idx_agent_logs_user_id ON agent_logs(user_id);
CREATE INDEX idx_agent_logs_created_at ON agent_logs(created_at);

-- ============================================================================
-- 5. COMPETITOR MOCK DATA TABLE
-- ============================================================================
-- For Price Ninja agent - stores simulated competitor data
CREATE TABLE competitor_products (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  competitor_name VARCHAR(100) NOT NULL,
  -- e.g., 'FashionHub', 'StyleWear', 'UrbanClothing'
  product_name VARCHAR(255) NOT NULL,
  category VARCHAR(100),
  price DECIMAL(10, 3) NOT NULL,
  url VARCHAR(500),
  last_checked TIMESTAMP DEFAULT NOW(),
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_competitor_products_category ON competitor_products(category);
CREATE INDEX idx_competitor_products_competitor ON competitor_products(competitor_name);

-- ============================================================================
-- 6. DISCOUNT CODES TABLE
-- ============================================================================
-- For Client Recovery Agent
CREATE TABLE discount_codes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  code VARCHAR(50) UNIQUE NOT NULL,
  discount_percent INTEGER NOT NULL,
  valid_from TIMESTAMP NOT NULL,
  valid_until TIMESTAMP NOT NULL,
  max_uses INTEGER DEFAULT -1,
  -- -1 = unlimited
  used_count INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_discount_codes_code ON discount_codes(code);
CREATE INDEX idx_discount_codes_valid_until ON discount_codes(valid_until);

-- ============================================================================
-- 7. INACTIVITY CONFIGURATION TABLE
-- ============================================================================
-- Configurable settings for agents
CREATE TABLE agent_config (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  agent_name VARCHAR(100) UNIQUE NOT NULL,
  config_key VARCHAR(255),
  config_value VARCHAR(255),
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Example initial configs:
INSERT INTO agent_config (agent_name, config_key, config_value) VALUES
('client_recovery', 'inactivity_days', '30'),
('client_recovery', 'discount_percent', '10'),
('price_ninja', 'price_difference_threshold', '15');

-- ============================================================================
-- ROW LEVEL SECURITY (Optional - for production)
-- ============================================================================
-- Enable RLS on sensitive tables
-- ALTER TABLE users ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE agent_logs ENABLE ROW LEVEL SECURITY;

-- ============================================================================
-- SAMPLE DATA
-- ============================================================================

-- Admin user (password will be managed by Supabase Auth)
INSERT INTO users (email, full_name, role) VALUES
('admin@tutech.tn', 'Admin User', 'admin'),
('customer1@example.com', 'Ahmed Ben Ali', 'customer'),
('customer2@example.com', 'Fatima Khalil', 'customer');

-- Sample products
INSERT INTO products (name, category, price, description, stock_quantity) VALUES
('Classic White T-Shirt', 't-shirt', 45.990, 'Comfortable and classic white t-shirt for everyday wear', 50),
('Blue Denim Jeans', 'jeans', 129.990, 'Premium blue denim with perfect fit', 30),
('Leather Jacket', 'jacket', 349.990, 'Stylish black leather jacket', 15),
('Summer Dress', 'dress', 89.990, 'Light and breezy summer dress', 25),
('Casual Sneakers', 'shoes', 99.990, 'Comfortable casual sneakers for all occasions', 40),
('Cotton Polo Shirt', 't-shirt', 65.990, 'Professional cotton polo shirt', 35);

-- Competitor data (mock)
INSERT INTO competitor_products (competitor_name, product_name, category, price, url) VALUES
('FashionHub', 'Classic White T-Shirt', 't-shirt', 39.990, 'https://fashionhub.tn/product/123'),
('StyleWear', 'Blue Denim Jeans', 'jeans', 109.990, 'https://stylewear.tn/product/456'),
('UrbanClothing', 'Leather Jacket', 'jacket', 289.990, 'https://urbanclothing.tn/product/789'),
('FashionHub', 'Summer Dress', 'dress', 79.990, 'https://fashionhub.tn/product/234'),
('StyleWear', 'Cotton Polo Shirt', 't-shirt', 54.990, 'https://stylewear.tn/product/567');

-- Sample orders (with varying dates for testing inactivity)
INSERT INTO orders (user_id, product_id, quantity, total_price, status, created_at) VALUES
((SELECT id FROM users WHERE email = 'customer1@example.com'), 
 (SELECT id FROM products WHERE name = 'Classic White T-Shirt'), 
 2, 91.980, 'delivered', NOW() - INTERVAL '60 days'),
((SELECT id FROM users WHERE email = 'customer1@example.com'), 
 (SELECT id FROM products WHERE name = 'Blue Denim Jeans'), 
 1, 129.990, 'delivered', NOW() - INTERVAL '35 days');

-- Initial discount code for recovery agent
INSERT INTO discount_codes (code, discount_percent, valid_from, valid_until, max_uses) VALUES
('COMEBACK10', 10, NOW(), NOW() + INTERVAL '30 days', -1);
