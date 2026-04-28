# Technical Requirements Document (TRD)

**System:** Nexora Commerce  
**Document version:** 1.0  
**Last updated:** April 2026  

---

## 1. Purpose

This TRD specifies **how** the system is structured: architecture, components, integrations, infrastructure, tooling, and **diagram specifications**. It complements the [Project Overview](./PROJECT-OVERVIEW.md), [FRD](./FUNCTIONAL-REQUIREMENTS.md), and [API Documentation](./API-DOCUMENTATION.md).

---

## 2. High-level architecture

The system follows a **three-tier pattern**: SPA client → REST API → persistence and optional infrastructure services.

```mermaid
flowchart LR
  subgraph Client
    FE[React SPA / Vite]
  end
  subgraph API
    EX[Express.js]
    MW[Middleware: auth, RBAC, rate limit, errors]
    RT[Routes / controllers / services]
  end
  subgraph Data
    MDB[(MongoDB)]
  end
  subgraph Optional
    RD[(Redis)]
    Q[BullMQ]
    WS[Socket.io / realtime]
  end
  FE -->|HTTPS JSON /api| EX
  EX --> MW --> RT
  RT --> MDB
  RT -.-> RD
  RT -.-> Q
  RT -.-> WS
```

---

## 3. Repository layout

| Path | Responsibility |
|------|----------------|
| `frontend/` | Vite + React 18, React Router, Tailwind, feature folders (`features/auth`, `features/shop`, `features/admin`), shared UI, i18n JSON. |
| `backend/` | Express app (`src/app.js`), route registration (`src/routes/`), domain modules under `src/modules/*`, core middleware and security, tests under `src/tests/`. |
| `backend/server.js` | HTTP server entry (process listen). |
| `backend/public/uploads/` | Served static product images under `/uploads`. |

---

## 4. Logical component diagram

```mermaid
flowchart TB
  subgraph Frontend
    Shop[Shop layout & pages]
    Admin[Admin layout & pages]
    AuthCtx[Auth context]
    CartCtx[Cart context]
  end
  subgraph Backend_domains
    AuthM[auth: register/login/refresh/logout]
    UsersM[users: profile]
    ProdM[products + inventory]
    CatM[categories]
    CartM[cart]
    OrdM[orders]
    RevM[reviews]
    AnaM[analytics]
    RBAC[rbac: roles/permissions]
    HealthM[health]
  end
  Shop --> AuthCtx
  Admin --> AuthCtx
  Shop --> CartCtx
  AuthCtx -->|JWT Bearer| AuthM
  CartCtx --> CartM
  Shop --> ProdM
  Admin --> ProdM
  Admin --> OrdM
  Admin --> AnaM
  RevM --> ProdM
  OrdM --> ProdM
  RBAC --> ProdM
  RBAC --> OrdM
  RBAC --> CartM
```

---

## 5. Request path (typical authenticated API call)

```mermaid
sequenceDiagram
  participant C as Client
  participant E as Express
  participant L as Rate limiter
  participant A as authenticate
  participant R as requirePermission
  participant S as Service / repository
  participant D as MongoDB
  C->>E: HTTP + Authorization Bearer
  E->>L: apiLimiter
  L->>A: JWT verify + load user
  A->>R: permission check
  R->>S: business logic
  S->>D: query / write
  D-->>S: result
  S-->>C: JSON success / error envelope
```

---

## 6. Order status state machine (server rules)

```mermaid
stateDiagram-v2
  [*] --> PENDING
  PENDING --> CONFIRMED
  PENDING --> CANCELLED
  CONFIRMED --> PROCESSING
  CONFIRMED --> CANCELLED
  PROCESSING --> SHIPPED
  PROCESSING --> CANCELLED
  SHIPPED --> DELIVERED
  DELIVERED --> [*]
  CANCELLED --> [*]
```

Invalid transitions are rejected at the API layer.

---

## 7. Data layer (MongoDB / Mongoose)

Collections map to **Mongoose models** (not SQL tables). Relationships use `ObjectId` references.

### 7.1 Entity–relationship (conceptual)

