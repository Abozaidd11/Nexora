# Functional Requirements Document (FRD)

**وثيقة المتطلبات الوظيفية — Functional Requirements**  
**System:** Nexora Commerce  
**Document version:** 2.0  
**Last updated:** April 2026  
**Audience:** Product owners, QA, developers, and academic reviewers (behavior described from the **user’s perspective**; implementation is out of scope here).

---

## 1. Purpose and scope

### 1.1 Purpose

This FRD defines **what** the Nexora Commerce system must do: actors, features, business rules, and acceptance-oriented requirements. It does **not** prescribe database tables, APIs, or code structure (see [Technical Requirements](./TECHNICAL-REQUIREMENTS.md), [Database Schema](./DATABASE-SCHEMA.md), and [API Documentation](./API-DOCUMENTATION.md)).

### 1.2 In scope

- Storefront for guests and **customers** (browse, cart, checkout, orders, reviews).  
- **Administrator** panel (catalog, orders, users, reviews oversight, analytics, settings placeholder).  
- **Account** lifecycle (registration, login, logout, profile, security-related behavior).  
- **Cross-cutting** rules: roles, localization (EN/AR), separation of admin vs customer shopping flows.

### 1.3 Out of scope (unless configured per deployment)

- Exact payment capture with third-party PSP (e.g. Stripe) end-to-end without environment verification.  
- Legal/compliance text (privacy policy, terms) beyond UI placeholders.  
- Native mobile apps (web-only scope).

---

## 2. Definitions and acronyms

| Term | Definition |
|------|------------|
| **Guest** | User who is not authenticated. |
| **Customer** | Authenticated user with storefront shopping privileges. |
| **Administrator (Admin)** | Authenticated user who operates the store backend. |
| **Order** | A confirmed commercial transaction record with line items and lifecycle status. |
| **Catalog** | Products and categories presented for sale. |
| **RBAC** | Role-based access control (permissions bound to roles). |

---

## 3. Actors and goals

| Actor | Primary goals |
|-------|----------------|
| **Guest** | Discover products; decide to register or log in to purchase. |
| **Customer** | Build cart, pay/checkout (per deployment), track orders, review delivered products. |
| **Administrator** | Maintain catalog, fulfill orders, manage users, monitor analytics, moderate reviews. |
| **System** | Enforce rules, persist data, send notifications when configured, protect APIs. |

---

## 4. Assumptions and dependencies

- Users have a modern web browser and network access.  
- Backend and database are available; optional services (Redis, email) may enhance behavior but core flows should degrade gracefully where designed.  
- At least one **admin** account exists for store operations (seeded or provisioned outside this document).

---

## 5. Global functional requirements

| ID | Requirement | Priority |
|----|-------------|----------|
| **FR-G1** | The system shall require **authentication** before cart persistence, checkout, personal order history, and profile update. | Must |
| **FR-G2** | The system shall enforce **authorization** so only permitted roles perform catalog mutations, cross-user order views, and analytics. | Must |
| **FR-G3** | **Administrators** shall not complete **customer** cart or checkout for personal orders; the application shall redirect or block and direct them to the admin panel. | Must |
| **FR-G4** | The storefront and admin UI shall support **English** and **Arabic**, including **RTL** layout for Arabic where applicable. | Must |
| **FR-G5** | Order line displays shall use **snapshot** data (name, price, quantity at order time) so past orders stay accurate if catalog changes. | Must |
| **FR-G6** | The system shall provide **health** or status indicators suitable for operations monitoring (API level). | Should |
| **FR-G7** | User-facing errors shall be understandable; sensitive internals shall not be exposed to clients. | Must |

---

## 6. Feature: Authentication and account

### 6.1 Registration

| ID | Requirement | Acceptance hint |
|----|-------------|-----------------|
| **FR-AUTH-1** | A guest shall **register** with name, email, password, and password confirmation. | Invalid email or short password rejected with clear message. |
| **FR-AUTH-2** | The system shall reject duplicate **email** addresses. | Second registration with same email fails. |
| **FR-AUTH-3** | On success, the user shall be able to proceed to login or use issued credentials per product flow. | User record exists with default role **customer** unless otherwise provisioned. |

### 6.2 Login and session

