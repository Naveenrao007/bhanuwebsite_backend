-- =====================================================
-- BhanuWebsite Shopping Platform Database Schema
-- =====================================================
-- This script creates all tables, procedures, and functions
-- for the shopping website
-- =====================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- =====================================================
-- TABLES
-- =====================================================

-- Users Table
CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    first_name VARCHAR(100),
    last_name VARCHAR(100),
    phone VARCHAR(20),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Categories Table
CREATE TABLE IF NOT EXISTS categories (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    slug VARCHAR(100) UNIQUE NOT NULL,
    parent_id INTEGER REFERENCES categories(id) ON DELETE SET NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Brands Table
CREATE TABLE IF NOT EXISTS brands (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) UNIQUE NOT NULL,
    logo_url VARCHAR(500),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Products Table
CREATE TABLE IF NOT EXISTS products (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    price DECIMAL(10, 2) NOT NULL,
    category_id INTEGER NOT NULL REFERENCES categories(id) ON DELETE RESTRICT,
    brand_id INTEGER REFERENCES brands(id) ON DELETE SET NULL,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Product Variants Table
CREATE TABLE IF NOT EXISTS product_variants (
    id SERIAL PRIMARY KEY,
    product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    size VARCHAR(50) NOT NULL,
    color VARCHAR(50) NOT NULL,
    sku VARCHAR(100) UNIQUE NOT NULL,
    stock_quantity INTEGER DEFAULT 0 CHECK (stock_quantity >= 0),
    price_modifier DECIMAL(10, 2) DEFAULT 0,
    images TEXT[] DEFAULT ARRAY[]::TEXT[],
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Orders Table (payment_id will be added after payments table is created)
CREATE TABLE IF NOT EXISTS orders (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    total_amount DECIMAL(10, 2) NOT NULL CHECK (total_amount >= 0),
    status VARCHAR(50) DEFAULT 'pending' CHECK (status IN ('pending', 'processing', 'shipped', 'delivered', 'cancelled')),
    payment_id INTEGER,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Order Items Table
CREATE TABLE IF NOT EXISTS order_items (
    id SERIAL PRIMARY KEY,
    order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE RESTRICT,
    variant_id INTEGER REFERENCES product_variants(id) ON DELETE SET NULL,
    quantity INTEGER NOT NULL CHECK (quantity > 0),
    price DECIMAL(10, 2) NOT NULL CHECK (price >= 0),
    product_name VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Shipping Addresses Table
CREATE TABLE IF NOT EXISTS shipping_addresses (
    id SERIAL PRIMARY KEY,
    order_id INTEGER UNIQUE NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    street VARCHAR(255) NOT NULL,
    city VARCHAR(100) NOT NULL,
    state VARCHAR(100) NOT NULL,
    zip_code VARCHAR(20) NOT NULL,
    country VARCHAR(100) NOT NULL DEFAULT 'India',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Payments Table
CREATE TABLE IF NOT EXISTS payments (
    id SERIAL PRIMARY KEY,
    order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE RESTRICT,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    amount DECIMAL(10, 2) NOT NULL CHECK (amount >= 0),
    currency VARCHAR(3) DEFAULT 'USD',
    payment_method VARCHAR(50) NOT NULL,
    status VARCHAR(50) DEFAULT 'pending' CHECK (status IN ('pending', 'processing', 'completed', 'failed', 'refunded')),
    transaction_id VARCHAR(255),
    stripe_payment_intent_id VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Add foreign key constraint for orders.payment_id (after payments table is created)
ALTER TABLE orders 
ADD CONSTRAINT fk_orders_payment 
FOREIGN KEY (payment_id) REFERENCES payments(id) ON DELETE SET NULL;

-- =====================================================
-- INDEXES
-- =====================================================

-- Users indexes
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_created_at ON users(created_at);

-- Categories indexes
CREATE INDEX IF NOT EXISTS idx_categories_slug ON categories(slug);
CREATE INDEX IF NOT EXISTS idx_categories_parent_id ON categories(parent_id);

-- Products indexes
CREATE INDEX IF NOT EXISTS idx_products_category_id ON products(category_id);
CREATE INDEX IF NOT EXISTS idx_products_brand_id ON products(brand_id);
CREATE INDEX IF NOT EXISTS idx_products_is_active ON products(is_active);
CREATE INDEX IF NOT EXISTS idx_products_created_at ON products(created_at);
CREATE INDEX IF NOT EXISTS idx_products_name ON products(name);

-- Product Variants indexes
CREATE INDEX IF NOT EXISTS idx_product_variants_product_id ON product_variants(product_id);
CREATE INDEX IF NOT EXISTS idx_product_variants_sku ON product_variants(sku);
CREATE INDEX IF NOT EXISTS idx_product_variants_stock ON product_variants(stock_quantity);

-- Orders indexes
CREATE INDEX IF NOT EXISTS idx_orders_user_id ON orders(user_id);
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);
CREATE INDEX IF NOT EXISTS idx_orders_created_at ON orders(created_at);
CREATE INDEX IF NOT EXISTS idx_orders_payment_id ON orders(payment_id);

-- Order Items indexes
CREATE INDEX IF NOT EXISTS idx_order_items_order_id ON order_items(order_id);
CREATE INDEX IF NOT EXISTS idx_order_items_product_id ON order_items(product_id);

-- Payments indexes
CREATE INDEX IF NOT EXISTS idx_payments_order_id ON payments(order_id);
CREATE INDEX IF NOT EXISTS idx_payments_user_id ON payments(user_id);
CREATE INDEX IF NOT EXISTS idx_payments_status ON payments(status);
CREATE INDEX IF NOT EXISTS idx_payments_transaction_id ON payments(transaction_id);

-- =====================================================
-- FUNCTIONS
-- =====================================================

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Function to calculate order total
CREATE OR REPLACE FUNCTION calculate_order_total(p_order_id INTEGER)
RETURNS DECIMAL(10, 2) AS $$
DECLARE
    v_total DECIMAL(10, 2);
BEGIN
    SELECT COALESCE(SUM(price * quantity), 0)
    INTO v_total
    FROM order_items
    WHERE order_id = p_order_id;
    
    RETURN v_total;
END;
$$ LANGUAGE plpgsql;

-- Function to check product stock availability
CREATE OR REPLACE FUNCTION check_product_stock(
    p_variant_id INTEGER,
    p_quantity INTEGER
)
RETURNS BOOLEAN AS $$
DECLARE
    v_available_stock INTEGER;
BEGIN
    SELECT stock_quantity
    INTO v_available_stock
    FROM product_variants
    WHERE id = p_variant_id;
    
    IF v_available_stock IS NULL THEN
        RETURN FALSE;
    END IF;
    
    RETURN v_available_stock >= p_quantity;
END;
$$ LANGUAGE plpgsql;

-- Function to get product price (base price + variant modifier)
CREATE OR REPLACE FUNCTION get_product_price(
    p_product_id INTEGER,
    p_variant_id INTEGER DEFAULT NULL
)
RETURNS DECIMAL(10, 2) AS $$
DECLARE
    v_base_price DECIMAL(10, 2);
    v_price_modifier DECIMAL(10, 2) := 0;
BEGIN
    -- Get base product price
    SELECT price INTO v_base_price
    FROM products
    WHERE id = p_product_id;
    
    IF v_base_price IS NULL THEN
        RETURN 0;
    END IF;
    
    -- Get variant price modifier if variant_id is provided
    IF p_variant_id IS NOT NULL THEN
        SELECT COALESCE(price_modifier, 0) INTO v_price_modifier
        FROM product_variants
        WHERE id = p_variant_id;
    END IF;
    
    RETURN v_base_price + v_price_modifier;
END;
$$ LANGUAGE plpgsql;

-- Function to get user order statistics
CREATE OR REPLACE FUNCTION get_user_order_stats(p_user_id INTEGER)
RETURNS TABLE(
    total_orders BIGINT,
    total_spent DECIMAL(10, 2),
    average_order_value DECIMAL(10, 2),
    last_order_date TIMESTAMP
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        COUNT(*)::BIGINT as total_orders,
        COALESCE(SUM(total_amount), 0) as total_spent,
        COALESCE(AVG(total_amount), 0) as average_order_value,
        MAX(created_at) as last_order_date
    FROM orders
    WHERE user_id = p_user_id;
END;
$$ LANGUAGE plpgsql;

-- Function to search products
CREATE OR REPLACE FUNCTION search_products(
    p_search_term VARCHAR DEFAULT NULL,
    p_category_id INTEGER DEFAULT NULL,
    p_brand_id INTEGER DEFAULT NULL,
    p_min_price DECIMAL DEFAULT NULL,
    p_max_price DECIMAL DEFAULT NULL,
    p_limit INTEGER DEFAULT 50,
    p_offset INTEGER DEFAULT 0
)
RETURNS TABLE(
    id INTEGER,
    name VARCHAR,
    description TEXT,
    price DECIMAL(10, 2),
    category_name VARCHAR,
    brand_name VARCHAR,
    is_active BOOLEAN
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        p.id,
        p.name,
        p.description,
        p.price,
        c.name as category_name,
        b.name as brand_name,
        p.is_active
    FROM products p
    JOIN categories c ON p.category_id = c.id
    LEFT JOIN brands b ON p.brand_id = b.id
    WHERE 
        (p_search_term IS NULL OR 
         p.name ILIKE '%' || p_search_term || '%' OR 
         p.description ILIKE '%' || p_search_term || '%')
        AND (p_category_id IS NULL OR p.category_id = p_category_id)
        AND (p_brand_id IS NULL OR p.brand_id = p_brand_id)
        AND (p_min_price IS NULL OR p.price >= p_min_price)
        AND (p_max_price IS NULL OR p.price <= p_max_price)
        AND p.is_active = TRUE
    ORDER BY p.created_at DESC
    LIMIT p_limit
    OFFSET p_offset;
END;
$$ LANGUAGE plpgsql;

-- =====================================================
-- TRIGGERS
-- =====================================================

-- Trigger to update updated_at for users
CREATE TRIGGER update_users_updated_at
    BEFORE UPDATE ON users
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- Trigger to update updated_at for products
CREATE TRIGGER update_products_updated_at
    BEFORE UPDATE ON products
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- Trigger to update updated_at for orders
CREATE TRIGGER update_orders_updated_at
    BEFORE UPDATE ON orders
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- Trigger to update updated_at for payments
CREATE TRIGGER update_payments_updated_at
    BEFORE UPDATE ON payments
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- =====================================================
-- STORED PROCEDURES
-- =====================================================

-- Procedure to create a new order
CREATE OR REPLACE PROCEDURE create_order(
    p_user_id INTEGER,
    p_shipping_street VARCHAR,
    p_shipping_city VARCHAR,
    p_shipping_state VARCHAR,
    p_shipping_zip_code VARCHAR,
    OUT p_order_id INTEGER,
    p_shipping_country VARCHAR DEFAULT 'India'
)
LANGUAGE plpgsql
AS $$
DECLARE
    v_order_id INTEGER;
BEGIN
    -- Create order with initial status
    INSERT INTO orders (user_id, total_amount, status)
    VALUES (p_user_id, 0, 'pending')
    RETURNING id INTO v_order_id;
    
    -- Create shipping address
    INSERT INTO shipping_addresses (
        order_id, street, city, state, zip_code, country
    )
    VALUES (
        v_order_id, p_shipping_street, p_shipping_city, 
        p_shipping_state, p_shipping_zip_code, p_shipping_country
    );
    
    p_order_id := v_order_id;
END;
$$;

-- Procedure to add item to order
CREATE OR REPLACE PROCEDURE add_order_item(
    p_order_id INTEGER,
    p_product_id INTEGER,
    p_quantity INTEGER,
    OUT p_item_id INTEGER,
    p_variant_id INTEGER DEFAULT NULL
)
LANGUAGE plpgsql
AS $$
DECLARE
    v_product_name VARCHAR(255);
    v_item_price DECIMAL(10, 2);
    v_stock_available BOOLEAN;
BEGIN
    -- Check stock availability if variant is provided
    IF p_variant_id IS NOT NULL THEN
        SELECT check_product_stock(p_variant_id, p_quantity) INTO v_stock_available;
        IF NOT v_stock_available THEN
            RAISE EXCEPTION 'Insufficient stock for variant %', p_variant_id;
        END IF;
    END IF;
    
    -- Get product name and price
    SELECT name INTO v_product_name FROM products WHERE id = p_product_id;
    SELECT get_product_price(p_product_id, p_variant_id) INTO v_item_price;
    
    -- Insert order item
    INSERT INTO order_items (
        order_id, product_id, variant_id, quantity, price, product_name
    )
    VALUES (
        p_order_id, p_product_id, p_variant_id, p_quantity, v_item_price, v_product_name
    )
    RETURNING id INTO p_item_id;
    
    -- Update order total
    UPDATE orders
    SET total_amount = calculate_order_total(p_order_id)
    WHERE id = p_order_id;
    
    -- Update stock if variant is provided
    IF p_variant_id IS NOT NULL THEN
        UPDATE product_variants
        SET stock_quantity = stock_quantity - p_quantity
        WHERE id = p_variant_id;
    END IF;
END;
$$;

-- Procedure to update order status
CREATE OR REPLACE PROCEDURE update_order_status(
    p_order_id INTEGER,
    p_status VARCHAR
)
LANGUAGE plpgsql
AS $$
BEGIN
    IF p_status NOT IN ('pending', 'processing', 'shipped', 'delivered', 'cancelled') THEN
        RAISE EXCEPTION 'Invalid order status: %', p_status;
    END IF;
    
    UPDATE orders
    SET status = p_status, updated_at = CURRENT_TIMESTAMP
    WHERE id = p_order_id;
END;
$$;

-- Procedure to process payment
CREATE OR REPLACE PROCEDURE process_payment(
    p_order_id INTEGER,
    p_user_id INTEGER,
    p_amount DECIMAL,
    p_payment_method VARCHAR,
    p_transaction_id VARCHAR,
    p_stripe_payment_intent_id VARCHAR,
    OUT p_payment_id INTEGER
)
LANGUAGE plpgsql
AS $$
DECLARE
    v_order_total DECIMAL(10, 2);
    v_order_status VARCHAR;
BEGIN
    -- Get order total and status
    SELECT total_amount, status INTO v_order_total, v_order_status
    FROM orders
    WHERE id = p_order_id;
    
    -- Validate order exists and is pending
    IF v_order_total IS NULL THEN
        RAISE EXCEPTION 'Order not found: %', p_order_id;
    END IF;
    
    IF v_order_status != 'pending' THEN
        RAISE EXCEPTION 'Order is not in pending status: %', v_order_status;
    END IF;
    
    -- Validate amount matches order total
    IF p_amount != v_order_total THEN
        RAISE EXCEPTION 'Payment amount % does not match order total %', p_amount, v_order_total;
    END IF;
    
    -- Create payment record (handle NULL values)
    INSERT INTO payments (
        order_id, user_id, amount, payment_method, 
        status, transaction_id, stripe_payment_intent_id
    )
    VALUES (
        p_order_id, p_user_id, p_amount, p_payment_method,
        'processing', NULLIF(p_transaction_id, ''), NULLIF(p_stripe_payment_intent_id, '')
    )
    RETURNING id INTO p_payment_id;
    
    -- Link payment to order
    UPDATE orders
    SET payment_id = p_payment_id
    WHERE id = p_order_id;
END;
$$;

-- Procedure to complete payment
CREATE OR REPLACE PROCEDURE complete_payment(
    p_payment_id INTEGER,
    p_transaction_id VARCHAR
)
LANGUAGE plpgsql
AS $$
DECLARE
    v_order_id INTEGER;
BEGIN
    -- Update payment status
    UPDATE payments
    SET 
        status = 'completed',
        transaction_id = COALESCE(p_transaction_id, transaction_id),
        updated_at = CURRENT_TIMESTAMP
    WHERE id = p_payment_id
    RETURNING order_id INTO v_order_id;
    
    -- Update order status to processing
    IF v_order_id IS NOT NULL THEN
        CALL update_order_status(v_order_id, 'processing');
    END IF;
END;
$$;

-- Procedure to get low stock products
CREATE OR REPLACE PROCEDURE get_low_stock_products(
    p_threshold INTEGER DEFAULT 10
)
LANGUAGE plpgsql
AS $$
BEGIN
    SELECT 
        p.id as product_id,
        p.name as product_name,
        pv.id as variant_id,
        pv.size,
        pv.color,
        pv.sku,
        pv.stock_quantity
    FROM products p
    JOIN product_variants pv ON p.id = pv.product_id
    WHERE pv.stock_quantity <= p_threshold
      AND p.is_active = TRUE
    ORDER BY pv.stock_quantity ASC;
END;
$$;

-- =====================================================
-- VIEWS
-- =====================================================

-- View for product details with category and brand
CREATE OR REPLACE VIEW product_details AS
SELECT 
    p.id,
    p.name,
    p.description,
    p.price,
    p.is_active,
    c.name as category_name,
    c.slug as category_slug,
    b.name as brand_name,
    b.logo_url as brand_logo,
    COUNT(pv.id) as variant_count,
    SUM(pv.stock_quantity) as total_stock,
    p.created_at,
    p.updated_at
FROM products p
JOIN categories c ON p.category_id = c.id
LEFT JOIN brands b ON p.brand_id = b.id
LEFT JOIN product_variants pv ON p.id = pv.product_id
GROUP BY p.id, p.name, p.description, p.price, p.is_active, 
         c.name, c.slug, b.name, b.logo_url, p.created_at, p.updated_at;

-- View for order summary
CREATE OR REPLACE VIEW order_summary AS
SELECT 
    o.id as order_id,
    o.user_id,
    u.email as user_email,
    u.first_name || ' ' || u.last_name as user_name,
    o.total_amount,
    o.status as order_status,
    o.payment_id,
    p.status as payment_status,
    COUNT(oi.id) as item_count,
    o.created_at,
    o.updated_at
FROM orders o
JOIN users u ON o.user_id = u.id
LEFT JOIN payments p ON o.payment_id = p.id
LEFT JOIN order_items oi ON o.id = oi.order_id
GROUP BY o.id, o.user_id, u.email, u.first_name, u.last_name, 
         o.total_amount, o.status, o.payment_id, p.status, 
         o.created_at, o.updated_at;

-- =====================================================
-- INITIAL DATA (Optional - Sample Categories)
-- =====================================================

-- Insert sample categories
INSERT INTO categories (name, slug) VALUES
    ('Men', 'men'),
    ('Women', 'women'),
    ('Kids', 'kids'),
    ('Accessories', 'accessories')
ON CONFLICT (slug) DO NOTHING;

-- Insert subcategories
INSERT INTO categories (name, slug, parent_id) VALUES
    ('Shirts', 'men-shirts', (SELECT id FROM categories WHERE slug = 'men')),
    ('Pants', 'men-pants', (SELECT id FROM categories WHERE slug = 'men')),
    ('T-Shirts', 'men-tshirts', (SELECT id FROM categories WHERE slug = 'men')),
    ('Dresses', 'women-dresses', (SELECT id FROM categories WHERE slug = 'women')),
    ('Tops', 'women-tops', (SELECT id FROM categories WHERE slug = 'women')),
    ('Jeans', 'women-jeans', (SELECT id FROM categories WHERE slug = 'women'))
ON CONFLICT (slug) DO NOTHING;

-- =====================================================
-- GRANTS (if needed for specific users)
-- =====================================================

-- Grant necessary permissions (adjust as needed)
-- GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO your_user;
-- GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO your_user;

-- =====================================================
-- END OF SCHEMA
-- =====================================================

