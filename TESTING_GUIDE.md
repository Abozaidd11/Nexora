# 🧪 API TESTING GUIDE

## Quick Test Commands

### 1. Health Check
```bash
curl http://localhost:5000/api/health
```

### 2. Register User
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test User",
    "email": "test@example.com",
    "password": "SecurePass123",
    "confirmPassword": "SecurePass123"
  }'
```

**Expected Response:**
```json
{
  "success": true,
  "message": "User registered successfully. Please verify your email.",
  "data": {
    "user": {
      "_id": "...",
      "name": "Test User",
      "email": "test@example.com",
      "role": "customer",
      "accountStatus": "active",
      "emailVerified": false
    },
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

### 3. Verify Email
*Copy the verification token from console logs*
```bash
curl -X POST http://localhost:5000/api/auth/verify-email \
  -H "Content-Type: application/json" \
  -d '{
    "token": "PASTE_VERIFICATION_TOKEN_FROM_CONSOLE"
  }'
```

### 4. Login
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -c cookies.txt \
  -d '{
    "email": "test@example.com",
    "password": "SecurePass123"
  }'
```

**Save the accessToken from response!**

### 5. Get Profile (Authenticated)
```bash
curl -X GET http://localhost:5000/api/users/profile \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN_HERE"
```

### 6. Update Profile
```bash
curl -X PUT http://localhost:5000/api/users/profile \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN_HERE" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Updated Name"
  }'
```

### 7. Refresh Token
```bash
curl -X POST http://localhost:5000/api/auth/refresh \
  -b cookies.txt \
  -c cookies.txt
```

### 8. Logout
```bash
curl -X POST http://localhost:5000/api/auth/logout \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN_HERE" \
  -b cookies.txt
```

---

## Error Testing

### 1. Test Rate Limiting (Login)
Run this 6 times quickly:
```bash
for i in {1..6}; do
  curl -X POST http://localhost:5000/api/auth/login \
    -H "Content-Type: application/json" \
    -d '{"email":"test@example.com","password":"wrong"}'
  echo "\n---Request $i---\n"
done
```

**Expected on 6th request:**
```json
{
  "success": false,
  "message": "Too many attempts, please try again later",
  "code": "RATE_LIMIT_EXCEEDED"
}
```

### 2. Test Invalid Credentials
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "WrongPassword"
  }'
```

### 3. Test Account Lockout
Run failed login 5 times with same email:
```bash
for i in {1..5}; do
  curl -X POST http://localhost:5000/api/auth/login \
    -H "Content-Type: application/json" \
    -d '{"email":"test@example.com","password":"wrong"}' \
    -w "\n\n"
  sleep 1
done
```

### 4. Test Validation Errors
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "A",
    "email": "invalid-email",
    "password": "short",
    "confirmPassword": "different"
  }'
```

**Expected:**
```json
{
  "success": false,
  "message": "Validation failed",
  "code": "VALIDATION_ERROR",
  "details": [
    {"field": "name", "message": "Name must be at least 2 characters"},
    {"field": "email", "message": "Valid email is required"},
    {"field": "password", "message": "Password must be at least 8 characters"},
    {"field": "confirmPassword", "message": "Passwords do not match"}
  ]
}
```

### 5. Test Unauthorized Access
```bash
curl -X GET http://localhost:5000/api/users/profile
```

**Expected:**
```json
{
  "success": false,
  "message": "No token provided",
  "code": "TOKEN_REQUIRED"
}
```

### 6. Test Invalid Token
```bash
curl -X GET http://localhost:5000/api/users/profile \
  -H "Authorization: Bearer invalid.token.here"
```

---

## Postman Collection

Import this JSON into Postman:

```json
{
  "info": {
    "name": "Enterprise E-commerce API",
    "schema": "https://schema.getpostman.com/json/collection/v2.1.0/collection.json"
  },
  "item": [
    {
      "name": "Auth",
      "item": [
        {
          "name": "Register",
          "request": {
            "method": "POST",
            "header": [{"key": "Content-Type", "value": "application/json"}],
            "body": {
              "mode": "raw",
              "raw": "{\n  \"name\": \"Test User\",\n  \"email\": \"test@example.com\",\n  \"password\": \"SecurePass123\",\n  \"confirmPassword\": \"SecurePass123\"\n}"
            },
            "url": {
              "raw": "http://localhost:5000/api/auth/register",
              "protocol": "http",
              "host": ["localhost"],
              "port": "5000",
              "path": ["api", "auth", "register"]
            }
          }
        },
        {
          "name": "Login",
          "request": {
            "method": "POST",
            "header": [{"key": "Content-Type", "value": "application/json"}],
            "body": {
              "mode": "raw",
              "raw": "{\n  \"email\": \"test@example.com\",\n  \"password\": \"SecurePass123\"\n}"
            },
            "url": {
              "raw": "http://localhost:5000/api/auth/login",
              "protocol": "http",
              "host": ["localhost"],
              "port": "5000",
              "path": ["api", "auth", "login"]
            }
          }
        }
      ]
    }
  ]
}
```

---

## Development Workflow

1. **Start MongoDB**:
   ```bash
   mongod
   ```

2. **Start Server**:
   ```bash
   npm run dev
   ```

3. **Watch Logs**: Server logs show verification tokens in development mode

4. **Test Flow**:
   - Register → Copy verification token from logs → Verify email → Login → Use access token

---

## Common Issues

### Issue: "Email not verified"
**Solution**: Check server logs for verification token and call `/api/auth/verify-email`

### Issue: "Account locked"
**Solution**: Wait 2 hours or manually update database:
```javascript
db.users.updateOne(
  {email: "test@example.com"}, 
  {$set: {loginAttempts: 0}, $unset: {lockUntil: 1}}
)
```

### Issue: "Token expired"
**Solution**: Use refresh token endpoint to get new access token

### Issue: "CORS error"
**Solution**: Check CLIENT_URL in .env matches your frontend URL
