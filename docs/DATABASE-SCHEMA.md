# Database Schema Documentation

**وثيقة مخطط قاعدة البيانات — Database Schema**  
**System:** Nexora Commerce  
**Engine:** MongoDB (ODM: Mongoose)  
**Document version:** 1.0  
**Last updated:** April 2026  

---

## 1. Purpose

This document describes the **logical and physical data model** for Nexora Commerce: collections (MongoDB “tables”), fields, types, constraints, indexes, and relationships. Implementation source of truth lives under `backend/src/modules/**/models/`.

**Related:** [FRD](./FUNCTIONAL-REQUIREMENTS.md) · [TRD](./TECHNICAL-REQUIREMENTS.md) · [API](./API-DOCUMENTATION.md)

---

## 2. Conventions

| Concept | Description |
|---------|-------------|
| **Collection** | MongoDB collection name defaults to lowercase plural of model (`users`, `products`, …). |
| **ObjectId** | 12-byte BSON id; referenced as `ObjectId` in relationships. |
| **Embedded subdocument** | Schema nested inside a parent (e.g. order line items). |
| **Ref** | `ref: 'ModelName'` for `populate()` joins in application code. |
| **Timestamps** | `timestamps: true` adds `createdAt`, `updatedAt` automatically where enabled. |

---

## 3. Entity-relationship overview

```mermaid
erDiagram
  USER ||--o{ ORDER : places
  USER ||--o| CART : owns
  USER ||--o{ REVIEW : writes
  USER }o--|| ROLE : "role field enum"
  PRODUCT }o--|| CATEGORY : in
  PRODUCT ||--o{ REVIEW : has
  ORDER ||--o{ REVIEW : "eligibility context"
  ROLE ||--o{ PERMISSION : includes
```

**Note:** `Role` and `Permission` are RBAC documents; `User.role` is a string enum (`admin` | `customer`) aligned with access patterns.

---

## 4. Collection: `users`

**Model file:** `backend/src/modules/users/models/User.js`  
**Purpose:** Authentication identity, profile fields, account state.

### 4.1 Fields

| Field | Type | Required | Notes |
|-------|------|----------|--------|
| `_id` | ObjectId | auto | Primary key. |
| `name` | String | yes | Trim; 2–50 chars. |
| `email` | String | yes | Unique, lowercase, valid email format. |
| `password` | String | yes | Hashed on save; `select: false` by default. |
| `role` | String | no | Enum: `admin`, `customer`; default `customer`. |
| `accountStatus` | String | no | Enum: `active`, `inactive`, `locked`; default `active`. |
| `emailVerified` | Boolean | no | Default `false`. |
| `emailVerificationToken` | String | no | `select: false`. |
| `emailVerificationExpires` | Date | no | `select: false`. |
| `refreshTokenHash` | String | no | `select: false`. |
| `lastLogin` | Date | no | |
| `loginAttempts` | Number | no | Default `0`. |
| `lockUntil` | Date | no | Account lock expiry. |
| `createdAt` / `updatedAt` | Date | auto | From `timestamps: true`. |

### 4.2 Indexes and constraints

- **Unique:** `email`.  
- **Index:** `{ accountStatus: 1 }`.  
- **Instance methods:** `comparePassword`, `isLocked`, `incrementLoginAttempts`, `resetLoginAttempts`, `toSafeObject`.

---

## 5. Collection: `categories`

**Model file:** `backend/src/modules/categories/models/Category.js`  
**Purpose:** Product taxonomy; optional parent for hierarchy.

### 5.1 Fields

| Field | Type | Required | Notes |
|-------|------|----------|--------|
| `name` | String | yes | Unique, trim; 2–100 chars. |
| `slug` | String | yes | Unique, lowercase; auto from name on save if empty. |
| `description` | String | no | Max 500 chars. |
| `parent` | ObjectId → Category | no | Default `null` (root). |
| `isActive` | Boolean | no | Default `true`; indexed. |
| `createdBy` | ObjectId → User | no | |
| `createdAt` / `updatedAt` | Date | auto | |

### 5.2 Indexes and constraints

- **Unique:** `name`, `slug`.  
- **Index:** `isActive`, `parent` (see also `scripts/createIndexes.js`).  
- **Virtual:** `subcategories` (children).

---

## 6. Collection: `products`

**Model file:** `backend/src/modules/products/models/Product.js`  
**Purpose:** Sellable items, pricing, stock, media, visibility.

### 6.1 Fields

