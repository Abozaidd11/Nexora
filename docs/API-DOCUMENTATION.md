# API Documentation

**Nexora Commerce — REST API**  
**Document version:** 2.0 (template-style)  
**Last updated:** April 2026  

This document follows a **per-API template**: *Description → Base URL → Endpoints → Parameters → Response → Example → Errors*. Additional endpoints are listed in **Appendix A**.

**Global notes**

- All JSON APIs are under path prefix **`/api`**.
- **Swagger UI (OpenAPI 3):** `GET /api/docs` on the same host as the API. The spec combines `swagger-jsdoc` scans with merged definitions in `backend/src/config/swagger.manual.paths.js`.
- **Postman / Insomnia / Apidog:** import [postman/Nexora-Commerce.postman_collection.json](./postman/Nexora-Commerce.postman_collection.json) (see [postman/README.md](./postman/README.md)).
- Unless noted, responses use the **success envelope**: `{ "success": true, "message": string, "data": object }`.
- Errors use: `{ "success": false, "message": string, "code": string, "timestamp": string }` (see each **Errors** section).

**Authentication (protected routes)**

- Header: `Authorization: Bearer <accessToken>`
- Refresh token may be issued as **httpOnly** cookie `refreshToken` on login/register; use `POST /api/auth/refresh` with credentials for renewal.

---

## API: System health check

### Description

Returns overall service health (application, database, and related checks as implemented). Used for monitoring and uptime probes.

### Base URL

```
http://localhost:5000/api
```

*(Replace host and port with your deployment: e.g. `https://api.yourstore.com/api`.)*

### Endpoints

**`GET /health`** — Returns a JSON object describing system health status.

### Parameters

None.

### Response

Returns a **flat JSON** object (this route does **not** wrap inside `data`):

- **`success`** — Boolean: `true` when overall status is healthy (HTTP **200**), `false` when degraded (HTTP **503**).
- **`status`** — `"healthy"` or `"degraded"`.
- **`timestamp`** — ISO timestamp string.
- **`uptime`** — Process uptime in seconds.
- **`services`** — Object with nested health objects:
  - **`database`** — MongoDB ping / stats.
  - **`redis`** — Redis connectivity.
  - **`queue`** — BullMQ / queue health.
  - **`system`** — Basic system metrics.

### Example

**Request**

```
GET http://localhost:5000/api/health
```

**Response**

```json
{
  "success": true,
  "status": "healthy",
  "timestamp": "2026-04-27T12:00:00.000Z",
  "uptime": 3600.5,
  "services": {
    "database": {
      "status": "healthy",
      "message": "MongoDB is responding",
      "connected": true,
      "stats": {
        "collections": 12,
        "dataSize": "2.50 MB",
        "indexSize": "0.40 MB"
      }
    },
    "redis": { "status": "healthy", "message": "..." },
    "queue": { "status": "healthy", "message": "..." },
    "system": {}
  }
}
```

### Errors

- **503 Service Unavailable** — Response body still JSON; `success: false` when the deployment is **degraded** (e.g. Redis down in non-test environments).
- **500 Internal Server Error** — Rare unhandled exception.

---

## API: List products (catalog)

### Description

Returns a **paginated list** of products available in the storefront, with optional filters by category and price range. Suitable for shop listing pages.

### Base URL

```
http://localhost:5000/api
```

### Endpoints

**`GET /products`** — Returns active catalog products plus pagination metadata.

### Parameters

- **`page`** *(optional)* — Page number, integer ≥ 1. Default: **1**.
- **`limit`** *(optional)* — Page size. Default: **20** (service default).
- **`category`** *(optional)* — Category **ObjectId**, or category **name** / **slug** string to filter by.
- **`minPrice`** *(optional)* — Minimum `price` (number).
- **`maxPrice`** *(optional)* — Maximum `price` (number).

### Response

Returns a JSON object (inside the standard `data` field on success):

- **`products`** — Array of product objects (fields include `_id`, `name`, `slug`, `description`, `price`, `finalPrice`, `stock`, `category`, `images`, `rating`, `status`, `isActive`, timestamps, etc.).
- **`pagination`** — Object with:
  - **`page`** — Current page index.
  - **`limit`** — Page size used.
  - **`total`** — Total matching documents.
  - **`pages`** — Total number of pages (`ceil(total / limit)`).

### Example

**Request**

```
GET http://localhost:5000/api/products?page=1&limit=5&maxPrice=500
```

