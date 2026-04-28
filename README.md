# Enterprise E-commerce Backend

> **Stage 5.1 + 5.2**: Enterprise Backend Foundation + Authentication Core System

## 🏗️ Architecture

This is a **production-ready** Node.js + Express + MongoDB backend following **Clean Architecture** principles with strict separation of concerns.

```
src/
├── modules/              # Business logic modules
│   ├── auth/            # Authentication module
│   │   ├── controllers/ # HTTP request handlers (thin)
│   │   ├── services/    # Business logic
│   │   ├── repositories/# (Future: DB queries)
│   │   ├── validators/  # Input validation
│   │   └── dtos/        # (Future: Data transfer objects)
│   └── users/           # User management module
│       ├── controllers/
│       ├── services/
│       ├── repositories/# Database access layer
│       └── models/      # Mongoose schemas
├── core/                # Reusable infrastructure
│   ├── database/        # DB connection
│   ├── middleware/      # Global middleware
│   ├── errors/          # Error classes
│   ├── utils/           # Utilities
│   └── security/        # Security utilities
├── config/              # Configuration
├── routes/              # Route definitions
├── app.js              # Express app setup
└── server.js           # Server entry point
```

## ✨ Features

### ✅ Implemented (Stage 5.1 + 5.2)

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
  - Rate limiting (5 login attempts per 15 min, 100 API requests per 15 min)
  - httpOnly cookies for refresh tokens
  - Password strength validation
  - JWT token verification
- **Validation**: Input validation middleware
- **Database**: MongoDB with Mongoose ODM, indexes, transactions

## 🚀 Quick Start

### Prerequisites

- Node.js 16+
- MongoDB 5.0+

### Installation

```bash
# Install dependencies
npm install

# Copy environment file
cp .env.example .env

# Update .env with your MongoDB URI and secrets

# Start development server
npm run dev
```

### Environment Variables

```env
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb://localhost:27017/ecommerce
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_EXPIRES_IN=15m
CLIENT_URL=http://localhost:3000
```

## 📡 API Endpoints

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

### System

| Method | Endpoint          | Description       | Auth Required |
|--------|-------------------|-------------------|---------------|
| GET    | `/api/health`     | Health check      | No            |

## 🔐 Authentication Flow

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

## 🛡️ Security Features

- **Password Hashing**: bcrypt with 12 salt rounds
- **JWT Tokens**: 
  - Access token: 15 minutes expiry
  - Refresh token: 7 days expiry, SHA-256 hashed in database
- **Token Rotation**: New refresh token on every refresh
- **Rate Limiting**: 
  - Auth endpoints: 5 requests per 15 minutes
  - API endpoints: 100 requests per 15 minutes
- **Account Protection**: Lockout after 5 failed login attempts (2 hours)
- **httpOnly Cookies**: Refresh tokens not accessible via JavaScript
- **CORS**: Configured for specific origins
- **Helmet.js**: Security headers

## 📚 Code Structure Principles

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

## 🔄 Error Response Format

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

## 🧪 Testing

```bash
cd backend && npm test
```

## 🎓 Course bonuses (Swagger, Postman, env, coverage)

See **[docs/BONUSES.md](docs/BONUSES.md)** for:

- **Swagger UI** at `http://localhost:5000/api/docs` (with backend running)
- **Postman / Insomnia / Apidog** collection: [docs/postman/Nexora-Commerce.postman_collection.json](docs/postman/Nexora-Commerce.postman_collection.json)
- **MongoDB / JWT** via `.env` (template: `backend/.env.example`)
- **Integration tests** including **admin image upload** (multer) and extra endpoint smoke tests

## 📈 Next Stages

- **Stage 5.3**: RBAC (Role-Based Access Control)
- **Stage 5.4**: Redis caching layer
- **Stage 5.5**: Email service integration
- **Stage 6**: Products module
- **Stage 7**: Orders & Cart modules
- **Stage 8**: Analytics dashboard

## 📝 License

ISC
