# 🏢 ENTERPRISE E-COMMERCE SYSTEM BLUEPRINT
## **Comprehensive System Alignment & Architecture Redesign**

**Document Version**: 1.0  
**Date**: 23 April 2026  
**Status**: 🔵 **DESIGN PHASE** (Do Not Implement Yet)  
**Target**: Full Enterprise-Level E-Commerce Platform with Advanced Analytics

---

## 📑 TABLE OF CONTENTS

1. [Executive Summary](#executive-summary)
2. [Core Business Modules](#core-business-modules)
3. [System Architecture](#system-architecture)
4. [Data Flow Architecture](#data-flow-architecture)
5. [Module Breakdown](#module-breakdown)
6. [Dashboard Metrics Definition](#dashboard-metrics-definition)
7. [MongoDB Schema Improvements](#mongodb-schema-improvements)
8. [Index Strategy](#index-strategy)
9. [RBAC Design Improvements](#rbac-design-improvements)
10. [Caching Strategy](#caching-strategy)
11. [Analytics Aggregation Layer](#analytics-aggregation-layer)
12. [Documentation Framework](#documentation-framework)
13. [Migration Roadmap](#migration-roadmap)

---

## 📊 EXECUTIVE SUMMARY

### Current State
- ✅ Clean Architecture (Controllers → Services → Repositories → Models)
- ✅ RBAC with 7 roles, 8 permissions
- ✅ JWT + Refresh Token authentication
- ⚠️ Missing: Analytics, Dashboard, Advanced Inventory, Promotions, Shipping
- ⚠️ Scalability: Single-server, memory-based rate limiting, no caching

### Target State
- 🎯 **Full E-Commerce Platform** with 15+ business modules
- 🎯 **Multi-Role Dashboard** (Admin, Manager, Accountant, Sales, Warehouse, Customer)
- 🎯 **Real-time Analytics** with aggregation pipelines
- 🎯 **Redis-Ready Caching** for high-performance reads
- 🎯 **Microservices-Ready** modular architecture
- 🎯 **Production-Grade** scalability (100k+ concurrent users)

### Key Improvements Identified
1. **Architecture**: Add Analytics Layer, Caching Layer, Event Bus
2. **Business Modules**: Add 8 new modules (Promotions, Shipping, Notifications, etc.)
3. **Database**: 23 new indexes, 5 new collections, materialized views
4. **RBAC**: 12 new permissions, 3 new roles, permission caching
5. **Performance**: Redis integration, aggregation pipelines, query optimization

---

## 🧩 CORE BUSINESS MODULES

### 1. **Authentication & Authorization Module** ✅ (Implemented)
**Status**: 90% Complete  
**Components**:
- JWT-based authentication
- Refresh token rotation
- Email verification
- Account locking
- RBAC with multi-role support

**Gaps**:
- ❌ OAuth2 integration (Google, Facebook)
- ❌ 2FA/MFA support
- ❌ Session management dashboard
- ❌ Password complexity policies

---

### 2. **User Management Module** ✅ (Implemented)
**Status**: 75% Complete  
**Components**:
- User CRUD operations
- Profile management
- Role assignment
- Account status management

**Gaps**:
- ❌ User segmentation (VIP, Regular, Inactive)
- ❌ User activity tracking
- ❌ User preferences/settings
- ❌ Address book management

---

### 3. **Product Catalog Module** ✅ (Partial)
**Status**: 60% Complete  
**Components**:
- Product CRUD
- Category management
- Stock management
- Image handling

**Gaps**:
- ❌ Product variants (size, color, material)
- ❌ Product bundles
- ❌ Dynamic pricing
- ❌ Product recommendations
- ❌ Product tags/attributes
- ❌ Brand management
- ❌ Supplier management

---

### 4. **Inventory Management Module** ⚠️ (Needs Enhancement)
**Status**: 40% Complete  
**Components**:
- Stock tracking
- Reserved stock
- Atomic stock operations

**Gaps**:
- ❌ Multi-warehouse support
- ❌ Stock transfer between warehouses
- ❌ Low stock alerts
- ❌ Stock audit trail
- ❌ Reorder point automation
- ❌ Inventory forecasting
- ❌ Batch/lot tracking
- ❌ SKU management

---

### 5. **Order Management Module** ✅ (Partial)
**Status**: 70% Complete  
**Components**:
- Order creation with transactions
- Order status tracking
- Payment status
- Order history

**Gaps**:
- ❌ Order splitting (partial fulfillment)
- ❌ Order cancellation with refunds
- ❌ Return/exchange management
- ❌ Invoice generation
- ❌ Packing slip generation
- ❌ Order notes/comments
- ❌ Gift wrapping/messages

---

### 6. **Shopping Cart Module** ✅ (Implemented)
**Status**: 80% Complete  
**Components**:
- Cart CRUD
- Price calculations
- Stock validation

**Gaps**:
- ❌ Guest cart support
- ❌ Cart expiration
- ❌ Saved for later
- ❌ Cart sharing
- ❌ Cross-sell/upsell suggestions

---

### 7. **Review & Rating Module** ✅ (Implemented)
**Status**: 85% Complete  
**Components**:
- Review CRUD
- Rating calculations
- Verified purchase badges

**Gaps**:
- ❌ Review moderation/approval
- ❌ Review voting (helpful/not helpful)
- ❌ Review images
- ❌ Review response by seller
- ❌ Review analytics

---

### 8. **Promotions & Discounts Module** ❌ (Missing - Critical)
**Status**: 0% Complete  
**Required Features**:
- ✨ Coupon codes (percentage, fixed amount, free shipping)
- ✨ Flash sales (time-limited)
- ✨ Bundle discounts (buy 2 get 1 free)
- ✨ Tier pricing (bulk discounts)
- ✨ Referral codes
- ✨ Loyalty points
- ✨ Usage limits per user/global
- ✨ Auto-apply promotions
- ✨ Promotion scheduling

---

### 9. **Shipping & Delivery Module** ❌ (Missing - Critical)
**Status**: 0% Complete  
**Required Features**:
- ✨ Shipping methods (Standard, Express, Same-Day)
- ✨ Shipping zones/rates
- ✨ Real-time shipping calculator
- ✨ Carrier integration (FedEx, UPS, DHL APIs)
- ✨ Tracking number management
- ✨ Delivery status updates
- ✨ Shipping label generation
- ✨ Address validation

---

### 10. **Payment Processing Module** ⚠️ (Stub Only)
**Status**: 10% Complete  
**Required Features**:
- ✨ Stripe integration (full implementation)
- ✨ PayPal integration
- ✨ Payment methods (Credit Card, Debit Card, Bank Transfer)
- ✨ Payment status webhooks
- ✨ Refund processing
- ✨ Partial refunds
- ✨ Payment retry logic
- ✨ Payment gateway failover

---

### 11. **Analytics & Reporting Module** ❌ (Missing - Critical)
**Status**: 0% Complete  
**Required Features**:
- ✨ Sales analytics (daily, weekly, monthly, yearly)
- ✨ Revenue reports
- ✨ Product performance analytics
- ✨ Customer analytics (LTV, CAC, retention)
- ✨ Inventory turnover reports
- ✨ Order analytics (AOV, conversion rate)
- ✨ Real-time dashboards
- ✨ Export to CSV/PDF
- ✨ Custom date range queries
- ✨ Comparative analysis (YoY, MoM)

---

### 12. **Notification Module** ❌ (Missing)
**Status**: 0% Complete  
**Required Features**:
- ✨ Email notifications (order confirmation, shipping updates)
- ✨ SMS notifications
- ✨ Push notifications (mobile/web)
- ✨ In-app notifications
- ✨ Notification templates
- ✨ Notification preferences (per user)
- ✨ Bulk notifications
- ✨ Notification scheduling

---

### 13. **Content Management Module** ❌ (Missing)
**Status**: 0% Complete  
**Required Features**:
- ✨ CMS for static pages (About, FAQ, Terms)
- ✨ Blog/News management
- ✨ Banner management
- ✨ SEO metadata
- ✨ Dynamic content blocks

---

### 14. **Customer Support Module** ❌ (Missing)
**Status**: 0% Complete  
**Required Features**:
- ✨ Support tickets
- ✨ Live chat integration
- ✨ FAQ management
- ✨ Knowledge base
- ✨ Ticket assignment/routing

---

### 15. **Audit & Compliance Module** ❌ (Missing)
**Status**: 0% Complete  
**Required Features**:
- ✨ Audit logs (all sensitive operations)
- ✨ GDPR compliance tools (data export, deletion)
- ✨ Security event logging
- ✨ Compliance reports
- ✨ Data retention policies

---

## 🏗️ SYSTEM ARCHITECTURE

### **High-Level Architecture Diagram**

```mermaid
graph TB
    subgraph "Client Layer"
        WEB[Web Client<br/>React/Next.js]
        MOBILE[Mobile App<br/>React Native]
        ADMIN[Admin Dashboard<br/>React]
    end

    subgraph "API Gateway Layer"
        NGINX[Nginx<br/>Load Balancer]
        RATE[Rate Limiter<br/>Redis-based]
    end

    subgraph "Application Layer"
        subgraph "API Server (Node.js + Express)"
            MW[Middleware Pipeline]
            CTRL[Controllers]
            VAL[Validators]
        end
        
        subgraph "Business Logic Layer"
            SVC[Services]
            EVENTBUS[Event Bus<br/>EventEmitter/RabbitMQ]
        end
        
        subgraph "Data Access Layer"
            REPO[Repositories]
            DTO[DTOs]
            CACHE[Cache Service<br/>Redis]
        end
    end

    subgraph "Analytics Layer"
        AGG[Aggregation Engine<br/>MongoDB Pipelines]
        METRICS[Metrics Collector]
        REALTIME[Real-time Analytics<br/>WebSocket]
    end

    subgraph "External Services"
        EMAIL[Email Service<br/>SendGrid/SES]
        SMS[SMS Service<br/>Twilio]
        PAYMENT[Payment Gateway<br/>Stripe]
        SHIPPING[Shipping APIs<br/>FedEx/UPS]
        STORAGE[Cloud Storage<br/>Cloudinary/S3]
    end

    subgraph "Data Layer"
        MONGO[(MongoDB<br/>Primary + Replicas)]
        REDIS[(Redis<br/>Cache + Sessions)]
        QUEUE[(Message Queue<br/>Redis/RabbitMQ)]
    end

    subgraph "Infrastructure Layer"
        MONITOR[Monitoring<br/>Prometheus/Grafana]
        LOGS[Logging<br/>ELK Stack]
        BACKUP[Backup<br/>Automated DB Backups]
    end

    WEB --> NGINX
    MOBILE --> NGINX
    ADMIN --> NGINX
    
    NGINX --> RATE
    RATE --> MW
    
    MW --> CTRL
    CTRL --> VAL
    VAL --> SVC
    
    SVC --> EVENTBUS
    SVC --> REPO
    
    REPO --> DTO
    REPO --> CACHE
    REPO --> MONGO
    
    CACHE --> REDIS
    
    SVC --> AGG
    AGG --> MONGO
    AGG --> REALTIME
    
    SVC --> EMAIL
    SVC --> SMS
    SVC --> PAYMENT
    SVC --> SHIPPING
    SVC --> STORAGE
    
    EVENTBUS --> QUEUE
    QUEUE --> REDIS
    
    MONGO --> MONITOR
    REDIS --> MONITOR
    MONGO --> LOGS
    REDIS --> LOGS
    MONGO --> BACKUP

    style WEB fill:#e1f5ff
    style MOBILE fill:#e1f5ff
    style ADMIN fill:#e1f5ff
    style SVC fill:#fff3cd
    style REPO fill:#d4edda
    style MONGO fill:#f8d7da
    style REDIS fill:#f8d7da
    style AGG fill:#d1ecf1
```

---

### **Layered Architecture (Detailed)**

```mermaid
graph TD
    subgraph "Layer 1: Presentation"
        A1[HTTP Request]
        A2[WebSocket]
    end
    
    subgraph "Layer 2: Middleware"
        B1[CORS]
        B2[Rate Limiter]
        B3[Auth JWT]
        B4[RBAC]
        B5[CSRF]
        B6[Validation]
    end
    
    subgraph "Layer 3: Controllers"
        C1[Request Handler]
        C2[Input Validation]
        C3[Response Formatting]
    end
    
    subgraph "Layer 4: Services Business Logic"
        D1[Auth Service]
        D2[Order Service]
        D3[Product Service]
        D4[Analytics Service]
        D5[Notification Service]
        D6[Payment Service]
    end
    
    subgraph "Layer 5: Repositories Data Access"
        E1[User Repository]
        E2[Order Repository]
        E3[Product Repository]
        E4[Analytics Repository]
    end
    
    subgraph "Layer 6: Models"
        F1[User Model]
        F2[Order Model]
        F3[Product Model]
        F4[Analytics Model]
    end
    
    subgraph "Layer 7: Database"
        G1[(MongoDB Primary)]
        G2[(MongoDB Replica)]
        G3[(Redis Cache)]
    end
    
    subgraph "Cross-Cutting Concerns"
        H1[Event Bus]
        H2[Cache Manager]
        H3[Error Handler]
        H4[Logger]
    end

    A1 --> B1
    B1 --> B2
    B2 --> B3
    B3 --> B4
    B4 --> B5
    B5 --> B6
    B6 --> C1
    
    C1 --> C2
    C2 --> D1
    C2 --> D2
    C2 --> D3
    C2 --> D4
    
    D1 --> E1
    D2 --> E2
    D3 --> E3
    D4 --> E4
    
    E1 --> F1
    E2 --> F2
    E3 --> F3
    E4 --> F4
    
    F1 --> G1
    F2 --> G1
    F3 --> G1
    F4 --> G1
    
    G1 --> G2
    
    E1 --> H2
    E2 --> H2
    H2 --> G3
    
    D1 --> H1
    D2 --> H1
    D3 --> H1
    
    D1 --> H4
    D2 --> H4
    H4 --> G1

    style D1 fill:#fff3cd
    style D2 fill:#fff3cd
    style D3 fill:#fff3cd
    style D4 fill:#fff3cd
    style G1 fill:#f8d7da
    style G3 fill:#d1ecf1
```

---

## 🔄 DATA FLOW ARCHITECTURE

### **Order Creation Flow (Enhanced with Events & Caching)**

```mermaid
sequenceDiagram
    participant C as Client
    participant MW as Middleware
    participant CTRL as OrderController
    participant VAL as Validator
    participant SVC as OrderService
    participant CACHE as Redis Cache
    participant REPO as Repository
    participant DB as MongoDB
    participant EVENT as Event Bus
    participant EMAIL as Email Service
    participant ANALYTICS as Analytics Service

    C->>MW: POST /api/orders
    MW->>MW: Auth (JWT)
    MW->>MW: RBAC (ORDER_CREATE)
    MW->>MW: CSRF Verify
    MW->>CTRL: Request
    
    CTRL->>VAL: Validate Input
    VAL-->>CTRL: Valid ✓
    
    CTRL->>SVC: createOrder(userId, orderData)
    
    SVC->>CACHE: Check user cart cache
    CACHE-->>SVC: Cart data
    
    SVC->>DB: START TRANSACTION
    
    SVC->>REPO: validateStock(items, session)
    REPO-->>SVC: Stock OK ✓
    
    SVC->>REPO: reserveStock(items, session)
    SVC->>REPO: createOrder(orderData, session)
    SVC->>REPO: clearCart(userId, session)
    SVC->>REPO: updateCustomerStats(userId, session)
    
    SVC->>DB: COMMIT TRANSACTION
    DB-->>SVC: Order Created
    
    SVC->>CACHE: Invalidate user cart
    SVC->>CACHE: Cache order data (15 min)
    
    SVC->>EVENT: Emit 'order.created'
    
    EVENT->>EMAIL: Send order confirmation
    EVENT->>ANALYTICS: Update sales metrics
    EVENT->>ANALYTICS: Update inventory metrics
    
    SVC-->>CTRL: Order DTO
    CTRL-->>C: 201 Created + Order Data
    
    EMAIL-->>C: Email sent (async)
```

---

### **Analytics Dashboard Data Flow**

```mermaid
graph LR
    subgraph "Data Sources"
        ORDERS[(Orders Collection)]
        PRODUCTS[(Products Collection)]
        USERS[(Users Collection)]
        REVIEWS[(Reviews Collection)]
    end
    
    subgraph "Aggregation Layer"
        AGG1[Sales Aggregation<br/>Real-time Pipelines]
        AGG2[Inventory Aggregation<br/>Scheduled Jobs]
        AGG3[Customer Aggregation<br/>Batch Processing]
    end
    
    subgraph "Materialized Views"
        MV1[(daily_sales)]
        MV2[(product_performance)]
        MV3[(customer_segments)]
    end
    
    subgraph "Cache Layer"
        REDIS[(Redis)]
    end
    
    subgraph "API Layer"
        API[Analytics API]
    end
    
    subgraph "Dashboard"
        DASH[Admin Dashboard<br/>Real-time Charts]
    end

    ORDERS --> AGG1
    PRODUCTS --> AGG2
    USERS --> AGG3
    REVIEWS --> AGG3
    
    AGG1 --> MV1
    AGG2 --> MV2
    AGG3 --> MV3
    
    MV1 --> REDIS
    MV2 --> REDIS
    MV3 --> REDIS
    
    REDIS --> API
    API --> DASH
    
    AGG1 -.Real-time WebSocket.-> DASH

    style AGG1 fill:#fff3cd
    style AGG2 fill:#fff3cd
    style AGG3 fill:#fff3cd
    style REDIS fill:#d1ecf1
    style DASH fill:#e1f5ff
```

---

## 📦 MODULE BREAKDOWN

### **Folder Structure (Enhanced)**

```
src/
├── config/
│   ├── database.js              # MongoDB connection + replica set config
│   ├── redis.js                 # Redis connection + cluster config
│   ├── queue.js                 # Message queue (Bull/RabbitMQ)
│   ├── storage.js               # S3/Cloudinary config
│   └── swagger.js               # API documentation config
│
├── controllers/
│   ├── auth/
│   │   ├── authController.js
│   │   └── oauthController.js   # NEW: OAuth2 integration
│   ├── users/
│   │   ├── userController.js
│   │   └── userPreferencesController.js  # NEW
│   ├── products/
│   │   ├── productController.js
│   │   ├── categoryController.js          # NEW
│   │   ├── brandController.js             # NEW
│   │   └── variantController.js           # NEW
│   ├── orders/
│   │   ├── orderController.js
│   │   ├── returnController.js            # NEW
│   │   └── invoiceController.js           # NEW
│   ├── cart/
│   │   └── cartController.js
│   ├── reviews/
│   │   └── reviewController.js
│   ├── promotions/                        # NEW MODULE
│   │   ├── couponController.js
│   │   ├── discountController.js
│   │   └── loyaltyController.js
│   ├── shipping/                          # NEW MODULE
│   │   ├── shippingMethodController.js
│   │   └── trackingController.js
│   ├── payments/                          # NEW MODULE
│   │   ├── paymentController.js
│   │   └── refundController.js
│   ├── analytics/                         # NEW MODULE
│   │   ├── salesAnalyticsController.js
│   │   ├── productAnalyticsController.js
│   │   ├── customerAnalyticsController.js
│   │   └── dashboardController.js
│   ├── notifications/                     # NEW MODULE
│   │   └── notificationController.js
│   ├── content/                           # NEW MODULE
│   │   ├── pageController.js
│   │   └── bannerController.js
│   └── support/                           # NEW MODULE
│       └── ticketController.js
│
├── services/
│   ├── auth/
│   │   ├── authService.js
│   │   ├── jwtService.js                  # NEW: Extract JWT logic
│   │   └── oauthService.js                # NEW
│   ├── users/
│   │   └── userService.js
│   ├── products/
│   │   ├── productService.js
│   │   ├── categoryService.js             # NEW
│   │   ├── inventoryService.js            # NEW: Enhanced inventory
│   │   └── recommendationService.js       # NEW: ML-based recommendations
│   ├── orders/
│   │   ├── orderService.js
│   │   ├── returnService.js               # NEW
│   │   └── fulfillmentService.js          # NEW
│   ├── cart/
│   │   └── cartService.js
│   ├── reviews/
│   │   └── reviewService.js
│   ├── promotions/                        # NEW SERVICE
│   │   ├── couponService.js
│   │   ├── discountEngine.js              # Pricing calculation logic
│   │   └── loyaltyService.js
│   ├── shipping/                          # NEW SERVICE
│   │   ├── shippingService.js
│   │   ├── rateCalculator.js
│   │   └── carrierIntegration.js          # FedEx, UPS APIs
│   ├── payments/                          # NEW SERVICE
│   │   ├── paymentService.js
│   │   ├── stripeService.js
│   │   └── refundService.js
│   ├── analytics/                         # NEW SERVICE
│   │   ├── analyticsService.js
│   │   ├── aggregationService.js          # MongoDB aggregation pipelines
│   │   ├── metricsCollector.js            # Real-time metrics
│   │   └── reportGenerator.js             # PDF/CSV exports
│   ├── notifications/                     # NEW SERVICE
│   │   ├── notificationService.js
│   │   ├── emailService.js
│   │   ├── smsService.js
│   │   └── pushService.js
│   ├── cache/                             # NEW SERVICE
│   │   └── cacheService.js                # Redis abstraction
│   └── events/                            # NEW SERVICE
│       └── eventBus.js                    # Event-driven architecture
│
├── repositories/
│   ├── BaseRepository.js
│   ├── UserRepository.js
│   ├── ProductRepository.js
│   ├── OrderRepository.js
│   ├── CartRepository.js
│   ├── ReviewRepository.js
│   ├── CouponRepository.js                # NEW
│   ├── ShippingRepository.js              # NEW
│   ├── PaymentRepository.js               # NEW
│   ├── AnalyticsRepository.js             # NEW: Materialized views
│   └── AuditLogRepository.js              # NEW
│
├── models/
│   ├── User.js
│   ├── Role.js
│   ├── Permission.js
│   ├── Product.js
│   ├── Category.js                        # NEW
│   ├── Brand.js                           # NEW
│   ├── ProductVariant.js                  # NEW
│   ├── Order.js
│   ├── OrderReturn.js                     # NEW
│   ├── Cart.js
│   ├── Review.js
│   ├── Coupon.js                          # NEW
│   ├── Discount.js                        # NEW
│   ├── ShippingMethod.js                  # NEW
│   ├── ShippingRate.js                    # NEW
│   ├── Payment.js                         # NEW
│   ├── Refund.js                          # NEW
│   ├── Notification.js                    # NEW
│   ├── Page.js                            # NEW
│   ├── Banner.js                          # NEW
│   ├── Ticket.js                          # NEW
│   ├── AuditLog.js                        # NEW
│   └── Analytics/                         # NEW: Materialized views
│       ├── DailySales.js
│       ├── ProductPerformance.js
│       └── CustomerSegment.js
│
├── middlewares/
│   ├── authMiddleware.js
│   ├── rbacMiddleware.js
│   ├── rateLimiter.js                     # ENHANCE: Redis-based
│   ├── csrfMiddleware.js
│   ├── errorHandler.js
│   ├── asyncHandler.js
│   ├── cacheMiddleware.js                 # NEW: HTTP caching
│   └── auditMiddleware.js                 # NEW: Audit logging
│
├── validators/
│   ├── userValidator.js
│   ├── productValidator.js                # NEW
│   ├── orderValidator.js                  # NEW
│   ├── couponValidator.js                 # NEW
│   └── shippingValidator.js               # NEW
│
├── dtos/
│   ├── userDTO.js
│   ├── orderDTO.js
│   ├── productDTO.js                      # NEW
│   ├── analyticsDTO.js                    # NEW
│   └── dashboardDTO.js                    # NEW
│
├── utils/
│   ├── asyncHandler.js
│   ├── logger.js                          # NEW: Winston logger
│   ├── pagination.js                      # NEW: Reusable pagination
│   ├── dateHelper.js                      # NEW: Date calculations
│   └── priceCalculator.js                 # NEW: Pricing logic
│
├── jobs/                                  # NEW: Background jobs
│   ├── analyticsAggregation.js            # Daily aggregation
│   ├── inventorySync.js                   # Stock reconciliation
│   ├── emailQueue.js                      # Email processing
│   └── cleanupExpiredData.js              # Data cleanup
│
├── websockets/                            # NEW: Real-time features
│   ├── dashboardSocket.js                 # Real-time dashboard updates
│   └── notificationSocket.js              # Push notifications
│
├── migrations/                            # NEW: Database migrations
│   └── 001_add_analytics_collections.js
│
└── tests/
    ├── unit/
    ├── integration/
    └── e2e/
```

---

## 📊 DASHBOARD METRICS DEFINITION

### **Admin Dashboard**

#### **1. Sales Metrics (Real-time)**
```javascript
{
  today: {
    revenue: 45230.50,
    orders: 127,
    averageOrderValue: 356.15,
    conversionRate: 2.8,  // %
    growth: {
      revenue: +12.5,  // % vs yesterday
      orders: +8.2
    }
  },
  thisWeek: {
    revenue: 312450.75,
    orders: 892,
    topSellingProducts: [
      { productId: "...", name: "iPhone 15", unitsSold: 45, revenue: 35550 },
      // ...
    ]
  },
  thisMonth: {
    revenue: 1245780.25,
    orders: 3521,
    refundRate: 1.2,  // %
    returnRate: 2.5   // %
  }
}
```

**Data Source**: MongoDB aggregation pipeline on `orders` collection  
**Refresh Rate**: Every 30 seconds (WebSocket)  
**Cache**: Redis (TTL: 30s)

---

#### **2. Inventory Metrics**
```javascript
{
  totalProducts: 2547,
  activeProducts: 2398,
  lowStockProducts: 47,  // stock < reorderPoint
  outOfStockProducts: 12,
  topStockMovers: [
    { productId: "...", name: "...", stockChange: -125, period: "7days" }
  ],
  inventoryValue: 425780.50,  // Sum of (stock * price)
  warehouseUtilization: 78.5  // % capacity used
}
```

**Data Source**: `products` collection aggregation  
**Refresh Rate**: Every 5 minutes (scheduled job)  
**Cache**: Redis (TTL: 5 min)

---

#### **3. Customer Metrics**
```javascript
{
  totalCustomers: 15247,
  activeCustomers: 8521,  // Ordered in last 30 days
  newCustomersThisMonth: 347,
  customerLifetimeValue: {
    average: 850.40,
    top10Percent: 5250.75
  },
  customerSegments: {
    vip: 152,       // LTV > $2000
    regular: 7891,
    inactive: 7204  // No orders in 90 days
  },
  churnRate: 3.2  // % monthly
}
```

**Data Source**: Aggregation from `users` + `orders`  
**Refresh Rate**: Daily (materialized view)  
**Cache**: Redis (TTL: 24 hours)

---

#### **4. Product Performance Metrics**
```javascript
{
  topPerformers: [
    {
      productId: "...",
      name: "Product A",
      revenue: 15250.50,
      unitsSold: 125,
      conversionRate: 4.5,  // %
      averageRating: 4.7,
      reviewCount: 89
    }
  ],
  underperformers: [
    // Products with < 5 sales in 30 days
  ],
  categoryPerformance: {
    "Electronics": { revenue: 125450, growth: +15.2 },
    "Fashion": { revenue: 89320, growth: -2.5 }
  }
}
```

**Data Source**: `orders` + `products` + `reviews` aggregation  
**Refresh Rate**: Every hour  
**Cache**: Redis (TTL: 1 hour)

---

#### **5. Order Fulfillment Metrics**
```javascript
{
  pendingOrders: 45,
  processingOrders: 124,
  shippedOrders: 78,
  averageProcessingTime: "2.5 hours",
  averageShippingTime: "3.2 days",
  onTimeDeliveryRate: 94.5,  // %
  ordersByStatus: {
    "Pending": 45,
    "Processing": 124,
    "Shipped": 78,
    "Delivered": 3274,
    "Cancelled": 38
  }
}
```

**Data Source**: `orders` collection  
**Refresh Rate**: Real-time (WebSocket)  
**Cache**: Redis (TTL: 1 min)

---

### **Manager Dashboard**

#### **Operational Metrics**
- Daily sales vs target
- Stock alerts (low stock, overstock)
- Pending approvals (returns, refunds)
- Team performance (if multi-user)
- Customer satisfaction score (from reviews)

---

### **Customer Dashboard**

#### **Personal Metrics**
- Order history
- Loyalty points balance
- Wishlist items
- Cart value
- Recently viewed products
- Recommended products

---

## 🗄️ MONGODB SCHEMA IMPROVEMENTS

### **1. Category Model** (New)

```javascript
const categorySchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true, index: true },
  slug: { type: String, required: true, unique: true },
  description: { type: String },
  parent: { type: mongoose.Schema.Types.ObjectId, ref: 'Category' },  // Nested categories
  level: { type: Number, default: 0 },  // 0 = root, 1 = subcategory, etc.
  path: { type: String },  // e.g., "Electronics/Phones/Smartphones"
  image: {
    url: String,
    public_id: String
  },
  metaTitle: String,
  metaDescription: String,
  isActive: { type: Boolean, default: true, index: true },
  displayOrder: { type: Number, default: 0 },
  productCount: { type: Number, default: 0 }  // Denormalized for performance
}, { timestamps: true });

// Indexes
categorySchema.index({ parent: 1, isActive: 1 });
categorySchema.index({ path: 1 });
```

**Why**: Current system uses string-based categories. Need structured hierarchy for filtering, breadcrumbs, and SEO.

---

### **2. Brand Model** (New)

```javascript
const brandSchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true, index: true },
  slug: { type: String, required: true, unique: true },
  description: String,
  logo: {
    url: String,
    public_id: String
  },
  website: String,
  isActive: { type: Boolean, default: true, index: true },
  productCount: { type: Number, default: 0 }
}, { timestamps: true });
```

**Why**: E-commerce platforms filter by brand (Nike, Apple, etc.).

---

### **3. Product Model** (Enhanced)

**Add Fields**:
```javascript
{
  // Existing fields...
  
  // NEW FIELDS
  brand: { type: mongoose.Schema.Types.ObjectId, ref: 'Brand', index: true },
  categoryPath: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Category' }],  // Full path for nested categories
  sku: { type: String, unique: true, sparse: true, index: true },
  barcode: String,
  tags: [{ type: String, lowercase: true }],  // ["wireless", "bluetooth", "portable"]
  variants: [{
    sku: String,
    name: String,  // "Red - Large"
    price: Number,
    stock: Number,
    attributes: {
      color: String,
      size: String,
      material: String
    }
  }],
  
  // SEO
  metaTitle: String,
  metaDescription: String,
  metaKeywords: [String],
  
  // Inventory
  reorderPoint: { type: Number, default: 10 },
  reorderQuantity: { type: Number, default: 50 },
  supplier: { type: mongoose.Schema.Types.ObjectId, ref: 'Supplier' },
  costPrice: { type: Number, select: false },  // Hidden from public API
  
  // Analytics (denormalized for performance)
  views: { type: Number, default: 0 },
  purchases: { type: Number, default: 0 },
  conversionRate: { type: Number, default: 0 },  // purchases / views
  
  // Promotions
  isOnSale: { type: Boolean, default: false },
  salePrice: Number,
  salePriceEndDate: Date,
  
  // Dimensions (for shipping)
  weight: Number,  // kg
  dimensions: {
    length: Number,  // cm
    width: Number,
    height: Number
  }
}
```

**New Indexes**:
```javascript
productSchema.index({ brand: 1, category: 1, isActive: 1 });  // Compound
productSchema.index({ tags: 1 });  // Multi-key array index
productSchema.index({ sku: 1 });
productSchema.index({ isOnSale: 1, isActive: 1 });
productSchema.index({ reorderPoint: 1, stock: 1 });  // Low stock alert
```

---

### **4. Coupon Model** (New)

```javascript
const couponSchema = new mongoose.Schema({
  code: { type: String, required: true, unique: true, uppercase: true, index: true },
  description: String,
  type: { 
    type: String, 
    enum: ['PERCENTAGE', 'FIXED_AMOUNT', 'FREE_SHIPPING', 'BUY_X_GET_Y'],
    required: true 
  },
  value: { type: Number, required: true },  // 10% or $10
  
  // Constraints
  minimumOrderValue: { type: Number, default: 0 },
  maximumDiscount: Number,  // Cap for percentage discounts
  
  // Applicability
  applicableProducts: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Product' }],
  applicableCategories: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Category' }],
  excludedProducts: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Product' }],
  
  // Usage limits
  usageLimit: { type: Number, default: null },  // null = unlimited
  usageLimitPerUser: { type: Number, default: 1 },
  usageCount: { type: Number, default: 0 },
  
  // Users (for targeted coupons)
  eligibleUsers: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],  // Empty = all users
  
  // Dates
  startDate: { type: Date, required: true },
  endDate: { type: Date, required: true },
  
  isActive: { type: Boolean, default: true, index: true },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
}, { timestamps: true });

// Indexes
couponSchema.index({ code: 1, isActive: 1, startDate: 1, endDate: 1 });
couponSchema.index({ endDate: 1 });  // Cleanup expired coupons
```

---

### **5. Shipping Method Model** (New)

```javascript
const shippingMethodSchema = new mongoose.Schema({
  name: { type: String, required: true },  // "Standard Shipping"
  carrier: String,  // "FedEx", "UPS", "USPS"
  deliveryTime: String,  // "3-5 business days"
  
  // Rate calculation
  rateType: { type: String, enum: ['FLAT', 'WEIGHT_BASED', 'PRICE_BASED', 'ZONE_BASED'] },
  baseRate: Number,
  
  rates: [{
    minWeight: Number,  // kg
    maxWeight: Number,
    minPrice: Number,   // order value
    maxPrice: Number,
    zone: String,       // "US", "CA", "EU"
    rate: Number
  }],
  
  // Free shipping threshold
  freeShippingThreshold: Number,  // $50 = free shipping
  
  isActive: { type: Boolean, default: true, index: true },
  displayOrder: { type: Number, default: 0 }
}, { timestamps: true });
```

---

### **6. Payment Model** (New)

```javascript
const paymentSchema = new mongoose.Schema({
  order: { type: mongoose.Schema.Types.ObjectId, ref: 'Order', required: true, index: true },
  amount: { type: Number, required: true },
  currency: { type: String, default: 'USD' },
  
  // Payment details
  method: { type: String, enum: ['CREDIT_CARD', 'DEBIT_CARD', 'PAYPAL', 'STRIPE', 'BANK_TRANSFER'] },
  status: { 
    type: String, 
    enum: ['PENDING', 'AUTHORIZED', 'CAPTURED', 'FAILED', 'CANCELLED', 'REFUNDED'],
    default: 'PENDING',
    index: true
  },
  
  // Gateway details
  gateway: String,  // "stripe", "paypal"
  transactionId: { type: String, index: true },  // Gateway transaction ID
  gatewayResponse: mongoose.Schema.Types.Mixed,  // Full response (encrypted)
  
  // Card details (tokenized - do NOT store raw card data)
  cardLast4: String,
  cardBrand: String,  // "visa", "mastercard"
  
  // Tracking
  attemptCount: { type: Number, default: 0 },
  failureReason: String,
  
  // Refunds
  refundedAmount: { type: Number, default: 0 },
  refunds: [{
    amount: Number,
    reason: String,
    transactionId: String,
    refundedAt: Date
  }],
  
  // Metadata
  ipAddress: String,
  userAgent: String
}, { timestamps: true });

// Indexes
paymentSchema.index({ order: 1, status: 1 });
paymentSchema.index({ transactionId: 1 });
paymentSchema.index({ status: 1, createdAt: -1 });
```

---

### **7. Notification Model** (New)

```javascript
const notificationSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  type: { 
    type: String, 
    enum: ['ORDER_CONFIRMATION', 'SHIPPING_UPDATE', 'PROMOTION', 'SYSTEM', 'REVIEW_REQUEST'],
    required: true 
  },
  
  // Content
  title: { type: String, required: true },
  message: { type: String, required: true },
  
  // Channels
  channels: {
    email: { type: Boolean, default: false },
    sms: { type: Boolean, default: false },
    push: { type: Boolean, default: false },
    inApp: { type: Boolean, default: true }
  },
  
  // Status
  isRead: { type: Boolean, default: false, index: true },
  readAt: Date,
  
  // Related entity
  relatedEntity: {
    type: { type: String, enum: ['Order', 'Product', 'Coupon'] },
    id: mongoose.Schema.Types.ObjectId
  },
  
  // Delivery status
  deliveryStatus: {
    email: { sent: Boolean, sentAt: Date, error: String },
    sms: { sent: Boolean, sentAt: Date, error: String },
    push: { sent: Boolean, sentAt: Date, error: String }
  }
}, { timestamps: true });

// Indexes
notificationSchema.index({ user: 1, isRead: 1, createdAt: -1 });
notificationSchema.index({ createdAt: -1 });  // Cleanup old notifications
```

---

### **8. Audit Log Model** (New - Critical for Compliance)

```javascript
const auditLogSchema = new mongoose.Schema({
  action: { 
    type: String, 
    required: true,
    enum: [
      'USER_LOGIN', 'USER_LOGOUT', 'USER_CREATE', 'USER_UPDATE', 'USER_DELETE',
      'ORDER_CREATE', 'ORDER_UPDATE', 'ORDER_CANCEL', 'ORDER_REFUND',
      'PRODUCT_CREATE', 'PRODUCT_UPDATE', 'PRODUCT_DELETE',
      'PERMISSION_CHANGE', 'ROLE_ASSIGN', 'ACCOUNT_SUSPEND',
      'PAYMENT_PROCESS', 'PAYMENT_REFUND',
      'DATA_EXPORT', 'DATA_DELETE'  // GDPR compliance
    ]
  },
  
  // Who
  actor: {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', index: true },
    role: String,
    ipAddress: String,
    userAgent: String
  },
  
  // What
  resource: {
    type: String,  // "Order", "Product", "User"
    id: mongoose.Schema.Types.ObjectId
  },
  
  // Details
  changes: mongoose.Schema.Types.Mixed,  // Before/after snapshot
  metadata: mongoose.Schema.Types.Mixed,
  
  // When
  timestamp: { type: Date, default: Date.now, index: true },
  
  // Severity
  severity: { type: String, enum: ['INFO', 'WARNING', 'CRITICAL'], default: 'INFO' }
}, { timestamps: true });

// Indexes
auditLogSchema.index({ action: 1, timestamp: -1 });
auditLogSchema.index({ 'actor.userId': 1, timestamp: -1 });
auditLogSchema.index({ 'resource.type': 1, 'resource.id': 1 });
auditLogSchema.index({ timestamp: -1 });  // TTL for old logs
```

---

### **9. Analytics Materialized Views** (New)

#### **DailySales** (Aggregated daily for fast queries)
```javascript
const dailySalesSchema = new mongoose.Schema({
  date: { type: Date, required: true, unique: true, index: true },
  
  revenue: { type: Number, default: 0 },
  ordersCount: { type: Number, default: 0 },
  itemsSold: { type: Number, default: 0 },
  averageOrderValue: { type: Number, default: 0 },
  
  // By status
  ordersByStatus: {
    pending: Number,
    processing: Number,
    shipped: Number,
    delivered: Number,
    cancelled: Number
  },
  
  // Payment
  paymentMethods: {
    creditCard: { count: Number, revenue: Number },
    paypal: { count: Number, revenue: Number }
  },
  
  // Top products (denormalized for speed)
  topProducts: [{
    productId: mongoose.Schema.Types.ObjectId,
    name: String,
    unitsSold: Number,
    revenue: Number
  }],
  
  // Customer metrics
  newCustomers: { type: Number, default: 0 },
  returningCustomers: { type: Number, default: 0 }
}, { timestamps: true });
```

**Update Strategy**: Nightly cron job (aggregation from `orders` collection)

---

#### **ProductPerformance** (Updated hourly)
```javascript
const productPerformanceSchema = new mongoose.Schema({
  product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true, index: true },
  period: { type: String, enum: ['DAILY', 'WEEKLY', 'MONTHLY'], required: true },
  startDate: { type: Date, required: true },
  endDate: { type: Date, required: true },
  
  // Sales metrics
  unitsSold: { type: Number, default: 0 },
  revenue: { type: Number, default: 0 },
  views: { type: Number, default: 0 },
  addToCartCount: { type: Number, default: 0 },
  
  // Calculated metrics
  conversionRate: { type: Number, default: 0 },  // (unitsSold / views) * 100
  cartAbandonmentRate: { type: Number, default: 0 },
  
  // Reviews
  averageRating: { type: Number, default: 0 },
  reviewCount: { type: Number, default: 0 },
  
  // Comparisons
  growthRate: { type: Number, default: 0 }  // vs previous period
}, { timestamps: true });

// Indexes
productPerformanceSchema.index({ product: 1, period: 1, startDate: -1 });
```

---

## 🔍 INDEX STRATEGY

### **Indexing Principles**
1. **Query Pattern Analysis**: Index fields used in `find()`, `sort()`, `aggregate()`
2. **Compound Indexes**: Combine frequently queried fields (ESR Rule: Equality, Sort, Range)
3. **Sparse Indexes**: For optional fields (e.g., `sku`, `barcode`)
4. **TTL Indexes**: For auto-expiring documents (sessions, notifications)
5. **Text Indexes**: For full-text search (product title, description)
6. **Unique Indexes**: Enforce constraints (email, coupon code)

---

### **Critical Indexes (Priority 1)**

#### **User Collection**
```javascript
// Existing + New
userSchema.index({ email: 1 });  // ✅ Exists - Authentication
userSchema.index({ roles: 1, accountStatus: 1 });  // NEW - RBAC queries
userSchema.index({ createdAt: -1 });  // NEW - User listing by signup date
userSchema.index({ lastLogin: -1 });  // NEW - Active users report
```

#### **Product Collection**
```javascript
// Existing
productSchema.index({ category: 1, isActive: 1 });  // ✅ Exists
productSchema.index({ title: "text", description: "text" });  // ✅ Exists - Search

// NEW - Critical for E-commerce
productSchema.index({ category: 1, brand: 1, isActive: 1 });  // Filter by category + brand
productSchema.index({ isActive: 1, averageRating: -1 });  // Top-rated active products
productSchema.index({ isActive: 1, soldCount: -1 });  // Best sellers
productSchema.index({ isOnSale: 1, isActive: 1, salePriceEndDate: 1 });  // Active sales
productSchema.index({ sku: 1 }, { sparse: true });  // SKU lookup
productSchema.index({ tags: 1 });  // Multi-key index for tags
productSchema.index({ stock: 1, reorderPoint: 1 });  // Low stock alert
```

#### **Order Collection**
```javascript
// Existing
orderSchema.index({ user: 1, orderStatus: 1 });  // ✅ Exists
orderSchema.index({ createdAt: -1 });  // ✅ Exists

// NEW
orderSchema.index({ user: 1, createdAt: -1 });  // User order history (sorted)
orderSchema.index({ orderStatus: 1, createdAt: -1 });  // Admin order filtering
orderSchema.index({ paymentStatus: 1, orderStatus: 1 });  // Payment processing queue
orderSchema.index({ 'items.product': 1 });  // Multi-key - product order history
```

#### **Review Collection**
```javascript
reviewSchema.index({ user: 1, product: 1 }, { unique: true });  // ✅ Exists - One review per user/product
reviewSchema.index({ product: 1, createdAt: -1 });  // ✅ Exists - Product reviews (sorted)

// NEW
reviewSchema.index({ product: 1, rating: -1 });  // Filter by rating
reviewSchema.index({ isApproved: 1, createdAt: -1 });  // Moderation queue
```

#### **Coupon Collection**
```javascript
couponSchema.index({ code: 1 }, { unique: true });  // Coupon lookup
couponSchema.index({ isActive: 1, startDate: 1, endDate: 1 });  // Active coupons
couponSchema.index({ endDate: 1 });  // Cleanup expired coupons
```

---

### **Performance Indexes (Priority 2)**

#### **Notification Collection**
```javascript
notificationSchema.index({ user: 1, isRead: 1, createdAt: -1 });  // User inbox
notificationSchema.index({ createdAt: 1 }, { expireAfterSeconds: 2592000 });  // TTL: 30 days
```

#### **Audit Log Collection**
```javascript
auditLogSchema.index({ timestamp: -1 });  // Recent logs
auditLogSchema.index({ 'actor.userId': 1, timestamp: -1 });  // User activity
auditLogSchema.index({ action: 1, timestamp: -1 });  // Action-based queries
auditLogSchema.index({ timestamp: 1 }, { expireAfterSeconds: 7776000 });  // TTL: 90 days
```

#### **Analytics Collections**
```javascript
dailySalesSchema.index({ date: -1 });  // Date-based queries
productPerformanceSchema.index({ product: 1, period: 1, startDate: -1 });
```

---

### **Index Verification Script**

```javascript
// scripts/verifyIndexes.js
const mongoose = require('mongoose');
const models = {
  User: require('./models/User'),
  Product: require('./models/Product'),
  Order: require('./models/Order'),
  // ... all models
};

async function verifyIndexes() {
  for (const [name, Model] of Object.entries(models)) {
    console.log(`\n📊 ${name} Collection:`);
    
    // Get existing indexes
    const indexes = await Model.collection.getIndexes();
    console.log('Existing indexes:', Object.keys(indexes));
    
    // Sync indexes (create missing, drop unused)
    await Model.syncIndexes();
    console.log('✅ Indexes synchronized');
    
    // Get index stats
    const stats = await Model.collection.stats();
    console.log(`Total documents: ${stats.count}`);
    console.log(`Total indexes: ${stats.nindexes}`);
    console.log(`Total index size: ${(stats.totalIndexSize / 1024 / 1024).toFixed(2)} MB`);
  }
}

verifyIndexes().then(() => process.exit(0));
```

---

## 🔐 RBAC DESIGN IMPROVEMENTS

### **Current RBAC System**
- ✅ 7 Roles: SUPER_ADMIN, ADMIN, MANAGER, ACCOUNTANT, SALES, WAREHOUSE, EMPLOYEE
- ✅ 8 Permissions: USER_MANAGE, ORDER_CREATE, ORDER_APPROVE, INVENTORY_EDIT, INVENTORY_VIEW, FINANCE_VIEW, FINANCE_EDIT, REPORTS_VIEW
- ⚠️ Multi-role support implemented
- ❌ No permission caching (DB hit per request)
- ❌ No granular permissions (e.g., ORDER_CREATE vs ORDER_UPDATE)

---

### **Enhanced RBAC Architecture**

```mermaid
graph TD
    subgraph "Permission System"
        P1[Permissions<br/>20 fine-grained]
        P2[Permission Groups<br/>Logical grouping]
        P3[Permission Cache<br/>Redis 15-min TTL]
    end
    
    subgraph "Role System"
        R1[Roles<br/>10 roles]
        R2[Role Hierarchy<br/>Inheritance]
        R3[Dynamic Roles<br/>User-created]
    end
    
    subgraph "User System"
        U1[Users]
        U2[Multi-Role<br/>Assignment]
        U3[Role Expiry<br/>Time-limited roles]
    end
    
    subgraph "Authorization Check"
        A1[Request]
        A2[JWT Payload<br/>Basic user info]
        A3{Cache Hit?}
        A4[Redis Cache]
        A5[DB Query]
        A6[Authorize]
    end

    P1 --> P2
    P2 --> R1
    R1 --> R2
    R1 --> R3
    
    U1 --> U2
    U2 --> R1
    U2 --> U3
    
    A1 --> A2
    A2 --> A3
    A3 -->|Yes| A4
    A3 -->|No| A5
    A4 --> A6
    A5 --> P3
    P3 --> A4
    A5 --> A6

    style A4 fill:#d1ecf1
    style P3 fill:#d1ecf1
```

---

### **Enhanced Permissions (20 Total)**

#### **User Management** (5 permissions)
```javascript
PERMISSION_USER_VIEW      // View user list
PERMISSION_USER_CREATE    // Create new users
PERMISSION_USER_UPDATE    // Update user details
PERMISSION_USER_DELETE    // Delete users
PERMISSION_USER_ROLE      // Assign/remove roles
```

#### **Product Management** (5 permissions)
```javascript
PERMISSION_PRODUCT_VIEW
PERMISSION_PRODUCT_CREATE
PERMISSION_PRODUCT_UPDATE
PERMISSION_PRODUCT_DELETE
PERMISSION_PRODUCT_PUBLISH  // Activate/deactivate products
```

#### **Order Management** (6 permissions)
```javascript
PERMISSION_ORDER_VIEW
PERMISSION_ORDER_CREATE
PERMISSION_ORDER_UPDATE
PERMISSION_ORDER_CANCEL
PERMISSION_ORDER_APPROVE
PERMISSION_ORDER_REFUND
```

#### **Inventory Management** (4 permissions)
```javascript
PERMISSION_INVENTORY_VIEW
PERMISSION_INVENTORY_EDIT
PERMISSION_INVENTORY_TRANSFER  // Between warehouses
PERMISSION_INVENTORY_AUDIT
```

#### **Financial Operations** (5 permissions)
```javascript
PERMISSION_FINANCE_VIEW
PERMISSION_FINANCE_EDIT
PERMISSION_FINANCE_EXPORT
PERMISSION_PAYMENT_PROCESS
PERMISSION_PAYMENT_REFUND
```

#### **Reporting & Analytics** (3 permissions)
```javascript
PERMISSION_REPORTS_VIEW
PERMISSION_REPORTS_EXPORT
PERMISSION_ANALYTICS_ADVANCED  // Custom queries
```

#### **System Administration** (4 permissions)
```javascript
PERMISSION_SYSTEM_CONFIG
PERMISSION_ROLE_MANAGE
PERMISSION_PERMISSION_MANAGE
PERMISSION_AUDIT_VIEW
```

---

### **Enhanced Roles**

#### **1. SUPER_ADMIN** (All permissions)
- Bypass all permission checks
- Cannot be deleted or modified
- System role (isSystemRole: true)

#### **2. ADMIN** (All except SUPER_ADMIN powers)
```javascript
{
  name: 'ADMIN',
  permissions: [
    'PERMISSION_USER_*',      // All user permissions
    'PERMISSION_PRODUCT_*',   // All product permissions
    'PERMISSION_ORDER_*',     // All order permissions
    'PERMISSION_INVENTORY_*', // All inventory permissions
    'PERMISSION_FINANCE_VIEW',
    'PERMISSION_REPORTS_*',
    'PERMISSION_ROLE_MANAGE'  // Can create custom roles
  ]
}
```

#### **3. MANAGER**
```javascript
{
  name: 'MANAGER',
  permissions: [
    'PERMISSION_USER_VIEW',
    'PERMISSION_PRODUCT_VIEW',
    'PERMISSION_PRODUCT_UPDATE',
    'PERMISSION_ORDER_*',          // Full order management
    'PERMISSION_INVENTORY_VIEW',
    'PERMISSION_REPORTS_VIEW'
  ]
}
```

#### **4. ACCOUNTANT**
```javascript
{
  name: 'ACCOUNTANT',
  permissions: [
    'PERMISSION_FINANCE_*',        // Full financial access
    'PERMISSION_ORDER_VIEW',
    'PERMISSION_PAYMENT_PROCESS',
    'PERMISSION_PAYMENT_REFUND',
    'PERMISSION_REPORTS_VIEW',
    'PERMISSION_REPORTS_EXPORT'
  ]
}
```

#### **5. SALES**
```javascript
{
  name: 'SALES',
  permissions: [
    'PERMISSION_ORDER_CREATE',
    'PERMISSION_ORDER_VIEW',
    'PERMISSION_PRODUCT_VIEW',
    'PERMISSION_INVENTORY_VIEW',
    'PERMISSION_USER_VIEW'
  ]
}
```

#### **6. WAREHOUSE**
```javascript
{
  name: 'WAREHOUSE',
  permissions: [
    'PERMISSION_INVENTORY_*',      // Full inventory access
    'PERMISSION_ORDER_VIEW',
    'PERMISSION_ORDER_UPDATE',     // Update shipping status
    'PERMISSION_PRODUCT_VIEW'
  ]
}
```

#### **7. CUSTOMER_SUPPORT**
```javascript
{
  name: 'CUSTOMER_SUPPORT',
  permissions: [
    'PERMISSION_USER_VIEW',
    'PERMISSION_USER_UPDATE',      // Update customer details
    'PERMISSION_ORDER_VIEW',
    'PERMISSION_ORDER_UPDATE',
    'PERMISSION_ORDER_CANCEL',
    'PERMISSION_ORDER_REFUND',
    'PERMISSION_PRODUCT_VIEW'
  ]
}
```

#### **8. ANALYST** (New - Read-only analytics)
```javascript
{
  name: 'ANALYST',
  permissions: [
    'PERMISSION_REPORTS_VIEW',
    'PERMISSION_REPORTS_EXPORT',
    'PERMISSION_ANALYTICS_ADVANCED',
    'PERMISSION_ORDER_VIEW',
    'PERMISSION_PRODUCT_VIEW',
    'PERMISSION_USER_VIEW'
  ]
}
```

#### **9. CONTENT_MANAGER** (New)
```javascript
{
  name: 'CONTENT_MANAGER',
  permissions: [
    'PERMISSION_PRODUCT_VIEW',
    'PERMISSION_PRODUCT_UPDATE',
    'PERMISSION_PRODUCT_PUBLISH',
    // CMS permissions (to be defined)
  ]
}
```

#### **10. CUSTOMER** (Default for registered users)
```javascript
{
  name: 'CUSTOMER',
  permissions: [
    'PERMISSION_ORDER_CREATE',
    'PERMISSION_ORDER_VIEW',       // Own orders only
    // Limited self-service permissions
  ]
}
```

---

### **Permission Caching Strategy**

#### **JWT Payload** (Minimal)
```javascript
// Keep JWT small (< 500 bytes)
{
  sub: "user_id",
  email: "user@example.com",
  primaryRole: "MANAGER",
  iat: 1234567890,
  exp: 1234568790
}
```

#### **Redis Cache** (On first request after login)
```javascript
// Key: user:{userId}:permissions
// TTL: 900 seconds (15 minutes)
// Value:
{
  roles: ["MANAGER", "SALES"],
  permissions: [
    "PERMISSION_ORDER_CREATE",
    "PERMISSION_ORDER_VIEW",
    "PERMISSION_ORDER_UPDATE",
    // ... all permissions from all roles (flattened + deduplicated)
  ],
  isSuperAdmin: false,
  cachedAt: 1234567890
}
```

#### **Cache Invalidation**
```javascript
// Invalidate when:
// 1. User roles changed
await redis.del(`user:${userId}:permissions`);

// 2. Role permissions changed
const usersWithRole = await User.find({ roles: roleId });
for (const user of usersWithRole) {
  await redis.del(`user:${user._id}:permissions`);
}

// 3. User logout
await redis.del(`user:${userId}:permissions`);
```

---

### **Enhanced Authorization Middleware**

```javascript
// middlewares/rbacMiddleware.js (Enhanced)

const authorize = (requiredPermissions = []) => {
  return async (req, res, next) => {
    const userId = req.user.id;
    
    // 1. Check Redis cache first
    const cacheKey = `user:${userId}:permissions`;
    let userPermissions = await redis.get(cacheKey);
    
    if (userPermissions) {
      userPermissions = JSON.parse(userPermissions);
    } else {
      // 2. Cache miss - query database
      const user = await User.findById(userId)
        .populate({
          path: 'roles',
          populate: { path: 'permissions' }
        })
        .lean();
      
      if (!user) {
        return res.status(401).json({ 
          success: false, 
          message: 'User not found' 
        });
      }
      
      // 3. Flatten and deduplicate permissions
      const permissionSet = new Set();
      const isSuperAdmin = user.roles.some(r => r.name === 'SUPER_ADMIN');
      
      user.roles.forEach(role => {
        role.permissions.forEach(perm => {
          permissionSet.add(perm.name);
        });
      });
      
      userPermissions = {
        roles: user.roles.map(r => r.name),
        permissions: Array.from(permissionSet),
        isSuperAdmin,
        cachedAt: Date.now()
      };
      
      // 4. Cache for 15 minutes
      await redis.setex(cacheKey, 900, JSON.stringify(userPermissions));
    }
    
    // 5. Authorization check
    if (userPermissions.isSuperAdmin) {
      return next();  // Bypass all checks
    }
    
    const hasPermission = requiredPermissions.some(perm => 
      userPermissions.permissions.includes(perm)
    );
    
    if (!hasPermission) {
      return res.status(403).json({
        success: false,
        message: 'Insufficient permissions',
        error: {
          code: 'FORBIDDEN',
          required: requiredPermissions,
          userHas: userPermissions.permissions
        }
      });
    }
    
    // Attach permissions to request for further use
    req.userPermissions = userPermissions;
    next();
  };
};
```

---

## 💾 CACHING STRATEGY

### **Redis Integration Architecture**

```mermaid
graph LR
    subgraph "Application Server"
        APP[Express App]
        CACHE_SERVICE[Cache Service<br/>Abstraction Layer]
    end
    
    subgraph "Cache Types"
        C1[HTTP Response Cache<br/>TTL: 5-60 min]
        C2[Database Query Cache<br/>TTL: 5-15 min]
        C3[Session Cache<br/>TTL: 7 days]
        C4[Rate Limit Cache<br/>TTL: 15 min]
        C5[RBAC Permission Cache<br/>TTL: 15 min]
    end
    
    subgraph "Redis Cluster"
        REDIS1[(Redis Master)]
        REDIS2[(Redis Replica 1)]
        REDIS3[(Redis Replica 2)]
    end
    
    subgraph "Cache Invalidation"
        EVENT[Event Bus]
        INVALIDATE[Cache Invalidation<br/>On data change]
    end

    APP --> CACHE_SERVICE
    CACHE_SERVICE --> C1
    CACHE_SERVICE --> C2
    CACHE_SERVICE --> C3
    CACHE_SERVICE --> C4
    CACHE_SERVICE --> C5
    
    C1 --> REDIS1
    C2 --> REDIS1
    C3 --> REDIS1
    C4 --> REDIS1
    C5 --> REDIS1
    
    REDIS1 --> REDIS2
    REDIS1 --> REDIS3
    
    APP --> EVENT
    EVENT --> INVALIDATE
    INVALIDATE --> CACHE_SERVICE

    style REDIS1 fill:#d1ecf1
```

---

### **Cache Service Implementation**

```javascript
// services/cache/cacheService.js

class CacheService {
  constructor(redisClient) {
    this.redis = redisClient;
  }

  // Generic get/set
  async get(key) {
    const data = await this.redis.get(key);
    return data ? JSON.parse(data) : null;
  }

  async set(key, value, ttl = 3600) {
    await this.redis.setex(key, ttl, JSON.stringify(value));
  }

  async del(key) {
    await this.redis.del(key);
  }

  // Pattern-based deletion (e.g., all user caches)
  async delPattern(pattern) {
    const keys = await this.redis.keys(pattern);
    if (keys.length > 0) {
      await this.redis.del(...keys);
    }
  }

  // Product cache (5 min TTL)
  async getProduct(productId) {
    return this.get(`product:${productId}`);
  }

  async setProduct(productId, productData) {
    return this.set(`product:${productId}`, productData, 300);
  }

  async invalidateProduct(productId) {
    await this.del(`product:${productId}`);
    // Also invalidate category cache if product is in category
    await this.delPattern(`category:*:products`);
  }

  // User permissions cache (15 min TTL)
  async getUserPermissions(userId) {
    return this.get(`user:${userId}:permissions`);
  }

  async setUserPermissions(userId, permissions) {
    return this.set(`user:${userId}:permissions`, permissions, 900);
  }

  async invalidateUserPermissions(userId) {
    await this.del(`user:${userId}:permissions`);
  }

  // Category products cache (10 min TTL)
  async getCategoryProducts(categoryId, page = 1) {
    return this.get(`category:${categoryId}:products:page:${page}`);
  }

  async setCategoryProducts(categoryId, page, products) {
    return this.set(`category:${categoryId}:products:page:${page}`, products, 600);
  }

  // Dashboard metrics cache (1 min TTL for real-time feel)
  async getDashboardMetrics() {
    return this.get('dashboard:metrics');
  }

  async setDashboardMetrics(metrics) {
    return this.set('dashboard:metrics', metrics, 60);
  }
}

module.exports = CacheService;
```

---

### **Cache Invalidation Events**

```javascript
// services/events/eventBus.js

const EventEmitter = require('events');
const cacheService = require('../cache/cacheService');

class EventBus extends EventEmitter {}
const eventBus = new EventBus();

// Product updated → invalidate product cache
eventBus.on('product.updated', async ({ productId }) => {
  await cacheService.invalidateProduct(productId);
});

// User role changed → invalidate permissions cache
eventBus.on('user.roleChanged', async ({ userId }) => {
  await cacheService.invalidateUserPermissions(userId);
});

// Order created → invalidate dashboard cache
eventBus.on('order.created', async () => {
  await cacheService.del('dashboard:metrics');
});

module.exports = eventBus;
```

---

## 📈 ANALYTICS AGGREGATION LAYER

### **Analytics Service Architecture**

```javascript
// services/analytics/analyticsService.js

class AnalyticsService {
  constructor(orderRepo, productRepo, userRepo) {
    this.orderRepo = orderRepo;
    this.productRepo = productRepo;
    this.userRepo = userRepo;
  }

  /**
   * Get real-time sales metrics
   * Uses materialized views + current day aggregation
   */
  async getSalesMetrics(startDate, endDate) {
    // Query materialized DailySales for past days
    const historicalSales = await DailySales.find({
      date: { $gte: startDate, $lt: new Date().setHours(0, 0, 0, 0) }
    });

    // Aggregate today's sales in real-time
    const todaySales = await Order.aggregate([
      {
        $match: {
          createdAt: { 
            $gte: new Date().setHours(0, 0, 0, 0),
            $lte: new Date()
          }
        }
      },
      {
        $group: {
          _id: null,
          revenue: { $sum: '$totalPrice' },
          ordersCount: { $sum: 1 },
          averageOrderValue: { $avg: '$totalPrice' }
        }
      }
    ]);

    return {
      historical: historicalSales,
      today: todaySales[0] || { revenue: 0, ordersCount: 0, averageOrderValue: 0 }
    };
  }

  /**
   * Product performance aggregation
   * Analyzes sales, views, conversion rates
   */
  async getProductPerformance(productId, period = 'MONTHLY') {
    const { startDate, endDate } = this._getPeriodDates(period);

    const performance = await Order.aggregate([
      {
        $match: {
          createdAt: { $gte: startDate, $lte: endDate }
        }
      },
      { $unwind: '$items' },
      {
        $match: {
          'items.productId': new mongoose.Types.ObjectId(productId)
        }
      },
      {
        $group: {
          _id: '$items.productId',
          unitsSold: { $sum: '$items.quantity' },
          revenue: { $sum: { $multiply: ['$items.price', '$items.quantity'] } },
          ordersCount: { $sum: 1 }
        }
      }
    ]);

    // Get product views from analytics collection (if implemented)
    const product = await Product.findById(productId);

    return {
      ...performance[0],
      views: product.views || 0,
      conversionRate: product.views > 0 
        ? ((performance[0]?.unitsSold || 0) / product.views * 100).toFixed(2)
        : 0
    };
  }

  /**
   * Customer analytics
   * LTV, retention, segmentation
   */
  async getCustomerAnalytics() {
    const customerStats = await Order.aggregate([
      {
        $group: {
          _id: '$user',
          ordersCount: { $sum: 1 },
          totalSpent: { $sum: '$totalPrice' },
          lastOrderDate: { $max: '$createdAt' }
        }
      },
      {
        $group: {
          _id: null,
          totalCustomers: { $sum: 1 },
          averageLTV: { $avg: '$totalSpent' },
          activeCustomers: {
            $sum: {
              $cond: [
                { $gte: ['$lastOrderDate', new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)] },
                1,
                0
              ]
            }
          }
        }
      }
    ]);

    return customerStats[0];
  }

  _getPeriodDates(period) {
    const now = new Date();
    const startDate = new Date();

    switch (period) {
      case 'DAILY':
        startDate.setHours(0, 0, 0, 0);
        break;
      case 'WEEKLY':
        startDate.setDate(now.getDate() - 7);
        break;
      case 'MONTHLY':
        startDate.setMonth(now.getMonth() - 1);
        break;
      case 'YEARLY':
        startDate.setFullYear(now.getFullYear() - 1);
        break;
    }

    return { startDate, endDate: now };
  }
}

module.exports = AnalyticsService;
```

---

### **Scheduled Aggregation Jobs**

```javascript
// jobs/analyticsAggregation.js

const cron = require('node-cron');
const DailySales = require('../models/Analytics/DailySales');
const Order = require('../models/Order');

/**
 * Run nightly at 1 AM
 * Aggregates previous day's sales into materialized view
 */
cron.schedule('0 1 * * *', async () => {
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  yesterday.setHours(0, 0, 0, 0);

  const endOfYesterday = new Date(yesterday);
  endOfYesterday.setHours(23, 59, 59, 999);

  console.log(`[Analytics] Aggregating sales for ${yesterday.toDateString()}`);

  const salesData = await Order.aggregate([
    {
      $match: {
        createdAt: { $gte: yesterday, $lte: endOfYesterday }
      }
    },
    {
      $group: {
        _id: null,
        revenue: { $sum: '$totalPrice' },
        ordersCount: { $sum: 1 },
        itemsSold: { $sum: { $size: '$items' } },
        averageOrderValue: { $avg: '$totalPrice' }
      }
    },
    {
      $project: {
        _id: 0,
        date: yesterday,
        revenue: 1,
        ordersCount: 1,
        itemsSold: 1,
        averageOrderValue: 1
      }
    }
  ]);

  if (salesData.length > 0) {
    await DailySales.findOneAndUpdate(
      { date: yesterday },
      salesData[0],
      { upsert: true }
    );

    console.log(`[Analytics] ✅ Sales aggregated: ${salesData[0].ordersCount} orders, $${salesData[0].revenue}`);
  }
});
```

---

## 📚 DOCUMENTATION FRAMEWORK

### **1. Functional Requirements Document (FRD)**

**Template Structure**:
```markdown
# Functional Requirements Document (FRD)
## E-Commerce Platform

### 1. OVERVIEW
- Project Name
- Version
- Date
- Stakeholders

### 2. BUSINESS OBJECTIVES
- Primary goals
- Success metrics
- Target users

### 3. FUNCTIONAL REQUIREMENTS

#### 3.1 User Management
- FR-UM-001: User registration with email verification
- FR-UM-002: Multi-role support (10 roles)
- FR-UM-003: Password reset flow
...

#### 3.2 Product Management
- FR-PM-001: Product CRUD with image upload
- FR-PM-002: Product variants (size, color)
- FR-PM-003: Category hierarchy (3 levels)
...

#### 3.3 Order Processing
- FR-OP-001: Shopping cart with real-time validation
- FR-OP-002: Multi-step checkout
- FR-OP-003: Order confirmation email
...

### 4. NON-FUNCTIONAL REQUIREMENTS
- Performance: < 200ms response time (p95)
- Scalability: 100k concurrent users
- Availability: 99.9% uptime
- Security: OWASP Top 10 compliance

### 5. USER STORIES
- As a customer, I want to...
- As an admin, I need to...
- As a warehouse manager, I should...

### 6. ACCEPTANCE CRITERIA
- Given/When/Then scenarios
```

**Location**: `/docs/FRD.md`

---

### **2. Technical Requirements Document (TRD)**

**Template Structure**:
```markdown
# Technical Requirements Document (TRD)

### 1. TECHNICAL ARCHITECTURE
- System architecture diagram
- Technology stack
- Third-party integrations

### 2. API SPECIFICATIONS
#### 2.1 Authentication API
- POST /api/auth/register
  - Request schema
  - Response schema
  - Error codes
  - Rate limits

### 3. DATABASE DESIGN
- ER Diagram
- Collections/tables
- Indexes
- Relationships

### 4. SECURITY REQUIREMENTS
- Authentication: JWT + Refresh Token
- Authorization: RBAC with 20 permissions
- Data encryption: AES-256 at rest
- Transport security: TLS 1.3

### 5. PERFORMANCE REQUIREMENTS
- API response time: < 200ms (p95)
- Database query time: < 50ms (p95)
- Cache hit rate: > 80%
- Concurrent users: 100k

### 6. SCALABILITY DESIGN
- Horizontal scaling strategy
- Load balancing
- Database sharding
- Caching layers

### 7. MONITORING & LOGGING
- Application metrics (APM)
- Database metrics
- Error tracking
- Audit logging

### 8. DEPLOYMENT ARCHITECTURE
- CI/CD pipeline
- Container orchestration
- Environment management
- Rollback strategy
```

**Location**: `/docs/TRD.md`

---

### **3. Database Documentation**

**Template Structure**:
```markdown
# Database Documentation

## Collections Overview

### Users Collection
**Purpose**: Store user accounts and authentication data

**Schema**:
| Field | Type | Required | Indexed | Description |
|-------|------|----------|---------|-------------|
| email | String | Yes | Yes (unique) | User email address |
| password | String | Yes | No | Bcrypt hashed password |
| roles | [ObjectId] | Yes | Yes | Reference to Role collection |
...

**Indexes**:
1. `{ email: 1 }` - Unique, login queries
2. `{ roles: 1, accountStatus: 1 }` - RBAC filtering
3. `{ createdAt: -1 }` - User registration reports

**Relationships**:
- User → Role (Many-to-Many via roles array)
- User → Order (One-to-Many)
- User → Review (One-to-Many)

**Sample Document**:
```json
{
  "_id": "507f1f77bcf86cd799439011",
  "email": "user@example.com",
  "roles": ["507f1f77bcf86cd799439012"],
  "accountStatus": "active",
  "createdAt": "2026-04-23T00:00:00.000Z"
}
```

**Queries**:
```javascript
// Find user by email
db.users.findOne({ email: "user@example.com" })

// Find all users with ADMIN role
db.users.find({ roles: { $in: [adminRoleId] } })
```
```

**Location**: `/docs/DATABASE.md`

---

### **4. API Documentation (Swagger/OpenAPI)**

**Implementation**:
```javascript
// swagger.js

/**
 * @swagger
 * /api/auth/register:
 *   post:
 *     summary: Register new user
 *     tags: [Authentication]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - email
 *               - password
 *             properties:
 *               name:
 *                 type: string
 *                 example: John Doe
 *               email:
 *                 type: string
 *                 format: email
 *                 example: john@example.com
 *               password:
 *                 type: string
 *                 format: password
 *                 minLength: 8
 *     responses:
 *       201:
 *         description: User registered successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   $ref: '#/components/schemas/User'
 *       400:
 *         description: Validation error
 *       409:
 *         description: Email already exists
 *     security: []
 */
```

**Access**: `http://localhost:5000/api-docs`

---

## 🚀 MIGRATION ROADMAP

### **Phase 1: Foundation (Week 1-2)**
✅ **Done**:
- Clean architecture
- RBAC system
- Authentication

🔨 **To Do**:
- [ ] Redis integration
- [ ] Enhanced indexing
- [ ] Permission caching
- [ ] Fix race conditions in orderService
- [ ] Rate limiter (Redis-based)

---

### **Phase 2: Core E-Commerce (Week 3-5)**
- [ ] Category & Brand models
- [ ] Product variants
- [ ] Coupon system
- [ ] Shipping module
- [ ] Payment integration (Stripe full implementation)
- [ ] Notification service (Email, SMS)

---

### **Phase 3: Analytics & Dashboard (Week 6-7)**
- [ ] Analytics service
- [ ] Materialized views
- [ ] Real-time dashboard (WebSocket)
- [ ] Scheduled aggregation jobs
- [ ] PDF/CSV export

---

### **Phase 4: Advanced Features (Week 8-9)**
- [ ] Product recommendations
- [ ] Inventory forecasting
- [ ] Return/exchange management
- [ ] Content management
- [ ] Customer support tickets

---

### **Phase 5: Production Readiness (Week 10)**
- [ ] Load testing (100k concurrent users)
- [ ] Security audit
- [ ] Performance optimization
- [ ] Monitoring setup (Prometheus, Grafana)
- [ ] CI/CD pipeline
- [ ] Documentation completion

---

## 📝 IMPLEMENTATION CHECKLIST

### **Before Coding**
- [ ] Review this blueprint with stakeholders
- [ ] Finalize business requirements (FRD)
- [ ] Create wireframes for dashboards
- [ ] Set up development environment
- [ ] Initialize Redis connection
- [ ] Plan database migration strategy

### **During Implementation**
- [ ] Follow module breakdown structure
- [ ] Write tests for each component (TDD)
- [ ] Update API documentation (Swagger)
- [ ] Implement caching incrementally
- [ ] Track progress in project management tool

### **Post-Implementation**
- [ ] Performance testing
- [ ] Security audit
- [ ] Documentation review
- [ ] User acceptance testing (UAT)
- [ ] Production deployment plan

---

## 🎯 SUCCESS METRICS

### **Technical Metrics**
- API response time (p95): < 200ms
- Cache hit rate: > 80%
- Database query time (p95): < 50ms
- Error rate: < 0.1%
- Test coverage: > 80%

### **Business Metrics**
- System uptime: 99.9%
- Concurrent users supported: 100k+
- Order processing time: < 5 seconds
- Search response time: < 100ms
- Dashboard load time: < 1 second

---

## 📞 NEXT STEPS

**Immediate Actions**:
1. Review this blueprint
2. Approve architecture changes
3. Prioritize modules (Phase 1 critical)
4. Set up Redis infrastructure
5. Begin implementation with Phase 1

**Questions to Answer**:
1. Which modules are highest priority?
2. What is the target launch date?
3. Are there any third-party integrations we must support?
4. What is the budget for infrastructure (Redis, monitoring)?
5. Do we need multi-warehouse support immediately?

---

**Document Status**: 🔵 **READY FOR REVIEW**  
**Awaiting Approval**: Architecture changes, module prioritization, timeline confirmation

---

*This blueprint serves as the comprehensive guide for transforming the current system into a full enterprise-level E-commerce platform. No code should be modified until this blueprint is reviewed and approved.*