```mermaid
erDiagram
  USER ||--o{ ORDER : places
  USER ||--o| CART : owns
  USER ||--o{ REVIEW : writes
  PRODUCT }o--|| CATEGORY : belongs_to
  PRODUCT ||--o{ REVIEW : receives
  ORDER ||--o{ REVIEW : qualifies
  ROLE ||--o{ PERMISSION : grants
  USER {
    string name
    string email UK
    string password_hash
    string role
    string accountStatus
    boolean emailVerified
  }
  PRODUCT {
    string name
    string slug UK
    number price
    number stock
    objectId category
    string status
    boolean isActive
    object rating
  }
  ORDER {
    objectId user
    string orderNumber UK
    array items_snapshot
    string status
    string paymentStatus
  }
  CART {
    objectId user UK
    array items
    number totalAmount
  }
  REVIEW {
    objectId user
    objectId product
    objectId order
    int rating
    string comment
  }
```

### 7.2 Collection summary

| Collection | Purpose | Notable constraints |
|------------|---------|----------------------|
| `users` | Credentials, role, account status, lockout fields | Unique email; password `select: false` by default. |
| `products` | Catalog, pricing, stock, images, slug | Unique slug; text index on name/description; `category` ref; `status` / `isActive` sync on save. |
| `categories` | Hierarchy-capable taxonomy | Unique name/slug; optional `parent` self-reference. |
| `carts` | One cart per user | Unique `user`; line items hold `product`, `quantity`, `price`. |
| `orders` | Purchase records | Unique `orderNumber`; items are **embedded snapshots**; status enum + `statusHistory`. |
| `reviews` | Post-purchase feedback | **Compound unique** `{ user, product }`; post-hooks update product `rating.average` / `rating.count`. |
| `roles` | RBAC roles | `name` enum `admin` / `customer`; refs to `permissions`. |
| `permissions` | RBAC permissions | `resource` + `action` enums; unique `name`. |

**Field-level schema (tables per collection), index scripts, and extended notes:** [Database Schema Documentation](./DATABASE-SCHEMA.md).

---

## 8. Integrations and infrastructure

### 8.1 Required

| Component | Role |
|-----------|------|
| **Node.js** | Runtime for API. |
| **MongoDB** | Primary data store (`MONGODB_URI` / `MONGO_URI` per env). |
| **JWT** | Access (and refresh) token signing; secret from `JWT_SECRET`. |

### 8.2 Optional / environment-driven

| Component | Role |
|-----------|------|
| **Redis** | Distributed rate limiting, caching (`REDIS_HOST`, `REDIS_PORT`, etc.). |
| **BullMQ** | Background jobs / queue health. |
| **Cloudinary** | Cloud image pipeline when configured (`CLOUDINARY_*`). |
| **SMTP** | Transactional email (`SMTP_*`, `SMTP_FROM`). |
| **Stripe** | Payments when wired (`STRIPE_SECRET_KEY`). |
| **Socket.io** | Real-time gateway module (usage depends on deployment). |

### 8.3 Server configuration (reference)

| Variable (examples) | Purpose |
|---------------------|---------|
| `NODE_ENV`, `PORT` | Environment and listen port. |
| `MONGODB_URI` | Database connection string. |
| `JWT_SECRET`, `JWT_EXPIRES_IN`, `JWT_REFRESH_EXPIRES_IN` | Token lifecycle. |
| `CLIENT_URL` | CORS allowlist primary origin (plus localhost dev ports in code). |
| `REDIS_*`, `CACHE_*`, `RATE_LIMIT_*` | Scaling and protection tuning. |

See `backend/.env.example` for the authoritative list.

---

## 9. Security and cross-cutting

- **Helmet**-style security headers, **compression**, body size limits, request sanitization, query complexity limits (see `src/app.js` and performance middleware).
- **CORS** with explicit origin handling and `credentials: true` for cookie-based refresh flows.
- **Rate limiting** on `/api` (in-memory layer + optional Redis-backed distributed limiter).
- **RBAC** middleware: permissions such as `product:create`, `order:manage`, `cart:manage`, `analytics:view`.
- **Admin router** stack: `authenticate` + `requireAdmin` for `/api/admin/*`.
- **Static uploads** with `Cross-Origin-Resource-Policy: cross-origin` for images loaded from a different dev port.

