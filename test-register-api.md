# Register API Configuration Check

## API Flow

1. **Frontend** → `POST http://localhost:5000/api/auth/register`
2. **API Gateway** (Port 5000) → Proxies to User Service
3. **User Service** (Port 5001) → Handles registration

## Current Configuration

### ✅ API Gateway (`backend/api-gateway/src/server.ts`)
- **Route**: `/api/auth` → Proxies to `http://localhost:5001`
- **Auth Middleware**: Skips authentication for `/api/auth/register` ✅
- **CORS**: Enabled ✅

### ✅ User Service (`backend/user-service/src/server.ts`)
- **Endpoint**: `POST /api/auth/register`
- **Required Fields**: `email`, `password`
- **Optional Fields**: `firstName`, `lastName`, `phone`
- **Response**: Returns `user` object and `token`

### ✅ Frontend (`frontend/src/services/authService.ts`)
- **Calls**: `POST /api/auth/register`
- **Saves Token**: Automatically saves token to localStorage

## Potential Issues Found

### Issue 1: Authentication Middleware Order
The auth middleware is applied BEFORE the proxy routes. This should work, but let's verify the path matching.

### Issue 2: Path Matching
The middleware checks `req.path.startsWith('/api/auth/register')` - this should work correctly.

## Testing the API

### Test 1: Direct User Service Test
```powershell
curl -X POST http://localhost:5001/api/auth/register `
  -H "Content-Type: application/json" `
  -d '{\"email\":\"test@example.com\",\"password\":\"test123\"}'
```

### Test 2: Through API Gateway
```powershell
curl -X POST http://localhost:5000/api/auth/register `
  -H "Content-Type: application/json" `
  -d '{\"email\":\"test@example.com\",\"password\":\"test123\"}'
```

## Expected Response

```json
{
  "message": "User registered successfully",
  "user": {
    "id": "1",
    "email": "test@example.com",
    "firstName": null,
    "lastName": null
  },
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

## Common Errors

1. **ERR_CONNECTION_REFUSED** - Backend services not running
2. **409 Conflict** - User already exists
3. **400 Bad Request** - Missing email or password
4. **500 Internal Server Error** - Database connection issue

