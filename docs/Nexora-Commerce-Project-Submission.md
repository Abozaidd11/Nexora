<div class="cover">

# Nexora Commerce

### Project Submission Document

**Full-Stack E-Commerce Platform — Backend & Frontend**

<div class="cover-meta">

|                   |                                      |
| ----------------- | ------------------------------------ |
| **Course**        | Web Development Course               |
| **Project**       | Nexora Commerce                      |
| **Team / Author** | *[Abozaid Haythem / Ahmed Awad, Abdelrhman Adly, Mohamed Khaled, Noor]*         |
| **Instructor**    | *[Instructor Name]*                  |
| **Repository**    | `/webProject` (Git-tracked monorepo) |

</div>

*A single-source-of-truth submission document covering Project Overview, Business Requirements, Functional Requirements (FRD), Technical Requirements (TRD), Database Schema, API Documentation, and Bonus Deliverables.*

</div>

## Table of Contents

- [Document Conventions](#document-conventions)
- [Revision History](#revision-history)

**Part 1 — [Project Overview](#part-1--project-overview)**

- [1.1 Introduction & Purpose](#11-introduction--purpose)
- [1.2 Product Description](#12-product-description)
- [1.3 Objectives](#13-objectives)
- [1.4 Scope](#14-scope)
- [1.5 Target Users](#15-target-users)
- [1.6 Stakeholders](#16-stakeholders)
- [1.7 Glossary & Abbreviations](#17-glossary--abbreviations)

**Part 2 — [Business Requirements](#part-2--business-requirements)**

- [2.1 Rubric Mapping Matrix](#21-rubric-mapping-matrix)
- [2.2 Business Requirements Detail](#22-business-requirements-detail)

**Part 3 — [Entities & Actors](#part-3--entities--actors)**

- [3.1 Actors](#31-actors)
- [3.2 Domain Entities](#32-domain-entities)
- [3.3 Actor × Capability Matrix](#33-actor--capability-matrix)

**Part 4 — [Functional Requirements (FRD)](#part-4--functional-requirements-frd)**

- [4.1 Global Functional Rules](#41-global-functional-rules)
- [4.2 Feature Catalog](#42-feature-catalog)
- [4.3 Detailed Functions — Deep-Dive](#43-detailed-functions--deep-dive)
  - [4.3.1 Function 1 — Checkout & Order Placement](#431-function-1--checkout--order-placement)
  - [4.3.2 Function 2 — Admin Order Management](#432-function-2--admin-order-management)
- [4.4 Non-Functional Requirements (NFRs)](#44-non-functional-requirements-nfrs)

**Part 5 — [Technical Requirements (TRD)](#part-5--technical-requirements-trd)**

- [5.1 High-Level Architecture](#51-high-level-architecture)
- [5.2 Backend Architecture](#52-backend-architecture)
- [5.3 Frontend Architecture](#53-frontend-architecture)
- [5.4 Technology Stack](#54-technology-stack)
- [5.5 Infrastructure](#55-infrastructure)
- [5.6 Security Architecture](#56-security-architecture)
- [5.7 Cross-Cutting Concerns](#57-cross-cutting-concerns)
- [5.8 Request Lifecycle](#58-request-lifecycle)
- [5.9 Order State Machine](#59-order-state-machine)
- [5.10 Development Tooling](#510-development-tooling)
- [5.11 Deployment & Operations](#511-deployment--operations)
- [5.12 Known Limitations & Roadmap](#512-known-limitations--roadmap)

**Part 6 — [Database Schema](#part-6--database-schema)**

- [6.1 Entity-Relationship Diagram](#61-entity-relationship-diagram)
- [6.2 Collections](#62-collections)
- [6.3 Relationship Matrix](#63-relationship-matrix)
- [6.4 Seeded Data](#64-seeded-data)

**Part 7 — [API Documentation](#part-7--api-documentation)**

- [7.1 API Conventions](#71-api-conventions)
- [7.2 Authentication Mechanism](#72-authentication-mechanism)
- [7.3 Endpoint Reference](#73-endpoint-reference)
- [7.4 Real-Time API (Socket.IO)](#74-real-time-api-socketio)
- [7.5 Error Codes Catalog](#75-error-codes-catalog)
- [7.6 Rate Limits](#76-rate-limits)

**Part 8 — [Bonus Deliverables](#part-8--bonus-deliverables)**

- [8.1 Swagger / OpenAPI](#81-swagger--openapi)
- [8.2 Postman / Insomnia / Apidog Collection](#82-postman--insomnia--apidog-collection)
- [8.3 Environment Variables (dotenv)](#83-environment-variables-dotenv)
- [8.4 Test Strategy](#84-test-strategy)

**Appendices**

- [Appendix A — Installation & Quick Start](#appendix-a--installation--quick-start)
- [Appendix B — Project Structure](#appendix-b--project-structure)
- [Appendix C — Environment Variables Reference](#appendix-c--environment-variables-reference)
- [Appendix D — NPM Scripts Reference](#appendix-d--npm-scripts-reference)
- [Appendix E — Troubleshooting](#appendix-e--troubleshooting)
- [Appendix F — References](#appendix-f--references)
- [Appendix G — Team & Contributions](#appendix-g--team--contributions)

---

## Document Conventions

The following conventions apply throughout this document:


| Convention     | Meaning                                                       |
| -------------- | ------------------------------------------------------------- |
| `monospace`    | File paths, code identifiers, commands, HTTP verbs, JSON keys |
| **Bold**       | Emphasis on key concepts, role names, or critical conditions  |
| *Italic*       | Placeholders that must be substituted with real values        |
| `[BRACKETS]`   | Replaceable URL/path segments (e.g., `/orders/[id]`)          |
| **FR-XXX-NN**  | Functional requirement identifier (e.g., `FR-AUTH-01`)        |
| **NFR-XXX-NN** | Non-functional requirement identifier                         |
| **BR-NN**      | Business requirement identifier (from rubric)                 |
| `>` callouts   | Side notes, warnings, and tips                                |


**Diagrams.** All diagrams are written in [Mermaid](https://mermaid.js.org/) so they live as text alongside the document and render in any modern Markdown viewer (GitHub, GitLab, VS Code, Obsidian, Typora) and in the exported PDF.

**Code samples.** All HTTP examples use the `cURL` command-line client. All file paths are relative to the repository root (`/webProject`) unless otherwise noted.

**Source of truth.** Where this document and source code diverge, the source code is authoritative. Discrepancies should be filed as issues against this document.

---

## Revision History


| Version | Date       | Author        | Summary of Changes                                                                            |
| ------- | ---------- | ------------- | --------------------------------------------------------------------------------------------- |
| 1.0     | 2026-05-15 | *[Your Name]* | Initial consolidated submission document covering all rubric sections and bonus deliverables. |


---

# Part 1 — Project Overview

## 1.1 Introduction & Purpose

This document is the **single source of truth** for the **Nexora Commerce** project, submitted in fulfillment of the Web Development Course final project rubric. It consolidates the six documentation artifacts the rubric requires — Project Overview, Functional Requirements Document (FRD), Technical Requirements Document (TRD), Database Schema Documentation, API Documentation, and the README — together with the bonus deliverables (Swagger spec, Postman collection, environment variable configuration, and test strategy) into one cohesive, presentation-grade document.

The document is intended for **three audiences**:

1. **The course instructor and graders**, who need to verify that every rubric criterion is met and to evaluate the quality of the engineering work.
2. **Other developers (current or future)**, who need a fast on-ramp to understand the system, set it up locally, and extend it safely.
3. **Project stakeholders**, who need a high-level understanding of what the system does, who it serves, and how it is built.

## 1.2 Product Description

**Nexora Commerce** is a full-stack, role-based **e-commerce platform** consisting of two cooperating applications:

- A **REST API backend** built on Node.js, Express, and MongoDB (Mongoose), exposing JSON endpoints, real-time WebSocket events (Socket.IO), and an OpenAPI documentation surface at `/api/docs`.
- A **single-page application (SPA) frontend** built with React 18 and Vite, providing two distinct user experiences:
  - A **public storefront** where guests browse the catalog and customers manage their cart, complete checkout, and track their orders.
  - An **admin panel** where authorized administrators manage the product catalog, fulfill orders through a defined status workflow, oversee users, moderate reviews, and inspect business analytics.

The system is designed around **clean architecture** principles — controllers, services, repositories, and models are strictly separated — and ships with production-oriented infrastructure: JWT-based authentication with refresh-token rotation, role-based access control (RBAC) persisted in MongoDB, request validation, helmet-secured headers, CORS, rate limiting, structured logging, integration and unit test suites running against an in-memory MongoDB replica set, and OpenAPI documentation served from the running server.

## 1.3 Objectives

The project pursues the following objectives, ordered by precedence:


| #   | Objective                                                                                                                                                                 | Measure of Success                                                                                                |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| 1   | Deliver a functional, end-to-end e-commerce experience covering registration, product discovery, cart, checkout, order fulfillment, and reviews.                          | All user-facing flows complete without errors against the running backend.                                        |
| 2   | Demonstrate professional software architecture suitable to evolve into an enterprise-grade system.                                                                        | Modules, layers, and concerns are strictly separated; new features can be added without modifying unrelated code. |
| 3   | Enforce production-grade security: hashed passwords, JWT access + refresh rotation, RBAC, rate limiting, helmet, CORS, input validation.                                  | All protected endpoints reject unauthenticated or unauthorized requests with appropriate HTTP status codes.       |
| 4   | Provide a polished, responsive, internationalized (English + Arabic with RTL) user interface that works on mobile, tablet, and desktop.                                   | Every page is usable down to a 360px viewport; language toggle switches both copy and text direction.             |
| 5   | Ship comprehensive automated tests — unit tests for service layers, integration tests for HTTP routes, and an explicit image-upload test as required by the rubric bonus. | `npm test` passes; coverage thresholds are met (≥ 70 % across statements, branches, functions, lines).            |
| 6   | Publish complete, accurate, and navigable documentation for the API (Swagger UI), for tooling consumers (Postman collection), and for human readers (this document).      | A grader or new developer can run, exercise, and extend the system using only the documentation.                  |


## 1.4 Scope

### 1.4.1 In Scope (Implemented and Verified)


| Area                      | Inclusion                                                                                                                                                                                                                                          |
| ------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Authentication**        | Registration, login, refresh-token rotation (httpOnly cookie), logout, email-verification token flow, account lockout after repeated failed logins                                                                                                 |
| **Authorization**         | MongoDB-backed RBAC with `Role` and `Permission` collections; permission strings such as `product:create`, `order:manage`, `analytics:view`; `admin` short-circuit middleware for the admin panel                                                  |
| **User Management**       | Profile retrieval/update for the signed-in user, email update with uniqueness validation, profile-picture upload/optimization, admin listing and deletion of users                                                                                 |
| **Product Catalog**       | CRUD with admin RBAC; public listing, search, and detail view; tags, brand, discount, stock, low-stock threshold, multiple images, rating aggregate                                                                                                |
| **Categories**            | CRUD with admin RBAC; self-referential hierarchy (parent/child tree); `subcategories` virtual populate                                                                                                                                             |
| **Cart**                  | One persistent cart per user (enforced unique index); add / update / remove line items; clear cart; embedded item subdocuments                                                                                                                     |
| **Orders**                | Two entry points — checkout from server cart and place order from request body (client-side cart); status state machine; cancellation with stock release; status history audit trail; admin statistics                                             |
| **Reviews**               | One review per `(user, product)` enforced by compound unique index; gated by the existence of a `DELIVERED` order containing the reviewed product                                                                                                  |
| **Analytics**             | Admin-only dashboards aggregating revenue, orders, products, users, categories, and inventory; in-memory caching layer                                                                                                                             |
| **Real-Time**             | Socket.IO gateway with rooms (`admin-dashboard`, `orders`, `analytics`, per-user) and server-emitted events (`order:new`, `order:statusUpdate`, `stock:alert`, etc.). *Backend is fully wired; the frontend does not yet subscribe — see Roadmap.* |
| **File Uploads**          | Multer + Sharp image processing for product images and profile pictures; optimized WebP files are served statically from `/uploads`                                                                                                                |
| **Documentation Surface** | OpenAPI 3.0 spec served at `GET /api/docs` via `swagger-ui-express`; Postman / Insomnia / Apidog collection in `docs/postman/`                                                                                                                     |
| **Observability**         | Custom leveled logger (ERROR/WARN/INFO/DEBUG), Morgan HTTP access log in development, response-time header, health endpoints for DB / Redis / queues                                                                                               |
| **Internationalization**  | English and Arabic dictionaries with `LanguageContext`; document direction (`dir="rtl"`) flips automatically for Arabic                                                                                                                            |
| **Theming**               | Light / dark mode toggle via `ThemeContext` and a Tailwind class strategy with HSL design tokens                                                                                                                                                   |
| **Testing**               | Jest unit tests for `auth`, `product`, `cart`, `order`, and `rbac` services; integration tests for auth, products, admin image upload, broad endpoint smoke, and end-to-end checkout flow                                                          |


### 1.4.2 Out of Scope / Planned Integrations

The following are **declared as planned integrations**: their NPM packages and environment variable templates are present, but no application code currently imports or invokes them. They are documented honestly here and elaborated in **§5.12 Known Limitations & Roadmap**.


| Planned Integration                | Status                                                                                                                                                                                                         |
| ---------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Stripe** payment gateway         | `stripe` is installed and `STRIPE_SECRET_KEY` is in `backend/.env.example`, but the order service currently **simulates** payment by setting `paymentStatus = PAID` on checkout. No `stripe.`* calls are made. |
| **Cloudinary** image hosting       | `cloudinary` is installed and credentials are templated, but file uploads are written to the **local disk** at `backend/public/uploads/products` via `multer`.                                                 |
| **Nodemailer** transactional email | `nodemailer` and SMTP env vars are present, but email-verification and notification flows are stubbed with `logger.info` calls and `TODO` markers.                                                             |
| **Frontend Socket.IO consumer**    | The backend broadcasts via Socket.IO, but no `socket.io-client` is installed in the frontend; live admin updates are achieved via React Query refetches today.                                                 |
| **CI/CD pipelines**                | No `.github/workflows`, GitLab CI, or Docker artifacts are present. Builds and tests are run locally.                                                                                                          |
| **Docker / containerization**      | No `Dockerfile` or `docker-compose.yml` is present.                                                                                                                                                            |


### 1.4.3 Explicit Non-Goals

The following are intentionally **not** within the scope of this submission:

- Multi-tenant or multi-warehouse inventory management.
- Subscription billing or recurring orders.
- Returns, refunds, or RMA workflows.
- Multi-currency pricing or tax-jurisdiction logic (a single currency and a single tax rate are assumed).
- Native mobile applications (the SPA is responsive but not packaged as a native app).
- Search-engine-optimization (SEO) features beyond basic semantic HTML; the SPA is client-rendered.

## 1.5 Target Users


| Persona                 | Description                                    | Primary Goals                                                                                                            |
| ----------------------- | ---------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| **Guest visitor**       | Unauthenticated user landing on the storefront | Discover what the store sells; decide whether to register; browse categories and product detail                          |
| **Registered customer** | Authenticated user with the `customer` role    | Maintain a cart, complete checkout, view order history, leave reviews on delivered products                              |
| **Administrator**       | Authenticated user with the `admin` role       | Maintain the catalog, fulfill orders through their lifecycle, manage users, moderate reviews, monitor business analytics |
| **Backend developer**   | Person extending or maintaining the API        | Add modules without breaking existing layers; understand auth and RBAC quickly; ship safe migrations                     |
| **Frontend developer**  | Person extending or maintaining the SPA        | Add pages and components without breaking the provider tree; reuse `shared/components/ui` primitives                     |
| **DevOps / operator**   | Person deploying or running the system         | Configure environment variables; monitor health endpoints; tail structured logs                                          |


## 1.6 Stakeholders


| Stakeholder                    | Interest                                                                      |
| ------------------------------ | ----------------------------------------------------------------------------- |
| **Course instructor / grader** | Verifies that all rubric criteria are met and assesses engineering quality.   |
| **Project team / authors**     | Owns the delivery; maintains the codebase; defends the design choices.        |
| **End users (customers)**      | Receives a reliable shopping experience that respects their data and privacy. |
| **Store operators (admins)**   | Receives an operational tool to manage a live catalog and order book.         |
| **Future maintainers**         | Will inherit, extend, and rewrite parts of this system over time.             |


## 1.7 Glossary & Abbreviations


| Term          | Definition                                                                          |
| ------------- | ----------------------------------------------------------------------------------- |
| **API**       | Application Programming Interface — the HTTP/JSON surface exposed by the backend.   |
| **BR-NN**     | Business Requirement identifier, sourced from the course rubric.                    |
| **CRUD**      | Create, Read, Update, Delete — the four canonical persistent operations.            |
| **CSP**       | Content Security Policy — a browser-enforced security header set by Helmet.         |
| **DTO**       | Data Transfer Object — a shape of data passed between layers or across the wire.    |
| **ERD**       | Entity-Relationship Diagram.                                                        |
| **FR-XXX-NN** | Functional Requirement identifier.                                                  |
| **JWT**       | JSON Web Token — the bearer credential used for API authentication.                 |
| **NFR**       | Non-Functional Requirement (performance, security, etc.).                           |
| **ODM**       | Object-Document Mapper — Mongoose, in this project.                                 |
| **RBAC**      | Role-Based Access Control — `Role` documents own arrays of `Permission` references. |
| **REST**      | Representational State Transfer — the architectural style of the API.               |
| **RTL**       | Right-To-Left text direction, used for Arabic.                                      |
| **SPA**       | Single-Page Application — the React frontend.                                       |
| **SRS**       | Software Requirements Specification — a category this document fulfills.            |
| **TTL**       | Time To Live — cache expiry in seconds.                                             |
| **WS**        | WebSocket — the bidirectional transport behind Socket.IO.                           |


---

# Part 2 — Business Requirements

This part maps the **ten business requirements** declared in the course rubric to the **concrete features** of Nexora Commerce that satisfy them. Each requirement is given an identifier (`BR-01` … `BR-10`) used in cross-references throughout the rest of the document.

## 2.1 Rubric Mapping Matrix


| ID        | Rubric Business Requirement                                                                                                             | How Nexora Commerce Satisfies It                                                                                                                                                                                                                                                                                                                       |
| --------- | --------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **BR-01** | **User Registration and Access Control** — accounts, secure authentication, access permissions.                                         | `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/refresh`, `POST /api/auth/logout`; bcrypt password hashing; JWT access + httpOnly refresh-cookie rotation; MongoDB-backed RBAC with `Role` and `Permission`; `requireAdmin`, `requirePermission`, `requireAnyPermission` middlewares; account-lockout after repeated failed logins. |
| **BR-02** | **Data Management** — CRUD with associated attributes.                                                                                  | Full CRUD over `Product`, `Category`, `Cart`, `Order`, `Review`, `Role`, `Permission`, and `User` models — each with rich attribute sets, validation, indexing, and admin-only mutation routes.                                                                                                                                                        |
| **BR-03** | **Collection and Workflow Assembly** — user-driven aggregation into actionable collections.                                             | The **cart** assembles arbitrary product items into one purchasable workflow; the **checkout** transforms the cart into an immutable, addressable `Order` with denormalized line-item snapshots.                                                                                                                                                       |
| **BR-04** | **Process Execution** — smooth, secure execution of core processes.                                                                     | The order placement process executes atomically: cart validation → stock check → snapshot capture → order creation → cart clear → events emitted → optional WebSocket broadcast. Errors at any step roll the user back to their cart.                                                                                                                  |
| **BR-05** | **Request and Workflow Management** — monitor, update, manage request lifecycles, status changes, notifications, exception handling.    | Order **state machine** (`PENDING → CONFIRMED → PROCESSING → SHIPPED → DELIVERED`, or `CANCELLED` from any pre-shipped state) with admin-controlled transitions, a per-order `statusHistory` audit trail, and Socket.IO `order:statusUpdate` broadcasts.                                                                                               |
| **BR-06** | **Asset and Resource Optimization** — monitor, manage, optimize availability and utilization, with thresholds and predictive analytics. | `Product.stock` and `Product.lowStockThreshold` fields; `InventoryService` enforces stock at checkout and emits `product.stock.low` domain events when a threshold is crossed; admin analytics include an `inventory` aggregate.                                                                                                                       |
| **BR-07** | **Logistics and Calculation Services** — compute operational costs, logistics, taxes, charges based on rules.                           | The order service computes line-item `subtotal = price × quantity` and an order `total` derived from line items; the checkout flow in the frontend models tax and total in a single form summary. *Note: a single configurable tax rate is used; multi-jurisdiction tax is out of scope.*                                                              |
| **BR-08** | **Responsive and Adaptive Interface** — works across devices and screen sizes.                                                          | Tailwind-based responsive layout with `sm:`, `md:`, `lg:` breakpoints, mobile menus, collapsible admin sidebar, light/dark themes, and RTL-aware Arabic layout.                                                                                                                                                                                        |
| **BR-09** | **Search, Query, and Filtering Tools** — search, dynamic filters, efficient retrieval.                                                  | `GET /api/products` supports query-string filters (category, price range, status, search), pagination, and sorting; `GET /api/products/search` performs MongoDB text-index search; Mongoose text index on `name` + `description`.                                                                                                                      |
| **BR-10** | **User Feedback and Evaluation** — ratings, evaluations to inform other users.                                                          | `Review` model with rating (1–5) and comment; gated by an existing `DELIVERED` order containing the product; one review per (`user`, `product`); product `rating.average` and `rating.count` recomputed via post-save and post-delete aggregation hooks.                                                                                               |


## 2.2 Business Requirements Detail

Each business requirement above is realized through one or more functional requirements (see **Part 4**) and one or more API endpoints (see **Part 7**). The following sub-sections expand on three requirements that are particularly central to the product.

### 2.2.1 BR-01 — Access Control in Depth

Nexora Commerce uses a **two-layer authorization model**:

1. **Authentication** — a valid JWT access token (`Authorization: Bearer …`) identifies the caller and loads their `User` record onto `req.user`. Without a valid token, protected routes respond `401 Unauthorized`.
2. **Authorization** — once authenticated, the caller's `role` (a string column on the user) and the role's `permissions` (an array of `Permission` documents stored on the `Role`) are checked against the route's policy. Without sufficient privileges, protected routes respond `403 Forbidden`.

Two short-circuit middlewares accelerate common checks:

- `requireAdmin` — used by the entire `/api/admin/`* family — requires `req.user.role === 'admin'` without performing a Mongo lookup for permissions.
- `requirePermission('order:manage')` — used by mixed-audience routes (e.g., admins listing orders) — looks up the user's role permissions and verifies the named permission is present.

### 2.2.2 BR-05 — Order Lifecycle in Depth

Order status transitions are enforced both at the model layer (`Order.canTransitionTo(currentStatus, newStatus)` static) and at the service layer (`OrderService.updateStatus`). Each transition appends a record to `Order.statusHistory[]`, capturing the new status, a timestamp, and the user who performed the change. See **§5.9 Order State Machine** for the full diagram.

### 2.2.3 BR-10 — Trustworthy Reviews

To prevent fake reviews, the system enforces two constraints:

- The submitting user must have at least one `Order` for the target `Product` in the `DELIVERED` state.
- The compound unique index on `(user, product)` prevents review spam; a second submission **updates** rather than duplicates the first.

When a review is created or deleted, post-save hooks recompute `Product.rating.average` and `Product.rating.count` so the product detail and listing endpoints reflect the change immediately.

---

# Part 3 — Entities & Actors

## 3.1 Actors

The system distinguishes the following actors:


| Actor             | Authenticated? | Role String | Description                                                                                                                               |
| ----------------- | -------------- | ----------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| **Guest**         | No             | —           | Anonymous visitor able to read public resources (products, categories, product reviews) and to register.                                  |
| **Customer**      | Yes            | `customer`  | Authenticated end user. Owns one cart, can place and view their own orders, and can review products they have received.                   |
| **Administrator** | Yes            | `admin`     | Authenticated operator. Manages catalog, fulfills orders, manages users, moderates reviews, views analytics. Has all permissions.         |
| **System**        | n/a            | —           | Internal pseudo-actor representing scheduled or event-driven actions (status auto-updates, low-stock alerts, scheduled emails — planned). |


> **Note on RBAC vs. role string.** The `User.role` field is a string (`'admin'` or `'customer'`) used by quick checks like `requireAdmin`. The richer authorization checks read permissions from the `Role` document whose `name` matches the user's role string. The two layers are deliberately kept in sync by the RBAC seeder.

## 3.2 Domain Entities 


| Entity         | Purpose                               | Notable Attributes / Relationships                                                                                                                                                                                                                     |
| -------------- | ------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **User**       | Authenticated identity.               | `name`, `email` (unique), `password` (bcrypt, `select: false`), `role`, `accountStatus`, `emailVerified`, `loginAttempts`, `lockUntil`, `refreshTokenHash`.                                                                                            |
| **Product**    | Sellable item in the catalog.         | `name`, `slug` (unique), `description`, `price`, `discount`, `finalPrice` (computed), `stock`, `lowStockThreshold`, `category` (→ Category), `brand`, `images[]`, `tags[]`, `rating` (`average`, `count`), `status`, `isActive`, `createdBy` (→ User). |
| **Category**   | Catalog taxonomy node.                | `name` (unique), `slug` (unique), `description`, `parent` (→ Category, optional, self-reference), `isActive`, `createdBy` (→ User), virtual `subcategories`.                                                                                           |
| **Cart**       | A user's working basket.              | `user` (→ User, **unique**), `items[]` (each with `product`, `quantity`, `price`), `totalAmount` (recomputed).                                                                                                                                         |
| **Order**      | An immutable purchase record.         | `user` (→ User), `orderNumber` (unique), `items[]` (snapshot of name/price/quantity), `subtotal`, `total`, `status`, `paymentStatus`, `statusHistory[]`, `cancelledAt`, `cancelledBy`, `cancellationReason`, optional `adminOwner`.                    |
| **Review**     | A customer's evaluation of a product. | `user`, `product`, `order`, `rating` (1–5), `comment`. Compound unique on (`user`, `product`).                                                                                                                                                         |
| **Role**       | RBAC role document.                   | `name` (unique, enum: `admin`, `customer`), `description`, `permissions[]` (→ Permission), `isActive`.                                                                                                                                                 |
| **Permission** | RBAC permission document.             | `name` (unique, e.g., `product:create`), `description`, `resource` (enum), `action` (enum), `isActive`.                                                                                                                                                |


The detailed field-by-field schemas are documented in **Part 6 — Database Schema**.

## 3.3 Actor × Capability Matrix

This matrix gives a one-glance answer to "what can each actor do?" — each cell is one of **✓** (allowed), **✗** (forbidden), or **own** (allowed only on records the actor owns).


| Capability                                 | Guest | Customer | Admin                                        |
| ------------------------------------------ | ----- | -------- | -------------------------------------------- |
| Browse products / categories               | ✓     | ✓        | ✓                                            |
| Search products                            | ✓     | ✓        | ✓                                            |
| View product reviews                       | ✓     | ✓        | ✓                                            |
| Register account                           | ✓     | ✗        | ✗                                            |
| Log in / out                               | ✓     | ✓        | ✓                                            |
| View own profile                           | ✗     | ✓        | ✓                                            |
| Update own profile                         | ✗     | ✓        | ✓                                            |
| Manage own cart                            | ✗     | ✓        | ✗ (blocked by `assertNotAdminOrderCustomer`) |
| Place order                                | ✗     | ✓        | ✗                                            |
| View own orders                            | ✗     | ✓        | ✗                                            |
| Cancel own pending order                   | ✗     | ✓        | ✗                                            |
| Submit a review for a delivered product    | ✗     | ✓        | ✗                                            |
| List all orders                            | ✗     | ✗        | ✓                                            |
| Update order status                        | ✗     | ✗        | ✓                                            |
| View order statistics                      | ✗     | ✗        | ✓                                            |
| Create / update / delete products          | ✗     | ✗        | ✓                                            |
| Create / update / delete categories        | ✗     | ✗        | ✓                                            |
| Upload product image                       | ✗     | ✗        | ✓                                            |
| List / delete users                        | ✗     | ✗        | ✓                                            |
| List all reviews                           | ✗     | ✗        | ✓                                            |
| View analytics dashboards                  | ✗     | ✗        | ✓                                            |
| Clear analytics cache                      | ✗     | ✗        | ✓                                            |
| View health endpoints (DB / Redis / Queue) | ✓     | ✓        | ✓                                            |
| View metrics endpoint                      | ✗     | ✗        | ✓ (`analytics:view`)                         |


> **Design choice.** Admins are deliberately **prevented** from being customers — the order routes contain an `assertNotAdminOrderCustomer` guard. This keeps the operator account untainted by personal purchases and simplifies auditing.

---

# Part 4 — Functional Requirements (FRD)

This part describes the **system functionalities from a user perspective**, as required by the rubric's Functional Requirements Document section. It is structured in four sub-parts:

- **§4.1** declares the **global functional rules** that apply to every feature.
- **§4.2** catalogs **every feature** as a numbered requirement (`FR-XXX-NN`) so each can be cross-referenced from the API and code.
- **§4.3** provides **two detailed deep-dives** (per the rubric's "two functions" stipulation): **Checkout & Order Placement** and **Admin Order Management**.
- **§4.4** documents the **non-functional requirements** (NFRs) the system commits to.

## 4.1 Global Functional Rules

The following rules apply system-wide and are **not** repeated in every feature row. Every functional requirement in §4.2 inherits them.


| Rule      | Statement                                                                                                                                                                                                                                                                         |
| --------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **GR-01** | All API responses use the canonical envelope: `{ success, message?, data?, code?, timestamp?, details? }`.                                                                                                                                                                        |
| **GR-02** | All write operations require authentication (a valid JWT access token) unless explicitly marked as public.                                                                                                                                                                        |
| **GR-03** | All admin operations require **both** authentication and the `admin` role (or the equivalent `*:manage` permission).                                                                                                                                                              |
| **GR-04** | All inputs are validated server-side; client validation is a UX convenience and is never trusted.                                                                                                                                                                                 |
| **GR-05** | All errors return an HTTP status code that matches their semantic class (`400` for input, `401` for missing/invalid auth, `403` for permission, `404` for missing resource, `409` for conflicts, `422` for business-rule violations, `429` for rate-limit, `500` for unexpected). |
| **GR-06** | All timestamps are returned in ISO-8601 (UTC).                                                                                                                                                                                                                                    |
| **GR-07** | All list endpoints support pagination via `page` and `limit` query parameters. Default page size is 20 unless otherwise stated.                                                                                                                                                   |
| **GR-08** | All endpoints are subject to rate limiting; auth endpoints are limited more aggressively (see **§7.6**).                                                                                                                                                                          |
| **GR-09** | Soft validation errors (e.g., field-level) are returned as `details: [{ field, message }]` so the client can highlight inputs.                                                                                                                                                    |
| **GR-10** | Refresh tokens are **never** returned in the response body; they live exclusively in an httpOnly cookie.                                                                                                                                                                          |


## 4.2 Feature Catalog

Every user-visible feature is given a stable identifier. The first three letters indicate the module (`AUTH`, `USR`, `CAT`, `PRD`, `CRT`, `ORD`, `REV`, `ANL`, `ADM`, `SYS`).

### 4.2.1 Authentication & Session (`FR-AUTH-`*)


| ID           | Feature         | Actor                            | Description                                                                                                                                                                              |
| ------------ | --------------- | -------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `FR-AUTH-01` | Register        | Guest                            | User submits `name`, `email`, `password`, `confirmPassword`. On success, the system creates a `User` with the `customer` role, returns an access token, and sets a refresh-token cookie. |
| `FR-AUTH-02` | Verify email    | Guest / Customer                 | User opens the verification link or submits the token. The system marks `emailVerified = true`.                                                                                          |
| `FR-AUTH-03` | Login           | Guest                            | User submits `email`, `password`. On success, returns access token + sets refresh cookie. On 5 failed attempts, the account is locked for 2 hours.                                       |
| `FR-AUTH-04` | Refresh token   | Anyone with valid refresh cookie | The refresh cookie is rotated; a new access token is returned.                                                                                                                           |
| `FR-AUTH-05` | Logout          | Customer / Admin                 | The refresh cookie is cleared and `User.refreshTokenHash` is removed.                                                                                                                    |
| `FR-AUTH-06` | Account lockout | System                           | After `loginAttempts >= 5`, `User.lockUntil` is set; further login attempts return `423 Locked` until the timer elapses.                                                                 |


### 4.2.2 User & Profile (`FR-USR-*`)


| ID          | Feature             | Actor            | Description                                                                                          |
| ----------- | ------------------- | ---------------- | ---------------------------------------------------------------------------------------------------- |
| `FR-USR-01` | View own profile            | Customer / Admin | Returns `name`, `email`, `profilePicture`, `role`, `emailVerified`, `lastLogin`, `createdAt`.        |
| `FR-USR-02` | Update own profile          | Customer / Admin | Updates `name` and `email`; email updates are normalized and checked for uniqueness.                 |
| `FR-USR-03` | Upload profile picture      | Customer / Admin | Multipart avatar upload (`avatar` field), optimized to WebP, saved under `/uploads/profiles`.       |
| `FR-USR-04` | List users (admin)          | Admin            | Paginated list of non-admin users, with summary fields.                                              |
| `FR-USR-05` | Delete user (admin)         | Admin            | Hard-deletes the user; their orders remain in the system for auditability.                           |


### 4.2.3 Categories (`FR-CAT-*`)


| ID          | Feature         | Actor  | Description                                                                                                       |
| ----------- | --------------- | ------ | ----------------------------------------------------------------------------------------------------------------- |
| `FR-CAT-01` | List categories | Public | Returns all active categories (flat).                                                                             |
| `FR-CAT-02` | View hierarchy  | Public | Returns root categories with their `subcategories` virtual populated.                                             |
| `FR-CAT-03` | View category   | Public | Returns one category by id.                                                                                       |
| `FR-CAT-04` | Create category | Admin  | Requires `category:create`. `slug` is auto-derived from `name` if omitted.                                        |
| `FR-CAT-05` | Update category | Admin  | Requires `category:update`.                                                                                       |
| `FR-CAT-06` | Delete category | Admin  | Requires `category:delete`. Products that reference the deleted category continue to exist (admin must reassign). |


### 4.2.4 Products (`FR-PRD-*`)


| ID          | Feature               | Actor  | Description                                                                                                                                            |
| ----------- | --------------------- | ------ | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `FR-PRD-01` | List products         | Public | Paginated, filterable by category, price range, status; sortable by `createdAt`, `price`.                                                              |
| `FR-PRD-02` | Search products       | Public | Mongo text-index search over `name` and `description`.                                                                                                 |
| `FR-PRD-03` | View product          | Public | Returns one product by id, including embedded images, tags, and rating.                                                                                |
| `FR-PRD-04` | Create product        | Admin  | Requires `product:create`. Validates price, stock, discount, category reference.                                                                       |
| `FR-PRD-05` | Update product        | Admin  | Requires `product:update`. Recomputes `slug` and `finalPrice` on save when relevant fields change.                                                     |
| `FR-PRD-06` | Delete product        | Admin  | Requires `product:delete`. Existing orders retain their snapshot copies; the product is removed from new listings.                                     |
| `FR-PRD-07` | Toggle product status | Admin  | Flips `isActive` between true/false and keeps `status` in sync.                                                                                        |
| `FR-PRD-08` | Upload product image  | Admin  | Multer-backed multipart upload (`image` field). Accepts JPG/PNG/WebP up to 5 MB. Returns the public `/uploads/...` URL.                                |
| `FR-PRD-09` | Low-stock detection   | System | When `stock` drops below `lowStockThreshold`, an `event: product.stock.low` is emitted to the event bus and a `stock:alert` is broadcast on Socket.IO. |


### 4.2.5 Cart (`FR-CRT-*`)


| ID          | Feature              | Actor    | Description                                                                                                     |
| ----------- | -------------------- | -------- | --------------------------------------------------------------------------------------------------------------- |
| `FR-CRT-01` | View cart            | Customer | Returns the customer's persistent cart with line items, quantities, and the computed `totalAmount`.             |
| `FR-CRT-02` | Add item             | Customer | Adds or merges a product into the cart. Validates that the product exists, is active, and has sufficient stock. |
| `FR-CRT-03` | Update item quantity | Customer | Adjusts the quantity of one line item; quantity 0 is rejected — the customer must remove the item explicitly.   |
| `FR-CRT-04` | Remove item          | Customer | Deletes a single line item from the cart.                                                                       |
| `FR-CRT-05` | Clear cart           | Customer | Removes all line items from the cart in one operation.                                                          |


### 4.2.6 Orders (`FR-ORD-*`)


| ID          | Feature                   | Actor            | Description                                                                                                                                                          |
| ----------- | ------------------------- | ---------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `FR-ORD-01` | Place order from body     | Customer         | Accepts a payload of items (used by localStorage-cart flows) and creates an order; not gated on the persisted cart.                                                  |
| `FR-ORD-02` | Checkout from server cart | Customer         | Reads the customer's persisted cart, validates stock, snapshots line items into an `Order`, decrements `Product.stock`, clears the cart, and broadcasts `order:new`. |
| `FR-ORD-03` | View own orders           | Customer         | Paginated list of orders owned by the calling user.                                                                                                                  |
| `FR-ORD-04` | View own order history    | Customer         | Same data as `FR-ORD-03` pre-filtered for `DELIVERED` and `CANCELLED`.                                                                                               |
| `FR-ORD-05` | View one order            | Customer / Admin | Returns the order by id; service rejects when caller is not the owner and not an admin.                                                                              |
| `FR-ORD-06` | Cancel order              | Customer         | Allowed only while order is in a pre-shipped state (`PENDING`, `CONFIRMED`, `PROCESSING`). Releases stock back to the corresponding products.                        |
| `FR-ORD-07` | List all orders           | Admin            | Requires `order:manage`. Paginated and filterable by `status`, `paymentStatus`, `user`.                                                                              |
| `FR-ORD-08` | Update order status       | Admin            | Requires `order:update`. Validates the transition via `Order.canTransitionTo`. Appends a `statusHistory` entry. Broadcasts `order:statusUpdate`.                     |
| `FR-ORD-09` | View order statistics     | Admin            | Aggregate counts by status, by date, and by paymentStatus.                                                                                                           |


### 4.2.7 Reviews (`FR-REV-*`)


| ID          | Feature                  | Actor    | Description                                                                                 |
| ----------- | ------------------------ | -------- | ------------------------------------------------------------------------------------------- |
| `FR-REV-01` | Submit / update review   | Customer | Upsert by `(user, product)`. Requires an existing `DELIVERED` order containing the product. |
| `FR-REV-02` | View product reviews     | Public   | Paginated list of reviews on a product, sorted by recency.                                  |
| `FR-REV-03` | View all reviews (admin) | Admin    | Joins reviews with their user and product summary for moderation.                           |


### 4.2.8 Analytics (`FR-ANL-*`)


| ID          | Feature                | Actor | Description                                                                                                               |
| ----------- | ---------------------- | ----- | ------------------------------------------------------------------------------------------------------------------------- |
| `FR-ANL-01` | Dashboard overview     | Admin | Bundled response with revenue, orders, products, users, categories, and inventory KPIs.                                   |
| `FR-ANL-02` | Individual KPI reports | Admin | One endpoint per dimension (revenue / orders / products / users / categories / inventory) for granular fetch and caching. |
| `FR-ANL-03` | Clear analytics cache  | Admin | Requires `analytics:manage`. Drops the in-memory KPI cache.                                                               |


### 4.2.9 System & Health (`FR-SYS-*`)


| ID          | Feature                   | Actor                    | Description                                                                                          |
| ----------- | ------------------------- | ------------------------ | ---------------------------------------------------------------------------------------------------- |
| `FR-SYS-01` | Aggregate health          | Public                   | Returns the overall up/down state of the API.                                                        |
| `FR-SYS-02` | DB / Redis / Queue health | Public                   | Per-dependency health for ops dashboards.                                                            |
| `FR-SYS-03` | Metrics                   | Admin (`analytics:view`) | Detailed runtime metrics.                                                                            |
| `FR-SYS-04` | Real-time subscriptions   | Admin                    | Socket.IO client emits `subscribe:orders` or `subscribe:analytics` to receive server-pushed updates. |


## 4.3 Detailed Functions — Deep-Dive

Per the rubric ("Two functions"), this sub-part describes two end-to-end functions in depth, with preconditions, flows, sequence diagrams, business rules, exception handling, and acceptance criteria.

### 4.3.1 Function 1 — Checkout & Order Placement

This function transforms a customer's working basket into an immutable purchase record. It exercises **authentication**, **RBAC**, **cart**, **inventory**, **orders**, **event bus**, and **real-time** subsystems in a single user-perceived action.

#### Actors


| Actor                | Role                                                                                                    |
| -------------------- | ------------------------------------------------------------------------------------------------------- |
| **Customer**         | Initiates the checkout.                                                                                 |
| **Backend services** | `CartService`, `ProductRepository`, `InventoryService`, `OrderService`, `EventBus`, `WebSocketGateway`. |


#### Preconditions

1. The customer is authenticated (`Authorization: Bearer <access-token>`).
2. The customer's role is `customer` — admins are blocked by `assertNotAdminOrderCustomer`.
3. The customer has at least one item in their cart **or** a valid `items[]` payload is provided in the request body (for the `POST /api/orders` variant).
4. All referenced products exist, are `active`, and have stock greater than or equal to the requested quantity.

#### Trigger

The customer submits the Checkout form (`POST /api/orders/checkout`) or, in the body-cart variant, posts an `items[]` payload to `POST /api/orders`.

#### Inputs


| Field                         | Type   | Origin | Notes                                                                                 |
| ----------------------------- | ------ | ------ | ------------------------------------------------------------------------------------- |
| Authorization header          | string | Header | Bearer token, validated by `authenticate`.                                            |
| `shippingAddress.fullName`    | string | Body   | Required, 2–100 chars.                                                                |
| `shippingAddress.email`       | string | Body   | Required, valid email format.                                                         |
| `shippingAddress.address`     | string | Body   | Required, 5–200 chars.                                                                |
| `shippingAddress.city`        | string | Body   | Required.                                                                             |
| `shippingAddress.zip`         | string | Body   | Required.                                                                             |
| `shippingAddress.country`     | string | Body   | Required.                                                                             |
| `items[]` (body variant only) | array  | Body   | Each `{ productId, quantity }`. Required when checking out from a non-persisted cart. |
| `notes`                       | string | Body   | Optional, ≤ 500 chars.                                                                |


#### Flow

```mermaid
sequenceDiagram
    autonumber
    actor C as Customer
    participant FE as React SPA
    participant API as Express API
    participant Auth as authenticate middleware
    participant RBAC as RBAC middleware
    participant OS as OrderService
    participant CR as CartRepository
    participant PR as ProductRepository
    participant IS as InventoryService
    participant DB as MongoDB
    participant EB as EventBus
    participant WS as WebSocketGateway

    C->>FE: Submit checkout form
    FE->>API: POST /api/orders/checkout
    API->>Auth: Validate Bearer JWT
    Auth-->>API: req.user (customer)
    API->>RBAC: requirePermission('order:create') + non-admin assert
    RBAC-->>API: OK
    API->>OS: checkoutFromCart(userId, payload)
    OS->>CR: findByUser(userId)
    CR-->>OS: cart with items
    loop For each line item
        OS->>PR: findById(productId)
        PR-->>OS: product
        OS->>IS: assertStockAvailable(product, qty)
        IS-->>OS: OK / throws ValidationError
    end
    OS->>DB: createOrder(snapshot, status=PENDING)
    OS->>PR: decrementStock(items)
    OS->>CR: clear(userId)
    OS->>EB: emit('order.created', order)
    OS->>WS: emitOrderNew(order)
    OS-->>API: order
    API-->>FE: 201 Created { success, data: order }
    FE-->>C: Show success screen + clear local cart
```



#### Business Rules


| Rule          | Description                                                                                                                                                |
| ------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **BR-CHK-01** | Empty cart cannot be checked out (`422 Unprocessable Entity`).                                                                                             |
| **BR-CHK-02** | Items are snapshot at the **moment of order**: name, price, and quantity are denormalized so a future price change does not retroactively alter the order. |
| **BR-CHK-03** | Stock is decremented atomically once the order is created.                                                                                                 |
| **BR-CHK-04** | The order is created with `status = PENDING` and `paymentStatus = PAID` (payments are currently simulated; see §5.12).                                     |
| **BR-CHK-05** | A `statusHistory[]` entry is appended for the initial `PENDING` state.                                                                                     |
| **BR-CHK-06** | An `order.created` event is published; subscribers (analytics, notifications) react asynchronously.                                                        |
| **BR-CHK-07** | The customer's persistent cart is cleared on success and **not** cleared on failure.                                                                       |
| **BR-CHK-08** | Admin users are rejected with `403 Forbidden` even if they pass authentication.                                                                            |


#### Outputs

```json
{
  "success": true,
  "message": "Order placed successfully",
  "data": {
    "_id": "...",
    "orderNumber": "ORD-20260515-0001",
    "user": "...",
    "status": "PENDING",
    "paymentStatus": "PAID",
    "items": [
      { "productId": "...", "name": "Wireless Headphones", "price": 199.99, "quantity": 1, "subtotal": 199.99 }
    ],
    "subtotal": 199.99,
    "total": 199.99,
    "statusHistory": [{ "status": "PENDING", "timestamp": "2026-05-15T20:00:00.000Z" }],
    "createdAt": "2026-05-15T20:00:00.000Z"
  }
}
```

#### Exception Paths


| Condition                                      | Response                                                                                          | Recovery                                                                                                     |
| ---------------------------------------------- | ------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| Missing / invalid token                        | `401 Unauthorized`                                                                                | Re-authenticate.                                                                                             |
| Admin attempts to checkout                     | `403 Forbidden`                                                                                   | Use a customer account.                                                                                      |
| Empty cart                                     | `422 Unprocessable Entity` with `code: "EMPTY_CART"`                                              | Add items, retry.                                                                                            |
| Item out of stock                              | `422 Unprocessable Entity` with `code: "INSUFFICIENT_STOCK"` and `details` listing affected items | Adjust quantities, retry.                                                                                    |
| Product deleted between page-load and checkout | `404 Not Found` with `code: "PRODUCT_NOT_FOUND"`                                                  | Remove item from cart.                                                                                       |
| Rate limited                                   | `429 Too Many Requests`                                                                           | Wait, retry.                                                                                                 |
| Unexpected DB error                            | `500 Internal Server Error`                                                                       | Server logs include a request id; retry safe (no partial commit thanks to BR-CHK-03 and BR-CHK-07 ordering). |


#### Acceptance Criteria


| AC            | Statement                                                                                                                                                                                                        |
| ------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **AC-CHK-01** | A customer with a non-empty cart, sufficient stock, and valid shipping data receives `201 Created` and an `Order` document.                                                                                      |
| **AC-CHK-02** | The corresponding `Product.stock` is decremented by the ordered quantity.                                                                                                                                        |
| **AC-CHK-03** | The customer's `Cart.items` is empty after checkout.                                                                                                                                                             |
| **AC-CHK-04** | The order's `statusHistory` contains exactly one entry with `status = "PENDING"`.                                                                                                                                |
| **AC-CHK-05** | The admin Socket.IO subscribers in the `admin-dashboard` room receive an `order:new` event with the new order payload within 1 second.                                                                           |
| **AC-CHK-06** | A concurrent second checkout of the last unit of a product is rejected with `INSUFFICIENT_STOCK` rather than producing two orders. *(Covered by `src/tests/integration/checkout.e2e.test.js` concurrency test.)* |
| **AC-CHK-07** | An admin account attempting checkout receives `403 Forbidden`.                                                                                                                                                   |
| **AC-CHK-08** | A request with no `Authorization` header receives `401 Unauthorized`.                                                                                                                                            |


### 4.3.2 Function 2 — Admin Order Management

This function provides administrators the ability to **fulfill orders through their lifecycle**: view, filter, transition status, and broadcast updates to subscribed clients. It exercises **RBAC**, the **order state machine**, **audit trail**, and **real-time push**.

#### Actors


| Actor                | Role                                                               |
| -------------------- | ------------------------------------------------------------------ |
| **Administrator**    | Initiates and approves transitions.                                |
| **Backend services** | `OrderService`, `OrderRepository`, `EventBus`, `WebSocketGateway`. |


#### Preconditions

1. The administrator is authenticated.
2. The administrator's `role === 'admin'` (verified by `requireAdmin`), and where the permission middleware is used, holds the `order:update` or `order:manage` permission.
3. The target order exists in the database.

#### Triggers


| Trigger                             | Endpoint                                                                                     |
| ----------------------------------- | -------------------------------------------------------------------------------------------- |
| Admin opens the orders page         | `GET /api/admin/orders` (or `GET /api/orders` with `order:manage`)                           |
| Admin opens a single order          | `GET /api/admin/orders/:id`                                                                  |
| Admin transitions an order's status | `PATCH /api/admin/orders/:id/status` (or `PATCH /api/orders/:id/status` with `order:update`) |
| Admin views aggregate statistics    | `GET /api/admin/orders/statistics`                                                           |


#### Permitted Transitions

Status transitions are encoded as a static `VALID_TRANSITIONS` map on the `Order` model. The state machine is illustrated in **§5.9**.


| From         | Allowed `to` values       |
| ------------ | ------------------------- |
| `PENDING`    | `CONFIRMED`, `CANCELLED`  |
| `CONFIRMED`  | `PROCESSING`, `CANCELLED` |
| `PROCESSING` | `SHIPPED`, `CANCELLED`    |
| `SHIPPED`    | `DELIVERED`               |
| `DELIVERED`  | *(terminal)*              |
| `CANCELLED`  | *(terminal)*              |


#### Flow

```mermaid
sequenceDiagram
    autonumber
    actor A as Admin
    participant FE as React SPA (Admin)
    participant API as Express API
    participant Auth as authenticate
    participant Adm as requireAdmin
    participant OS as OrderService
    participant DB as MongoDB
    participant EB as EventBus
    participant WS as WebSocketGateway
    participant CUS as Customer SPA

    A->>FE: Choose new status in Orders table
    FE->>API: PATCH /api/admin/orders/:id/status { status: "SHIPPED" }
    API->>Auth: Validate Bearer JWT
    Auth-->>API: req.user (admin)
    API->>Adm: requireAdmin
    Adm-->>API: OK
    API->>OS: updateStatus(orderId, "SHIPPED", req.user)
    OS->>DB: findById(orderId)
    DB-->>OS: order (currentStatus="PROCESSING")
    OS->>OS: assert canTransitionTo("PROCESSING","SHIPPED")
    OS->>DB: updateOne(status, push statusHistory)
    DB-->>OS: updated order
    OS->>EB: emit('order.statusChanged', order)
    OS->>WS: emitOrderStatusUpdate(order)
    par Admins
        WS-->>FE: 'order:statusUpdate' (admin-dashboard)
    and Owner
        WS-->>CUS: 'order:statusUpdate' (user:<ownerId>)
    end
    OS-->>API: updated order
    API-->>FE: 200 OK { success, data: order }
```



#### Business Rules


| Rule              | Description                                                                                                                                                                       |
| ----------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **BR-ORD-MGT-01** | Only `admin` users may transition order status.                                                                                                                                   |
| **BR-ORD-MGT-02** | Transitions must match `Order.VALID_TRANSITIONS`; any other transition yields `422 Unprocessable Entity` with `code: "INVALID_TRANSITION"`.                                       |
| **BR-ORD-MGT-03** | Every transition appends an entry to `statusHistory[]` with `status`, `timestamp`, and `updatedBy = req.user._id`.                                                                |
| **BR-ORD-MGT-04** | `DELIVERED` and `CANCELLED` are terminal — no further transitions are accepted.                                                                                                   |
| **BR-ORD-MGT-05** | Cancelling a non-shipped order releases its stock back to the corresponding products.                                                                                             |
| **BR-ORD-MGT-06** | A status change publishes `order.statusChanged` on the event bus and emits a `order:statusUpdate` on Socket.IO to both the global admin room and the order owner's per-user room. |


#### Exception Paths


| Condition                    | Response                                                     |
| ---------------------------- | ------------------------------------------------------------ |
| Order not found              | `404 Not Found` with `code: "ORDER_NOT_FOUND"`               |
| Invalid transition           | `422 Unprocessable Entity` with `code: "INVALID_TRANSITION"` |
| Caller is not admin          | `403 Forbidden`                                              |
| Caller has no token          | `401 Unauthorized`                                           |
| Status value not in the enum | `400 Bad Request`                                            |


#### Acceptance Criteria


| AC                | Statement                                                                                                 |
| ----------------- | --------------------------------------------------------------------------------------------------------- |
| **AC-ORD-MGT-01** | An admin can transition an order from `PROCESSING` to `SHIPPED` and the response status code is `200 OK`. |
| **AC-ORD-MGT-02** | After a transition, `Order.status` equals the new value and `statusHistory.length` has increased by one.  |
| **AC-ORD-MGT-03** | An attempted transition from `DELIVERED` to any state returns `422` with `INVALID_TRANSITION`.            |
| **AC-ORD-MGT-04** | A non-admin caller receives `403 Forbidden`.                                                              |
| **AC-ORD-MGT-05** | Admin clients in the `admin-dashboard` room receive `order:statusUpdate` within 1 second of the change.   |
| **AC-ORD-MGT-06** | The order owner's customer client receives `order:statusUpdate` on its per-user room.                     |
| **AC-ORD-MGT-07** | Cancelling an order in `PROCESSING` increments `Product.stock` for each line item by its quantity.        |


## 4.4 Non-Functional Requirements (NFRs)

These describe **how well** the system performs, secures, scales, and behaves under stress. Each has an identifier (`NFR-XXX-NN`).

### 4.4.1 Performance


| ID           | Requirement                                                                                                                                            | Measure / Note                                                          |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------- |
| `NFR-PRF-01` | Average API response time for read endpoints should remain under **200 ms** on a development machine with a local MongoDB.                             | Helped by Mongoose indexes (see §6.2) and an in-memory analytics cache. |
| `NFR-PRF-02` | List endpoints must support pagination to keep payload sizes bounded.                                                                                  | `page` + `limit` query params; default page size 20.                    |
| `NFR-PRF-03` | Cacheable resources (product listings, analytics) use Redis when available; the system gracefully degrades to direct DB queries when Redis is offline. | `CacheService` uses `ioredis`; `cache.ttl` env vars per resource.       |
| `NFR-PRF-04` | Static assets (uploaded product images) are served with appropriate caching headers.                                                                   | `/uploads` via `express.static` with default Cache-Control.             |
| `NFR-PRF-05` | HTTP responses are gzip-compressed when beneficial.                                                                                                    | `compression` middleware.                                               |


### 4.4.2 Security


| ID           | Requirement                                                                                                                                | Measure / Note                                                                     |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------- |
| `NFR-SEC-01` | Passwords are stored only as bcrypt hashes; raw passwords are never persisted or logged.                                                   | bcrypt 12 rounds in `core/security/hash.js`; `password` field has `select: false`. |
| `NFR-SEC-02` | Access tokens are short-lived (15 min by default); refresh tokens are SHA-256 hashed at rest and rotated on every refresh.                 | Configured via `JWT_EXPIRES_IN`, `JWT_REFRESH_EXPIRES_IN`.                         |
| `NFR-SEC-03` | Refresh tokens are stored exclusively in httpOnly, SameSite cookies — never in `localStorage` and never returned in JSON.                  | Set by `authController.login/register/refresh`.                                    |
| `NFR-SEC-04` | HTTP-level hardening: Helmet sets CSP, HSTS, X-Frame-Options, X-Content-Type-Options, Referrer-Policy.                                     | `core/middleware/performance.js`.                                                  |
| `NFR-SEC-05` | CORS is restricted to a whitelist driven by `CLIENT_URL`.                                                                                  | `cors({ origin, credentials: true })`.                                             |
| `NFR-SEC-06` | Brute-force protection: auth endpoints are limited to 10 requests / 15 min by IP; accounts lock after 5 failed login attempts for 2 hours. | `authLimiter`, `User.incrementLoginAttempts`.                                      |
| `NFR-SEC-07` | Inputs are validated server-side; null-byte injection and overly complex queries are blocked.                                              | `requestSanitizer`, `queryComplexityLimiter`.                                      |
| `NFR-SEC-08` | File uploads enforce MIME whitelist and max size (5 MB), then normalize and convert images to WebP.                                         | `core/middleware/upload.js` with `multer.fileFilter` and Sharp processing.         |
| `NFR-SEC-09` | RBAC permissions are checked server-side on every protected route; client UI hints are never the security boundary.                        | `requirePermission` / `requireAnyPermission`.                                      |


### 4.4.3 Scalability


| ID           | Requirement                                                                                                                     | Measure / Note                                                      |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------- |
| `NFR-SCL-01` | The architecture supports horizontal scaling of the API tier behind a load balancer.                                            | Stateless API (JWTs verified locally), shared state in Mongo/Redis. |
| `NFR-SCL-02` | Long-running side effects are off-loaded via BullMQ queues when Redis is available; the API endpoint returns promptly.          | `EventBus` + `QueueService`.                                        |
| `NFR-SCL-03` | Real-time delivery uses Socket.IO rooms so messages are addressed only to interested clients.                                   | `admin-dashboard`, `orders`, `analytics`, per-user rooms.           |
| `NFR-SCL-04` | Database access goes through repositories so future read-replica or sharding decisions can be made in one place per collection. | All `*Repository.js` files.                                         |


### 4.4.4 Reliability & Availability


| ID           | Requirement                                                                                                                      | Measure / Note                                               |
| ------------ | -------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------ |
| `NFR-REL-01` | The system degrades gracefully when optional infrastructure (Redis, queue, events) is unavailable.                               | `server.js` boot sequence treats Redis / BullMQ as optional. |
| `NFR-REL-02` | The HTTP server retries `EADDRINUSE` and falls back to the next port in development.                                             | `server.js` listen-retry + port-fallback.                    |
| `NFR-REL-03` | Shutdown is graceful: HTTP server, WebSocket, event bus, queues, and Redis are closed in order; a 30-second timeout forces exit. | `SIGTERM`, `SIGINT`, `SIGUSR2` handlers.                     |
| `NFR-REL-04` | Health endpoints surface dependency status for monitoring systems.                                                               | `/api/health`, `/api/health/db`, `/redis`, `/queue`.         |


### 4.4.5 Usability & Accessibility


| ID           | Requirement                                                            | Measure / Note                                         |
| ------------ | ---------------------------------------------------------------------- | ------------------------------------------------------ |
| `NFR-USB-01` | All forms display field-level validation errors as inputs are touched. | Formik on Checkout; custom validators elsewhere.       |
| `NFR-USB-02` | Non-blocking notifications use toasts that auto-dismiss.               | `react-hot-toast`.                                     |
| `NFR-USB-03` | The UI is keyboard-navigable; primary actions have accessible names.   | Native HTML semantics + lucide icons with text labels. |
| `NFR-USB-04` | Color contrast satisfies WCAG AA in both light and dark themes.        | Verified visually against the Tailwind token palette.  |


### 4.4.6 Internationalization (i18n)


| ID            | Requirement                                                  | Measure / Note                                         |
| ------------- | ------------------------------------------------------------ | ------------------------------------------------------ |
| `NFR-I18N-01` | The UI supports English and Arabic.                          | `i18n/en.json`, `i18n/ar.json`.                        |
| `NFR-I18N-02` | The document direction flips to RTL when Arabic is selected. | `LanguageContext` sets `document.documentElement.dir`. |
| `NFR-I18N-03` | Translation keys support `{{param}}` substitution.           | `t(key, params)` helper.                               |


### 4.4.7 Maintainability


| ID           | Requirement                                                         | Measure / Note                                                                    |
| ------------ | ------------------------------------------------------------------- | --------------------------------------------------------------------------------- |
| `NFR-MNT-01` | A new feature should not require modifying unrelated modules.       | Strict module boundary; cross-module access goes through services / repositories. |
| `NFR-MNT-02` | Tests cover services and endpoints.                                 | Jest unit tests for services + integration tests with Supertest.                  |
| `NFR-MNT-03` | Code coverage thresholds enforced by Jest.                          | `coverageThreshold: { global: 70/70/70/70 }`.                                     |
| `NFR-MNT-04` | Logging is leveled and silenced in tests.                           | `core/utils/logger.js`.                                                           |
| `NFR-MNT-05` | Environment variables are documented; secrets never check into Git. | `backend/.env.example`, `frontend/.env.example`, `.gitignore`.                    |


### 4.4.8 Compatibility


| ID           | Requirement                                                                                | Measure / Note                                                     |
| ------------ | ------------------------------------------------------------------------------------------ | ------------------------------------------------------------------ |
| `NFR-CMP-01` | The frontend supports the latest two stable versions of Chrome, Edge, Firefox, and Safari. | React 18 + Vite build; modern ES syntax with browserlist defaults. |
| `NFR-CMP-02` | The frontend layout adapts down to a 360 px viewport.                                      | Tailwind responsive utility classes.                               |
| `NFR-CMP-03` | The backend targets Node.js 18+ (LTS).                                                     | Aligns with Express 4.21 and Mongoose 8.                           |


---

# Part 5 — Technical Requirements (TRD)

This part documents **how** Nexora Commerce is built: the architecture, the chosen technology stack, the infrastructure components, the security mechanisms, and the cross-cutting concerns that span every feature.

## 5.1 High-Level Architecture

Nexora Commerce follows a **decoupled client–server architecture**: a single-page React frontend communicates with a stateless REST API backend over HTTPS, with bidirectional real-time pushes over WebSockets. Persistent state lives in MongoDB; optional infrastructure (Redis cache, BullMQ queues, Socket.IO gateway, event bus) is layered on top.

```mermaid
graph TB
    subgraph Client["Client Tier"]
        Browser["Browser<br/>React 18 SPA (Vite)"]
    end

    subgraph EdgeTier["Edge / Reverse Proxy (optional)"]
        Proxy["Reverse Proxy / TLS<br/>(e.g. Nginx, Caddy)"]
    end

    subgraph AppTier["Application Tier"]
        API["Express.js API<br/>Node.js 18+<br/>port 5001"]
        WS["Socket.IO Gateway<br/>(same HTTP server)"]
    end

    subgraph BackgroundTier["Background Tier (optional)"]
        EB["Event Bus<br/>(in-process)"]
        Queue["BullMQ Worker<br/>(queue: 'events')"]
    end

    subgraph DataTier["Data Tier"]
        Mongo[("MongoDB<br/>(Mongoose ODM)")]
        Redis[("Redis<br/>(cache + queues)")]
        Files["Local Disk<br/>backend/public/uploads"]
    end

    subgraph External["Planned External Services"]
        Stripe["Stripe Payments"]
        Cloud["Cloudinary"]
        SMTP["SMTP / Nodemailer"]
    end

    Browser -->|HTTPS / REST| Proxy
    Browser -->|WSS| Proxy
    Proxy --> API
    Proxy --> WS
    API --> Mongo
    API --> Redis
    API --> Files
    API --> EB
    EB --> Queue
    Queue --> Redis
    WS --> Browser
    API -.planned.-> Stripe
    API -.planned.-> Cloud
    API -.planned.-> SMTP

    classDef planned fill:#fff3cd,stroke:#ad8b00,color:#333
    class External planned
```



**Key properties.**

- The API tier is **stateless**. Authentication state lives in cryptographically-verifiable JWTs; session-like state (e.g., refresh-token hash) lives in MongoDB.
- The **HTTP server and Socket.IO server share the same Node process and port**, so a single load-balancer entry can serve both transports.
- All optional components (Redis, BullMQ, event bus) are **gracefully optional**: the server boots and continues operating when they are unavailable.
- The frontend communicates with the backend exclusively via the `/api` prefix and is served separately by Vite (development) or any static-file host (production).

## 5.2 Backend Architecture

The backend follows **clean architecture** with a strict four-layer model. Each module under `backend/src/modules/<name>/` is shaped consistently:

```mermaid
graph TD
    R[Routes<br/>backend/src/routes/*.js] --> C[Controllers<br/>modules/*/controllers]
    C --> S[Services<br/>modules/*/services]
    S --> Repo[Repositories<br/>modules/*/repositories]
    Repo --> M[Models<br/>modules/*/models]
    M --> DB[(MongoDB)]

    C -.->|cross-cutting| MW[Middlewares<br/>core/middleware]
    S -.->|errors| ERR[Custom Errors<br/>core/errors]
    S -.->|security| SEC[JWT / bcrypt<br/>core/security]
    S -.->|infra| INF[Cache / Events / WS<br/>modules/cache / events / realtime]
```



**Layer responsibilities.**


| Layer            | Responsibility                                                      | Forbidden                                            |
| ---------------- | ------------------------------------------------------------------- | ---------------------------------------------------- |
| **Routes**       | Map HTTP verbs/paths to controllers and attach middlewares.         | No business logic, no DB calls.                      |
| **Controllers**  | Parse the request, call the service, shape the response. Thin.      | No business logic, no DB calls, no validation logic. |
| **Services**     | Encapsulate business rules, orchestrate repositories, emit events.  | Direct HTTP dependencies.                            |
| **Repositories** | Encapsulate database access patterns for a single model.            | Business logic.                                      |
| **Models**       | Schema definition, model-level validation, hooks, instance methods. | Cross-collection logic.                              |


**Module map.**


| Module       | Purpose                                                | Notable Files                                                         |
| ------------ | ------------------------------------------------------ | --------------------------------------------------------------------- |
| `auth`       | Register / login / refresh / logout / verify-email.    | `services/AuthService.js`, `controllers/authController.js`            |
| `users`      | User model + profile API + lockout.                    | `models/User.js`, `services/UserService.js`                           |
| `rbac`       | Role / Permission models, middleware-friendly service. | `services/RBACService.js`, `seeders/rbacSeeder.js`                    |
| `products`   | Product CRUD, search, stock control, optional cache.   | `services/ProductService.js`, `services/InventoryService.js`          |
| `categories` | Hierarchical category management.                      | `services/CategoryService.js`                                         |
| `cart`       | One-cart-per-user with embedded items.                 | `services/CartService.js`                                             |
| `orders`     | Checkout, status machine, cancellation, statistics.    | `services/OrderService.js`, `models/Order.js`                         |
| `reviews`    | Trust-gated reviews per `(user, product)`.             | `models/Review.js`, controller (no service yet)                       |
| `analytics`  | Aggregations over orders/products/users/categories.    | `services/AnalyticsService.js`, `repositories/AnalyticsRepository.js` |
| `cache`      | Redis JSON cache + client.                             | `redisClient.js`, `CacheService.js`                                   |
| `queue`      | BullMQ queue + worker registry.                        | `QueueService.js`                                                     |
| `events`     | Domain-event → queued job bridge.                      | `EventBus.js`                                                         |
| `realtime`   | Socket.IO gateway with rooms.                          | `WebSocketGateway.js`                                                 |
| `health`     | Liveness / readiness probes.                           | `HealthService.js`, controller                                        |


**Core (`backend/src/core/`).**


| Sub-folder         | Contents                                                                                                |
| ------------------ | ------------------------------------------------------------------------------------------------------- |
| `core/database/`   | `connection.js` — boot/teardown Mongoose.                                                               |
| `core/errors/`     | `BaseError`, `AuthError`, `NotFoundError`, `ValidationError`.                                           |
| `core/middleware/` | `asyncHandler`, `auth`, `rbac`, `requireAdmin`, `errorHandler`, `performance`, `rateLimiter`, `upload`. |
| `core/security/`   | `jwt.js` (sign/verify), `hash.js` (bcrypt + sha-256).                                                   |
| `core/utils/`      | `logger.js`, `response.js`, `circuitBreaker.js`.                                                        |
| `config/`          | `index.js` (env-driven config), `swagger.js`, `swagger.manual.paths.js`.                                |


**Middleware stack** (order matters; see `backend/src/app.js`):

```mermaid
flowchart LR
    REQ([HTTP Request]) --> RT[responseTimeTracker]
    RT --> CMP[compression]
    CMP --> HLM[helmet / setupSecurityHeaders]
    HLM --> CRS[cors with whitelist]
    HLM --> BPJ[express.json / urlencoded 10MB]
    BPJ --> CK[cookie-parser]
    CK --> SAN[requestSanitizer]
    SAN --> QC[queryComplexityLimiter]
    QC --> MOR[morgan dev only]
    MOR --> RL[apiLimiter on /api]
    RL --> ROUTE{Route}
    ROUTE -->|/uploads| ST[express.static + CORP header]
    ROUTE -->|/api| API[API Router]
    ROUTE -->|/api/docs| SWG[Swagger UI]
    API --> ROUTES[Per-module routers]
    ROUTES --> NF[notFoundHandler]
    NF --> EH[errorHandler]
    EH --> RES([HTTP Response])
```



## 5.3 Frontend Architecture

The SPA is organized around **feature folders**, with shared UI primitives and global state contexts at the top.

```mermaid
graph TD
    Main[main.jsx<br/>QueryClientProvider] --> App[App.jsx<br/>BrowserRouter]
    App --> TP[ThemeProvider]
    TP --> LP[LanguageProvider]
    LP --> AP[AuthProvider]
    AP --> CP[CartProvider]
    CP --> Routes[AppRoutes]
    Routes --> Shop[Shop Layout & Pages]
    Routes --> Admin[Admin Layout & Pages<br/>+ AdminProvider scope]
    Routes --> AuthPg[Auth Pages]
```



**Folder structure (`frontend/src/`).**


| Folder                  | Contents                                                                                                                                                   |
| ----------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `app/`                  | `App.jsx` — provider tree and router host.                                                                                                                 |
| `routes/`               | `AppRoutes.jsx` — all route definitions and guards (`RequireAdmin`, `RequireCustomer`, `GuestOnly`).                                                       |
| `features/auth/`        | `pages/` (Login, Register, ForgotPassword, ResetPassword), `AuthContext.jsx`, `services/auth.api.js`, `validation/auth.schema.js`.                         |
| `features/admin/`       | `pages/` (Dashboard, Products, ProductForm, Orders, Users, Reviews, Analytics, Settings), `layout/`, `AdminContext.jsx`.                                   |
| `features/shop/`        | `pages/` (Home, Shop, ProductDetails, Cart, Checkout, About, OrderHistory), `components/` (ProductCard, etc.), `CartContext.jsx`, `layout/ShopLayout.jsx`. |
| `shared/components/ui/` | `Button.jsx` (CVA + Radix Slot), `Input.jsx`, `Card.jsx`, `Badge.jsx`.                                                                                     |
| `shared/utils/`         | `cn.js` (clsx + tailwind-merge).                                                                                                                           |
| `store/`                | `ThemeContext.jsx`, `LanguageContext.jsx`.                                                                                                                 |
| `services/`             | `api.js` (axios instance), `productService.js` (admin product helpers).                                                                                    |
| `i18n/`                 | `en.json`, `ar.json`.                                                                                                                                      |


**Routing — all routes** (see also §3.3 actor matrix).


| Path                       | Page             | Guard                       |
| -------------------------- | ---------------- | --------------------------- |
| `/`                        | `Home`           | Public (under `ShopLayout`) |
| `/shop`                    | `Shop`           | Public                      |
| `/products/:id`            | `ProductDetails` | Public                      |
| `/about`                   | `About`          | Public                      |
| `/cart`                    | `Cart`           | `RequireCustomer`           |
| `/checkout`                | `Checkout`       | `RequireCustomer`           |
| `/orders/history`          | `OrderHistory`   | `RequireCustomer`           |
| `/login`                   | `Login`          | `GuestOnly`                 |
| `/register`                | `Register`       | `GuestOnly`                 |
| `/forgot-password`         | `ForgotPassword` | `GuestOnly`                 |
| `/reset-password/:token`   | `ResetPassword`  | `GuestOnly`                 |
| `/admin` (index)           | `Dashboard`      | `RequireAdmin`              |
| `/admin/products`          | `Products`       | `RequireAdmin`              |
| `/admin/products/new`      | `ProductForm`    | `RequireAdmin`              |
| `/admin/products/:id/edit` | `ProductForm`    | `RequireAdmin`              |
| `/admin/orders`            | `Orders`         | `RequireAdmin`              |
| `/admin/users`             | `Users`          | `RequireAdmin`              |
| `/admin/reviews`           | `Reviews`        | `RequireAdmin`              |
| `/admin/analytics`         | `Analytics`      | `RequireAdmin`              |
| `/admin/settings`          | `Settings`       | `RequireAdmin`              |
| `*`                        | `Navigate to /`  | —                           |


**State management strategy.**


| Concern                                        | Mechanism                                                            |
| ---------------------------------------------- | -------------------------------------------------------------------- |
| Server state (lists, details, derived queries) | **TanStack React Query v5** with `queryKey` invalidation             |
| Auth session                                   | `AuthContext` + memory + `localStorage` (`nx_token`, `nx_user`)      |
| Cart (working basket)                          | `CartContext` + `localStorage` (`nx_cart`) for guest persistence     |
| Admin orders & stats (within admin routes)     | `AdminContext`                                                       |
| Theme                                          | `ThemeContext` (`light` / `dark`, class strategy on `<html>`)        |
| Language & direction                           | `LanguageContext` (`en` / `ar`, sets `document.documentElement.dir`) |
| Local UI state                                 | `useState` / `useReducer`                                            |


**Forms & validation.**


| Form                              | Strategy                                                   |
| --------------------------------- | ---------------------------------------------------------- |
| Checkout                          | `useFormik` + `Yup.object({...})`                          |
| Login / Register / Forgot / Reset | Controlled inputs + custom `authValidation` helpers        |
| Admin Product form                | Local state + `validate(form, t)` with i18n error messages |


## 5.4 Technology Stack

### 5.4.1 Backend Dependencies


| Package              | Version (semver in `package.json`) | Purpose                                                         |
| -------------------- | ---------------------------------- | --------------------------------------------------------------- |
| `express`            | `^4.21.2`                          | HTTP server and routing framework.                              |
| `mongoose`           | `^8.19.2`                          | MongoDB ODM.                                                    |
| `jsonwebtoken`       | `^9.0.2`                           | Sign and verify JWT access / refresh tokens.                    |
| `bcrypt`             | `^5.1.1`                           | Password hashing.                                               |
| `helmet`             | `^7.2.0`                           | Secure HTTP response headers.                                   |
| `cors`               | `^2.8.5`                           | Configurable Cross-Origin Resource Sharing.                     |
| `express-rate-limit` | `^7.2.0`                           | In-memory rate limiting per endpoint family.                    |
| `cookie-parser`      | `^1.4.6`                           | Parse signed and httpOnly cookies.                              |
| `compression`        | `^1.8.1`                           | Gzip response compression.                                      |
| `morgan`             | `^1.10.0`                          | HTTP access log (development).                                  |
| `multer`             | `^2.0.2`                           | Multipart form handling for image uploads.                      |
| `slugify`            | `^1.6.6`                           | Generate URL-safe slugs from titles.                            |
| `ioredis`            | `^5.10.1`                          | Redis client for cache and BullMQ.                              |
| `bullmq`             | `^5.76.1`                          | Job queues backed by Redis.                                     |
| `socket.io`          | `^4.8.3`                           | Real-time bidirectional transport.                              |
| `swagger-jsdoc`      | `^6.2.8`                           | Build an OpenAPI spec from JSDoc annotations + manual paths.    |
| `swagger-ui-express` | `^5.0.1`                           | Serve the OpenAPI spec as a browsable UI.                       |
| `dotenv`             | `^16.6.1`                          | Load `.env` files at process boot.                              |
| `stripe`             | `^18.5.0`                          | *Planned* — installed for the upcoming payments integration.    |
| `cloudinary`         | `^2.7.0`                           | *Planned* — installed for the upcoming image-hosting migration. |
| `nodemailer`         | `^7.0.5`                           | *Planned* — installed for transactional email.                  |


**Backend devDependencies.**


| Package                 | Version   | Purpose                                  |
| ----------------------- | --------- | ---------------------------------------- |
| `jest`                  | `^30.2.0` | Test runner.                             |
| `supertest`             | `^7.1.4`  | HTTP assertion against the Express app.  |
| `mongodb-memory-server` | `^9.5.0`  | In-memory MongoDB replica set for tests. |
| `nodemon`               | `^3.1.10` | File-watching dev server.                |


### 5.4.2 Frontend Dependencies


| Package                    | Version            | Purpose                                                   |
| -------------------------- | ------------------ | --------------------------------------------------------- |
| `react`, `react-dom`       | `^18.3.1`          | UI library.                                               |
| `react-router-dom`         | `^6.30.3`          | Client-side routing.                                      |
| `@tanstack/react-query`    | `^5.100.1`         | Server-state cache, fetching, invalidation.               |
| `axios`                    | `^1.15.2`          | HTTP client with interceptors.                            |
| `formik`                   | `^2.4.9`           | Form state and submission.                                |
| `yup`                      | `^1.7.1`           | Form validation schemas.                                  |
| `react-hot-toast`          | `^2.6.0`           | Toast notifications.                                      |
| `@radix-ui/react-slot`     | `^1.2.4`           | `asChild` composition for the Button primitive.           |
| `class-variance-authority` | `^0.7.1`           | Variant-based className composition.                      |
| `clsx`, `tailwind-merge`   | `^2.1.1`, `^3.5.0` | Conditional classnames with Tailwind conflict resolution. |
| `lucide-react`             | `^1.9.0`           | Icon set.                                                 |
| `tailwindcss`              | `^3.4.19` (dev)    | Utility-first CSS framework.                              |
| `vite`                     | `^5.4.21` (dev)    | Build tool and dev server.                                |
| `eslint` + plugins         | `^10.x` (dev)      | Linting.                                                  |


## 5.5 Infrastructure

### 5.5.1 MongoDB

- **Connection.** `core/database/connection.js` connects on boot using `MONGODB_URI` (or `MONGO_URI` as a fallback in `config/index.js`).
- **Indexes.** Most indexes are declared on the schema (`index: true` on fields, or `schema.index({...})` for compound indexes). A supplemental `backend/scripts/createIndexes.js` exists for analytics-oriented indexes; see §5.12 for known issues.
- **Transactions.** Critical multi-document operations (e.g., decrementing product stock while creating an order) rely on Mongoose's session API where used; otherwise consistency is achieved via the order of operations.

### 5.5.2 Redis (optional)

- **Client.** `modules/cache/redisClient.js` builds an `ioredis` connection from `REDIS_HOST`, `REDIS_PORT`, `REDIS_PASSWORD`, `REDIS_DB`, with `DISABLE_REDIS=1` allowing operators to disable Redis explicitly.
- **Usage.** Read-through caching of product listings and analytics aggregates; backing store for BullMQ.

### 5.5.3 BullMQ (optional)

- **Service.** `modules/queue/QueueService.js` lazily creates queues and workers when Redis is reachable.
- **Event bus.** `modules/events/EventBus.js` publishes domain events (`order.created`, `order.cancelled`, `product.stock.low`, `user.registered`) to a queue named `events`; a single worker fans out to handlers. Most handlers are presently log-only / TODO; see §5.12.

### 5.5.4 Socket.IO

- **Gateway.** `modules/realtime/WebSocketGateway.js` attaches to the same HTTP server. Connections present a JWT either as `handshake.auth.token` or as an `Authorization` header.
- **Rooms.**


| Room              | Members                        | Server events emitted                                                             |
| ----------------- | ------------------------------ | --------------------------------------------------------------------------------- |
| `admin-dashboard` | All admin clients              | `order:new`, `order:statusUpdate`, `stock:alert`, `user:activity`, `system:alert` |
| `orders`          | Admins subscribed to orders    | `order:new`, `order:statusUpdate`                                                 |
| `analytics`       | Admins subscribed to analytics | `analytics:revenue`                                                               |
| `user:<userId>`   | The owning customer            | `order:statusUpdate` for their own order                                          |


- **Client→server events.** `subscribe:orders`, `subscribe:analytics` (admin-only handshake required).

### 5.5.5 File Storage

- Uploaded images are written to `backend/public/uploads/products/` and served by `express.static` at `/uploads/...` with a `Cross-Origin-Resource-Policy: cross-origin` header so the SPA on a different origin can render them.

### 5.5.6 Documentation Surface

- `swagger-ui-express` serves the merged OpenAPI 3.0 spec at `GET /api/docs`. The spec is produced by `swagger-jsdoc` plus a curated `config/swagger.manual.paths.js`.

## 5.6 Security Architecture

### 5.6.1 Authentication Token Strategy

```mermaid
sequenceDiagram
    autonumber
    participant C as Client
    participant API as Express API
    participant DB as MongoDB

    Note over C,DB: Login
    C->>API: POST /api/auth/login (email, password)
    API->>DB: find user, bcrypt.compare(password)
    DB-->>API: user
    API->>API: generateAccessToken (15m)
    API->>API: generateRefreshToken (7d)
    API->>API: sha256(refreshToken)
    API->>DB: store refreshTokenHash on user
    API-->>C: 200 OK { accessToken } + Set-Cookie: refreshToken (httpOnly)

    Note over C,DB: Use access token
    C->>API: GET /api/users/profile (Bearer accessToken)
    API->>API: verifyToken (JWT_SECRET)
    API-->>C: 200 OK { profile }

    Note over C,DB: Refresh (access expired)
    C->>API: POST /api/auth/refresh (cookie carries refresh)
    API->>API: verify cookie token
    API->>API: sha256(cookie token) == user.refreshTokenHash?
    API->>API: new accessToken + new refreshToken
    API->>DB: rotate refreshTokenHash
    API-->>C: 200 OK { accessToken } + new Set-Cookie refreshToken

    Note over C,DB: Logout
    C->>API: POST /api/auth/logout
    API->>DB: $unset refreshTokenHash
    API-->>C: 204 No Content + clear refreshToken cookie
```



**Key properties.**

- **Access tokens** (~ 15 min) are sent in `Authorization: Bearer …` and never persisted on disk by the backend.
- **Refresh tokens** (~ 7 d) live exclusively in httpOnly cookies; the database stores only a SHA-256 hash; rotation on every refresh invalidates the old token.
- **No password recovery email is sent yet** — see §5.12.

### 5.6.2 Authorization (RBAC)

```mermaid
graph TD
    User --> Role
    Role -->|has many| Permission
    Permission -->|named| Resource[resource:action<br/>e.g., 'product:create']
    Route[Route] --> Mw[Middleware: requirePermission]
    Mw --> Lookup[RBACService.userHasPermission]
    Lookup --> Role
```



**Seeded roles & permissions** (from `modules/rbac/seeders/rbacSeeder.js`):


| Role       | Permissions                                                                                                                                        |
| ---------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| `admin`    | All 18 active permissions (`product:`*, `category:*`, `cart:manage`, `order:*`, `analytics:view`, `analytics:manage`, `user:read`, `user:manage`). |
| `customer` | `product:read`, `category:read`, `cart:manage`, `order:create`, `order:read`.                                                                      |


### 5.6.3 Other Hardening


| Measure                                   | Where                                                                |
| ----------------------------------------- | -------------------------------------------------------------------- |
| Helmet (CSP, HSTS, frameguard, etc.)      | `core/middleware/performance.js`                                     |
| CORS whitelist + credentials              | `app.js`                                                             |
| Body size cap 10 MB                       | `express.json({ limit })`, `express.urlencoded({ limit })`           |
| Null-byte sanitization                    | `requestSanitizer`                                                   |
| Query-complexity clamp (`limit` / `skip`) | `queryComplexityLimiter`                                             |
| Rate limits (general + auth + admin)      | `core/middleware/rateLimiter.js`                                     |
| Account lockout                           | `User.incrementLoginAttempts`                                        |
| Multer MIME whitelist + size cap          | `core/middleware/upload.js`                                          |
| Refresh-token cookie flags                | `authController` sets `httpOnly`, `sameSite`, `secure` in production |


## 5.7 Cross-Cutting Concerns


| Concern             | Implementation                                                                                                                                                        |
| ------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Logging**         | `core/utils/logger.js` — levels `ERROR / WARN / INFO / DEBUG`, ANSI-colored, silenced when `NODE_ENV=test`, configurable via `LOG_LEVEL`.                             |
| **HTTP access log** | `morgan('dev')` in development only.                                                                                                                                  |
| **Error handling**  | `BaseError` and its subclasses thrown from services; `errorHandler` middleware maps them to canonical envelope responses with code, status, and (in dev) stack trace. |
| **Validation**      | `core/middleware/auth.js` plus per-module validators (`modules/auth/validators`, `modules/products/validators`, `modules/orders/validators`).                         |
| **Async safety**    | `asyncHandler` wraps controllers so promise rejections forward to the error handler.                                                                                  |
| **Configuration**   | `config/index.js` reads `process.env` with defaults; never mutates `process.env`.                                                                                     |


## 5.8 Request Lifecycle

The following sequence shows an end-to-end request lifecycle for a protected endpoint (`PUT /api/users/profile`).

```mermaid
sequenceDiagram
    participant C as Client
    participant MW as Middleware Stack
    participant Ctl as UserController
    participant Svc as UserService
    participant Repo as UserRepository
    participant DB as MongoDB

    C->>MW: PUT /api/users/profile (Bearer)
    MW->>MW: helmet, cors, json, sanitize, rate-limit
    MW->>MW: authenticate -> req.user
    MW->>Ctl: handler
    Ctl->>Svc: updateProfile(userId, body)
    Svc->>Repo: updateById(userId, body)
    Repo->>DB: findByIdAndUpdate
    DB-->>Repo: user
    Repo-->>Svc: user
    Svc-->>Ctl: user
    Ctl-->>C: 200 OK { success, data: user }
    Note over MW: notFoundHandler / errorHandler<br/>only invoked on error or unmatched route
```



## 5.9 Order State Machine

```mermaid
stateDiagram-v2
    [*] --> PENDING
    PENDING --> CONFIRMED: admin confirm
    PENDING --> CANCELLED: cancel
    CONFIRMED --> PROCESSING: start fulfillment
    CONFIRMED --> CANCELLED: cancel
    PROCESSING --> SHIPPED: dispatch
    PROCESSING --> CANCELLED: cancel
    SHIPPED --> DELIVERED: confirm receipt
    DELIVERED --> [*]
    CANCELLED --> [*]
```



The transition table is encoded as the static `Order.VALID_TRANSITIONS` and consulted by `Order.canTransitionTo(currentStatus, newStatus)`. Cancellation from any pre-shipped state releases stock back to the products. `DELIVERED` and `CANCELLED` are terminal.

## 5.10 Development Tooling

### 5.10.1 Scripts

The full reference is in **Appendix D**. The headline scripts are:


| Where       | Script                  | Purpose                                                   |
| ----------- | ----------------------- | --------------------------------------------------------- |
| `backend/`  | `npm run dev`           | Start the API with `nodemon` on port 5001 (default).      |
| `backend/`  | `npm start`             | Start the API in production mode.                         |
| `backend/`  | `npm run seed`          | Seed RBAC + default categories.                           |
| `backend/`  | `npm test`              | Run all Jest tests against an in-memory Mongo.            |
| `backend/`  | `npm run test:coverage` | Run Jest with coverage thresholds enforced.               |
| `frontend/` | `npm run dev`           | Start the Vite dev server on port 5173.                   |
| `frontend/` | `npm run build`         | Produce the static production bundle in `frontend/dist/`. |
| `frontend/` | `npm run preview`       | Serve the production bundle locally for smoke testing.    |
| `frontend/` | `npm run lint`          | Run ESLint over the project.                              |


### 5.10.2 Linting & Formatting

The frontend uses ESLint flat config (`eslint.config.js`) with `eslint-plugin-react-hooks` and `eslint-plugin-react-refresh`. Prettier is configured implicitly through VS Code workspace settings (`.vscode/settings.json`).

### 5.10.3 Testing

The backend testing strategy is documented in detail in **§8.4 Test Strategy**. In summary:

- **Unit tests** (`backend/src/tests/unit/`): auth, product, cart, order, rbac services.
- **Integration tests** (`backend/src/tests/integration/`): full HTTP layer including the admin image-upload test the rubric explicitly calls out.
- **Shared setup** (`backend/src/tests/setup.js`): boots a MongoDB Memory Replica Set, seeds RBAC + a default category, and wipes collections between tests.

## 5.11 Deployment & Operations

### 5.11.1 Environment Strategy

`backend/.env.example` and `frontend/.env.example` are the canonical references. The complete reference is in **Appendix C**. Three deployment profiles are anticipated:


| Profile               | Notes                                                                                                                                                                 |
| --------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Local development** | `npm run dev` in two terminals (backend + frontend). MongoDB local; Redis optional.                                                                                   |
| **Staging**           | Single Node process per service, MongoDB Atlas or self-hosted, Redis recommended, environment variables injected by the orchestrator.                                 |
| **Production**        | Reverse proxy in front (TLS termination), horizontal scaling of the API tier, MongoDB Atlas with replica set, Redis required for Socket.IO/BullMQ horizontal scaling. |


### 5.11.2 Server Boot Sequence

```mermaid
flowchart TB
    A[Start: node server.js] --> B[dotenv.config]
    B --> C[connectDB]
    C --> D[seedCategories]
    D --> E[connectRedis]
    E --> F[QueueService.initialize]
    F --> G[EventBus.initialize]
    G --> H[http.createServer app]
    H --> I[WebSocketGateway.initialize]
    I --> J[server.listen PORT]
    J -.EADDRINUSE.-> K[retry / fallback port]
    K --> J
    J --> L[Ready]
    L --> M{Signal?}
    M -->|SIGTERM/SIGINT| N[graceful shutdown]
    N --> O[server.close]
    O --> P[WebSocket.shutdown]
    P --> Q[EventBus.shutdown]
    Q --> R[QueueService.shutdown]
    R --> S[closeRedis]
    S --> T[process.exit]
```



### 5.11.3 Operational Concerns

- **Health checks.** Liveness via `GET /api/health`. Per-dependency readiness via `GET /api/health/db`, `GET /api/health/redis`, `GET /api/health/queue`.
- **Graceful shutdown.** `SIGTERM`, `SIGINT`, and `SIGUSR2` are handled. The server closes HTTP, WebSockets, queues, and Redis in order, with a 30-second hard cap.
- **Logging.** All logs go to stdout/stderr in a structured prefix format; redirect to a log aggregator at the orchestrator level.

## 5.12 Known Limitations & Roadmap

This sub-part is intentionally transparent: the following items are **known gaps** that exist in the current codebase. Each is paired with a clear remediation plan.


| #   | Limitation                                                                                                                                             | Impact                                                    | Roadmap                                                                                                                                         |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | **Payment integration is simulated.** `stripe` is installed but no `stripe.`* calls are made; orders are created with `paymentStatus = PAID` directly. | No real payments processed.                               | Wire `stripe.paymentIntents.create` in `OrderService.checkout`; replace the simulated PAID with confirmation from Stripe; add webhook endpoint. |
| 2   | **Image storage is local disk.** Cloudinary credentials are templated but unused; images live under `backend/public/uploads/products`.                 | Not horizontally scalable; lost on container redeploy.    | Replace `multer` disk storage with `multer-storage-cloudinary` and return Cloudinary URLs.                                                      |
| 3   | **Email sending is stubbed.** `nodemailer` is installed; verification email is a `logger.info` only.                                                   | Users cannot self-verify in production.                   | Add an `EmailService` wrapped by `nodemailer`; queue mail via BullMQ.                                                                           |
| 4   | **Frontend does not consume Socket.IO yet.** Backend pushes events but the SPA refreshes via React Query.                                              | Real-time UX is simulated by polling.                     | Install `socket.io-client`; subscribe to the admin rooms; invalidate React Query caches on incoming events.                                     |
| 5   | **JWT payload mismatch between REST and WS.** REST signs `{ userId, email, role }`; the Socket.IO handler reads `decoded.id`.                          | If the frontend ever connects a socket, auth could fail.  | Standardize on `userId`; update `WebSocketGateway` accordingly.                                                                                 |
| 6   | `**distributedRateLimiter` is implemented but not mounted.**                                                                                           | Effective rate limiting is single-instance only.          | Mount on `/api` once Redis is mandatory in production.                                                                                          |
| 7   | `**HealthController.getMetrics` calls an unimported `successResponse`.**                                                                               | The `/api/health/metrics` endpoint will throw at runtime. | Import `sendSuccess` from `core/utils/response.js` and replace the call.                                                                        |
| 8   | `**backend/scripts/createIndexes.js` references `logger` without requiring it.**                                                                       | Script throws if invoked.                                 | Add `const logger = require('../src/core/utils/logger')`. Hook to `npm run create-indexes`.                                                     |
| 9   | **Swagger spec is largely driven by manual paths.** No `@swagger` JSDoc annotations exist in the codebase.                                             | Spec drift from code is possible.                         | Add JSDoc annotations on each controller; remove redundant entries from `swagger.manual.paths.js`.                                              |
| 10  | **No Docker / CI**                                                                                                                                     | Manual build & deploy only.                               | Add a `Dockerfile` per service + `docker-compose.yml`; add a GitHub Actions workflow running `npm test`.                                        |
| 11  | **Port drift in some legacy docs.** Code defaults to port 5001; older docs reference 5000.                                                             | Confusing onboarding.                                     | Resolved in this document; legacy docs in `docs/` to be archived or updated.                                                                    |
| 12  | `**rememberMe` checkbox is a no-op.** Login always writes to `localStorage`.                                                                           | Minor UX inconsistency.                                   | Branch in `AuthContext.login` to use `sessionStorage` when `rememberMe === false`.                                                              |
| 13  | **Password reset endpoint not implemented.** Frontend forms exist but backend lacks `/auth/forgot-password` & `/auth/reset-password`.                  | Reset flow is non-functional end-to-end.                  | Add controller + service that issues + verifies a SHA-256 hashed token; reuse the `Nodemailer` integration when ready.                          |


---

# Part 6 — Database Schema

This part documents every MongoDB collection used by Nexora Commerce: the field schema, validation rules, indexes, hooks, instance methods, relationships, and embedded subdocuments. All collections live in a single MongoDB database (default name: `ecommerce`).

## 6.1 Entity-Relationship Diagram

```mermaid
erDiagram
    USER ||--o{ ORDER : "places"
    USER ||--|| CART : "owns"
    USER ||--o{ REVIEW : "writes"
    USER ||--o{ PRODUCT : "createdBy"
    USER ||--o{ CATEGORY : "createdBy"

    CATEGORY ||--o{ PRODUCT : "categorizes"
    CATEGORY ||--o{ CATEGORY : "parent / subcategory"

    PRODUCT ||--o{ REVIEW : "is reviewed by"
    PRODUCT ||--o{ CART_ITEM : "appears in"
    PRODUCT ||--o{ ORDER_ITEM : "snapshot"

    CART ||--o{ CART_ITEM : "contains"
    ORDER ||--o{ ORDER_ITEM : "contains"
    ORDER ||--o{ ORDER_STATUS_HISTORY : "audits"
    ORDER ||--o{ REVIEW : "qualifies"

    ROLE ||--o{ PERMISSION : "grants (N-N)"

    USER {
        ObjectId _id PK
        string name
        string email UK
        string password "select:false"
        string role "enum admin|customer"
        string accountStatus "enum"
        bool emailVerified
        string refreshTokenHash "select:false"
        date lastLogin
        number loginAttempts
        date lockUntil
        date createdAt
        date updatedAt
    }
    PRODUCT {
        ObjectId _id PK
        string name
        string slug UK
        string description
        number price
        number discount
        number finalPrice "computed"
        number stock
        number lowStockThreshold
        ObjectId category FK
        string brand
        array images "embedded"
        array tags
        string status "enum"
        bool isActive
        object rating "average,count"
        ObjectId createdBy FK
    }
    CATEGORY {
        ObjectId _id PK
        string name UK
        string slug UK
        string description
        ObjectId parent FK "self ref"
        bool isActive
        ObjectId createdBy FK
    }
    CART {
        ObjectId _id PK
        ObjectId user FK "unique"
        array items "embedded"
        number totalAmount
    }
    CART_ITEM {
        ObjectId product FK
        number quantity
        number price
    }
    ORDER {
        ObjectId _id PK
        ObjectId user FK
        ObjectId adminOwner FK
        string orderNumber UK
        array items "embedded"
        number subtotal
        number total
        string status "enum"
        string paymentStatus "enum"
        array statusHistory "embedded"
        date cancelledAt
        ObjectId cancelledBy FK
        string cancellationReason
    }
    ORDER_ITEM {
        ObjectId productId FK
        string name
        number price
        number quantity
        number subtotal
    }
    ORDER_STATUS_HISTORY {
        string status
        date timestamp
        ObjectId updatedBy FK
    }
    REVIEW {
        ObjectId _id PK
        ObjectId user FK
        ObjectId product FK
        ObjectId order FK
        number rating "1..5"
        string comment
    }
    ROLE {
        ObjectId _id PK
        string name UK "enum"
        string description
        array permissions FK
        bool isActive
    }
    PERMISSION {
        ObjectId _id PK
        string name UK
        string description
        string resource "enum"
        string action "enum"
        bool isActive
    }
```



## 6.2 Collections

### 6.2.1 `users`

**Source file.** `backend/src/modules/users/models/User.js`

**Field schema.**


| Field                      | Type    | Required | Default      | Validation / Notes                                                   |
| -------------------------- | ------- | -------- | ------------ | -------------------------------------------------------------------- |
| `name`                     | String  | ✓        | —            | trim; 2–50 chars.                                                    |
| `email`                    | String  | ✓        | —            | **unique**; lowercase; trim; valid email regex.                      |
| `password`                 | String  | ✓        | —            | min 8 chars; `**select: false`** (excluded from queries by default). |
| `role`                     | String  | ✗        | `'customer'` | enum `'admin'`, `'customer'`.                                        |
| `accountStatus`            | String  | ✗        | `'active'`   | enum `'active'`, `'inactive'`, `'locked'`.                           |
| `emailVerified`            | Boolean | ✗        | `false`      | —                                                                    |
| `emailVerificationToken`   | String  | ✗        | —            | `select: false`.                                                     |
| `emailVerificationExpires` | Date    | ✗        | —            | `select: false`.                                                     |
| `refreshTokenHash`         | String  | ✗        | —            | SHA-256 of the refresh token; `select: false`.                       |
| `lastLogin`                | Date    | ✗        | —            | Set on successful login.                                             |
| `loginAttempts`            | Number  | ✗        | `0`          | Incremented on failed login.                                         |
| `lockUntil`                | Date    | ✗        | —            | If set and future, the account is locked.                            |


**Timestamps.** `createdAt`, `updatedAt` (Mongoose `timestamps: true`).

**Indexes.**


| Index            | Purpose                     |
| ---------------- | --------------------------- |
| `email` (unique) | Authentication lookup.      |
| `accountStatus`  | Admin user listing filters. |


**Hooks.**

- `pre('save')` — bcrypt-hashes `password` (12 rounds) when modified.

**Instance methods.**


| Method                     | Purpose                                                              |
| -------------------------- | -------------------------------------------------------------------- |
| `comparePassword(plain)`   | bcrypt-compare.                                                      |
| `isLocked()`               | Returns `true` when `lockUntil` is set and in the future.            |
| `incrementLoginAttempts()` | Increments and locks at 5+.                                          |
| `resetLoginAttempts()`     | Resets counter on successful login.                                  |
| `toSafeObject()`           | Returns a representation safe for the wire (omits sensitive fields). |


### 6.2.2 `products`

**Source file.** `backend/src/modules/products/models/Product.js`

**Field schema.**


| Field               | Type            | Required | Default    | Validation / Notes                                                        |
| ------------------- | --------------- | -------- | ---------- | ------------------------------------------------------------------------- |
| `name`              | String          | ✓        | —          | trim; 3–200 chars; field-level index.                                     |
| `slug`              | String          | ✗*       | —          | **unique**; lowercase; generated from `name` on save if missing; indexed. |
| `description`       | String          | ✓        | —          | trim; 10–2000 chars.                                                      |
| `price`             | Number          | ✓        | —          | ≥ 0.                                                                      |
| `stock`             | Number          | ✓        | `0`        | non-negative integer.                                                     |
| `category`          | ObjectId        | ✓        | —          | ref `'Category'`; indexed.                                                |
| `brand`             | String          | ✗        | —          | max 100 chars.                                                            |
| `discount`          | Number          | ✗        | `0`        | 0–100 (percentage).                                                       |
| `finalPrice`        | Number          | ✗        | —          | computed pre-save: `price × (1 - discount/100)`.                          |
| `images`            | `[ImageSubdoc]` | ✗        | —          | embedded; see below.                                                      |
| `tags`              | [String]        | ✗        | —          | trim; lowercase.                                                          |
| `lowStockThreshold` | Number          | ✗        | `10`       | ≥ 0.                                                                      |
| `status`            | String          | ✗        | `'active'` | enum `'active'`, `'draft'`, `'hidden'`; indexed.                          |
| `isActive`          | Boolean         | ✗        | `true`     | synced from `status === 'active'` on save; indexed.                       |
| `rating.average`    | Number          | ✗        | `0`        | 0–5; recomputed by review hooks.                                          |
| `rating.count`      | Number          | ✗        | `0`        | recomputed by review hooks.                                               |
| `createdBy`         | ObjectId        | ✗        | —          | ref `'User'`.                                                             |


**Embedded `images[]` subdocument.**


| Subfield | Type    | Required | Notes                           |
| -------- | ------- | -------- | ------------------------------- |
| `url`    | String  | ✓        | Absolute or `/uploads/...` URL. |
| `alt`    | String  | ✗        | Accessibility label.            |
| `isMain` | Boolean | ✗        | `false` by default.             |


**Timestamps.** `createdAt`, `updatedAt`.

**Indexes.**


| Index                                 | Purpose               |
| ------------------------------------- | --------------------- |
| `slug` (unique)                       | URL routing.          |
| `{ isActive: 1, category: 1 }`        | Catalog filter.       |
| `{ isActive: 1, createdAt: -1 }`      | Newest-first listing. |
| Text index on `{ name, description }` | Search.               |


**Hooks.**

- `pre('save')` — generates `slug` if missing; recomputes `finalPrice`; syncs `isActive` from `status`.

**Instance methods.**


| Method           | Purpose                             |
| ---------------- | ----------------------------------- |
| `isInStock()`    | Boolean convenience.                |
| `toSafeObject()` | Strip internal fields for the wire. |


### 6.2.3 `categories`

**Source file.** `backend/src/modules/categories/models/Category.js`

**Field schema.**


| Field         | Type     | Required | Default | Notes                                                      |
| ------------- | -------- | -------- | ------- | ---------------------------------------------------------- |
| `name`        | String   | ✓        | —       | **unique**; 2–100 chars; trim.                             |
| `slug`        | String   | ✗*       | —       | **unique**; lowercase; auto-generated from name.           |
| `description` | String   | ✗        | —       | max 500 chars.                                             |
| `parent`      | ObjectId | ✗        | `null`  | ref `'Category'`; **self-referential** for tree structure. |
| `isActive`    | Boolean  | ✗        | `true`  | —                                                          |
| `createdBy`   | ObjectId | ✗        | —       | ref `'User'`.                                              |


**Timestamps.** `createdAt`, `updatedAt`. JSON output includes virtuals.

**Indexes.**


| Index           | Purpose         |
| --------------- | --------------- |
| `name` (unique) | Disambiguation. |
| `slug` (unique) | URL routing.    |
| `isActive`      | Filtering.      |


**Virtuals.**

- `subcategories` — `ref: 'Category'`, `localField: '_id'`, `foreignField: 'parent'`. Populate to fetch children.

**Hooks.**

- `pre('save')` — auto-derives `slug` from `name` if missing.

**Instance methods.**

- `getPath()` — Walks the `parent` chain, returns a "Ancestor > … > Self" breadcrumb string.

### 6.2.4 `carts`

**Source file.** `backend/src/modules/cart/models/Cart.js`

**Field schema.**


| Field         | Type         | Required | Default | Notes                                                 |
| ------------- | ------------ | -------- | ------- | ----------------------------------------------------- |
| `user`        | ObjectId     | ✓        | —       | ref `'User'`; `**unique: true`** → one cart per user. |
| `items`       | `[CartItem]` | ✗        | `[]`    | embedded; `_id: false`.                               |
| `totalAmount` | Number       | ✗        | `0`     | recomputed on save.                                   |


**Embedded `items[]` subdocument.**


| Subfield   | Type     | Required | Notes                           |
| ---------- | -------- | -------- | ------------------------------- |
| `product`  | ObjectId | ✓        | ref `'Product'`.                |
| `quantity` | Number   | ✓        | min 1; positive integer.        |
| `price`    | Number   | ✓        | ≥ 0; stored at the time of add. |


**Timestamps.** `createdAt`, `updatedAt`.

**Hooks.**

- `pre('save')` — recomputes `totalAmount` from the embedded items.

**Instance methods.**


| Method                                | Purpose                       |
| ------------------------------------- | ----------------------------- |
| `addItem(product, quantity, price)`   | Adds or merges.               |
| `removeItem(productId)`               | Removes a single line.        |
| `updateQuantity(productId, quantity)` | Adjusts quantity (rejects 0). |
| `clearCart()`                         | Empties the items array.      |


### 6.2.5 `orders`

**Source file.** `backend/src/modules/orders/models/Order.js`

**Field schema.**


| Field                | Type            | Required | Default     | Notes                                                                                     |
| -------------------- | --------------- | -------- | ----------- | ----------------------------------------------------------------------------------------- |
| `user`               | ObjectId        | ✓        | —           | ref `'User'`; indexed.                                                                    |
| `adminOwner`         | ObjectId        | ✗        | —           | ref `'User'`; admin marked as owning this order operationally.                            |
| `orderNumber`        | String          | ✓        | —           | **unique**; generated by `Order.generateOrderNumber()`.                                   |
| `items`              | `[OrderItem]`   | ✗        | `[]`        | embedded; `_id: false`. Snapshot copies of cart lines.                                    |
| `subtotal`           | Number          | ✓        | —           | ≥ 0; recomputed in `pre('save')` if `items` changed.                                      |
| `total`              | Number          | ✓        | —           | ≥ 0; equals `subtotal` for now (no taxes/shipping yet).                                   |
| `status`             | String          | ✗        | `'PENDING'` | enum: `PENDING`, `CONFIRMED`, `PROCESSING`, `SHIPPED`, `DELIVERED`, `CANCELLED`; indexed. |
| `paymentStatus`      | String          | ✗        | `'PENDING'` | enum: `PENDING`, `PAID`, `FAILED`; indexed.                                               |
| `statusHistory`      | `[StatusEntry]` | ✗        | —           | embedded audit trail.                                                                     |
| `cancelledAt`        | Date            | ✗        | —           | Set on cancel.                                                                            |
| `cancelledBy`        | ObjectId        | ✗        | —           | ref `'User'`.                                                                             |
| `cancellationReason` | String          | ✗        | —           | Free text.                                                                                |


**Embedded `items[]` subdocument.**


| Subfield    | Type     | Required | Notes                                |
| ----------- | -------- | -------- | ------------------------------------ |
| `productId` | ObjectId | ✓        | ref `'Product'`; snapshot reference. |
| `name`      | String   | ✓        | snapshot.                            |
| `price`     | Number   | ✓        | ≥ 0; snapshot.                       |
| `quantity`  | Number   | ✓        | min 1.                               |
| `subtotal`  | Number   | ✓        | ≥ 0; line subtotal.                  |


**Embedded `statusHistory[]` subdocument.**


| Subfield    | Type     | Default    | Notes         |
| ----------- | -------- | ---------- | ------------- |
| `status`    | String   | —          |               |
| `timestamp` | Date     | `Date.now` |               |
| `updatedBy` | ObjectId | —          | ref `'User'`. |


**Timestamps.** `createdAt`, `updatedAt`.

**Indexes.**


| Index                             | Purpose                 |
| --------------------------------- | ----------------------- |
| `orderNumber` (unique)            | External reference.     |
| `{ user: 1, createdAt: -1 }`      | "My orders" pagination. |
| `{ status: 1, createdAt: -1 }`    | Admin filtered list.    |
| `{ paymentStatus: 1, status: 1 }` | Reporting.              |


**Statics.**

- `generateOrderNumber()` — produces a unique human-readable order number.
- `VALID_TRANSITIONS` — the state-machine map.
- `canTransitionTo(currentStatus, newStatus)` — predicate used by services.

**Instance methods.**

- `isModifiable()` — true while status is still mutable.
- `isCancellable()` — true while in a pre-shipped state.
- `addStatusHistory({ status, updatedBy })` — appends to the audit trail.

### 6.2.6 `reviews`

**Source file.** `backend/src/modules/reviews/models/Review.js`

**Field schema.**


| Field     | Type     | Required | Notes                                          |
| --------- | -------- | -------- | ---------------------------------------------- |
| `user`    | ObjectId | ✓        | ref `'User'`.                                  |
| `product` | ObjectId | ✓        | ref `'Product'`.                               |
| `order`   | ObjectId | ✓        | ref `'Order'`; proves "delivered" eligibility. |
| `rating`  | Number   | ✓        | 1–5.                                           |
| `comment` | String   | ✗        | trim; max 1000 chars.                          |


**Timestamps.** `createdAt`, `updatedAt`.

**Indexes.**


| Index                              | Purpose                         |
| ---------------------------------- | ------------------------------- |
| `{ user: 1, product: 1 }` (unique) | One review per (user, product). |


**Hooks.**

- `post('save')` and `post('findOneAndDelete')` — recompute `Product.rating.average` and `Product.rating.count` via aggregation on the `reviews` collection.

### 6.2.7 `roles`

**Source file.** `backend/src/modules/rbac/models/Role.js`

**Field schema.**


| Field         | Type       | Required | Default | Notes                                                       |
| ------------- | ---------- | -------- | ------- | ----------------------------------------------------------- |
| `name`        | String     | ✓        | —       | **unique**; lowercase; enum `'admin'`, `'customer'`.        |
| `description` | String     | ✓        | —       | trim; max 200 chars.                                        |
| `permissions` | [ObjectId] | ✗        | —       | Each item ref `'Permission'` (junction stored on the role). |
| `isActive`    | Boolean    | ✗        | `true`  | —                                                           |


**Timestamps.** `createdAt`, `updatedAt`.

**Indexes.**


| Index                      | Purpose              |
| -------------------------- | -------------------- |
| `name` (unique)            | Lookup by role name. |
| `{ isActive: 1, name: 1 }` | Filter active roles. |


**Instance methods.**


| Method                    | Purpose                                  |
| ------------------------- | ---------------------------------------- |
| `hasPermission(permName)` | Populates and tests.                     |
| `getActivePermissions()`  | Returns the active permission documents. |


### 6.2.8 `permissions`

**Source file.** `backend/src/modules/rbac/models/Permission.js`

**Field schema.**


| Field         | Type    | Required | Default | Notes                                                                          |
| ------------- | ------- | -------- | ------- | ------------------------------------------------------------------------------ |
| `name`        | String  | ✓        | —       | **unique**; e.g., `'product:create'`.                                          |
| `description` | String  | ✓        | —       | trim; max 200 chars.                                                           |
| `resource`    | String  | ✓        | —       | enum: `'product'`, `'category'`, `'cart'`, `'order'`, `'user'`, `'analytics'`. |
| `action`      | String  | ✓        | —       | enum: `'create'`, `'read'`, `'update'`, `'delete'`, `'manage'`, `'view'`.      |
| `isActive`    | Boolean | ✗        | `true`  | —                                                                              |


**Timestamps.** `createdAt`, `updatedAt`.

**Indexes.**


| Index                        | Purpose                   |
| ---------------------------- | ------------------------- |
| `name` (unique)              | Lookup by canonical name. |
| `{ resource: 1, action: 1 }` | Programmatic lookup.      |
| `{ isActive: 1, name: 1 }`   | List active permissions.  |


**Statics.**

- `findByResourceAction(resource, action)` — convenience finder.

## 6.3 Relationship Matrix


| Source                | →   | Target               | Cardinality                         | Required? |
| --------------------- | --- | -------------------- | ----------------------------------- | --------- |
| Product               | →   | Category             | N : 1                               | ✓         |
| Product               | →   | User (`createdBy`)   | N : 0..1                            | ✗         |
| Category              | →   | Category (`parent`)  | N : 0..1                            | ✗         |
| Category              | →   | User (`createdBy`)   | N : 0..1                            | ✗         |
| Order                 | →   | User (`user`)        | N : 1                               | ✓         |
| Order                 | →   | User (`adminOwner`)  | N : 0..1                            | ✗         |
| Order                 | →   | User (`cancelledBy`) | N : 0..1                            | ✗         |
| Order.items[]         | →   | Product (snapshot)   | N : 1 per line                      | ✓         |
| Order.statusHistory[] | →   | User (`updatedBy`)   | N : 0..1 per entry                  | ✗         |
| Cart                  | →   | User                 | **1 : 1** (unique)                  | ✓         |
| Cart.items[]          | →   | Product              | N : 1 per line                      | ✓         |
| Review                | →   | User                 | N : 1                               | ✓         |
| Review                | →   | Product              | N : 1                               | ✓         |
| Review                | →   | Order                | N : 1                               | ✓         |
| Role.permissions[]    | →   | Permission           | **N : N** (junction stored on Role) | —         |
| User.role (string)    | →   | Role.name (string)   | logical, not FK                     | —         |


## 6.4 Seeded Data

The system ships with two seeders: an RBAC seeder and a categories seeder. Both are idempotent — they upsert by name and do not duplicate existing documents.

### 6.4.1 RBAC Seed (`backend/src/modules/rbac/seeders/rbacSeeder.js`)

**Eighteen permissions** are upserted with `isActive: true`:


| Resource    | Permissions                                                                            |
| ----------- | -------------------------------------------------------------------------------------- |
| `product`   | `product:create`, `product:read`, `product:update`, `product:delete`, `product:manage` |
| `category`  | `category:create`, `category:read`, `category:update`, `category:delete`               |
| `cart`      | `cart:manage`                                                                          |
| `order`     | `order:create`, `order:read`, `order:update`, `order:manage`                           |
| `analytics` | `analytics:view`, `analytics:manage`                                                   |
| `user`      | `user:read`, `user:manage`                                                             |


**Two roles** are upserted:


| Role       | Permissions Granted                                                           |
| ---------- | ----------------------------------------------------------------------------- |
| `admin`    | All 18 active permissions.                                                    |
| `customer` | `product:read`, `category:read`, `cart:manage`, `order:create`, `order:read`. |


### 6.4.2 Categories Seed (`backend/server.js` + `backend/scripts/seed.js`)

The server boot path and the `npm run seed` script upsert five default categories by `name`:


| Name          | Slug          | Description                          |
| ------------- | ------------- | ------------------------------------ |
| Electronics   | `electronics` | Gadgets, devices and electronics     |
| Clothing      | `clothing`    | Apparel and fashion                  |
| Books         | `books`       | Books, e-books and reading materials |
| Home & Garden | `home-garden` | Home decor, furniture and garden     |
| Sports        | `sports`      | Sports equipment and activewear      |


`server.js` additionally seeds two more on first boot: `Beauty` and `Toys`. All are inserted with `isActive: true` and no parent.

### 6.4.3 Users

User documents are **not** seeded. The first administrator must register via the public flow and have their `role` promoted to `'admin'` by direct database edit, by a future admin-bootstrap script, or by manually setting `role = 'admin'` after registration during development.

---

# Part 7 — API Documentation

This part is the **canonical reference for the Nexora Commerce REST API**. The live, browsable form of this same specification is available at `GET /api/docs` (Swagger UI) when the backend is running. The machine-readable form is available as the imported Postman collection in `docs/postman/Nexora-Commerce.postman_collection.json`.

## 7.1 API Conventions

### 7.1.1 Base URL


| Environment              | Base URL                                                   |
| ------------------------ | ---------------------------------------------------------- |
| **Local development**    | `http://localhost:5001/api`                                |
| **Staging / Production** | `https://{your-host}/api` (configurable via reverse proxy) |


The base URL is configurable on the backend through the `API_BASE_URL` environment variable (used by Swagger) and on the frontend through `VITE_API_BASE_URL`.

### 7.1.2 Versioning

The current major version is **v1** and is the implicit version of the `/api` prefix. A future breaking change would be introduced under `/api/v2` while keeping `/api` aliased to v1 for compatibility.

### 7.1.3 Content Type

All requests and responses use `**application/json`** unless explicitly noted (multipart for file upload). All responses include `Content-Type: application/json; charset=utf-8`.

### 7.1.4 Response Envelope (Success)

All successful responses use the following envelope. Specific endpoints replace `data` with their resource shape.

```json
{
  "success": true,
  "message": "Operation completed successfully",
  "data": { /* resource or list */ }
}
```

For list endpoints, `data` is typically an object with `items` and pagination metadata:

```json
{
  "success": true,
  "data": {
    "items": [ /* … */ ],
    "page": 1,
    "limit": 20,
    "total": 137,
    "pages": 7
  }
}
```

### 7.1.5 Response Envelope (Error)

```json
{
  "success": false,
  "message": "Human-readable error description",
  "code": "ERROR_CODE",
  "timestamp": "2026-05-15T20:00:00.000Z",
  "details": [
    { "field": "email", "message": "Email is required" }
  ]
}
```

`details` is present only for validation errors. `code` is a stable, screaming-snake-case identifier suitable for client branching (see §7.5).

### 7.1.6 HTTP Status Code Semantics


| Code  | Meaning               | When Used                                                                   |
| ----- | --------------------- | --------------------------------------------------------------------------- |
| `200` | OK                    | Successful read or update.                                                  |
| `201` | Created               | Resource creation.                                                          |
| `204` | No Content            | Successful operation with no body (e.g., logout).                           |
| `400` | Bad Request           | Malformed payload, missing parameters.                                      |
| `401` | Unauthorized          | Missing / invalid / expired access token.                                   |
| `403` | Forbidden             | Authenticated but insufficient role / permission.                           |
| `404` | Not Found             | Resource does not exist.                                                    |
| `409` | Conflict              | Uniqueness violation (e.g., duplicate email).                               |
| `422` | Unprocessable Entity  | Business-rule violation (e.g., empty cart at checkout, invalid transition). |
| `423` | Locked                | Account locked due to repeated failed logins.                               |
| `429` | Too Many Requests     | Rate limit exceeded.                                                        |
| `500` | Internal Server Error | Unhandled or unexpected error.                                              |


### 7.1.7 Pagination, Sorting, Filtering


| Query Parameter        | Default          | Description                                                       |
| ---------------------- | ---------------- | ----------------------------------------------------------------- |
| `page`                 | `1`              | 1-indexed page number.                                            |
| `limit`                | `20`             | Page size (max 100).                                              |
| `sort`                 | `createdAt:desc` | One or more `field:asc` / `field:desc` pairs separated by commas. |
| `q`                    | —                | Free-text search (applies to product `name` + `description`).     |
| `category`             | —                | Filter by category ObjectId or slug.                              |
| `status`               | —                | Filter by status (orders, products).                              |
| `minPrice`, `maxPrice` | —                | Price range filters (products).                                   |


### 7.1.8 Authentication Header

All protected endpoints expect:

```
Authorization: Bearer <access-token>
```

Refresh tokens are read from the httpOnly cookie `refreshToken` and are not accepted in the request body.

## 7.2 Authentication Mechanism

### 7.2.1 Tokens


| Token             | Lifetime (default)                | Where Stored on Client                    | Where Stored on Server                  |
| ----------------- | --------------------------------- | ----------------------------------------- | --------------------------------------- |
| **Access token**  | 15 minutes (`JWT_EXPIRES_IN`)     | In-memory and `localStorage` (`nx_token`) | Never                                   |
| **Refresh token** | 7 days (`JWT_REFRESH_EXPIRES_IN`) | **httpOnly cookie** `refreshToken`        | SHA-256 hash on `User.refreshTokenHash` |


### 7.2.2 Payload

The access token payload includes:

```json
{
  "userId": "65a4…",
  "email": "user@example.com",
  "role": "customer",
  "iat": 1715805600,
  "exp": 1715806500
}
```

### 7.2.3 Full Auth Lifecycle (cURL)

**Register.**

```bash
curl -X POST http://localhost:5001/api/auth/register \
  -H "Content-Type: application/json" \
  -c cookies.txt \
  -d '{
    "name": "Ada Lovelace",
    "email": "ada@example.com",
    "password": "AnalyticEngine1815",
    "confirmPassword": "AnalyticEngine1815"
  }'
```

**Login.**

```bash
curl -X POST http://localhost:5001/api/auth/login \
  -H "Content-Type: application/json" \
  -c cookies.txt \
  -d '{
    "email": "ada@example.com",
    "password": "AnalyticEngine1815"
  }'
```

**Authenticated request.**

```bash
curl http://localhost:5001/api/users/profile \
  -H "Authorization: Bearer $ACCESS_TOKEN"
```

**Refresh.**

```bash
curl -X POST http://localhost:5001/api/auth/refresh \
  -b cookies.txt -c cookies.txt
```

**Logout.**

```bash
curl -X POST http://localhost:5001/api/auth/logout \
  -H "Authorization: Bearer $ACCESS_TOKEN" \
  -b cookies.txt
```

## 7.3 Endpoint Reference

The reference is grouped by **resource** (Auth, Users, Categories, Products, Cart, Orders, Reviews, Analytics, Health, Admin). For each group, a master table is given, followed by a per-endpoint detail card for representative endpoints.

### 7.3.1 Auth — `/api/auth/*`


| Method | Path                 | Auth   | Description                                          |
| ------ | -------------------- | ------ | ---------------------------------------------------- |
| `POST` | `/auth/register`     | Public | Register a new user (rate-limited).                  |
| `POST` | `/auth/login`        | Public | Log in (rate-limited).                               |
| `POST` | `/auth/refresh`      | Cookie | Rotate the refresh token; return a new access token. |
| `POST` | `/auth/verify-email` | Public | Verify an email-verification token.                  |
| `POST` | `/auth/logout`       | Bearer | Clear cookie and invalidate refresh token hash.      |


**Endpoint Card — `POST /api/auth/register`**

- **Auth:** none.
- **Rate limit:** `authLimiter` (10 requests / 15 min / IP).
- **Request body:**

  | Field             | Type   | Required | Notes                                              |
  | ----------------- | ------ | -------- | -------------------------------------------------- |
  | `name`            | string | ✓        | 2–50 chars.                                        |
  | `email`           | string | ✓        | Valid email; must be unique.                       |
  | `password`        | string | ✓        | Minimum 8 chars; must include letters and numbers. |
  | `confirmPassword` | string | ✓        | Must equal `password`.                             |

- **Success (`201 Created`):**
  ```json
  {
    "success": true,
    "message": "User registered successfully. Please verify your email.",
    "data": {
      "user": {
        "_id": "65a4...",
        "name": "Ada Lovelace",
        "email": "ada@example.com",
        "role": "customer",
        "emailVerified": false,
        "createdAt": "2026-05-15T20:00:00.000Z"
      },
      "accessToken": "eyJhbGciOiJI..."
    }
  }
  ```
  Also sets `Set-Cookie: refreshToken=…; HttpOnly; SameSite=Lax`.
- **Errors:** `400` (validation), `409` `EMAIL_TAKEN`, `429` rate-limited.

**Endpoint Card — `POST /api/auth/login`**

- **Auth:** none. **Rate limit:** `authLimiter`.
- **Body:** `{ "email", "password" }`.
- **Success (`200 OK`):** as register, with `accessToken` and refresh-cookie set.
- **Errors:** `400`, `401` `INVALID_CREDENTIALS`, `423` `ACCOUNT_LOCKED`.

### 7.3.2 Users — `/api/users/*`


| Method | Path                    | Auth   | Description                                      |
| ------ | ----------------------- | ------ | ------------------------------------------------ |
| `GET`  | `/users/profile`        | Bearer | Get the calling user's profile.                  |
| `PUT`  | `/users/profile`        | Bearer | Update the calling user's name and email.        |
| `POST` | `/users/profile/avatar` | Bearer | Upload and optimize a profile picture (`avatar`). |


**Endpoint Card — `GET /api/users/profile`**

- **Auth:** Bearer.
- **Success (`200 OK`):**
  ```json
  {
    "success": true,
    "data": {
      "_id": "65a4...",
      "name": "Ada Lovelace",
      "email": "ada@example.com",
      "profilePicture": "http://localhost:5001/uploads/profiles/avatar.webp",
      "role": "customer",
      "emailVerified": false,
      "lastLogin": "2026-05-15T20:00:00.000Z",
      "createdAt": "2026-04-01T10:00:00.000Z"
    }
  }
  ```

**Endpoint Card — `PUT /api/users/profile`**

- **Auth:** Bearer.
- **Request body:**
  ```json
  {
    "name": "Ada Byron",
    "email": "ada.byron@example.com"
  }
  ```
- **Validation:** name must be at least 2 characters; email must be valid and unique.

**Endpoint Card — `POST /api/users/profile/avatar`**

- **Auth:** Bearer.
- **Content type:** `multipart/form-data`.
- **Field:** `avatar`.
- **Processing:** validates image type, resizes inside 512x512, converts to WebP, stores under `backend/public/uploads/profiles`.
- **Success (`200 OK`):**
  ```json
  {
    "success": true,
    "data": {
      "url": "http://localhost:5001/uploads/profiles/1779000000000-avatar.webp",
      "user": {
        "_id": "65a4...",
        "name": "Ada Byron",
        "email": "ada.byron@example.com",
        "profilePicture": "http://localhost:5001/uploads/profiles/1779000000000-avatar.webp"
      }
    }
  }
  ```

### 7.3.3 Categories — `/api/categories/*`


| Method   | Path                    | Auth   | Permission        | Description                                     |
| -------- | ----------------------- | ------ | ----------------- | ----------------------------------------------- |
| `GET`    | `/categories`           | Public | —                 | List active categories.                         |
| `GET`    | `/categories/hierarchy` | Public | —                 | Root categories with `subcategories` populated. |
| `GET`    | `/categories/:id`       | Public | —                 | Get one category by id.                         |
| `POST`   | `/categories`           | Bearer | `category:create` | Create a new category.                          |
| `PUT`    | `/categories/:id`       | Bearer | `category:update` | Update a category.                              |
| `DELETE` | `/categories/:id`       | Bearer | `category:delete` | Delete a category.                              |


**Endpoint Card — `GET /api/categories/hierarchy`**

- **Success:**
  ```json
  {
    "success": true,
    "data": [
      {
        "_id": "65b1...",
        "name": "Electronics",
        "slug": "electronics",
        "subcategories": [
          { "_id": "65b2...", "name": "Laptops", "slug": "laptops" }
        ]
      }
    ]
  }
  ```

### 7.3.4 Products — `/api/products/*`


| Method   | Path               | Auth   | Permission       | Description                                      |
| -------- | ------------------ | ------ | ---------------- | ------------------------------------------------ |
| `GET`    | `/products`        | Public | —                | List products (filterable, paginated, sortable). |
| `GET`    | `/products/search` | Public | —                | Mongo text search.                               |
| `GET`    | `/products/:id`    | Public | —                | Get product by id.                               |
| `POST`   | `/products`        | Bearer | `product:create` | Create a product.                                |
| `PUT`    | `/products/:id`    | Bearer | `product:update` | Update a product.                                |
| `DELETE` | `/products/:id`    | Bearer | `product:delete` | Delete a product.                                |


**Endpoint Card — `GET /api/products`**

- **Query parameters:** `page`, `limit`, `sort`, `q`, `category`, `minPrice`, `maxPrice`, `status`.
- **Success:**
  ```json
  {
    "success": true,
    "data": {
      "items": [
        {
          "_id": "65c0...",
          "name": "Wireless Headphones",
          "slug": "wireless-headphones",
          "price": 199.99,
          "discount": 10,
          "finalPrice": 179.99,
          "stock": 24,
          "category": { "_id": "65b1...", "name": "Electronics" },
          "images": [{ "url": "/uploads/products/abc.png", "isMain": true }],
          "rating": { "average": 4.5, "count": 17 }
        }
      ],
      "page": 1, "limit": 20, "total": 137, "pages": 7
    }
  }
  ```

**Endpoint Card — `POST /api/products`**

- **Auth:** Bearer + `product:create` permission.
- **Body:** `{ name, description, price, stock, category, brand?, discount?, images?, tags?, lowStockThreshold?, status? }`.
- **Success (`201 Created`):** the created product (same shape as above).
- **Errors:** `400`, `401`, `403` `INSUFFICIENT_PERMISSIONS`, `404` `CATEGORY_NOT_FOUND`.

### 7.3.5 Cart — `/api/cart/*`


| Method   | Path                     | Auth   | Permission    | Description                  |
| -------- | ------------------------ | ------ | ------------- | ---------------------------- |
| `GET`    | `/cart`                  | Bearer | `cart:manage` | Get the calling user's cart. |
| `POST`   | `/cart/items`            | Bearer | `cart:manage` | Add or merge a line item.    |
| `PUT`    | `/cart/items/:productId` | Bearer | `cart:manage` | Update line quantity.        |
| `DELETE` | `/cart/items/:productId` | Bearer | `cart:manage` | Remove a single line.        |
| `DELETE` | `/cart`                  | Bearer | `cart:manage` | Clear all items.             |


**Endpoint Card — `POST /api/cart/items`**

- **Body:** `{ "productId": "65c0...", "quantity": 2 }`.
- **Success (`200 OK`):** the updated cart with items and `totalAmount`.
- **Errors:** `404` `PRODUCT_NOT_FOUND`, `422` `INSUFFICIENT_STOCK`.

### 7.3.6 Orders — `/api/orders/*`


| Method  | Path                        | Auth   | Permission / Guard                                                    | Description                                             |
| ------- | --------------------------- | ------ | --------------------------------------------------------------------- | ------------------------------------------------------- |
| `POST`  | `/orders`                   | Bearer | `order:create` + non-admin                                            | Place an order from request body.                       |
| `POST`  | `/orders/checkout`          | Bearer | `order:create` + non-admin                                            | Checkout from server cart.                              |
| `GET`   | `/orders/my-orders`         | Bearer | `order:read` + non-admin                                              | Paginated own orders.                                   |
| `GET`   | `/orders/my-orders/history` | Bearer | `order:read` + non-admin                                              | Pre-filtered to `DELIVERED` + `CANCELLED`.              |
| `GET`   | `/orders/admin/statistics`  | Bearer | `order:manage`                                                        | Aggregate statistics.                                   |
| `GET`   | `/orders/:id`               | Bearer | `order:read` (owner or admin)                                         | One order.                                              |
| `GET`   | `/orders`                   | Bearer | `order:manage`                                                        | All orders.                                             |
| `PATCH` | `/orders/:id/status`        | Bearer | `order:update`                                                        | Transition status.                                      |
| `POST`  | `/orders/:id/cancel`        | Bearer | `order:update` / `order:manage` / `order:create` (admin role blocked) | Cancel order (customer self-cancel or admin-on-behalf). |


**Endpoint Card — `POST /api/orders/checkout`** *(see also §4.3.1 deep dive)*

- **Body:** `{ shippingAddress: { fullName, email, address, city, zip, country }, notes? }`.
- **Success (`201 Created`):** the created order. Triggers `order.created` event + Socket.IO `order:new`.

**Endpoint Card — `PATCH /api/orders/:id/status*`*

- **Auth:** Bearer + `order:update`.
- **Body:** `{ "status": "SHIPPED" }`.
- **Success (`200 OK`):** the updated order with appended `statusHistory`.
- **Errors:** `404` `ORDER_NOT_FOUND`, `422` `INVALID_TRANSITION`.

### 7.3.7 Reviews — `/api/reviews/*`


| Method | Path                          | Auth   | Description                                                                            |
| ------ | ----------------------------- | ------ | -------------------------------------------------------------------------------------- |
| `POST` | `/reviews`                    | Bearer | Upsert review by `(user, product)`; requires `DELIVERED` order containing the product. |
| `GET`  | `/reviews/product/:productId` | Public | Paginated reviews for the product.                                                     |


**Endpoint Card — `POST /api/reviews`**

- **Body:** `{ "productId": "65c0...", "rating": 5, "comment": "Great sound, comfortable." }`.
- **Success (`200 OK`):** the created or updated review.
- **Errors:** `403` `NO_DELIVERED_ORDER`, `404` `PRODUCT_NOT_FOUND`.

### 7.3.8 Analytics — `/api/analytics/*`


| Method   | Path                    | Auth   | Permission         | Description                          |
| -------- | ----------------------- | ------ | ------------------ | ------------------------------------ |
| `GET`    | `/analytics/dashboard`  | Bearer | `analytics:view`   | Composite dashboard payload.         |
| `GET`    | `/analytics/overview`   | Bearer | `analytics:view`   | KPIs at a glance.                    |
| `GET`    | `/analytics/revenue`    | Bearer | `analytics:view`   | Revenue series & totals.             |
| `GET`    | `/analytics/orders`     | Bearer | `analytics:view`   | Orders aggregates.                   |
| `GET`    | `/analytics/products`   | Bearer | `analytics:view`   | Top products.                        |
| `GET`    | `/analytics/categories` | Bearer | `analytics:view`   | Category breakdown.                  |
| `GET`    | `/analytics/users`      | Bearer | `analytics:view`   | User growth.                         |
| `GET`    | `/analytics/inventory`  | Bearer | `analytics:view`   | Inventory health.                    |
| `DELETE` | `/analytics/cache`      | Bearer | `analytics:manage` | Clear the analytics in-memory cache. |


### 7.3.9 Health — `/api/health/*`


| Method | Path              | Auth   | Description                              |
| ------ | ----------------- | ------ | ---------------------------------------- |
| `GET`  | `/health`         | Public | Aggregate health.                        |
| `GET`  | `/health/db`      | Public | MongoDB connectivity.                    |
| `GET`  | `/health/redis`   | Public | Redis connectivity.                      |
| `GET`  | `/health/queue`   | Public | BullMQ status.                           |
| `GET`  | `/health/metrics` | Bearer | Detailed runtime metrics (see §5.12 #7). |


**Endpoint Card — `GET /api/health`**

```json
{
  "success": true,
  "data": {
    "status": "ok",
    "uptime": 1234.5,
    "timestamp": "2026-05-15T20:00:00.000Z",
    "dependencies": {
      "mongodb": "ok",
      "redis": "unavailable",
      "queue": "unavailable"
    }
  }
}
```

### 7.3.10 Admin — `/api/admin/*`

Every admin route requires `**authenticate` + `requireAdmin**` (the user must have `role === 'admin'`).


| Method   | Path                                | Description                                           |
| -------- | ----------------------------------- | ----------------------------------------------------- |
| `GET`    | `/admin/products`                   | List products (admin view).                           |
| `POST`   | `/admin/products`                   | Create a product.                                     |
| `PUT`    | `/admin/products/:id`               | Update a product.                                     |
| `DELETE` | `/admin/products/:id`               | Delete a product.                                     |
| `PATCH`  | `/admin/products/:id/toggle-status` | Toggle `isActive`.                                    |
| `GET`    | `/admin/categories`                 | Active categories dropdown.                           |
| `POST`   | `/admin/upload`                     | **Upload and optimize product image (multipart, field `image`).** |
| `GET`    | `/admin/orders`                     | List all orders.                                      |
| `GET`    | `/admin/orders/:id`                 | One order.                                            |
| `PATCH`  | `/admin/orders/:id/status`          | Transition status (mirrors `/api/orders/:id/status`). |
| `GET`    | `/admin/orders/statistics`          | Aggregate order stats.                                |
| `GET`    | `/admin/users`                      | List non-admin users.                                 |
| `DELETE` | `/admin/users/:id`                  | Delete a user.                                        |
| `GET`    | `/admin/reviews`                    | List all reviews with joins.                          |


**Endpoint Card — `POST /api/admin/upload`**

- **Auth:** Bearer + admin role.
- **Content-Type:** `multipart/form-data`.
- **Field:** `image` (file). Accepted MIME types: `image/png`, `image/jpeg`, `image/jpg`, `image/webp`. Max size: 5 MB.
- **Success (`201 Created`):**
  ```json
  {
    "success": true,
    "message": "Image uploaded",
    "data": {
      "filename": "1715805600000-abc.png",
      "url": "/uploads/products/1715805600000-abc.png",
      "size": 102400,
      "mimetype": "image/png"
    }
  }
  ```
- **cURL:**
  ```bash
  curl -X POST http://localhost:5001/api/admin/upload \
    -H "Authorization: Bearer $ADMIN_TOKEN" \
    -F "image=@/path/to/product.png"
  ```
- **Errors:** `400` `NO_FILE_UPLOADED`, `400` `INVALID_FILE_TYPE`, `401`, `403`.

## 7.4 Real-Time API (Socket.IO)

### 7.4.1 Connection

The Socket.IO server listens on the same host and port as the HTTP API (default `http://localhost:5001`). Clients connect with a JWT in either:

- the handshake `auth` object: `io({ auth: { token: "<accessToken>" } })`, or
- the HTTP `Authorization` header during the handshake.

The server validates the JWT, loads the corresponding `User`, and rejects the connection on failure.

### 7.4.2 Rooms


| Room              | Membership                                   |
| ----------------- | -------------------------------------------- |
| `admin-dashboard` | All authenticated admin clients on connect.  |
| `orders`          | Admins who emit `subscribe:orders`.          |
| `analytics`       | Admins who emit `subscribe:analytics`.       |
| `user:<userId>`   | Customer's own client, joined automatically. |


### 7.4.3 Server → Client Events


| Event                | Room                                          | Payload                                    | Description                               |
| -------------------- | --------------------------------------------- | ------------------------------------------ | ----------------------------------------- |
| `order:new`          | `admin-dashboard`, `orders`                   | Order document                             | Emitted when a customer places an order.  |
| `order:statusUpdate` | `admin-dashboard`, `orders`, `user:<ownerId>` | `{ orderId, oldStatus, newStatus, order }` | Emitted on every status transition.       |
| `stock:alert`        | `admin-dashboard`                             | `{ productId, name, stock, threshold }`    | Emitted when stock falls below threshold. |
| `analytics:revenue`  | `analytics`                                   | `{ window, total }`                        | Periodic or on-event revenue push.        |
| `user:activity`      | `admin-dashboard`                             | `{ userId, action }`                       | Optional user-activity ping.              |
| `system:alert`       | `admin-dashboard`                             | `{ level, message }`                       | Operational alerts.                       |


### 7.4.4 Client → Server Events


| Event                 | Required Role | Description                 |
| --------------------- | ------------- | --------------------------- |
| `subscribe:orders`    | admin         | Joins the `orders` room.    |
| `subscribe:analytics` | admin         | Joins the `analytics` room. |


### 7.4.5 Example (Node Client)

```js
import { io } from 'socket.io-client';

const socket = io('http://localhost:5001', {
  auth: { token: accessToken },
  withCredentials: true,
});

socket.on('connect', () => {
  socket.emit('subscribe:orders');
});

socket.on('order:new', (order) => {
  console.log('New order arrived:', order.orderNumber);
});
```

## 7.5 Error Codes Catalog

Stable error codes accompany the HTTP status. Clients should switch on `code`, not on `message`.


| Code                       | HTTP | Module        | Meaning                                                 |
| -------------------------- | ---- | ------------- | ------------------------------------------------------- |
| `VALIDATION_ERROR`         | 400  | global        | Generic validation failure; see `details`.              |
| `INVALID_INPUT`            | 400  | global        | Body is malformed JSON or missing required keys.        |
| `INVALID_TOKEN`            | 401  | auth          | Access token missing, malformed, or expired.            |
| `INVALID_CREDENTIALS`      | 401  | auth          | Email/password combination not found.                   |
| `EMAIL_NOT_VERIFIED`       | 401  | auth          | Email verification required (production).               |
| `ACCOUNT_LOCKED`           | 423  | auth          | Too many failed attempts.                               |
| `INSUFFICIENT_PERMISSIONS` | 403  | rbac          | Role lacks required permission.                         |
| `ADMIN_NOT_ALLOWED`        | 403  | orders        | Admin attempted a customer-only action.                 |
| `EMAIL_TAKEN`              | 409  | auth          | Registration duplicate.                                 |
| `RESOURCE_NOT_FOUND`       | 404  | global        | Generic not-found wrapper.                              |
| `PRODUCT_NOT_FOUND`        | 404  | products      | Product id does not exist.                              |
| `CATEGORY_NOT_FOUND`       | 404  | categories    | Category id does not exist.                             |
| `ORDER_NOT_FOUND`          | 404  | orders        | Order id does not exist.                                |
| `EMPTY_CART`               | 422  | orders        | Cart is empty at checkout.                              |
| `INSUFFICIENT_STOCK`       | 422  | orders / cart | Not enough stock to satisfy quantity.                   |
| `INVALID_TRANSITION`       | 422  | orders        | Status transition not allowed.                          |
| `NO_DELIVERED_ORDER`       | 403  | reviews       | Reviewer has no delivered order containing the product. |
| `INVALID_FILE_TYPE`        | 400  | uploads       | MIME type not in whitelist.                             |
| `FILE_TOO_LARGE`           | 400  | uploads       | Exceeds 5 MB limit.                                     |
| `NO_FILE_UPLOADED`         | 400  | uploads       | Missing `image` field in multipart payload.             |
| `RATE_LIMIT_EXCEEDED`      | 429  | global        | Too many requests; retry after `Retry-After`.           |
| `INTERNAL_ERROR`           | 500  | global        | Unhandled server error.                                 |


## 7.6 Rate Limits

In the absence of an upstream limiter, the API uses `express-rate-limit` configured as follows:


| Scope                                                        | Window | Max      | Configuration Variable    |
| ------------------------------------------------------------ | ------ | -------- | ------------------------- |
| All `/api/*` (except `/api/health` and `/api/auth/*`)        | 15 min | 100 / IP | `RATE_LIMIT_MAX_REQUESTS` |
| `/api/auth/login`, `/api/auth/register`, `/api/auth/refresh` | 15 min | 10 / IP  | `RATE_LIMIT_AUTH_MAX`     |
| Admin endpoints                                              | 15 min | 200 / IP | `RATE_LIMIT_ADMIN_MAX`    |


Responses include `RateLimit-Limit`, `RateLimit-Remaining`, and `RateLimit-Reset` headers; a `429 Too Many Requests` response includes `Retry-After`.

---

# Part 8 — Bonus Deliverables

The rubric defines four bonus deliverables: a Swagger/OpenAPI specification, a Postman/Insomnia/Apidog collection, dotenv-based environment management, and a test strategy that includes at least one image-processing test. All four are present and operational in Nexora Commerce.

## 8.1 Swagger / OpenAPI

### 8.1.1 Where It Lives


| Aspect               | Detail                                                                                                                      |
| -------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| **URL when running** | `http://localhost:5001/api/docs` (replace host/port for staging/production).                                                |
| **Spec engine**      | `swagger-jsdoc` (`backend/src/config/swagger.js`) plus curated manual paths (`backend/src/config/swagger.manual.paths.js`). |
| **UI engine**        | `swagger-ui-express` (`backend/src/app.js`).                                                                                |
| **Spec version**     | OpenAPI **3.0.0**.                                                                                                          |
| `**servers[0].url`** | `process.env.API_BASE_URL` or `[http://localhost:${PORT](http://localhost:${PORT)                                           |


### 8.1.2 How the Spec Is Assembled

`swagger-jsdoc` is configured to scan:

- `backend/src/routes/*.js`
- `backend/src/modules/**/controllers/*.js`

for JSDoc `@swagger` / `@openapi` annotations. The resulting paths and tags are then **merged** with the manual entries in `swagger.manual.paths.js`, which is the current primary source. This dual-source pattern gives us the freedom to extend the spec without annotating every controller; see §5.12 #9 for the planned cleanup.

### 8.1.3 How To Use It

1. Run the backend: `cd backend && npm run dev`.
2. Open `http://localhost:5001/api/docs` in a browser.
3. Use the "Authorize" button to paste a Bearer token captured from a login response, then "Try it out" any endpoint.

## 8.2 Postman / Insomnia / Apidog Collection

### 8.2.1 Files


| File                                                   | Purpose                                                 |
| ------------------------------------------------------ | ------------------------------------------------------- |
| `docs/postman/Nexora-Commerce.postman_collection.json` | Importable collection covering all groups of endpoints. |
| `docs/postman/README.md`                               | Step-by-step import & usage.                            |


### 8.2.2 Variables

The collection ships with the following variables:


| Variable        | Default                     | Used For                                          |
| --------------- | --------------------------- | ------------------------------------------------- |
| `base_url`      | `http://localhost:5001/api` | Prepended to every request URL.                   |
| `access_token`  | *(set after Login)*         | Used as `Authorization: Bearer {{access_token}}`. |
| `refresh_token` | *(cookie-based, optional)*  | Refresh flows.                                    |


### 8.2.3 How To Import

#### Postman

1. Open **Postman → File → Import**.
2. Drag `docs/postman/Nexora-Commerce.postman_collection.json` onto the dialog.
3. In the imported collection's **Variables** tab, set `base_url` if running on a non-default port.
4. Run the **Auth → Login** request; it sets `access_token` for the entire collection.

#### Insomnia

1. **Application → Preferences → Data → Import Data → From File**.
2. Choose the same JSON file.
3. Insomnia auto-converts the Postman collection.

#### Apidog

1. Click **Import** in the workspace sidebar.
2. Select **Postman 2.x JSON**.
3. Browse to the same JSON file.

## 8.3 Environment Variables (dotenv)

### 8.3.1 Strategy


| Concern       | Approach                                                                                                                              |
| ------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| **Loading**   | `require('dotenv').config()` is the first line of `backend/server.js`. The frontend uses Vite's built-in `import.meta.env` mechanism. |
| **Templates** | `backend/.env.example` and `frontend/.env.example` are checked into Git. Real `.env` files are ignored by `.gitignore`.               |
| **Secrets**   | Never logged. JWT secrets and SMTP/Stripe credentials must be rotated before any public deployment.                                   |


### 8.3.2 Complete Reference

The complete environment variable reference appears in **Appendix C**.

## 8.4 Test Strategy

### 8.4.1 Test Runner and Setup


| Aspect                  | Detail                                                                                           |
| ----------------------- | ------------------------------------------------------------------------------------------------ |
| **Runner**              | Jest (`backend/package.json`).                                                                   |
| **Test types**          | Unit tests (`backend/src/tests/unit/`) and integration tests (`backend/src/tests/integration/`). |
| **In-memory DB**        | `mongodb-memory-server` (replica set) provisioned in `backend/src/tests/setup.js`.               |
| **Per-test seeding**    | RBAC + default category seeded once; collections wiped between tests.                            |
| **HTTP assertions**     | `supertest` against the same `app` exported by `backend/src/app.js`.                             |
| **Coverage thresholds** | `global: { branches: 70, functions: 70, lines: 70, statements: 70 }`.                            |


### 8.4.2 Test Inventory


| File                                   | Type        | Approx. Cases | Coverage Focus                                                         |
| -------------------------------------- | ----------- | ------------- | ---------------------------------------------------------------------- |
| `health.test.js`                       | Integration | 1             | `GET /api/health`.                                                     |
| `integration/auth.api.test.js`         | Integration | 11            | Register / login / refresh / lockout / validation.                     |
| `integration/product.api.test.js`      | Integration | 14            | Product CRUD, search, listing, RBAC checks.                            |
| `integration/upload.admin.api.test.js` | Integration | 4             | **Image upload — required by rubric bonus.**                           |
| `integration/user.profile.api.test.js` | Integration | 4             | Profile retrieval/update, duplicate email protection, avatar upload.    |
| `integration/endpoints.bonus.test.js`  | Integration | ~24           | Smoke for auth/profile/categories/cart/orders/analytics/reviews/admin. |
| `integration/checkout.e2e.test.js`     | Integration | 5             | Full checkout flow, overselling, concurrency, cancellation.            |
| `unit/auth.service.test.js`            | Unit        | 12            | `AuthService.register/login/refresh/verifyEmail`.                      |
| `unit/product.service.test.js`         | Unit        | 9             | `ProductService.create/list/update/delete`.                            |
| `unit/cart.service.test.js`            | Unit        | 9             | `CartService.add/update/remove/clear`.                                 |
| `unit/order.service.test.js`           | Unit        | 10            | `OrderService.create/cancel/transitions/concurrency`.                  |
| `unit/rbac.service.test.js`            | Unit        | 5             | `RBACService.hasPermission / getUserPermissions`.                      |


**Total: ~ 104 test cases** across **11 files**.

### 8.4.3 Image-Processing Test (Rubric-Required)

`backend/src/tests/integration/upload.admin.api.test.js` covers the following scenarios:


| Scenario                                                        | Expected                       | HTTP  |
| --------------------------------------------------------------- | ------------------------------ | ----- |
| Authenticated admin uploads a valid PNG image                   | Success, returns the image URL | `201` |
| Authenticated admin uploads with empty body / missing field     | Validation error               | `400` |
| Authenticated admin uploads with disallowed MIME (`text/plain`) | Validation error               | `400` |
| Unauthenticated request                                         | Authentication error           | `401` |


This satisfies the bonus rubric item **"at least one test for image processing"**.

### 8.4.4 Commands


| Goal                   | Command                                  |
| ---------------------- | ---------------------------------------- |
| Run all tests          | `cd backend && npm test`                 |
| Watch                  | `cd backend && npm run test:watch`       |
| Coverage report        | `cd backend && npm run test:coverage`    |
| Only unit tests        | `cd backend && npm run test:unit`        |
| Only integration tests | `cd backend && npm run test:integration` |


---

# Appendix A — Installation & Quick Start

This appendix is the project's **README** in submission form. It assumes a clean macOS, Linux, or WSL environment.

## A.1 Prerequisites


| Tool                   | Recommended Version   | Notes                                                                      |
| ---------------------- | --------------------- | -------------------------------------------------------------------------- |
| **Node.js**            | 18 LTS or 20 LTS      | [https://nodejs.org/](https://nodejs.org/)                                 |
| **npm**                | bundled with Node 18+ | Alternatively, `pnpm` or `yarn` should work but are untested.              |
| **MongoDB**            | 5.0+                  | Local install or MongoDB Atlas connection string.                          |
| **Redis** *(optional)* | 6+                    | Required only for distributed cache, BullMQ, and multi-instance Socket.IO. |
| **Git**                | any recent            | Source control.                                                            |


## A.2 Clone & Bootstrap

```bash
# 1. Clone the repository
git clone <repository-url>
cd webProject

# 2. Install backend dependencies
cd backend
npm install
cp .env.example .env       # edit values as needed

# 3. Install frontend dependencies
cd ../frontend
npm install
cp .env.example .env       # edit values as needed
```

## A.3 Configure Environment

Open `backend/.env` and at minimum set:

```ini
NODE_ENV=development
PORT=5001
MONGODB_URI=mongodb://127.0.0.1:27017/ecommerce
JWT_SECRET=<a-strong-secret>
CLIENT_URL=http://localhost:5173
```

Open `frontend/.env` and set:

```ini
VITE_API_BASE_URL=http://localhost:5001/api
```

## A.4 Seed Default Data

```bash
cd backend
npm run seed
```

This will:

1. Connect to MongoDB.
2. Upsert the 18 RBAC permissions and the `admin` / `customer` roles.
3. Upsert the default categories (Electronics, Clothing, Books, Home & Garden, Sports).

## A.5 Promote an Administrator (first run only)

Since user seeding is intentionally absent (§6.4.3), promote your first account manually:

```bash
# Start the backend
cd backend && npm run dev
# In another terminal, register through the API or the SPA, then:
mongosh ecommerce --eval 'db.users.updateOne({ email: "you@example.com" }, { $set: { role: "admin" }})'
```

## A.6 Run the Apps

Open two terminals:

```bash
# Terminal 1 — backend
cd backend
npm run dev    # http://localhost:5001
```

```bash
# Terminal 2 — frontend
cd frontend
npm run dev    # http://localhost:5173
```

Navigate to `http://localhost:5173` for the SPA and `http://localhost:5001/api/docs` for Swagger UI.

## A.7 Production Build (Frontend Only)

```bash
cd frontend
npm run build   # output in frontend/dist/
npm run preview # serve the static bundle locally to verify
```

The static `frontend/dist/` directory can be served by any static-file host (Nginx, Caddy, Vercel, Netlify, Render). The backend is started in production with `npm start`.

---

# Appendix B — Project Structure

```
webProject/
├── README.md
├── .gitignore
├── .vscode/
│   └── settings.json
├── docs/
│   ├── Nexora-Commerce-Project-Submission.md   ← this document
│   ├── API-DOCUMENTATION.md                    (legacy)
│   ├── BONUSES.md                              (legacy)
│   ├── DATABASE-SCHEMA.md                      (legacy)
│   ├── FUNCTIONAL-REQUIREMENTS.md              (legacy)
│   ├── PROJECT-OVERVIEW.md                     (legacy)
│   ├── TECHNICAL-REQUIREMENTS.md               (legacy)
│   └── postman/
│       ├── Nexora-Commerce.postman_collection.json
│       └── README.md
├── backend/
│   ├── package.json
│   ├── jest.config.js
│   ├── server.js                ← process entry
│   ├── start.sh                 ← convenience launcher (legacy port 5000)
│   ├── .env.example
│   ├── public/
│   │   └── uploads/
│   │       └── products/        ← multer destination
│   ├── scripts/
│   │   ├── seed.js
│   │   ├── cleanupNonAdminUsers.js
│   │   ├── resetAdminPanelData.js
│   │   └── createIndexes.js
│   └── src/
│       ├── app.js               ← Express app + middleware stack
│       ├── config/
│       │   ├── index.js
│       │   ├── swagger.js
│       │   └── swagger.manual.paths.js
│       ├── core/
│       │   ├── database/connection.js
│       │   ├── errors/{BaseError,AuthError,ValidationError,NotFoundError}.js
│       │   ├── middleware/{auth,rbac,requireAdmin,errorHandler,performance,rateLimiter,distributedRateLimiter,upload,asyncHandler}.js
│       │   ├── security/{jwt,hash}.js
│       │   └── utils/{logger,response,circuitBreaker}.js
│       ├── modules/
│       │   ├── auth/{controllers,services,validators}
│       │   ├── users/{controllers,services,repositories,models}
│       │   ├── rbac/{services,models,seeders}
│       │   ├── products/{controllers,services,repositories,models,validators}
│       │   ├── categories/{controllers,services,repositories,models}
│       │   ├── cart/{controllers,services,repositories,models}
│       │   ├── orders/{controllers,services,repositories,models,validators}
│       │   ├── reviews/{controllers,models,utils}
│       │   ├── analytics/{controllers,services,repositories,utils}
│       │   ├── cache/{redisClient,CacheService}.js
│       │   ├── queue/QueueService.js
│       │   ├── events/EventBus.js
│       │   ├── realtime/WebSocketGateway.js
│       │   └── health/{controllers,HealthService}
│       ├── routes/
│       │   ├── index.js
│       │   ├── authRoutes.js
│       │   ├── userRoutes.js
│       │   ├── productRoutes.js
│       │   ├── categoryRoutes.js
│       │   ├── cartRoutes.js
│       │   ├── orderRoutes.js
│       │   ├── reviewRoutes.js
│       │   ├── analyticsRoutes.js
│       │   ├── healthRoutes.js
│       │   └── adminRoutes.js
│       └── tests/
│           ├── setup.js
│           ├── helpers/testHelpers.js
│           ├── health.test.js
│           ├── unit/{auth,product,cart,order,rbac}.service.test.js
│           └── integration/{auth.api,product.api,upload.admin.api,endpoints.bonus,checkout.e2e}.test.js
└── frontend/
    ├── package.json
    ├── vite.config.js
    ├── tailwind.config.js
    ├── postcss.config.js
    ├── eslint.config.js
    ├── jsconfig.json
    ├── index.html
    ├── .env.example
    ├── public/
    │   ├── favicon.svg
    │   └── icons.svg
    └── src/
        ├── main.jsx
        ├── index.css
        ├── app/App.jsx
        ├── routes/AppRoutes.jsx
        ├── features/
        │   ├── auth/{pages,components,services,validation,AuthContext.jsx}
        │   ├── admin/{layout,pages,AdminContext.jsx}
        │   └── shop/{layout,pages,components,CartContext.jsx}
        ├── shared/
        │   ├── components/ui/{Button,Input,Card,Badge}.jsx
        │   └── utils/cn.js
        ├── store/{ThemeContext,LanguageContext}.jsx
        ├── services/{api,productService}.js
        ├── i18n/{en,ar}.json
        └── assets/
```

---

# Appendix C — Environment Variables Reference

## C.1 Backend (`backend/.env`)


| Variable                    | Default                               | Required?   | Used By                | Description                                                                                                                               |
| --------------------------- | ------------------------------------- | ----------- | ---------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| `NODE_ENV`                  | `development`                         | recommended | global                 | `development` enables Morgan logs and looser email-verification checks; `test` silences logger; `production` enables strict cookie flags. |
| `PORT`                      | `5001`                                | no          | `server.js`            | HTTP port to bind.                                                                                                                        |
| `MONGO_URI` / `MONGODB_URI` | `mongodb://127.0.0.1:27017/ecommerce` | **yes**     | `connectDB`            | Mongo connection string. Either name is accepted; `MONGODB_URI` wins.                                                                     |
| `JWT_SECRET`                | *(no default)*                        | **yes**     | `core/security/jwt.js` | Symmetric secret for signing access and refresh tokens.                                                                                   |
| `JWT_EXPIRES_IN`            | `15m`                                 | no          | `jwt.js`               | Access-token lifetime.                                                                                                                    |
| `JWT_REFRESH_EXPIRES_IN`    | `7d`                                  | no          | `jwt.js`               | Refresh-token lifetime.                                                                                                                   |
| `CLIENT_URL`                | `http://localhost:5173`               | recommended | `cors`                 | Allowed CORS origin (and link target in emails — when emails ship).                                                                       |
| `API_BASE_URL`              | `http://localhost:5001/api`           | no          | `swagger.js`           | OpenAPI server URL.                                                                                                                       |
| `REDIS_HOST`                | `localhost`                           | no          | `redisClient`          | Redis host.                                                                                                                               |
| `REDIS_PORT`                | `6379`                                | no          | `redisClient`          | Redis port.                                                                                                                               |
| `REDIS_PASSWORD`            | *(empty)*                             | no          | `redisClient`          | Optional.                                                                                                                                 |
| `REDIS_DB`                  | `0`                                   | no          | `redisClient`          | Logical DB index.                                                                                                                         |
| `DISABLE_REDIS`             | *(unset)*                             | no          | `redisClient`          | `1` to skip Redis entirely.                                                                                                               |
| `CACHE_DEFAULT_TTL`         | `300`                                 | no          | `CacheService`         | Seconds.                                                                                                                                  |
| `CACHE_PRODUCT_TTL`         | `600`                                 | no          | `CacheService`         | Seconds.                                                                                                                                  |
| `CACHE_CATEGORY_TTL`        | `1800`                                | no          | `CacheService`         | Seconds.                                                                                                                                  |
| `CACHE_ANALYTICS_TTL`       | `300`                                 | no          | `CacheService`         | Seconds.                                                                                                                                  |
| `RATE_LIMIT_WINDOW_MS`      | `900000`                              | no          | `rateLimiter`          | Sliding window.                                                                                                                           |
| `RATE_LIMIT_MAX_REQUESTS`   | `100`                                 | no          | `rateLimiter`          | General.                                                                                                                                  |
| `RATE_LIMIT_AUTH_MAX`       | `10`                                  | no          | `rateLimiter`          | Auth endpoints.                                                                                                                           |
| `RATE_LIMIT_ADMIN_MAX`      | `200`                                 | no          | `rateLimiter`          | Admin endpoints.                                                                                                                          |
| `LOG_LEVEL`                 | `INFO`                                | no          | `logger.js`            | One of `ERROR`, `WARN`, `INFO`, `DEBUG`.                                                                                                  |
| `CLOUDINARY_CLOUD_NAME`     | —                                     | *planned*   | (none)                 | Reserved.                                                                                                                                 |
| `CLOUDINARY_API_KEY`        | —                                     | *planned*   | (none)                 | Reserved.                                                                                                                                 |
| `CLOUDINARY_API_SECRET`     | —                                     | *planned*   | (none)                 | Reserved.                                                                                                                                 |
| `SMTP_HOST`                 | `smtp.mailtrap.io`                    | *planned*   | (none)                 | Reserved.                                                                                                                                 |
| `SMTP_PORT`                 | `587`                                 | *planned*   | (none)                 | Reserved.                                                                                                                                 |
| `SMTP_USER`                 | —                                     | *planned*   | (none)                 | Reserved.                                                                                                                                 |
| `SMTP_PASS`                 | —                                     | *planned*   | (none)                 | Reserved.                                                                                                                                 |
| `SMTP_FROM`                 | `no-reply@ecommerce.local`            | *planned*   | (none)                 | Reserved.                                                                                                                                 |
| `STRIPE_SECRET_KEY`         | —                                     | *planned*   | (none)                 | Reserved.                                                                                                                                 |


## C.2 Frontend (`frontend/.env`)


| Variable            | Default                     | Required?   | Description                                |
| ------------------- | --------------------------- | ----------- | ------------------------------------------ |
| `VITE_API_BASE_URL` | `http://localhost:5001/api` | recommended | Base URL prepended to every axios request. |


---

# Appendix D — NPM Scripts Reference

## D.1 Backend (`backend/package.json`)


| Script                    | Command                                    | Use                                                                                                  |
| ------------------------- | ------------------------------------------ | ---------------------------------------------------------------------------------------------------- |
| `start`                   | `node server.js`                           | Production-style boot.                                                                               |
| `dev`                     | `nodemon server.js`                        | Dev server with auto-reload.                                                                         |
| `seed`                    | `node scripts/seed.js`                     | Seed RBAC + default categories.                                                                      |
| `cleanup:non-admin-users` | `node scripts/cleanupNonAdminUsers.js`     | Delete all non-admin users (aborts if no admin exists).                                              |
| `reset:admin-panel-data`  | `node scripts/resetAdminPanelData.js`      | Wipe orders, products, categories, carts, reviews, non-admin users; clear `public/uploads/products`. |
| `test`                    | `NODE_ENV=test jest --runInBand`           | Run all tests serially.                                                                              |
| `test:watch`              | `… jest --watch --runInBand`               | Watch mode.                                                                                          |
| `test:coverage`           | `… jest --coverage --runInBand`            | Coverage + thresholds.                                                                               |
| `test:unit`               | `… jest src/tests/unit --runInBand`        | Service unit tests only.                                                                             |
| `test:integration`        | `… jest src/tests/integration --runInBand` | HTTP integration tests only.                                                                         |


## D.2 Frontend (`frontend/package.json`)


| Script    | Command        | Use                                  |
| --------- | -------------- | ------------------------------------ |
| `dev`     | `vite`         | Dev server on port 5173 with HMR.    |
| `build`   | `vite build`   | Produce `dist/`.                     |
| `preview` | `vite preview` | Serve the production bundle locally. |
| `lint`    | `eslint .`     | Run ESLint on the project.           |


---

# Appendix E — Troubleshooting


| Symptom                                                 | Likely Cause                                            | Resolution                                                                                                                                                  |
| ------------------------------------------------------- | ------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Error: connect ECONNREFUSED 127.0.0.1:27017`           | MongoDB is not running.                                 | Start `mongod` locally or set `MONGODB_URI` to an Atlas connection string.                                                                                  |
| `EADDRINUSE: address already in use :::5001`            | Port 5001 is busy.                                      | `server.js` automatically retries and falls back to the next free port in development; otherwise free the port (`lsof -i :5001`) or set a different `PORT`. |
| `401 Unauthorized` on every request                     | Access token missing or expired.                        | Re-login or trigger the refresh flow (the SPA does this automatically via the axios interceptor).                                                           |
| `403 Forbidden` on admin pages                          | Logged-in user is not an admin.                         | Promote the user via the mongo shell (`Appendix A.5`).                                                                                                      |
| `429 Too Many Requests` on `/api/auth/`*                | Auth rate limit triggered.                              | Wait the `Retry-After` interval; tune `RATE_LIMIT_AUTH_MAX` for dev.                                                                                        |
| Frontend cannot reach the API                           | Wrong `VITE_API_BASE_URL` or CORS mismatch.             | Verify `frontend/.env`; ensure `CLIENT_URL` in `backend/.env` matches the frontend origin exactly.                                                          |
| Swagger UI is empty                                     | Backend hot-reload before the spec was rebuilt.         | Restart the backend; visit `http://localhost:5001/api/docs`.                                                                                                |
| Image uploads return `INVALID_FILE_TYPE`                | MIME outside the whitelist.                             | Use `image/png`, `image/jpeg`, or `image/webp`.                                                                                                             |
| Cart says "Out of stock" but the storefront shows stock | Race condition during concurrent purchases.             | Refresh the product detail page; the cart endpoint always re-checks live stock.                                                                             |
| Real-time admin events do not appear in the SPA         | The frontend does not yet consume Socket.IO (§5.12 #4). | Use React Query refetches; the planned roadmap fix adds a Socket.IO client.                                                                                 |


---

# Appendix F — References

## F.1 Internal Source Files


| Topic                    | File                                               |
| ------------------------ | -------------------------------------------------- |
| App bootstrap            | `backend/server.js`                                |
| Express app + middleware | `backend/src/app.js`                               |
| Routes index             | `backend/src/routes/index.js`                      |
| RBAC seeder              | `backend/src/modules/rbac/seeders/rbacSeeder.js`   |
| Order state machine      | `backend/src/modules/orders/models/Order.js`       |
| WebSocket gateway        | `backend/src/modules/realtime/WebSocketGateway.js` |
| SPA entry                | `frontend/src/main.jsx`                            |
| SPA router               | `frontend/src/routes/AppRoutes.jsx`                |
| Auth context             | `frontend/src/features/auth/AuthContext.jsx`       |
| Axios instance           | `frontend/src/services/api.js`                     |


## F.2 External Documentation


| Resource          | URL                                                                                                    |
| ----------------- | ------------------------------------------------------------------------------------------------------ |
| Node.js           | [https://nodejs.org/en/docs/](https://nodejs.org/en/docs/)                                             |
| Express           | [https://expressjs.com/](https://expressjs.com/)                                                       |
| Mongoose          | [https://mongoosejs.com/docs/](https://mongoosejs.com/docs/)                                           |
| JSON Web Tokens   | [https://jwt.io/](https://jwt.io/)                                                                     |
| bcrypt            | [https://github.com/kelektiv/node.bcrypt.js](https://github.com/kelektiv/node.bcrypt.js)               |
| Helmet            | [https://helmetjs.github.io/](https://helmetjs.github.io/)                                             |
| BullMQ            | [https://docs.bullmq.io/](https://docs.bullmq.io/)                                                     |
| Socket.IO         | [https://socket.io/docs/v4/](https://socket.io/docs/v4/)                                               |
| Swagger / OpenAPI | [https://swagger.io/specification/](https://swagger.io/specification/)                                 |
| React             | [https://react.dev/](https://react.dev/)                                                               |
| Vite              | [https://vitejs.dev/](https://vitejs.dev/)                                                             |
| React Router      | [https://reactrouter.com/](https://reactrouter.com/)                                                   |
| TanStack Query    | [https://tanstack.com/query/latest](https://tanstack.com/query/latest)                                 |
| Formik            | [https://formik.org/](https://formik.org/)                                                             |
| Yup               | [https://github.com/jquense/yup](https://github.com/jquense/yup)                                       |
| Tailwind CSS      | [https://tailwindcss.com/](https://tailwindcss.com/)                                                   |
| Mermaid           | [https://mermaid.js.org/](https://mermaid.js.org/)                                                     |
| README syntax     | [https://www.mygreatlearning.com/blog/readme-file/](https://www.mygreatlearning.com/blog/readme-file/) |
| Markdown editor   | [https://stackedit.io/](https://stackedit.io/)                                                         |


---

# Appendix G — Team & Contributions

> *Fill in this appendix with each team member's name, role, and the modules / features they primarily contributed to. Suggested template below.*


| Name         | Role               | Primary Contributions                                                                              |
| ------------ | ------------------ | -------------------------------------------------------------------------------------------------- |
| *[Member 1]* | Backend Lead       | *e.g., Auth, RBAC, Orders, WebSocket gateway, integration tests.*                                  |
| *[Member 2]* | Frontend Lead      | *e.g., Shop pages, Cart context, Checkout (Formik+Yup), i18n.*                                     |
| *[Member 3]* | Admin & UI         | *e.g., Admin layout, Orders & Products screens, design system primitives.*                         |
| *[Member 4]* | QA & Documentation | *e.g., Jest test suites (image upload, checkout E2E), Swagger/Postman collections, this document.* |


**Acknowledgements.** *[Optional — instructor, mentors, open-source authors of significant dependencies, etc.]*

---



**— End of Document —**

