# Register API Test Guide

## Test Registration Endpoint

### Endpoint Details
- **URL:** `POST http://localhost:5000/api/auth/register`
- **Method:** POST
- **Content-Type:** `application/json`
- **Auth Required:** No

### Test Payload
```json
{
  "email": "test@gmail.com",
  "password": "test@123",
  "firstName": "test",
  "lastName": "test last name"
}
```

### Expected Success Response (201)
```json
{
  "message": "User registered successfully",
  "user": {
    "id": "1",
    "email": "test@gmail.com",
    "firstName": "test",
    "lastName": "test last name"
  },
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

### Common Errors

#### 1. "Access token required" (401)
**Cause:** API Gateway is blocking the request
**Fix:** Make sure auth routes are proxied BEFORE authentication middleware

#### 2. "User already exists" (409)
**Cause:** Email already registered
**Fix:** Use a different email or delete existing user

#### 3. "Email and password are required" (400)
**Cause:** Missing required fields
**Fix:** Ensure email and password are in the request body

#### 4. "Internal server error" (500)
**Possible causes:**
- Database connection issue
- Prisma client not generated
- Database table doesn't exist

### Postman Setup

1. **Create New Request**
   - Method: POST
   - URL: `http://localhost:5000/api/auth/register`

2. **Headers:**
   ```
   Content-Type: application/json
   ```

3. **Body (raw JSON):**
   ```json
   {
     "email": "test@gmail.com",
     "password": "test@123",
     "firstName": "test",
     "lastName": "test last name"
   }
   ```

4. **Send Request**

### Troubleshooting Steps

1. **Check if services are running:**
   ```powershell
   netstat -an | findstr ":5000 :5001"
   ```
   Should show LISTENING

2. **Test API Gateway health:**
   ```
   GET http://localhost:5000/health
   ```

3. **Test User Service directly:**
   ```
   POST http://localhost:5001/api/auth/register
   ```
   (Same body as above)

4. **Check database connection:**
   ```powershell
   $env:PGPASSWORD="Naveen@1234"
   psql -U postgres -h localhost -d bhanuwebsite -c "SELECT COUNT(*) FROM users;"
   ```

5. **Check Prisma client:**
   ```powershell
   cd backend/user-service
   npx prisma generate
   ```

### Direct Test (PowerShell)

```powershell
$body = @{
    email = "test@gmail.com"
    password = "test@123"
    firstName = "test"
    lastName = "test last name"
} | ConvertTo-Json

Invoke-RestMethod -Uri "http://localhost:5000/api/auth/register" `
    -Method POST `
    -Body $body `
    -ContentType "application/json"
```