**Response**

```json
{
  "success": true,
  "message": "Products retrieved successfully",
  "data": {
    "products": [
      {
        "_id": "674a1b2c3d4e5f6789012345",
        "name": "Wireless Headphones",
        "slug": "wireless-headphones",
        "description": "Noise-cancelling over-ear headphones with 30h battery.",
        "price": 199.99,
        "discount": 10,
        "finalPrice": 179.99,
        "stock": 42,
        "category": "674a0000000000000000001",
        "images": [{ "url": "/uploads/products/abc.jpg", "alt": "Headphones", "isMain": true }],
        "rating": { "average": 4.5, "count": 12 },
        "status": "active",
        "isActive": true
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 5,
      "total": 24,
      "pages": 5
    }
  }
}
```

### Errors

- **400 Bad Request** — Invalid query parameters where validated.
- **500 Internal Server Error** — Server or database failure.

---

## API: Get product by ID

### Description

Fetches a **single product** by its MongoDB identifier for the product detail page.

### Base URL

```
http://localhost:5000/api
```

### Endpoints

**`GET /products/:id`** — Returns one product document.

### Parameters

- **`id`** *(required, path)* — Product `_id` (24-character hex ObjectId string).

### Response

Returns a JSON object in `data` with product fields (same general shape as one element of `products` in the list API), including populated `category` when applicable.

### Example

**Request**

```
GET http://localhost:5000/api/products/674a1b2c3d4e5f6789012345
```

**Response**

```json
{
  "success": true,
  "message": "Product retrieved successfully",
  "data": {
    "_id": "674a1b2c3d4e5f6789012345",
    "name": "Wireless Headphones",
    "slug": "wireless-headphones",
    "description": "Noise-cancelling over-ear headphones with 30h battery.",
    "price": 199.99,
    "finalPrice": 179.99,
    "stock": 42,
    "category": { "_id": "674a0000000000000000001", "name": "Electronics", "slug": "electronics" },
    "images": [],
    "rating": { "average": 4.5, "count": 12 },
    "status": "active",
    "isActive": true
  }
}
```

### Errors

- **404 Not Found** — No product exists for the given `id`, or product is not available to public rules.
- **500 Internal Server Error** — Server failure.

---

## API: Search products

### Description

Full-text style **search** across the product catalog with pagination.

### Base URL

```
http://localhost:5000/api
```

### Endpoints

**`GET /products/search`** — Returns matching products and pagination.

### Parameters

- **`q`** *(required)* — Search query string.
- **`page`** *(optional)* — Page number. Default: **1**.
- **`limit`** *(optional)* — Page size. Default per service implementation.

### Response

Same general shape as **List products**: `products` array + `pagination` object inside `data`.

### Example

**Request**

```
GET http://localhost:5000/api/products/search?q=headphone&limit=10
```

**Response**

```json
{
  "success": true,
  "message": "Search completed successfully",
  "data": {
    "products": [],
    "pagination": { "page": 1, "limit": 10, "total": 0, "pages": 0 }
  }
}
```

### Errors

- **500 Internal Server Error** — Search or database failure.

---

## API: User login

### Description

Authenticates a user by **email** and **password**. Returns **access** and **refresh** tokens (and may set refresh token as httpOnly cookie). Rate-limited.

### Base URL

```
http://localhost:5000/api
```

### Endpoints

**`POST /auth/login`** — Returns user safe object and tokens on success.

### Parameters

None (query). Body parameters:

- **`email`** *(required)* — User email.
- **`password`** *(required)* — User password.

### Response

Returns a JSON object in `data`:

- **`user`** — Safe user fields (`_id`, `name`, `email`, `role`, `accountStatus`, `emailVerified`, etc.; no password hash).
- **`accessToken`** — JWT for `Authorization` header.
- **`refreshToken`** — Refresh token string (also duplicated in cookie when using browser + credentials).

### Example

**Request**

```
POST http://localhost:5000/api/auth/login
Content-Type: application/json

{
  "email": "jane@example.com",
  "password": "SecurePass123"
}
```

**Response**

```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": {
      "_id": "674a11111111111111111111",
      "name": "Jane Customer",
      "email": "jane@example.com",
      "role": "customer",
      "accountStatus": "active",
      "emailVerified": true
    },
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refreshToken": "opaque-or-jwt-refresh-string"
  }
}
```

### Errors

