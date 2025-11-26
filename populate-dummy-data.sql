-- Populate Dummy Data for BhanuWebsite
-- This script adds sample categories, brands, products, and variants

-- Insert Brands
INSERT INTO brands (name, logo_url) VALUES
    ('Nike', 'https://logos-world.net/wp-content/uploads/2020/04/Nike-Logo.png'),
    ('Adidas', 'https://logos-world.net/wp-content/uploads/2020/04/Adidas-Logo.png'),
    ('Puma', 'https://logos-world.net/wp-content/uploads/2020/04/Puma-Logo.png'),
    ('Zara', 'https://logos-world.net/wp-content/uploads/2020/04/Zara-Logo.png'),
    ('H&M', 'https://logos-world.net/wp-content/uploads/2020/04/HM-Logo.png'),
    ('Levi''s', 'https://logos-world.net/wp-content/uploads/2020/04/Levis-Logo.png'),
    ('Gucci', 'https://logos-world.net/wp-content/uploads/2020/04/Gucci-Logo.png'),
    ('Calvin Klein', 'https://logos-world.net/wp-content/uploads/2020/04/Calvin-Klein-Logo.png')
ON CONFLICT (name) DO NOTHING;

-- Get category IDs (assuming they exist from initial setup)
DO $$
DECLARE
    men_id INTEGER;
    women_id INTEGER;
    kids_id INTEGER;
    men_shirts_id INTEGER;
    men_pants_id INTEGER;
    men_tshirts_id INTEGER;
    women_dresses_id INTEGER;
    women_tops_id INTEGER;
    women_jeans_id INTEGER;
    nike_id INTEGER;
    adidas_id INTEGER;
    puma_id INTEGER;
    zara_id INTEGER;
    hm_id INTEGER;
    levis_id INTEGER;
    gucci_id INTEGER;
    ck_id INTEGER;
