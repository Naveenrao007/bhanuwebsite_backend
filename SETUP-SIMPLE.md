# 🚀 Simple Setup - One Port (5000)

## Why One Port?

**Before (Microservices):**
- API Gateway: Port 5000
- User Service: Port 5001
- Product Service: Port 5002
- Cart Service: Port 5003
- Order Service: Port 5004
- Payment Service: Port 5005

**Now (Unified):**
- **Everything: Port 5000** ✅

## Benefits

✅ **Simpler** - One port to remember  
✅ **Easier** - No proxy complexity  
✅ **Faster** - Direct routes, no network overhead  
✅ **Better for development** - Easier debugging  

## Quick Start

### 1. Install dependencies:
```bash
cd backend
npm install
```

### 2. Set up database:
```bash
# Create .env file
PORT=5000
DATABASE_URL=postgresql://postgres:Naveen@1234@localhost:5432/bhanuwebsite
JWT_SECRET=your-secret-key-change-in-production
REDIS_HOST=localhost
REDIS_PORT=6379
```

### 3. Run Prisma migrations:
```bash
npx prisma generate
npx prisma migrate dev --name init
```

### 4. Start server:
```bash
npm run dev
```

**That's it!** Server runs on **http://localhost:5000**

## All Endpoints

Everything is on port 5000:

- `POST http://localhost:5000/api/auth/register`
- `POST http://localhost:5000/api/auth/login`
- `GET http://localhost:5000/api/users/me`
- `GET http://localhost:5000/api/products`
- `GET http://localhost:5000/api/products/:id`
- `GET http://localhost:5000/api/categories`
- `GET http://localhost:5000/api/brands`
- `GET http://localhost:5000/api/cart`
- `POST http://localhost:5000/api/cart`
- `PUT http://localhost:5000/api/cart/:itemId`
- `DELETE http://localhost:5000/api/cart/:itemId`
- `GET http://localhost:5000/api/orders`
- `POST http://localhost:5000/api/orders`
- `GET http://localhost:5000/api/orders/:id`
- `POST http://localhost:5000/api/payments/process`
- `GET http://localhost:5000/api/payments/:id`

## Frontend Configuration

Update `frontend/src/services/api.ts`:
```typescript
const API_BASE_URL = 'http://localhost:5000';
```

That's all you need! 🎉

