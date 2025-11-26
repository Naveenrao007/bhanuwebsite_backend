# Quick Start Guide - Single Port Setup

## 🚀 Start Everything (One Command)

```powershell
cd backend
npm run dev
```

**That's it!** This starts all services automatically.

## 📍 Frontend Configuration

**Only ONE port needed:**
```
http://localhost:5000
```

Configure in `frontend/src/services/api.ts`:
```typescript
const API_BASE_URL = 'http://localhost:5000';
```

## ✅ What Happens

When you run `npm run dev`, it starts:
1. ✅ API Gateway on port **5000** (frontend connects here)
2. ✅ User Service on port 5001 (internal)
3. ✅ Product Service on port 5002 (internal)
4. ✅ Cart Service on port 5003 (internal)
5. ✅ Order Service on port 5004 (internal)
6. ✅ Payment Service on port 5005 (internal)

**You only need to know about port 5000!**

## 🎯 Frontend Endpoints

All requests go through port 5000:

- `POST http://localhost:5000/api/auth/register`
- `POST http://localhost:5000/api/auth/login`
- `GET http://localhost:5000/api/products`
- `GET http://localhost:5000/api/categories`
- `POST http://localhost:5000/api/cart`
- `GET http://localhost:5000/api/orders`
- etc.

**All use the same base URL: `http://localhost:5000`**

## 📋 Summary

- **Start:** `npm run dev` (one command)
- **Frontend URL:** `http://localhost:5000` (one port)
- **Internal ports:** Automatic (you don't need to configure)

That's it! Simple and clean. 🎉

