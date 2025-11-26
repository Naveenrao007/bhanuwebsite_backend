# How to Add Dummy Products

## Method 1: Using Node.js Script (Recommended)

### Step 1: Navigate to product-service directory
```powershell
cd backend/product-service
```

### Step 2: Run the populate script
```powershell
node ../populate-products.js
```

**Note**: Make sure you have Prisma client generated:
```powershell
npx prisma generate
```

## Method 2: Using SQL Script

### Step 1: Run the SQL script
```powershell
cd backend
$env:PGPASSWORD="Naveen@1234"
& "C:\Program Files\PostgreSQL\17\bin\psql.exe" -U postgres -h localhost -d bhanuwebsite -f "populate-dummy-data.sql"
```

## Method 3: Using Prisma Studio (Visual)

### Step 1: Open Prisma Studio
```powershell
cd backend/product-service
npx prisma studio
```

This will open a web interface at `http://localhost:5555` where you can:
- View all tables
- Add products manually
- Add variants
- Edit data visually

## Method 4: Using API Endpoints (After services are running)

### Create products via API:
```powershell
# First, you'll need to add product creation endpoints to product-service
# Then use:
curl -X POST http://localhost:5002/api/products \
  -H "Content-Type: application/json" \
  -d '{
    "name": "New Product",
    "description": "Product description",
    "price": 49.99,
    "categoryId": 1,
    "brandId": 1
  }'
```

## Quick Add Script

I've created `backend/populate-products.js` which will add:
- ✅ 15+ products across different categories
- ✅ Multiple variants (sizes and colors) for each product
- ✅ Proper stock quantities
- ✅ Brand associations
- ✅ Category associations

### To run:
```powershell
cd backend/product-service
node ../populate-products.js
```

## What Products Will Be Added

### Men's Section:
- T-Shirts (4 products)
- Shirts (2 products)
- Pants (2 products)

### Women's Section:
- Dresses (3 products)
- Tops (2 products)
- Jeans (2 products)

**Total**: ~15 products with ~100+ variants

## Verify Products Were Added

```powershell
# Using psql
$env:PGPASSWORD="Naveen@1234"
& "C:\Program Files\PostgreSQL\17\bin\psql.exe" -U postgres -h localhost -d bhanuwebsite -c "SELECT COUNT(*) FROM products;"
& "C:\Program Files\PostgreSQL\17\bin\psql.exe" -U postgres -h localhost -d bhanuwebsite -c "SELECT COUNT(*) FROM product_variants;"
```

Or check via API (when services are running):
```powershell
curl http://localhost:5002/api/products
```