- **400 Bad Request** — Missing email or password (validation).
- **401 Unauthorized** — Invalid credentials or inactive account.
- **429 Too Many Requests** — Auth rate limit exceeded.

---

## API: User registration

### Description

Creates a new **customer** account. Validates name, email, password, and password confirmation.

### Base URL

```
http://localhost:5000/api
```

### Endpoints

**`POST /auth/register`** — Creates user and returns tokens (same shape as login). Rate-limited.

### Parameters

Body (JSON):

- **`name`** *(required)* — At least 2 characters after trim.
- **`email`** *(required)* — Valid email format.
- **`password`** *(required)* — Minimum **8** characters.
- **`confirmPassword`** *(required)* — Must match `password`.

### Response

Same structure as **login** (`user`, `accessToken`, `refreshToken` inside `data`), HTTP status **201** on success.

### Example

**Request**

```
POST http://localhost:5000/api/auth/register
Content-Type: application/json

{
  "name": "Jane Customer",
  "email": "jane@example.com",
  "password": "SecurePass123",
  "confirmPassword": "SecurePass123"
}
```

**Response**

```json
{
  "success": true,
  "message": "User registered successfully. Please verify your email.",
  "data": {
    "user": {
      "_id": "674a11111111111111111111",
      "name": "Jane Customer",
      "email": "jane@example.com",
      "role": "customer",
      "accountStatus": "active",
      "emailVerified": false
    },
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refreshToken": "..."
  }
}
```

### Errors

- **400 Bad Request** — Validation failed (field errors in payload per `ValidationError` handler).
- **409 Conflict** — Email already registered (if applicable).
- **429 Too Many Requests** — Registration rate limit.

---

## API: Get current user profile

### Description

Returns the **authenticated user’s** profile information.

### Base URL

```
http://localhost:5000/api
```

### Endpoints

**`GET /users/profile`** — Returns profile object for the bearer user.

### Parameters

None.

**Headers**

- **`Authorization`** *(required)* — `Bearer <accessToken>`.

### Response

Returns user safe object directly in `data` (shape aligned with `User` model minus secrets).

### Example

**Request**

```
GET http://localhost:5000/api/users/profile
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**Response**

```json
{
  "success": true,
  "message": "Profile retrieved successfully",
  "data": {
    "_id": "674a11111111111111111111",
    "name": "Jane Customer",
    "email": "jane@example.com",
    "role": "customer",
    "accountStatus": "active",
    "emailVerified": true
  }
}
```

### Errors

- **401 Unauthorized** — Missing or invalid token.
- **403 Forbidden** — Account not active.

---

## API: Get shopping cart

### Description

Returns the **current user’s** server-side shopping cart with line items and computed total.

### Base URL

```
http://localhost:5000/api
```

### Endpoints

**`GET /cart`** — Returns cart document.

### Parameters

None.

**Headers**

- **`Authorization`** *(required)* — `Bearer <accessToken>`.

**Permissions**

- User must have **`cart:manage`** (customers with seeded RBAC typically do).

### Response

- **`_id`** — Cart id.
- **`user`** — User ObjectId reference.
- **`items`** — Array of `{ product, quantity, price }` (product may be ObjectId or populated).
- **`totalAmount`** — Sum of line totals.
- **`createdAt` / `updatedAt`** — Timestamps.

### Example

**Request**

```
GET http://localhost:5000/api/cart
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**Response**

```json
{
  "success": true,
  "message": "Cart retrieved successfully",
  "data": {
    "_id": "674a22222222222222222222",
    "user": "674a11111111111111111111",
    "items": [
      {
        "product": "674a1b2c3d4e5f6789012345",
        "quantity": 2,
        "price": 179.99
      }
    ],
    "totalAmount": 359.98,
    "createdAt": "2026-04-27T10:00:00.000Z",
    "updatedAt": "2026-04-27T10:05:00.000Z"
  }
}
```

### Errors

- **401 Unauthorized** — Not logged in.
- **403 Forbidden** — Missing `cart:manage` permission.

---

## API: Add item to cart

### Description

Adds a product line to the cart or **increments quantity** if the product is already in the cart. Server resolves current price from the product.

### Base URL

```
http://localhost:5000/api
```

### Endpoints

**`POST /cart/items`** — Adds line item; returns updated cart.

### Parameters

Body (JSON):

- **`productId`** *(required)* — Product `_id`.
- **`quantity`** *(required)* — Positive integer quantity to add.

