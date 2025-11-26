# Simple Backend - Single Port (5000)

## 🚀 Quick Start

### 1. Install dependencies:
```bash
npm install
```

### 2. Set up Prisma:
```bash
npx prisma generate
npx prisma migrate dev --name init
```

### 3. Start server:
```bash
npm run dev
```

**That's it!** Everything runs on **port 5000**.

## 📡 All Endpoints on Port 5000

- `POST http://localhost:5000/api/auth/register`
- `POST http://localhost:5000/api/auth/login`
- `GET http://localhost:5000/api/users/me`
- `GET http://localhost:5000/api/products`
- `GET http://localhost:5000/api/cart`
- `POST http://localhost:5000/api/cart`
- `GET http://localhost:5000/api/orders`
- `POST http://localhost:5000/api/orders`

**Only ONE port: 5000**

## 🔧 Configuration

Create `.env` file:
```
PORT=5000
DATABASE_URL=postgresql://postgres:password@localhost:5432/bhanuwebsite
JWT_SECRET=your-secret-key
REDIS_HOST=localhost
REDIS_PORT=6379
```

## ✅ Benefits

- ✅ One port to remember
- ✅ No proxy complexity
- ✅ Easier to debug
- ✅ Simpler deployment
- ✅ Faster development