BEGIN
    -- Get category IDs
    SELECT id INTO men_id FROM categories WHERE slug = 'men';
    SELECT id INTO women_id FROM categories WHERE slug = 'women';
    SELECT id INTO kids_id FROM categories WHERE slug = 'kids';
    SELECT id INTO men_shirts_id FROM categories WHERE slug = 'men-shirts';
    SELECT id INTO men_pants_id FROM categories WHERE slug = 'men-pants';
    SELECT id INTO men_tshirts_id FROM categories WHERE slug = 'men-tshirts';
    SELECT id INTO women_dresses_id FROM categories WHERE slug = 'women-dresses';
    SELECT id INTO women_tops_id FROM categories WHERE slug = 'women-tops';
    SELECT id INTO women_jeans_id FROM categories WHERE slug = 'women-jeans';
    
    -- Get brand IDs
    SELECT id INTO nike_id FROM brands WHERE name = 'Nike';
    SELECT id INTO adidas_id FROM brands WHERE name = 'Adidas';
    SELECT id INTO puma_id FROM brands WHERE name = 'Puma';
    SELECT id INTO zara_id FROM brands WHERE name = 'Zara';
    SELECT id INTO hm_id FROM brands WHERE name = 'H&M';
    SELECT id INTO levis_id FROM brands WHERE name = 'Levi''s';
    SELECT id INTO gucci_id FROM brands WHERE name = 'Gucci';
    SELECT id INTO ck_id FROM brands WHERE name = 'Calvin Klein';

    -- Men's T-Shirts
    INSERT INTO products (name, description, price, category_id, brand_id, is_active) VALUES
    ('Classic Cotton T-Shirt', 'Comfortable 100% cotton t-shirt perfect for everyday wear', 29.99, men_tshirts_id, nike_id, true),
    ('Sport Performance Tee', 'Moisture-wicking fabric for active lifestyle', 39.99, men_tshirts_id, adidas_id, true),
    ('Premium V-Neck T-Shirt', 'Soft premium cotton with modern fit', 34.99, men_tshirts_id, puma_id, true),
    ('Graphic Print T-Shirt', 'Stylish graphic design with comfortable fit', 24.99, men_tshirts_id, hm_id, true),
    ('Slim Fit T-Shirt', 'Modern slim fit design in various colors', 27.99, men_tshirts_id, ck_id, true)
    RETURNING id INTO men_tshirts_id;

    -- Men's Shirts
    INSERT INTO products (name, description, price, category_id, brand_id, is_active) VALUES
    ('Formal Dress Shirt', 'Classic formal shirt perfect for office wear', 59.99, men_shirts_id, zara_id, true),
    ('Casual Button-Down Shirt', 'Comfortable casual shirt for everyday occasions', 49.99, men_shirts_id, hm_id, true),
    ('Oxford Shirt', 'Traditional oxford fabric with button-down collar', 54.99, men_shirts_id, ck_id, true),
    ('Linen Shirt', 'Breathable linen fabric perfect for summer', 44.99, men_shirts_id, zara_id, true),
    ('Plaid Flannel Shirt', 'Warm and cozy flannel shirt', 39.99, men_shirts_id, levis_id, true)
    RETURNING id INTO men_shirts_id;

    -- Men's Pants
    INSERT INTO products (name, description, price, category_id, brand_id, is_active) VALUES
    ('Classic Jeans', 'Classic fit denim jeans', 79.99, men_pants_id, levis_id, true),
    ('Slim Fit Chinos', 'Versatile chinos perfect for casual and smart casual', 59.99, men_pants_id, ck_id, true),
    ('Cargo Pants', 'Functional cargo pants with multiple pockets', 64.99, men_pants_id, nike_id, true),
    ('Jogger Pants', 'Comfortable jogger pants for active lifestyle', 49.99, men_pants_id, adidas_id, true),
    ('Formal Trousers', 'Professional trousers for office wear', 69.99, men_pants_id, zara_id, true)
    RETURNING id INTO men_pants_id;

    -- Women's Dresses
    INSERT INTO products (name, description, price, category_id, brand_id, is_active) VALUES
    ('Summer Floral Dress', 'Beautiful floral print dress perfect for summer', 79.99, women_dresses_id, zara_id, true),
    ('Elegant Evening Dress', 'Stunning evening dress for special occasions', 129.99, women_dresses_id, gucci_id, true),
    ('Casual Midi Dress', 'Comfortable midi length dress for everyday wear', 59.99, women_dresses_id, hm_id, true),
    ('Maxi Dress', 'Flowing maxi dress in various patterns', 69.99, women_dresses_id, zara_id, true),
    ('Bodycon Dress', 'Fitted bodycon dress for night out', 89.99, women_dresses_id, hm_id, true)
    RETURNING id INTO women_dresses_id;

    -- Women's Tops
    INSERT INTO products (name, description, price, category_id, brand_id, is_active) VALUES
    ('Blouse with Ruffles', 'Elegant blouse with ruffled details', 49.99, women_tops_id, zara_id, true),
    ('Crop Top', 'Trendy crop top perfect for summer', 29.99, women_tops_id, hm_id, true),
    ('Silk Blouse', 'Luxurious silk blouse for formal occasions', 79.99, women_tops_id, gucci_id, true),
    ('Tank Top', 'Comfortable tank top for casual wear', 24.99, women_tops_id, hm_id, true),
    ('Off-Shoulder Top', 'Stylish off-shoulder top', 34.99, women_tops_id, zara_id, true)
    RETURNING id INTO women_tops_id;

    -- Women's Jeans
    INSERT INTO products (name, description, price, category_id, brand_id, is_active) VALUES
    ('Skinny Jeans', 'Classic skinny fit jeans', 69.99, women_jeans_id, levis_id, true),
    ('High-Waisted Jeans', 'Flattering high-waisted design', 74.99, women_jeans_id, levis_id, true),
    ('Boyfriend Jeans', 'Relaxed boyfriend fit jeans', 64.99, women_jeans_id, hm_id, true),
    ('Wide-Leg Jeans', 'Trendy wide-leg jeans', 79.99, women_jeans_id, zara_id, true),
    ('Distressed Jeans', 'Stylish distressed denim', 69.99, women_jeans_id, levis_id, true)
    RETURNING id INTO women_jeans_id;

END $$;

-- Insert Product Variants for Men's T-Shirts
INSERT INTO product_variants (product_id, size, color, sku, stock_quantity, price_modifier, images)
SELECT 
    p.id,
    size_val,
    color_val,
    'TSH-' || p.id || '-' || size_val || '-' || color_val,
    CASE 
        WHEN size_val = 'M' THEN 50
        WHEN size_val = 'L' THEN 75
        WHEN size_val = 'XL' THEN 40
        ELSE 30
    END,
    0,
    ARRAY['https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=500', 'https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?w=500']
FROM products p
CROSS JOIN (VALUES ('S'), ('M'), ('L'), ('XL'), ('XXL')) AS sizes(size_val)
CROSS JOIN (VALUES ('Black'), ('White'), ('Navy'), ('Gray'), ('Red')) AS colors(color_val)
WHERE p.name LIKE '%T-Shirt%' AND p.category_id IN (SELECT id FROM categories WHERE slug LIKE 'men%')
LIMIT 125;

-- Insert Product Variants for Men's Shirts
INSERT INTO product_variants (product_id, size, color, sku, stock_quantity, price_modifier, images)
SELECT 
    p.id,
    size_val,
    color_val,
    'SH-' || p.id || '-' || size_val || '-' || color_val,
    CASE 
        WHEN size_val = 'M' THEN 45
        WHEN size_val = 'L' THEN 60
        WHEN size_val = 'XL' THEN 35
        ELSE 25
    END,
    0,
    ARRAY['https://images.unsplash.com/photo-1594938291221-94c361872aba?w=500', 'https://images.unsplash.com/photo-1603252109303-2751441dd157?w=500']