**Headers**

- **`Authorization`** *(required)* — `Bearer <accessToken>`.

### Response

Full **cart** object (same shape as GET `/cart`).

### Example

**Request**

```
POST http://localhost:5000/api/cart/items
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
Content-Type: application/json

{
  "productId": "674a1b2c3d4e5f6789012345",
  "quantity": 1
}
```

**Response**

```json
{
  "success": true,
  "message": "Item added to cart successfully",
  "data": {
    "_id": "674a22222222222222222222",
    "user": "674a11111111111111111111",
    "items": [
      {
        "product": "674a1b2c3d4e5f6789012345",
        "quantity": 1,
        "price": 179.99
      }
    ],
    "totalAmount": 179.99,
    "createdAt": "2026-04-27T10:00:00.000Z",
    "updatedAt": "2026-04-27T10:06:00.000Z"
  }
}
```

### Errors

- **400 Bad Request** — Invalid product or quantity / stock / business rules.
- **401 Unauthorized** — Not logged in.
- **403 Forbidden** — Missing permission or admin blocked from cart (product policy).

---

## API: Checkout (create order from server cart)

### Description

Creates an **order** from the user’s **server-side cart**: validates stock, snapshots line items, reserves inventory, clears the cart. **Customers only** (admins receive forbidden error for this customer flow).

### Base URL

```
http://localhost:5000/api
```

### Endpoints

**`POST /orders/checkout`** — Creates order; returns `order` in `data`.

### Parameters

None (body empty or ignored; cart is source of truth).

**Headers**

- **`Authorization`** *(required)* — `Bearer <accessToken>`.

**Permissions**

- **`order:create`**

### Response

- **`order`** — Order document: `_id`, `user`, `orderNumber`, `items` (snapshots), `subtotal`, `total`, `status`, `paymentStatus`, `statusHistory`, timestamps, etc.

### Example

**Request**

```
POST http://localhost:5000/api/orders/checkout
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
Content-Type: application/json

{}
```

**Response**

```json
{
  "success": true,
  "message": "Order created successfully",
  "data": {
    "order": {
      "_id": "674a33333333333333333333",
      "user": "674a11111111111111111111",
      "orderNumber": "ORD-MJ9K2-ABC123",
      "items": [
        {
          "productId": "674a1b2c3d4e5f6789012345",
          "name": "Wireless Headphones",
          "price": 179.99,
          "quantity": 1,
          "subtotal": 179.99
        }
      ],
      "subtotal": 179.99,
      "total": 179.99,
      "status": "CONFIRMED",
      "paymentStatus": "PENDING",
      "statusHistory": [
        { "status": "PENDING", "timestamp": "2026-04-27T11:00:00.000Z" },
        { "status": "CONFIRMED", "timestamp": "2026-04-27T11:00:01.000Z" }
      ],
      "createdAt": "2026-04-27T11:00:00.000Z",
      "updatedAt": "2026-04-27T11:00:01.000Z"
    }
  }
}
```

### Errors

- **400 Bad Request** — Empty cart, stock insufficient, validation errors.
- **401 Unauthorized** — Missing/invalid token.
- **403 Forbidden** — Admin user cannot use customer checkout; or missing `order:create`.
- **500 Internal Server Error** — Transaction or persistence failure.

---

## API: Create order from request body (client-side cart)

### Description

Creates an order from a **JSON payload** (e.g. cart held in browser localStorage). Resolves products server-side, uses **finalPrice**, reserves stock, confirms order. **Customers only.**

### Base URL

```
http://localhost:5000/api
```

### Endpoints

**`POST /orders`** — Body-driven order creation.

### Parameters

Body (JSON):

- **`items`** *(required)* — Non-empty array of line objects. Each item supports:
  - **`product`** or **`id`** or **`_id`** — Product id.
  - **`quantity`** — Integer ≥ 1 (default 1 if omitted/invalid).
- **`shippingAddress`** *(optional)* — Object (stored on order when schema supports it).
- **`paymentMethod`** *(optional)* — String; default **`cod`**.

### Response

- **`order`** — Same general shape as checkout response.

### Example

**Request**

```
POST http://localhost:5000/api/orders
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
Content-Type: application/json

{
  "items": [
    { "product": "674a1b2c3d4e5f6789012345", "quantity": 2 }
  ],
  "shippingAddress": { "city": "Cairo", "line1": "1 Main St" },
  "paymentMethod": "cod"
}
```