| ID | Requirement | Acceptance hint |
|----|-------------|-----------------|
| **FR-AUTH-4** | A user shall **log in** with email and password and receive an **access session** suitable for API calls. | Protected route works with token after login. |
| **FR-AUTH-5** | The system shall support **token refresh** without forcing full re-login when refresh policy allows. | New access token obtained via refresh flow. |
| **FR-AUTH-6** | A user shall **log out**, ending the server-recognized session / refresh state as implemented. | Subsequent protected calls fail until login again. |
| **FR-AUTH-7** | Repeated failed logins shall trigger **lockout or throttling** per security configuration. | Account or IP throttled after threshold. |

### 6.3 Profile

| ID | Requirement |
|----|-------------|
| **FR-AUTH-8** | A customer or admin shall **view** their own profile. |
| **FR-AUTH-9** | A user shall **update** allowed profile fields subject to validation. |

### 6.4 Email verification (if enabled)

| ID | Requirement |
|----|-------------|
| **FR-AUTH-10** | The system may require or offer **email verification** before certain actions; behavior shall match deployment configuration. |

---

## 7. Feature: Catalog discovery (guest + customer)

| ID | Requirement | Priority |
|----|-------------|----------|
| **FR-CAT-1** | The system shall list **active** sellable products with **pagination** and optional filters (e.g. category, price band). | Must |
| **FR-CAT-2** | The system shall provide **product detail** including description, price (incl. discount/final price), stock indication, and images. | Must |
| **FR-CAT-3** | The system shall support **search** across the product catalog. | Should |
| **FR-CAT-4** | The system shall expose **categories** (flat or hierarchical) for navigation. | Must |
| **FR-CAT-5** | **Out-of-stock** or **hidden** products shall not be purchasable and shall be indicated clearly in the UI. | Must |

---

## 8. Feature: Shopping cart (customer)

| ID | Requirement | Priority |
|----|-------------|----------|
| **FR-CART-1** | A **customer** shall **view** the current cart with line totals and grand total. | Must |
| **FR-CART-2** | A **customer** shall **add** a product with quantity; duplicate products merge quantities per rules. | Must |
| **FR-CART-3** | A **customer** shall **update** quantity and **remove** individual lines or **clear** the entire cart. | Must |
| **FR-CART-4** | Cart operations shall be **rejected** when stock is insufficient or product unavailable. | Must |
| **FR-CART-5** | **Admins** shall not use the customer cart for shopping (UI + API alignment). | Must |

---

## 9. Feature: Checkout and orders (customer)

### 9.1 Checkout

| ID | Requirement |
|----|-------------|
| **FR-ORD-1** | A **customer** shall create an **order** from a non-empty cart (server cart and/or validated client payload per supported flows). |
| **FR-ORD-2** | Each order shall have a **unique human-readable reference** (order number) and monetary **totals** consistent with line items. |
| **FR-ORD-3** | Checkout shall **reduce** inventory atomically per business rules to prevent overselling. |

### 9.2 Order lifecycle (user-visible)

| ID | Requirement |
|----|-------------|
| **FR-ORD-4** | The system shall expose **order status** values meaningful to the customer (e.g. pending, confirmed, processing, shipped, delivered, cancelled). |
| **FR-ORD-5** | **Customers** shall see **only their own** orders in personal history. |
| **FR-ORD-6** | **Customers** shall **cancel** only when policy allows (typically early statuses); later stages require support/admin. |
| **FR-ORD-7** | Cancellation shall capture **reason** and reflect updated status in history. |

### 9.3 Admin order operations (see §10)

Cross-reference: admins see **all** orders and update status along allowed transitions only.

---

## 10. Feature: Administration — catalog

| ID | Requirement |
|----|-------------|
| **FR-ADM-P1** | An admin shall **create** products with required fields (title, description, category, price, stock, etc.). |
| **FR-ADM-P2** | An admin shall **edit** and **delete** (or soft-delete/hide) products. |
| **FR-ADM-P3** | An admin shall **toggle** visibility / listing state without losing product data where “hide” is supported. |
| **FR-ADM-P4** | An admin shall **upload** product images and obtain stable URLs for display. |
| **FR-ADM-P5** | An admin shall maintain **categories** (create/update/delete) per permissions. |

---

## 11. Feature: Administration — orders and fulfillment