---

## 10. Development tools, frameworks, and libraries

### 10.1 Frontend (`frontend/package.json`)

| Technology | Use |
|------------|-----|
| React 18 | UI |
| Vite | Build & dev server |
| React Router v6 | Routing |
| Tailwind CSS | Styling |
| Axios | HTTP client |
| Formik + Yup | Forms / validation |
| TanStack React Query | Server state |
| Lucide React | Icons |
| react-hot-toast | Notifications |
| class-variance-authority, clsx, tailwind-merge | Component styling utilities |
| @radix-ui/react-slot | Primitive used by shared `Button` |

### 10.2 Backend (`backend/package.json`)

| Technology | Use |
|------------|-----|
| Express 4 | HTTP API |
| Mongoose 8 | ODM for MongoDB |
| jsonwebtoken | JWT |
| bcrypt | Password hashing |
| cookie-parser | Refresh cookie |
| cors, helmet (via performance middleware), compression, morgan | Web stack |
| express-rate-limit | Throttling |
| multer | Uploads |
| swagger-jsdoc + swagger-ui-express | `/api/docs` |
| Jest + Supertest + mongodb-memory-server | Tests |

---

## 11. Diagrams — Mermaid (this document)

All diagrams above are **Mermaid** source. To include them in a PDF:

1. Copy each fenced `mermaid` block into [Mermaid Live Editor](https://mermaid.live) or your Markdown tool that supports Mermaid (VS Code, GitHub, etc.).
2. Export as **PNG** or **SVG** and embed into the PDF version of this TRD.

---

## 12. Diagrams — Draw.io (diagrams.net) guidance

**Instruction for your colleague:** Reproduce or extend the same ideas using **diagrams.net** (formerly Draw.io) for polished layouts, icons, and branding.

### 12.1 Recommended Draw.io diagrams

| # | Diagram name | Suggested content |
|---|----------------|-------------------|
| 1 | **System context** | Browser (SPA), API server, MongoDB, optional Redis/Stripe/SMTP/Cloudinary as external actors. |
| 2 | **Deployment** | Optional: two nodes (client static host + API VM/container), connection strings as labels only (no secrets in diagram). |
| 3 | **Component** | Boxes: Auth, Catalog, Cart, Orders, Reviews, Analytics, Admin API; arrows for “depends on” / “calls”. |
| 4 | **Order lifecycle** | Same states as §6; use swimlanes for **Customer** vs **Admin** actions. |
| 5 | **ERD (logical)** | Entities User, Product, Category, Cart, Order, Review, Role, Permission — relationships as crow’s foot style. |

### 12.2 How to create (diagrams.net)

1. Open [https://app.diagrams.net](https://app.diagrams.net).  
2. Create a new blank diagram or use template **“Software” → “High level architecture”** as a starting point.  
3. Use **layers** or **multiple pages** (tabs) for diagrams 1–5 to keep the file organized.  
4. Export: **File → Export as → PDF** (single diagram page) or **PNG** for insertion into a master PDF.  
5. **Naming:** e.g. `nexora-architecture.drawio` stored alongside this repo’s `docs/` folder (optional team convention).

### 12.3 Consistency with Mermaid

- Use **the same entity names** (User, Order, Product, …) as in §7.1 so reviewers can map Mermaid ↔ Draw.io quickly.  
- Do **not** paste production secrets into diagrams; use placeholders like `MONGODB_URI (env)`.

---

## 13. Testing and quality

- Backend: `npm test` (Jest, in-band) including integration tests against in-memory MongoDB where configured.  
- Frontend: `npm run lint`, `npm run build`.

---

## 14. API discovery

Interactive OpenAPI/Swagger: **`GET /api/docs`** (Swagger UI) when the API is running. Detailed route tables and samples: [API Documentation](./API-DOCUMENTATION.md).