**Response**

```json
{
  "success": true,
  "message": "Order placed successfully",
  "data": {
    "order": {
      "_id": "674a33333333333333333333",
      "orderNumber": "ORD-MJ9K2-XYZ789",
      "items": [
        {
          "productId": "674a1b2c3d4e5f6789012345",
          "name": "Wireless Headphones",
          "price": 179.99,
          "quantity": 2,
          "subtotal": 359.98
        }
      ],
      "subtotal": 359.98,
      "total": 359.98,
      "status": "CONFIRMED",
      "paymentStatus": "PENDING"
    }
  }
}
```

### Errors

- **400 Bad Request** — No items, unknown product, inactive product, stock issues.
- **401 Unauthorized** — Invalid token.
- **403 Forbidden** — Admin cannot place personal customer order via this API.

---

## API: List my orders

### Description

Returns **paginated** orders for the **logged-in customer** (not for store admins in the designed flow).

### Base URL

```
http://localhost:5000/api
```

### Endpoints

**`GET /orders/my-orders`** — Current user’s orders.

### Parameters

- **`page`** *(optional)* — Default **1**.
- **`limit`** *(optional)* — Default **10**.
- **`status`** *(optional)* — Filter by order status string.
- **`sortBy`** *(optional)* — Sort field / direction per service implementation.

**Headers**

- **`Authorization`** *(required)* — `Bearer <accessToken>`.

**Permissions**

- **`order:read`**

### Response

Typical shape (inside `data`):

- **`orders`** — Array of order summaries or full documents.
- **`pagination`** — `{ page, limit, total, pages }` (or equivalent returned by `OrderService`).

### Example

**Request**

```
GET http://localhost:5000/api/orders/my-orders?page=1&limit=10
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**Response**

```json
{
  "success": true,
  "message": "Orders retrieved successfully",
  "data": {
    "orders": [],
    "pagination": { "page": 1, "limit": 10, "total": 0, "pages": 0 }
  }
}
```

### Errors

- **401 Unauthorized** — Not authenticated.
- **403 Forbidden** — Admin user blocked from personal order list; or missing `order:read`.

---

## API: Submit product review

### Description

Creates or updates a **review** for a product. User must have a **DELIVERED** order containing that product. One review per user per product.

### Base URL

```
http://localhost:5000/api
```

### Endpoints

**`POST /reviews`** — Upsert review.

### Parameters

Body (JSON):

- **`productId`** *(required)* — Product to review.
- **`rating`** *(required)* — Number **1–5**.
- **`comment`** *(optional)* — Text, max length per schema (e.g. 1000 chars).

**Headers**

- **`Authorization`** *(required)* — `Bearer <accessToken>`.

### Response

- **`review`** — Review document with `user`, `product`, `order`, `rating`, `comment`, timestamps.

### Example

**Request**

```
POST http://localhost:5000/api/reviews
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
Content-Type: application/json

{
  "productId": "674a1b2c3d4e5f6789012345",
  "rating": 5,
  "comment": "Excellent sound quality."
}
```

**Response**

```json
{
  "success": true,
  "message": "Review submitted successfully",
  "data": {
    "review": {
      "_id": "674a44444444444444444444",
      "user": "674a11111111111111111111",
      "product": "674a1b2c3d4e5f6789012345",
      "order": "674a33333333333333333333",
      "rating": 5,
      "comment": "Excellent sound quality.",
      "createdAt": "2026-04-27T12:00:00.000Z",
      "updatedAt": "2026-04-27T12:00:00.000Z"
    }
  }
}
```

### Errors

- **400 Bad Request** — Missing `productId` or invalid `rating`.
- **401 Unauthorized** — Not logged in.
- **403 Forbidden** — No delivered order containing this product.

---

## API: List reviews for a product

### Description

**Public** endpoint that returns all reviews for a given product, newest first, with reviewer name populated.

### Base URL

```
http://localhost:5000/api
```

### Endpoints

**`GET /reviews/product/:productId`** — Returns `reviews` and `count`.

### Parameters

- **`productId`** *(required, path)* — Product `_id`.

### Response

- **`reviews`** — Array of review objects (`user` populated with `name`, etc.).
- **`count`** — Integer length of `reviews`.

### Example

**Request**

```
GET http://localhost:5000/api/reviews/product/674a1b2c3d4e5f6789012345
```

**Response**

```json
{
  "success": true,
  "message": "Success",
  "data": {
    "reviews": [
      {
        "_id": "674a44444444444444444444",
        "user": { "name": "Jane Customer" },
        "product": "674a1b2c3d4e5f6789012345",
        "rating": 5,
        "comment": "Great product.",
        "createdAt": "2026-04-27T12:00:00.000Z"
      }
    ],
    "count": 1
  }
}
```

### Errors

- **500 Internal Server Error** — Server failure.

---

## API: Admin product image upload

### Description

Uploads a **single image file** for catalog use; returns a persistent **URL** served from `/uploads/products/...`. **Admin only.**

### Base URL

```
http://localhost:5000/api
```

### Endpoints

**`POST /admin/upload`** — Multipart upload.

### Parameters

**Form data**

- **`image`** *(required)* — File field (binary).

**Headers**

- **`Authorization`** *(required)* — `Bearer <adminAccessToken>`.

### Response

- **`url`** — Absolute URL string to the saved file.

### Example

**Request**

```
POST http://localhost:5000/api/admin/upload
Authorization: Bearer <adminAccessToken>
Content-Type: multipart/form-data; boundary=----WebKitFormBoundary