| ID | Requirement |
|----|-------------|
| **FR-ADM-O1** | An admin shall **list** and **filter** all customer orders. |
| **FR-ADM-O2** | An admin shall **open** any order detail. |
| **FR-ADM-O3** | An admin shall **advance** order status only through **valid** transitions (no skipping illegal states). |
| **FR-ADM-O4** | An admin shall **cancel** orders where business rules permit (broader than customer self-cancel if designed). |
| **FR-ADM-O5** | The system shall show **status history** for accountability. |

---

## 12. Feature: Administration — users, reviews, analytics, settings

| ID | Requirement |
|----|-------------|
| **FR-ADM-U1** | An admin shall **list users** with non-sensitive directory fields. |
| **FR-ADM-U2** | An admin shall **delete** a user account when the product exposes that action. |
| **FR-ADM-R1** | An admin shall **view reviews** with enough context (user, product) to moderate. |
| **FR-ADM-AN1** | An admin shall view **analytics** (revenue, orders, inventory, users) as provided by the system. |
| **FR-ADM-S1** | The **Settings** screen shall load without error and communicate that advanced options may arrive later. |

---

## 13. Feature: Product reviews (customer)

| ID | Requirement |
|----|-------------|
| **FR-REV-1** | Any visitor shall **read** reviews for a product (public read). |
| **FR-REV-2** | A **customer** shall submit a **rating** within allowed bounds (e.g. 1–5) and optional **comment** within max length. |
| **FR-REV-3** | A customer may review only products they have purchased and that appear on a **delivered** order (eligibility rule). |
| **FR-REV-4** | The system shall enforce **one review per user per product** (update or reject duplicate per implementation). |

---

## 14. User stories (samples)

**US-1 — Browse as guest**  
*As a* guest, *I want to* browse products and categories *so that* I can decide to register.  
**Acceptance:** I can open home, shop list, and product detail without logging in.

**US-2 — Checkout as customer**  
*As a* customer, *I want to* checkout my cart *so that* I receive an order confirmation.  
**Acceptance:** Given a non-empty in-stock cart, when I checkout, then I see order number and totals and cart is emptied (server cart path).

**US-3 — Admin updates order**  
*As an* admin, *I want to* mark an order as shipped *so that* the customer sees progress.  
**Acceptance:** Given a valid prior status, when I set status to shipped, then the order reflects shipped and history records the change.

**US-4 — Admin cannot misuse customer cart**  
*As an* admin browsing the shop, *I want to* be directed to admin tools *so that* I do not accidentally use customer checkout.  
**Acceptance:** Cart/checkout/history routes or actions redirect or block for admin role.

---

## 15. Business rules summary

1. **Pricing:** Displayed customer price reflects **discount** rules; order snapshots lock numbers at purchase time.  
2. **Inventory:** No sale beyond available stock at commit time.  
3. **Orders:** Status changes follow a **finite state machine**; invalid transitions are rejected.  
4. **Reviews:** Eligibility tied to **delivered** orders containing the product; uniqueness per user+product.  
5. **Roles:** **Admin** vs **customer** capabilities are disjoint for shopping vs managing.

---

## 16. Non-functional (functional document summary)

| Area | Expectation |
|------|-------------|
| **Usability** | Primary flows completable in few steps; RTL must not break layouts. |
| **Reliability** | Core purchase path must not lose paid orders under normal operation (technical detail in TRD). |
| **Security** | No unauthorized data access across users or roles. |

---

## 17. Traceability matrix

| FRD section | Database (entities) | API / UI |
|-------------|----------------------|----------|
| §6 Auth | `users` | `/api/auth/*`, `/api/users/profile` |
| §7 Catalog | `products`, `categories` | `/api/products`, `/api/categories` |
| §8 Cart | `carts` | `/api/cart/*` |
| §9 Orders | `orders` | `/api/orders/*` |
| §10–12 Admin | all above + `reviews` | `/api/admin/*`, `/api/analytics/*` |
| §13 Reviews | `reviews`, `products.rating` | `/api/reviews/*` |

**Schema details:** [Database Schema Documentation](./DATABASE-SCHEMA.md)  
**Endpoint details:** [API Documentation](./API-DOCUMENTATION.md)  
**Architecture:** [Technical Requirements](./TECHNICAL-REQUIREMENTS.md)  
**Executive summary:** [Project Overview](./PROJECT-OVERVIEW.md)

---

## 18. Document history

| Version | Date | Notes |
|---------|------|--------|
| 1.0 | Apr 2026 | Initial FRD. |
| 2.0 | Apr 2026 | Expanded sections, user stories, traceability, Arabic header. |