| Field | Type | Required | Notes |
|-------|------|----------|--------|
| `name` | String | yes | Indexed; 3–200 chars. |
| `slug` | String | yes | Unique; generated from name when modified. |
| `description` | String | yes | 10–2000 chars. |
| `price` | Number | yes | ≥ 0. |
| `stock` | Number | yes | Non-negative integer; default `0`. |
| `category` | ObjectId → Category | yes | Indexed. |
| `brand` | String | no | Max 100 chars. |
| `discount` | Number | no | 0–100; default `0`. |
| `finalPrice` | Number | no | Computed on save from `price` and `discount`. |
| `images` | Array of subdocs | no | Each: `url` (required), `alt`, `isMain` (default false). |
| `tags` | [String] | no | Lowercased. |
| `lowStockThreshold` | Number | no | Default `10`. |
| `status` | String | no | Enum: `active`, `draft`, `hidden`; default `active`. |
| `isActive` | Boolean | no | Synced: `status === 'active'` on save. |
| `rating.average` | Number | no | 0–5; default `0`. |
| `rating.count` | Number | no | Default `0`; updated from reviews. |
| `createdBy` | ObjectId → User | no | |
| `createdAt` / `updatedAt` | Date | auto | |

### 6.2 Indexes and constraints

- **Compound:** `{ isActive: 1, category: 1 }`, `{ isActive: 1, createdAt: -1 }`.  
- **Text index:** `{ name: 'text', description: 'text' }`.  
- **Unique:** `slug`.  
- **Methods:** `isInStock`, `toSafeObject`.

---

## 7. Collection: `carts`

**Model file:** `backend/src/modules/cart/models/Cart.js`  
**Purpose:** One server-side cart per user.

### 7.1 Fields

| Field | Type | Required | Notes |
|-------|------|----------|--------|
| `user` | ObjectId → User | yes | **Unique** — one cart per user. |
| `items` | Array of embedded | no | Each item: see below. |
| `totalAmount` | Number | no | Default `0`; recomputed on save from lines. |
| `createdAt` / `updatedAt` | Date | auto | |

**Embedded `items[]` element:**

| Field | Type | Required | Notes |
|-------|------|----------|--------|
| `product` | ObjectId → Product | yes | |
| `quantity` | Number | yes | Integer ≥ 1. |
| `price` | Number | yes | Snapshot at add/update time; ≥ 0. |

### 7.2 Indexes and constraints

- **Unique:** `user`.  
- **Methods:** `addItem`, `removeItem`, `updateQuantity`, `clearCart`.

---

## 8. Collection: `orders`

**Model file:** `backend/src/modules/orders/models/Order.js`  
**Purpose:** Immutable purchase records; line items are **snapshots**.

### 8.1 Top-level fields

| Field | Type | Required | Notes |
|-------|------|----------|--------|
| `user` | ObjectId → User | yes | Buyer; indexed. |
| `adminOwner` | ObjectId → User | no | Optional ref to admin creator context; indexed. |
| `orderNumber` | String | yes | **Unique** human-readable id (e.g. `ORD-…`). |
| `items` | [embedded] | yes | See §8.2. |
| `subtotal` | Number | yes | Sum of line subtotals; ≥ 0. |
| `total` | Number | yes | Currently equals subtotal (tax/shipping future). |
| `status` | String | yes | Enum: `PENDING`, `CONFIRMED`, `PROCESSING`, `SHIPPED`, `DELIVERED`, `CANCELLED`; default `PENDING`. |
| `paymentStatus` | String | yes | Enum: `PENDING`, `PAID`, `FAILED`; default `PENDING`. |
| `statusHistory` | Array | no | `{ status, timestamp, updatedBy }`. |
| `cancelledAt` | Date | no | |
| `cancelledBy` | ObjectId → User | no | |
| `cancellationReason` | String | no | |
| `createdAt` / `updatedAt` | Date | auto | |

### 8.2 Embedded order line (`items[]`)

| Field | Type | Required | Notes |
|-------|------|----------|--------|
| `productId` | ObjectId → Product | yes | Reference id at order time. |
| `name` | String | yes | Product title snapshot. |
| `price` | Number | yes | Unit price snapshot; ≥ 0. |
| `quantity` | Number | yes | ≥ 1. |
| `subtotal` | Number | yes | ≥ 0. |

**No `_id`** on sub-schema (`_id: false`) — lines are not standalone documents.

### 8.3 Indexes

- `{ user: 1, createdAt: -1 }`, `{ status: 1, createdAt: -1 }`, `{ paymentStatus: 1, status: 1 }`.  
- Additional analytics indexes may be created via `scripts/createIndexes.js` (e.g. `items.productId`, `createdAt`).

### 8.4 State machine (constraints)

Valid transitions are enforced in application logic (`VALID_TRANSITIONS`):

| Current | Allowed next |
|---------|----------------|
| PENDING | CONFIRMED, CANCELLED |
| CONFIRMED | PROCESSING, CANCELLED |
| PROCESSING | SHIPPED, CANCELLED |
| SHIPPED | DELIVERED |
| DELIVERED | _(none)_ |
| CANCELLED | _(none)_ |