FROM products p
CROSS JOIN (VALUES ('S'), ('M'), ('L'), ('XL')) AS sizes(size_val)
CROSS JOIN (VALUES ('White'), ('Blue'), ('Gray'), ('Navy')) AS colors(color_val)
WHERE p.name LIKE '%Shirt%' AND p.category_id IN (SELECT id FROM categories WHERE slug LIKE 'men%')
LIMIT 100;

-- Insert Product Variants for Men's Pants
INSERT INTO product_variants (product_id, size, color, sku, stock_quantity, price_modifier, images)
SELECT 
    p.id,
    size_val,
    color_val,
    'PANT-' || p.id || '-' || size_val || '-' || color_val,
    CASE 
        WHEN size_val = '32' THEN 40
        WHEN size_val = '34' THEN 55
        WHEN size_val = '36' THEN 50
        ELSE 30
    END,
    0,
    ARRAY['https://images.unsplash.com/photo-1542272604-787c3835535d?w=500', 'https://images.unsplash.com/photo-1473966968600-fa801b869a1a?w=500']
FROM products p
CROSS JOIN (VALUES ('30'), ('32'), ('34'), ('36'), ('38')) AS sizes(size_val)
CROSS JOIN (VALUES ('Black'), ('Navy'), ('Khaki'), ('Gray')) AS colors(color_val)
WHERE p.category_id IN (SELECT id FROM categories WHERE slug LIKE 'men-pants%')
LIMIT 100;

-- Insert Product Variants for Women's Dresses
INSERT INTO product_variants (product_id, size, color, sku, stock_quantity, price_modifier, images)
SELECT 
    p.id,
    size_val,
    color_val,
    'DRS-' || p.id || '-' || size_val || '-' || color_val,
    CASE 
        WHEN size_val = 'M' THEN 35
        WHEN size_val = 'L' THEN 40
        WHEN size_val = 'S' THEN 30
        ELSE 25
    END,
    0,
    ARRAY['https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=500', 'https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?w=500']
FROM products p
CROSS JOIN (VALUES ('XS'), ('S'), ('M'), ('L'), ('XL')) AS sizes(size_val)
CROSS JOIN (VALUES ('Black'), ('White'), ('Red'), ('Blue'), ('Pink')) AS colors(color_val)
WHERE p.category_id IN (SELECT id FROM categories WHERE slug LIKE 'women-dresses%')
LIMIT 125;

-- Insert Product Variants for Women's Tops
INSERT INTO product_variants (product_id, size, color, sku, stock_quantity, price_modifier, images)
SELECT 
    p.id,
    size_val,
    color_val,
    'TOP-' || p.id || '-' || size_val || '-' || color_val,
    CASE 
        WHEN size_val = 'M' THEN 40
        WHEN size_val = 'L' THEN 45
        ELSE 30
    END,
    0,
    ARRAY['https://images.unsplash.com/photo-1571945153237-4929e6afca5e?w=500', 'https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?w=500']
FROM products p
CROSS JOIN (VALUES ('XS'), ('S'), ('M'), ('L'), ('XL')) AS sizes(size_val)
CROSS JOIN (VALUES ('White'), ('Black'), ('Pink'), ('Blue')) AS colors(color_val)
WHERE p.category_id IN (SELECT id FROM categories WHERE slug LIKE 'women-tops%')
LIMIT 100;

-- Insert Product Variants for Women's Jeans
INSERT INTO product_variants (product_id, size, color, sku, stock_quantity, price_modifier, images)
SELECT 
    p.id,
    size_val,
    color_val,
    'JEAN-' || p.id || '-' || size_val || '-' || color_val,
    CASE 
        WHEN size_val = '28' THEN 35
        WHEN size_val = '30' THEN 50
        WHEN size_val = '32' THEN 45
        ELSE 30
    END,
    0,
    ARRAY['https://images.unsplash.com/photo-1542272604-787c3835535d?w=500', 'https://images.unsplash.com/photo-1473966968600-fa801b869a1a?w=500']
FROM products p
CROSS JOIN (VALUES ('26'), ('28'), ('30'), ('32'), ('34')) AS sizes(size_val)
CROSS JOIN (VALUES ('Blue'), ('Black'), ('Light Blue'), ('White')) AS colors(color_val)
WHERE p.category_id IN (SELECT id FROM categories WHERE slug LIKE 'women-jeans%')
LIMIT 100;

-- Summary
SELECT 
    'Products inserted: ' || COUNT(*) as summary
FROM products
UNION ALL
SELECT 
    'Product variants inserted: ' || COUNT(*) 
FROM product_variants
UNION ALL
SELECT 
    'Brands available: ' || COUNT(*) 
FROM brands;

