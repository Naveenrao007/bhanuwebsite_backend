# Clothing Shopping Platform - Backend

Backend microservices for the clothing shopping platform built with PostgreSQL, Express.js, and Node.js.

## 🏗️ Architecture

This backend consists of multiple independent microservices:

- **API Gateway** (Port 5000) - Entry point, routes requests to services
- **User Service** (Port 5001) - Authentication, user profiles
- **Product Service** (Port 5002) - Products, categories, search
- **Cart Service** (Port 5003) - Shopping cart management
- **Order Service** (Port 5004) - Order processing and tracking
- **Payment Service** (Port 5005) - Payment processing

## 📁 Project Structure

```
backend/
├── api-gateway/          # API Gateway service
├── user-service/         # User authentication & profiles
├── product-service/      # Product catalog & search
├── cart-service/         # Shopping cart
├── order-service/        # Order management
├── payment-service/      # Payment processing
├── docker-compose.yml    # Docker orchestration
└── README.md
```

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ installed
- MongoDB (or use Docker)
- Docker & Docker Compose (optional)

### Option 1: Local Development

1. **Install dependencies:**
   ```bash
   npm run install-all
   ```

2. **Set up PostgreSQL:**
   - Install PostgreSQL locally, or
   - Use Docker: `docker run -d -p 5432:5432 -e POSTGRES_PASSWORD=postgres --name postgres postgres:15-alpine`

3. **Set up environment variables:**
   - Copy `.env.example` files in each service directory
   - Update with your PostgreSQL connection strings (format: `postgresql://user:password@localhost:5432/dbname`)

4. **Run database migrations:**
   ```bash
   cd user-service && npx prisma migrate dev
   cd ../product-service && npx prisma migrate dev
   cd ../order-service && npx prisma migrate dev
   cd ../payment-service && npx prisma migrate dev
   ```

5. **Run all services:**
   ```bash
   npm run dev
   ```

### Option 2: Docker Deployment

1. **Build and start all services:**
   ```bash
   docker-compose up --build
   ```

2. **Access API Gateway:**
   ```
   http://localhost:5000
   ```

## 🔌 API Endpoints

All requests go through the API Gateway (http://localhost:5000):

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/users/me` - Get current user profile
- `PUT /api/users/me` - Update user profile

### Products
- `GET /api/products` - List products (with filters)
- `GET /api/products/:id` - Get product details
- `GET /api/categories` - List categories
- `GET /api/brands` - List brands

### Cart
- `GET /api/cart` - Get user cart
- `POST /api/cart` - Add item to cart
- `PUT /api/cart/:itemId` - Update cart item quantity
- `DELETE /api/cart/:itemId` - Remove item from cart

### Orders
- `GET /api/orders` - Get user orders
- `POST /api/orders` - Create order
- `GET /api/orders/:id` - Get order details

### Payments
- `POST /api/payments/process` - Process payment

## 🗄️ Database

Each service uses PostgreSQL:
- **User Service**: PostgreSQL database `userdb`
- **Product Service**: PostgreSQL database `productdb`
- **Cart Service**: Redis (temporary cart data)
- **Order Service**: PostgreSQL database `orderdb`
- **Payment Service**: PostgreSQL database `paymentdb`

## 📦 Technology Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Language**: TypeScript
- **Database**: PostgreSQL (with Prisma ORM)
- **Cache**: Redis (for cart)
- **Authentication**: JWT
- **Containerization**: Docker

## 🔐 Environment Variables

Each service requires its own `.env` file. See `.env.example` in each service directory.

Common variables:
- `PORT` - Service port
- `DATABASE_URL` - PostgreSQL connection string (format: `postgresql://user:password@host:port/dbname`)
- `JWT_SECRET` - Secret key for JWT tokens
- `REDIS_HOST` - Redis host (for cart service)
- `REDIS_PORT` - Redis port

## 📝 License

ISC


