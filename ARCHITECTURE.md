# 🏗️ ENTERPRISE ARCHITECTURE GUIDE

## 📋 TABLE OF CONTENTS

1. [Overview](#overview)
2. [Architecture Layers](#architecture-layers)
3. [Request Flow](#request-flow)
4. [Folder Structure](#folder-structure)
5. [RBAC System](#rbac-system)
6. [Component Details](#component-details)
7. [Usage Examples](#usage-examples)
8. [Best Practices](#best-practices)
9. [Database Transactions](#database-transactions)
10. [Error Handling](#error-handling)

---

## 🎯 OVERVIEW

This project follows **Clean Architecture** principles with clear separation of concerns:

```
HTTP Request
    ↓
Middleware (Auth, RBAC, Rate Limiting, CSRF)
    ↓
Controller (Validation, HTTP handling)
    ↓
Service (Business logic)
    ↓
Repository (Database abstraction)
    ↓
Model (Mongoose schema)
    ↓
MongoDB
```

**Benefits:**
- ✅ **Testability**: Each layer can be tested independently
- ✅ **Maintainability**: Changes isolated to specific layers
- ✅ **Scalability**: Easy to add new features
- ✅ **Flexibility**: Swap implementations without breaking others

---

## 🔄 ARCHITECTURE LAYERS

### 1. **Models** (`src/models/`)
- Database schema definitions (Mongoose)
- Validation rules
- Instance methods
- Indexes for performance
- **No business logic**

### 2. **Repositories** (`src/repositories/`)
- Database access layer
- CRUD operations
- Query abstraction
- Transaction support
- **No business logic**

### 3. **Services** (`src/services/`)
- **Business logic** (core of the application)
- Data transformation
- Third-party integrations
- Complex operations
- Transaction orchestration

### 4. **Controllers** (`src/controllers/`)
- HTTP request handling
- Input validation (using validators)
- Call service methods
- Transform responses (using DTOs)
- Send HTTP responses
- **No business logic**

### 5. **Validators** (`src/validators/`)
- Joi validation schemas
- Input sanitization
- Type checking
- Business rule validation

### 6. **DTOs** (`src/dtos/`)
- Data transformation
- Response formatting
- Sensitive field filtering
- API contract definition

### 7. **Middleware** (`src/middlewares/`)
- Authentication (JWT)
- Authorization (RBAC)
- Rate limiting
- CSRF protection
- Error handling
- Async handler

---

## 🌊 REQUEST FLOW

### Example: Create Order

```
1. HTTP Request
   POST /api/orders
   Body: { items: [...], shippingAddress: {...} }

2. Middleware Chain
   ├─ generalRateLimiter (100 req/15min)
   ├─ authMiddleware (verify JWT)
   ├─ authorize(['ORDER_CREATE']) (check permission)
   └─ asyncHandler (catch errors)

3. Controller (orderController.createOrder)
   ├─ Validate input (Joi schema)
   ├─ Call service: orderService.createOrder()
   ├─ Transform response (DTO)
   └─ Send HTTP response

4. Service (orderService.createOrder)
   ├─ Start database transaction
   ├─ Validate product stock
   ├─ Create order (via orderRepository)
   ├─ Deduct stock (via productRepository)
   ├─ Clear cart (via cartRepository)
   ├─ Commit transaction
   └─ Return order object

5. Repository (orderRepository.create)
   ├─ Execute MongoDB query
   └─ Return result

6. Response
   {
     "success": true,
     "message": "Order created successfully",
     "data": { ...orderDTO }
   }
```

---

## 📁 FOLDER STRUCTURE

```
src/
├── config/
│   └── db.js                      # MongoDB connection
│
├── models/
│   ├── User.js                    # User schema with RBAC support
│   ├── Role.js                    # Role model (RBAC)
│   ├── Permission.js              # Permission model (RBAC)
│   ├── Product.js                 # Product schema
│   ├── Order.js                   # Order schema
│   ├── Cart.js                    # Cart schema
│   └── Review.js                  # Review schema
│
├── repositories/
│   ├── BaseRepository.js          # Base CRUD operations
│   ├── UserRepository.js          # User DB operations
│   ├── OrderRepository.js         # Order DB operations
│   ├── ProductRepository.js       # Product DB operations (TODO)
│   └── CartRepository.js          # Cart DB operations (TODO)
│
├── services/
│   ├── authService.js             # Authentication & authorization
│   ├── userService.js             # User business logic (TODO)
│   ├── orderService.js            # Order business logic
│   ├── productService.js          # Product business logic
│   ├── cartService.js             # Cart business logic
│   ├── reviewService.js           # Review business logic
│   └── securityLogger.js          # Security event logging
│
├── controllers/
│   ├── userController.js          # User HTTP handlers
│   ├── orderController.js         # Order HTTP handlers
│   ├── productController.js       # Product HTTP handlers (TODO)
│   └── authController.js          # Auth HTTP handlers (TODO)
│
├── validators/
│   ├── userValidator.js           # User validation schemas
│   ├── orderValidator.js          # Order validation schemas (TODO)
│   └── productValidator.js        # Product validation schemas (TODO)
│
├── dtos/
│   ├── userDTO.js                 # User response transformers
│   ├── orderDTO.js                # Order response transformers
│   └── productDTO.js              # Product response transformers (TODO)
│
├── middlewares/
│   ├── authMiddleware.js          # JWT authentication
│   ├── rbacMiddleware.js          # Role/permission authorization
│   ├── rateLimiter.js             # Rate limiting
│   ├── csrfMiddleware.js          # CSRF protection
│   ├── asyncHandler.js            # Async error wrapper
│   └── errorHandler.js            # Global error handler
│
├── routes/
│   ├── userRoutes.js              # User endpoints
│   ├── orderRoutes.js             # Order endpoints
│   ├── productRoutes.js           # Product endpoints
│   └── authRoutes.js              # Auth endpoints
│
├── seeders/
│   └── rbacSeeder.js              # Seed roles & permissions
│
├── security/
│   └── SECURITY_HARDENING.md      # Security documentation
│
└── server.js                      # Entry point
```

---

## 🔐 RBAC SYSTEM

### Architecture

```
User ──> Roles ──> Permissions
```

**Multi-Role Support:**
- Users can have multiple roles
- Permissions are aggregated from all roles
- SUPER_ADMIN has all permissions

### Roles

| Role | Description | Permissions |
|------|-------------|-------------|
| `SUPER_ADMIN` | Full system access | ALL |
| `ADMIN` | Administrative operations | USER_MANAGE, ORDER_CREATE, ORDER_APPROVE, INVENTORY_EDIT, INVENTORY_VIEW, REPORTS_VIEW |
| `MANAGER` | Management oversight | ORDER_CREATE, ORDER_APPROVE, INVENTORY_VIEW, REPORTS_VIEW |
| `ACCOUNTANT` | Financial operations | FINANCE_VIEW, FINANCE_EDIT, REPORTS_VIEW, ORDER_CREATE |
| `SALES` | Sales operations | ORDER_CREATE, INVENTORY_VIEW, REPORTS_VIEW |
| `WAREHOUSE` | Inventory management | INVENTORY_EDIT, INVENTORY_VIEW, ORDER_CREATE |
| `EMPLOYEE` | Basic access | INVENTORY_VIEW |

### Permissions

| Permission | Resource | Action | Description |
|------------|----------|--------|-------------|
| `USER_MANAGE` | USER | MANAGE | Create, update, delete users |
| `ORDER_CREATE` | ORDER | CREATE | Create new orders |
| `ORDER_APPROVE` | ORDER | APPROVE | Approve/reject orders |
| `INVENTORY_EDIT` | INVENTORY | UPDATE | Modify inventory |
| `INVENTORY_VIEW` | INVENTORY | READ | View inventory |
| `FINANCE_VIEW` | FINANCE | READ | View financial reports |
| `FINANCE_EDIT` | FINANCE | UPDATE | Modify financial data |
| `REPORTS_VIEW` | REPORTS | READ | View analytics |

### Usage Examples

**Permission-Based Authorization:**
```javascript
const { authorize } = require('../middlewares/rbacMiddleware');

// Require ORDER_CREATE permission
router.post('/orders', 
  authMiddleware, 
  authorize(['ORDER_CREATE']), 
  orderController.createOrder
);

// Require FINANCE_VIEW OR FINANCE_EDIT permission (any)
router.get('/reports/financial', 
  authMiddleware, 
  authorize(['FINANCE_VIEW', 'FINANCE_EDIT']), 
  reportController.getFinancialReport
);
```

**Role-Based Authorization:**
```javascript
const { authorizeRole } = require('../middlewares/rbacMiddleware');

// Require MANAGER or ADMIN role
router.put('/orders/:id/approve', 
  authMiddleware, 
  authorizeRole(['MANAGER', 'ADMIN']), 
  orderController.approveOrder
);

// Require SUPER_ADMIN role (strict, no override)
router.delete('/system/reset', 
  authMiddleware, 
  authorizeRole(['SUPER_ADMIN'], { superAdminOverride: false }), 
  systemController.reset
);
```

**Combined Authorization:**
```javascript
const { authorizeRoleAndPermission } = require('../middlewares/rbacMiddleware');

// Require MANAGER role AND ORDER_APPROVE permission
router.put('/orders/:id/approve', 
  authMiddleware, 
  authorizeRoleAndPermission({
    roles: ['MANAGER', 'ADMIN'],
    permissions: ['ORDER_APPROVE']
  }), 
  orderController.approveOrder
);
```

### Seeding RBAC

```bash
# Run RBAC seeder to create roles & permissions
node src/seeders/rbacSeeder.js
```

**Output:**
```
🚀 Starting RBAC Seeder...
✅ Connected to MongoDB

📝 Seeding Permissions...
✅ Created permission: USER_MANAGE
✅ Created permission: ORDER_CREATE
...
✅ 8 permissions seeded successfully

👥 Seeding Roles...
✅ Created role: SUPER_ADMIN with 8 permissions
✅ Created role: ADMIN with 6 permissions
...
✅ Roles seeded successfully

🎉 RBAC Seeding Complete!
```

### Assigning Roles to Users

```javascript
// In userController or admin panel
const userRepository = require('../repositories/UserRepository');
const Role = require('../models/Role');

// Find role by name
const managerRole = await Role.findByName('MANAGER');

// Assign to user
await userRepository.assignRoles(userId, [managerRole._id]);
```

---

## 🔧 COMPONENT DETAILS

### **BaseRepository**

All repositories extend `BaseRepository` for common CRUD operations:

```javascript
class BaseRepository {
  findAll(filter, options)
  findOne(filter, options)
  findById(id, options)
  create(data, options)
  createMany(dataArray, options)
  updateById(id, updateData, options)
  updateOne(filter, updateData, options)
  updateMany(filter, updateData, options)
  deleteById(id, options)
  deleteOne(filter, options)
  deleteMany(filter, options)
  count(filter)
  exists(filter)
  paginate(filter, options)
  aggregate(pipeline, options)
  withTransaction(callback)
  bulkWrite(operations, options)
  distinct(field, filter)
}
```

**Example:**
```javascript
// UserRepository.js
class UserRepository extends BaseRepository {
  constructor() {
    super(User); // Pass Mongoose model
  }

  // Add custom methods
  async findByEmail(email) {
    return this.findOne({ email: email.toLowerCase() });
  }
}

module.exports = new UserRepository();
```

### **Validators (Joi)**

Input validation using Joi schemas:

```javascript
const Joi = require('joi');

const registerSchema = Joi.object({
  name: Joi.string().min(2).max(100).required(),
  email: Joi.string().email().required(),
  password: Joi.string()
    .min(8)
    .pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])/)
    .required()
    .messages({
      'string.pattern.base': 'Password must contain uppercase, lowercase, number, and special character'
    }),
  confirmPassword: Joi.string()
    .valid(Joi.ref('password'))
    .required()
}).options({ stripUnknown: true });

// Usage in controller
const { error, value } = registerSchema.validate(req.body);
if (error) {
  throw new ValidationError('Validation failed', error.details);
}
```

### **DTOs (Data Transfer Objects)**

Transform database objects into API responses:

```javascript
// userDTO.js
const toUserDTO = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  isVerified: user.isVerified,
  roles: user.roles?.map(role => ({
    id: role._id,
    name: role.name
  })),
  createdAt: user.createdAt
});

// Usage in controller
const responseData = toUserDTO(user);
res.json({ success: true, data: responseData });
```

### **AsyncHandler**

Eliminates try-catch blocks in async route handlers:

```javascript
const asyncHandler = require('../middlewares/asyncHandler');

// Without asyncHandler
router.get('/users', async (req, res, next) => {
  try {
    const users = await userRepository.findAll();
    res.json(users);
  } catch (error) {
    next(error);
  }
});

// With asyncHandler
router.get('/users', asyncHandler(async (req, res) => {
  const users = await userRepository.findAll();
  res.json(users);
}));
```

### **Error Handler**

Global error handling middleware:

```javascript
// errorHandler.js
const errorHandler = (err, req, res, next) => {
  // Handle different error types
  if (err.name === 'ValidationError') {
    // Mongoose validation error
  }
  if (err.code === 11000) {
    // MongoDB duplicate key error
  }
  if (err.name === 'JsonWebTokenError') {
    // JWT error
  }

  // Send structured response
  res.status(err.statusCode || 500).json({
    success: false,
    message: err.message,
    error: {
      code: err.code,
      details: err.details
    }
  });
};
```

**Custom Error Classes:**
```javascript
const { ValidationError, NotFoundError, AuthorizationError } = require('../middlewares/errorHandler');

// In controller or service
throw new ValidationError('Invalid email format');
throw new NotFoundError('User');
throw new AuthorizationError('You cannot view this order');
```

---

## 💡 USAGE EXAMPLES

### Complete Feature Example: User Management

**1. Model** (`src/models/User.js`)
```javascript
const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true, select: false },
  roles: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Role' }],
  isVerified: { type: Boolean, default: false }
});

// Methods
userSchema.methods.hasPermission = function(permission) {
  // Check if user has permission
};

module.exports = mongoose.model('User', userSchema);
```

**2. Repository** (`src/repositories/UserRepository.js`)
```javascript
class UserRepository extends BaseRepository {
  constructor() {
    super(User);
  }

  async findByEmail(email) {
    return this.findOne({ email: email.toLowerCase() });
  }

  async findByEmailWithRoles(email) {
    return this.model
      .findOne({ email })
      .populate({
        path: 'roles',
        populate: { path: 'permissions' }
      });
  }
}

module.exports = new UserRepository();
```

**3. Service** (`src/services/authService.js`)
```javascript
class AuthService {
  async register(userData) {
    // Check if email exists
    const existing = await userRepository.findByEmail(userData.email);
    if (existing) {
      throw new ConflictError('Email already exists');
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(userData.password, 10);

    // Create user
    const user = await userRepository.create({
      ...userData,
      password: hashedPassword
    });

    // Generate tokens
    const accessToken = this.generateAccessToken(user);
    const refreshToken = this.generateRefreshToken();

    return { user, accessToken, refreshToken };
  }

  async login(email, password, ipAddress, userAgent) {
    // Find user with password
    const user = await userRepository.findOne(
      { email },
      { select: '+password', lean: false }
    );

    if (!user) {
      throw new AuthenticationError('Invalid credentials');
    }

    // Check password
    const isValid = await bcrypt.compare(password, user.password);
    if (!isValid) {
      await user.incLoginAttempts();
      throw new AuthenticationError('Invalid credentials');
    }

    // Check if verified
    if (!user.isVerified) {
      throw new ValidationError('Please verify your email');
    }

    // Reset login attempts
    await user.resetLoginAttempts();

    // Log security event
    securityLogger.logSuccessfulLogin(user._id, user.email, ipAddress, userAgent);

    // Generate tokens
    const accessToken = this.generateAccessToken(user);
    const refreshToken = this.generateRefreshToken();

    return { user, accessToken, refreshToken };
  }
}

module.exports = new AuthService();
```

**4. Validator** (`src/validators/userValidator.js`)
```javascript
const registerSchema = Joi.object({
  name: Joi.string().min(2).max(100).required(),
  email: Joi.string().email().required(),
  password: Joi.string()
    .min(8)
    .pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])/)
    .required(),
  confirmPassword: Joi.string().valid(Joi.ref('password')).required()
});

const validateRegister = (data) => registerSchema.validate(data);
```

**5. DTO** (`src/dtos/userDTO.js`)
```javascript
const toUserDTO = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  isVerified: user.isVerified,
  roles: user.roles?.map(role => ({ id: role._id, name: role.name })),
  createdAt: user.createdAt
});

const toAuthDTO = (user, accessToken) => ({
  user: toUserDTO(user),
  accessToken
});
```

**6. Controller** (`src/controllers/userController.js`)
```javascript
exports.register = asyncHandler(async (req, res) => {
  // 1. Validate
  const { error, value } = validateRegister(req.body);
  if (error) {
    throw new ValidationError('Validation failed', error.details);
  }

  // 2. Call service
  const result = await authService.register(value);

  // 3. Set refresh token cookie
  res.cookie('refreshToken', result.refreshToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    maxAge: 7 * 24 * 60 * 60 * 1000
  });

  // 4. Transform response
  const responseData = toAuthDTO(result.user, result.accessToken);

  // 5. Send response
  res.status(201).json({
    success: true,
    message: 'User registered successfully',
    data: responseData
  });
});
```

**7. Route** (`src/routes/authRoutes.js`)
```javascript
const router = require('express').Router();
const userController = require('../controllers/userController');
const { registerRateLimiter } = require('../middlewares/rateLimiter');
const { setCsrfTokenCookie } = require('../middlewares/csrfMiddleware');

router.post('/register', 
  registerRateLimiter, 
  userController.register, 
  setCsrfTokenCookie
);

module.exports = router;
```

---

## 🔄 DATABASE TRANSACTIONS

For operations that require atomicity (all-or-nothing):

**Example: Create Order (deduct stock, create order, clear cart)**

```javascript
// orderService.js
class OrderService {
  async createOrder(userId, orderData) {
    // Use transaction
    return await orderRepository.withTransaction(async (session) => {
      // 1. Validate stock availability
      for (const item of orderData.items) {
        const product = await productRepository.findById(item.product, { session });
        
        if (product.stock < item.quantity) {
          throw new ValidationError(`Insufficient stock for ${product.name}`);
        }
      }

      // 2. Create order
      const order = await orderRepository.create(orderData, { session });

      // 3. Deduct stock
      for (const item of orderData.items) {
        await productRepository.updateById(
          item.product,
          { $inc: { stock: -item.quantity } },
          { session }
        );
      }

      // 4. Clear cart
      await cartRepository.deleteOne({ user: userId }, { session });

      return order;
    });
  }
}
```

**If any step fails, entire transaction is rolled back.**

---

## ⚠️ ERROR HANDLING

### Error Response Format

```json
{
  "success": false,
  "message": "User-friendly error message",
  "error": {
    "code": "ERROR_CODE",
    "details": {
      "field": "email",
      "message": "Email already exists"
    },
    "stack": "Error stack (dev mode only)"
  }
}
```

### Error Types & Status Codes

| Error Class | Status | Code | Description |
|-------------|--------|------|-------------|
| `ValidationError` | 400 | VALIDATION_ERROR | Invalid input |
| `AuthenticationError` | 401 | UNAUTHENTICATED | Not logged in |
| `AuthorizationError` | 403 | FORBIDDEN | Insufficient permissions |
| `NotFoundError` | 404 | NOT_FOUND | Resource not found |
| `ConflictError` | 409 | CONFLICT | Duplicate resource |
| `RateLimitError` | 429 | RATE_LIMIT_EXCEEDED | Too many requests |
| `AppError` | 500 | INTERNAL_ERROR | Server error |

### Throwing Errors

```javascript
const { 
  ValidationError, 
  NotFoundError, 
  AuthorizationError 
} = require('../middlewares/errorHandler');

// In service or controller
throw new ValidationError('Invalid email format', { field: 'email' });
throw new NotFoundError('User');
throw new AuthorizationError('You cannot delete this resource');
```

---

## ✅ BEST PRACTICES

### 1. **Controller Responsibilities**
✅ DO:
- Validate input
- Call service methods
- Transform responses (DTOs)
- Send HTTP responses

❌ DON'T:
- Contain business logic
- Directly access database
- Transform data manually

### 2. **Service Responsibilities**
✅ DO:
- Implement business logic
- Orchestrate multiple repositories
- Handle transactions
- Validate business rules

❌ DON'T:
- Handle HTTP requests/responses
- Access req/res objects

### 3. **Repository Responsibilities**
✅ DO:
- Execute database queries
- Abstract database operations
- Handle transactions

❌ DON'T:
- Contain business logic
- Validate business rules

### 4. **Security**
✅ Always use DTOs to filter sensitive fields
✅ Validate all input using Joi schemas
✅ Use async handler to catch errors
✅ Apply RBAC middleware to protected routes
✅ Use rate limiting for all auth endpoints

### 5. **Error Handling**
✅ Use custom error classes
✅ Provide user-friendly messages
✅ Log errors with context
✅ Don't expose sensitive data

### 6. **Testing**
✅ Mock repositories in service tests
✅ Mock services in controller tests
✅ Test error scenarios
✅ Test authorization separately

---

## 🚀 QUICK START

### 1. Run RBAC Seeder
```bash
node src/seeders/rbacSeeder.js
```

### 2. Create User with Role
```javascript
// In your code or seed script
const User = require('./src/models/User');
const Role = require('./src/models/Role');

const adminRole = await Role.findByName('ADMIN');
const user = await User.create({
  name: 'Admin User',
  email: 'admin@example.com',
  password: 'SecurePass123!',
  roles: [adminRole._id],
  isVerified: true
});
```

### 3. Test Protected Endpoint
```bash
# Login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@example.com","password":"SecurePass123!"}'

# Use access token
curl http://localhost:5000/api/users \
  -H "Authorization: Bearer <access_token>"
```

---

## 📝 SUMMARY

**Architecture Pattern:** Clean Architecture with Repository Pattern

**Layers:**
1. Models (Mongoose schemas)
2. Repositories (DB abstraction)
3. Services (Business logic)
4. Controllers (HTTP handling)
5. Validators (Input validation)
6. DTOs (Response transformation)
7. Middleware (Auth, RBAC, Error handling)

**Key Features:**
- ✅ Multi-role RBAC system
- ✅ Permission-based authorization
- ✅ Transaction support
- ✅ Global error handling
- ✅ Input validation (Joi)
- ✅ Response transformation (DTOs)
- ✅ Security hardening (rate limiting, CSRF, JWT)

**Ready for:**
- Production deployment
- Horizontal scaling
- Testing (unit, integration)
- Feature expansion

---

**Status:** ✅ Step 3.6 + Step 4 Complete  
**Next:** Implement remaining controllers and routes