------WebKitFormBoundary
Content-Disposition: form-data; name="image"; filename="photo.jpg"
Content-Type: image/jpeg

<binary data>
------WebKitFormBoundary--
```

**Response**

```json
{
  "success": true,
  "message": "Image uploaded successfully",
  "data": {
    "url": "http://localhost:5000/uploads/products/photo-1714234567890.jpg"
  }
}
```

### Errors

- **400 Bad Request** — No file in field `image`.
- **401 Unauthorized** — Not logged in.
- **403 Forbidden** — User is not admin.

---

## Appendix A — Quick reference (same template fields, condensed)

| Method | Path | Auth | Summary |
|--------|------|------|---------|
| POST | `/auth/refresh` | Cookie `refreshToken` | New access/refresh tokens. |
| POST | `/auth/verify-email` | Public | Email verification token. |
| POST | `/auth/logout` | Bearer | Invalidate refresh session. |
| PUT | `/users/profile` | Bearer | Update name/email fields per validator. |
| PUT | `/cart/items/:productId` | Bearer + `cart:manage` | JSON `{ "quantity": n }`. |
| DELETE | `/cart/items/:productId` | Bearer + `cart:manage` | Remove line. |
| DELETE | `/cart` | Bearer + `cart:manage` | Clear cart. |
| GET | `/orders/my-orders/history` | Bearer + `order:read` | History; query `status` optional (middleware may default). |
| GET | `/orders/:id` | Bearer + `order:read` | Single order (own or admin). |
| GET | `/orders` | Bearer + `order:manage` | All orders (admin). |
| GET | `/orders/admin/statistics` | Bearer + `order:manage` | Statistics. |
| PATCH | `/orders/:id/status` | Bearer + `order:update` | Body `{ "status": "SHIPPED" }` valid transitions only. |
| POST | `/orders/:id/cancel` | Bearer + permission set | Cancel with reason per validator. |
| GET/POST/PUT/DELETE | `/categories/...` | Mixed | See Swagger. |
| GET | `/analytics/*` | Bearer + `analytics:view` | Dashboard metrics. |
| DELETE | `/analytics/cache` | Bearer + `analytics:manage` | Clear cache. |
| GET/POST/PUT/DELETE | `/admin/products`, `/admin/orders`, `/admin/users`, `/admin/reviews` | Admin JWT | Admin panel operations. |

For each appendix route, apply the same **Description / Base URL / Endpoints / Parameters / Response / Example / Errors** pattern when promoting to full documentation.

---

## Appendix B — Best practices for consumers

1. Prefer **`/api/docs`** (Swagger) for machine-readable schemas during integration.  
2. Send **`Authorization: Bearer`** on every protected call.  
3. Use **`credentials: 'include'`** in browser fetch/axios when using refresh cookies.  
4. Do not log tokens or passwords.  
5. Treat **429** as backoff signal; treat **4xx** as client correction except idempotent GET retries.

---

## Related documents

- [Project Overview](./PROJECT-OVERVIEW.md)  
- [Functional Requirements](./FUNCTIONAL-REQUIREMENTS.md)  
- [Database Schema](./DATABASE-SCHEMA.md)  
- [Technical Requirements](./TECHNICAL-REQUIREMENTS.md) (includes Mermaid diagrams)