**Methods:** `isModifiable`, `isCancellable`, `addStatusHistory`; **static:** `generateOrderNumber`, `canTransitionTo`.

---

## 9. Collection: `reviews`

**Model file:** `backend/src/modules/reviews/models/Review.js`  
**Purpose:** Customer ratings tied to product and qualifying order.

### 9.1 Fields

| Field | Type | Required | Notes |
|-------|------|----------|--------|
| `user` | ObjectId → User | yes | |
| `product` | ObjectId → Product | yes | |
| `order` | ObjectId → Order | yes | Delivered-order context. |
| `rating` | Number | yes | 1–5. |
| `comment` | String | no | Max 1000 chars. |
| `createdAt` / `updatedAt` | Date | auto | |

### 9.2 Indexes and constraints

- **Compound unique:** `{ user: 1, product: 1 }` — at most one review per user per product.  
- **Post hooks:** Recompute `products.rating.average` and `products.rating.count` on save/delete.

---

## 10. Collection: `roles`

**Model file:** `backend/src/modules/rbac/models/Role.js`  
**Purpose:** RBAC role definitions linked to permissions.

### 10.1 Fields

| Field | Type | Required | Notes |
|-------|------|----------|--------|
| `name` | String | yes | Unique; enum `admin`, `customer` (lowercase). |
| `description` | String | yes | Max 200 chars. |
| `permissions` | [ObjectId → Permission] | no | |
| `isActive` | Boolean | no | Default `true`. |
| `createdAt` / `updatedAt` | Date | auto | |

### 10.2 Indexes

- `{ isActive: 1, name: 1 }`.

---

## 11. Collection: `permissions`

**Model file:** `backend/src/modules/rbac/models/Permission.js`  
**Purpose:** Atomic permissions for middleware checks (`resource:action` style naming in app).

### 11.1 Fields

| Field | Type | Required | Notes |
|-------|------|----------|--------|
| `name` | String | yes | Unique (e.g. `product:create`). |
| `description` | String | yes | Max 200 chars. |
| `resource` | String | yes | Enum: `product`, `category`, `cart`, `order`, `user`, `analytics`. |
| `action` | String | yes | Enum: `create`, `read`, `update`, `delete`, `manage`, `view`. |
| `isActive` | Boolean | no | Default `true`. |
| `createdAt` / `updatedAt` | Date | auto | |

### 11.2 Indexes

- `{ resource: 1, action: 1 }`, `{ isActive: 1, name: 1 }`.

---

## 12. Relationship cardinality (summary)

| From | To | Cardinality | Link field |
|------|-----|-------------|------------|
| User | Cart | 1 : 0..1 | `carts.user` |
| User | Order | 1 : many | `orders.user` |
| User | Review | 1 : many | `reviews.user` |
| Category | Product | 1 : many | `products.category` |
| Product | Review | 1 : many | `reviews.product` |
| Order | Review | 1 : many | `reviews.order` (eligibility) |
| Role | Permission | many : many | `roles.permissions[]` |

---

## 13. Index maintenance script

**File:** `backend/scripts/createIndexes.js`  

Creates or ensures indexes on `orders`, `products`, `users`, `categories`, `carts` for analytics and list performance. Run against your MongoDB instance when deploying or after major restores.

---

## 14. Data integrity rules (application-level)

1. **Orders:** Line `price` / `name` / `subtotal` are **snapshots**; changing a `Product` document does not rewrite old orders.  
2. **Stock:** Reserved/decremented through inventory services during checkout (see TRD / service code).  
3. **Reviews:** Uniqueness on `(user, product)`; product aggregates updated asynchronously via hooks/helper after upsert paths.

---

## 15. Mermaid — collections only (quick view)

```mermaid
flowchart TB
  subgraph collections
    users[(users)]
    categories[(categories)]
    products[(products)]
    carts[(carts)]
    orders[(orders)]
    reviews[(reviews)]
    roles[(roles)]
    permissions[(permissions)]
  end
  products --> categories
  products --> users
  carts --> users
  orders --> users
  reviews --> users
  reviews --> products
  reviews --> orders
  roles --> permissions
```

---

## 16. Draw.io (diagrams.net) suggestion

Recreate **§3** and **§15** as separate diagram pages:  
- Page 1: ER diagram with crow’s foot notation.  
- Page 2: Collection box diagram with index annotations on relationship edges.  
Export **PNG** or **PDF** for submission packages.

---

## 17. Document history

| Version | Date | Notes |
|---------|------|--------|
| 1.0 | Apr 2026 | Initial database schema documentation. |
