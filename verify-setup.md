# Local Development Setup Verification Guide

## ✅ Setup Checklist

### 1. Database Setup
- [x] PostgreSQL running on localhost:5432
- [x] Database `bhanuwebsite` created
- [x] Password: `Naveen@1234`
- [x] All tables, functions, and procedures created

### 2. Environment Files
- [x] All `.env` files created in each service directory
- [x] Frontend `.env` file created

### 3. Schema Fixes
- [x] Order service schema updated (userId, productId, variantId, paymentId to INTEGER)
- [x] Order service code updated to handle INTEGER types

### 4. Prerequisites

#### Required Services:
1. **PostgreSQL** - Running on port 5432
   - Database: `bhanuwebsite`
   - User: `postgres`
   - Password: `Naveen@1234`

2. **Redis** (Optional for Cart Service)
   - If Redis is not installed, cart service will fail to start
   - Install Redis or comment out Redis connection in cart-service
   - Default: localhost:6379

### 5. Installation Steps

```bash
# 1. Install all backend dependencies
cd backend
npm run install-all

# 2. Generate Prisma clients for services that use Prisma
cd user-service && npx prisma generate && cd ..
cd product-service && npx prisma generate && cd ..
cd order-service && npx prisma generate && cd ..
cd payment-service && npx prisma generate && cd ..

# 3. Run database migrations (if needed)
cd user-service && npx prisma migrate dev --name init && cd ..
cd product-service && npx prisma migrate dev --name init && cd ..
cd order-service && npx prisma migrate dev --name init && cd ..
cd payment-service && npx prisma migrate dev --name init && cd ..

# 4. Install frontend dependencies
cd ../frontend
npm install
```

### 6. Running the Application

#### Start Backend Services:
```bash
cd backend
npm run dev
```

This will start all services:
- API Gateway: http://localhost:5000
- User Service: http://localhost:5001
- Product Service: http://localhost:5002
- Cart Service: http://localhost:5003
- Order Service: http://localhost:5004
- Payment Service: http://localhost:5005

#### Start Frontend:
```bash
cd frontend
npm run dev
```

Frontend will run on: http://localhost:5173 (or Vite default port)

### 7. Verification Tests

#### Test Database Connection:
```bash
# Test PostgreSQL connection
psql -U postgres -h localhost -d bhanuwebsite -c "SELECT COUNT(*) FROM users;"
```

#### Test API Gateway:
```bash
curl http://localhost:5000/health
```

#### Test User Service:
```bash
curl http://localhost:5001/health
```

#### Test Product Service:
```bash
curl http://localhost:5002/health
```

### 8. Common Issues

#### Issue: Redis Connection Error (Cart Service)
**Solution**: Install Redis or modify cart-service to work without Redis temporarily

#### Issue: Prisma Client Not Generated
**Solution**: Run `npx prisma generate` in each service directory

#### Issue: Database Connection Failed
**Solution**: 
1. Verify PostgreSQL is running: `Get-Service postgresql-x64-17`
2. Check password in .env files matches: `Naveen@1234`
3. Verify database exists: `psql -U postgres -l`

#### Issue: Port Already in Use
**Solution**: Change PORT in .env file or stop the service using that port

### 9. Database Schema

All tables are in the `bhanuwebsite` database:
- users
- categories
- brands
- products
- product_variants
- orders
- order_items
- shipping_addresses
- payments

### 10. API Endpoints

All requests go through API Gateway (http://localhost:5000):

**Authentication:**
- POST `/api/auth/register` - Register user
- POST `/api/auth/login` - Login user
- GET `/api/users/me` - Get current user

**Products:**
- GET `/api/products` - List products
- GET `/api/products/:id` - Get product details
- GET `/api/categories` - List categories
- GET `/api/brands` - List brands

**Cart:**
- GET `/api/cart` - Get cart
- POST `/api/cart` - Add to cart
- PUT `/api/cart/:itemId` - Update cart item
- DELETE `/api/cart/:itemId` - Remove from cart

**Orders:**
- GET `/api/orders` - Get user orders
- POST `/api/orders` - Create order

**Payments:**
- POST `/api/payments/process` - Process payment

