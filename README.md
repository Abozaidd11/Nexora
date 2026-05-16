# Nexora Commerce

Full-stack e-commerce platform with a **React/Vite frontend** and a **Node.js/Express/MongoDB backend**.

The system supports two main flows:

- Customer storefront: browse products, manage cart, checkout, view order history, submit reviews.
- Admin panel: manage products, uploads, users, orders, reviews, and analytics.

## Architecture

The backend follows a layered structure:

```
backend/src/
├── modules/              # Business logic modules
│   ├── auth/             # Register, login, refresh, logout
│   ├── users/            # Profile and user persistence
│   ├── products/         # Catalog, CRUD, inventory
│   ├── categories/       # Product categories
│   ├── cart/             # Customer cart
│   ├── orders/           # Checkout, order history, status lifecycle
│   ├── reviews/          # Product reviews
│   ├── analytics/        # Admin analytics
│   ├── rbac/             # Roles and permissions
│   ├── cache/            # Redis cache helpers
│   ├── queue/            # BullMQ queue service
│   ├── events/           # Internal event bus
│   ├── realtime/         # Socket.io gateway
│   └── health/           # Health checks
├── core/                # Reusable infrastructure
│   ├── database/        # DB connection
│   ├── middleware/      # Auth, RBAC, upload, rate limit, errors
│   ├── errors/          # Error classes
│   ├── utils/           # Utilities
│   └── security/        # Security utilities
├── config/              # Configuration
├── routes/              # Route definitions
├── app.js              # Express app setup
└── app.js              # Express app setup
```

The frontend follows a feature-based structure:

```
frontend/src/
├── app/                 # Root app shell
├── routes/              # Route guards and page routes
├── services/            # Axios API clients
├── store/               # Language and theme contexts
├── shared/              # Reusable UI components
└── features/
    ├── auth/            # Login, register, auth context
    ├── shop/            # Storefront, cart, checkout
    └── admin/           # Admin layout and pages
```

## Features

### Implemented

- **Clean Architecture**: Strict separation (Controllers → Services → Repositories → Models)
- **Authentication System**:
  - User registration with email verification
  - Secure login with bcrypt password hashing
  - JWT access tokens (15 min expiry)
  - Refresh token rotation (7 days, SHA-256 hashed)
  - Account lockout after 5 failed login attempts
  - Email verification flow
- **Error Handling**:
  - Custom error classes (BaseError, AuthError, ValidationError, NotFoundError)
  - Global error handler with environment-aware responses
  - Consistent JSON error format
- **Security**:
  - Helmet.js for HTTP headers
  - CORS configuration
  - Rate limiting for auth and general API traffic
  - httpOnly cookies for refresh tokens
  - Password strength validation
  - JWT token verification
- **Products**: Public catalog, admin CRUD, image upload, image optimization
- **Image Processing**: Uploaded product images are resized, normalized, converted to WebP, and stored under `/uploads/products`
- **Cart and Checkout**: Customer cart, stock validation, transaction-safe order creation
- **Orders**: Status lifecycle, cancellation, admin status management
- **Reviews**: Customers can review delivered products only
- **Admin Panel APIs**: Products, orders, users, reviews, analytics
- **Realtime**: Socket.io gateway for live admin dashboard events
- **Validation**: Input validation middleware and schema validation
- **Database**: MongoDB with Mongoose ODM, indexes, and transactions

## Quick Start

### Prerequisites

- Node.js 18+
- MongoDB 5.0+

### Installation

```bash
# Install backend dependencies
cd backend && npm install

# Copy environment file
cp .env.example .env

# Update .env with your MongoDB URI and secrets

# Seed roles, permissions, and categories
npm run seed

# Start development server
npm run dev
```

For the frontend:

```bash
cd frontend
npm install
npm run dev
```

### Environment Variables

```env
NODE_ENV=development
PORT=5001
MONGODB_URI=mongodb://127.0.0.1:27017/ecommerce
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_EXPIRES_IN=15m
CLIENT_URL=http://localhost:5173
API_BASE_URL=http://localhost:5001/api
```

## API Endpoints

### Authentication

| Method | Endpoint               | Description              | Auth Required |
|--------|------------------------|--------------------------|---------------|
| POST   | `/api/auth/register`   | Register new user        | No            |
| POST   | `/api/auth/login`      | Login user               | No            |
| POST   | `/api/auth/refresh`    | Refresh access token     | No (cookie)   |
| POST   | `/api/auth/logout`     | Logout user              | Yes           |
| POST   | `/api/auth/verify-email` | Verify email           | No            |

### Users

| Method | Endpoint               | Description              | Auth Required |
|--------|------------------------|--------------------------|---------------|
| GET    | `/api/users/profile`   | Get user profile         | Yes           |
| PUT    | `/api/users/profile`   | Update user profile      | Yes           |

### Products

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/api/products` | Public product listing | No |
| GET | `/api/products/search` | Search products | No |
| GET | `/api/products/:id` | Product details | No |
| POST | `/api/admin/products` | Create product | Admin |
| PUT | `/api/admin/products/:id` | Update product | Admin |
| DELETE | `/api/admin/products/:id` | Delete product | Admin |
| PATCH | `/api/admin/products/:id/toggle-status` | Hide/show product | Admin |
| POST | `/api/admin/upload` | Upload and optimize product image | Admin |

### Cart and Orders

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/api/cart` | Get customer cart | Customer |
| POST | `/api/cart/items` | Add item to cart | Customer |
| PUT | `/api/cart/items/:productId` | Update item quantity | Customer |
| DELETE | `/api/cart/items/:productId` | Remove item | Customer |
| POST | `/api/orders/checkout` | Create order from cart | Customer |
| GET | `/api/orders/my-orders` | Customer order history | Customer |
| GET | `/api/admin/orders` | Admin order list | Admin |
| PATCH | `/api/admin/orders/:id/status` | Update order status | Admin |

### Reviews and Analytics

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/api/reviews` | Review delivered product | Customer |
| GET | `/api/reviews/product/:productId` | Product reviews | No |
| GET | `/api/admin/reviews` | Admin review list | Admin |
| GET | `/api/analytics/dashboard` | Dashboard analytics | Admin |

### System

| Method | Endpoint          | Description       | Auth Required |
|--------|-------------------|-------------------|---------------|
| GET    | `/api/health`     | Health check      | No            |

## Authentication Flow

### Registration

```bash
POST /api/auth/register
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "SecurePass123",
  "confirmPassword": "SecurePass123"
}

Response:
{
  "success": true,
  "message": "User registered successfully. Please verify your email.",
  "data": {
    "user": { ... },
    "accessToken": "eyJhbGciOiJIUzI1..."
  }
}
```

### Login

```bash
POST /api/auth/login
{
  "email": "john@example.com",
  "password": "SecurePass123"
}

Response:
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": { ... },
    "accessToken": "eyJhbGciOiJIUzI1..."
  }
}
```

### Using Access Token

```bash
GET /api/users/profile
Headers:
  Authorization: Bearer eyJhbGciOiJIUzI1...
```

## Security Features

- **Password Hashing**: bcrypt with 12 salt rounds
- **JWT Tokens**: 
  - Access token: 15 minutes expiry
  - Refresh token: 7 days expiry, SHA-256 hashed in database
- **Token Rotation**: New refresh token on every refresh
- **Rate Limiting**: Separate auth and general API limiters, relaxed in development and stricter in production
- **Account Protection**: Lockout after 5 failed login attempts (2 hours)
- **httpOnly Cookies**: Refresh tokens not accessible via JavaScript
- **CORS**: Configured for specific origins
- **Helmet.js**: Security headers
- **Image Upload Protection**: Only image MIME types/extensions are accepted, max 5 MB, then optimized through Sharp

## Image Processing

Product images are uploaded through:

```text
POST /api/admin/upload
field name: image
```

The upload pipeline:

1. Multer validates file type and max size.
2. The file is kept in memory.
3. Sharp auto-rotates the image using metadata.
4. Sharp resizes it to fit inside `1200x1200` without enlarging small images.
5. Sharp converts it to WebP at quality `82`.
6. The optimized file is saved to:

```text
backend/public/uploads/products
```

The API returns a public URL:

```json
{
  "success": true,
  "data": {
    "url": "http://localhost:5001/uploads/products/filename.webp"
  }
}
```

## Backend Scripts

Run these from the `backend/` folder:

| Command | Script | Purpose |
|---------|--------|---------|
| `npm run seed` | `scripts/seed.js` | Seeds RBAC roles/permissions and default categories |
| `node scripts/createIndexes.js` | `scripts/createIndexes.js` | Creates performance indexes for orders, products, users, categories, and carts |
| `npm run cleanup:non-admin-users` | `scripts/cleanupNonAdminUsers.js` | Deletes all non-admin users while preserving admin accounts |
| `npm run reset:admin-panel-data` | `scripts/resetAdminPanelData.js` | Clears runtime admin data: non-admin users, orders, products, categories, carts, reviews, and uploaded product files |

Use cleanup/reset scripts carefully because they delete database data.

## Code Structure Principles

### Controllers (Thin Layer)
- **Only**: HTTP request/response handling
- **NO**: Business logic, database queries, validation logic
- **Example**: Parse request → call service → send response

### Services (Business Logic)
- **All** business rules and workflows
- Orchestrate repositories and utilities
- Transaction management
- **Example**: User registration flow, token generation

### Repositories (Data Access)
- **Only**: Database queries
- **NO**: Business logic
- Abstract database operations
- **Example**: findByEmail(), create(), update()

### Models (Data Structure)
- Mongoose schemas
- Database validation
- Instance methods
- **Example**: User schema with password comparison

## Error Response Format

### Success Response
```json
{
  "success": true,
  "message": "Operation successful",
  "data": { ... }
}
```

### Error Response
```json
{
  "success": false,
  "message": "Error description",
  "code": "ERROR_CODE",
  "timestamp": "2024-01-15T10:30:00.000Z",
  "details": [ ... ]  // Optional validation errors
}
```

## Testing

```bash
cd backend && npm test
```

## Course bonuses (Swagger, Postman, env, coverage)

See **[docs/BONUSES.md](docs/BONUSES.md)** for:

- **Swagger UI** at `http://localhost:5001/api/docs` (with backend running)
- **Postman / Insomnia / Apidog** collection: [docs/postman/Nexora-Commerce.postman_collection.json](docs/postman/Nexora-Commerce.postman_collection.json)
- **MongoDB / JWT** via `.env` (template: `backend/.env.example`)
- **Integration tests** including **admin image upload/image processing** and extra endpoint smoke tests

## License

ISC
