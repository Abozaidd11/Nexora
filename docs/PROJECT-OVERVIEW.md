# Project Overview Document

**Product name:** Nexora Commerce (full-stack e-commerce platform)  
**Document version:** 1.0  
**Last updated:** April 2026  

---

## 1. Introduction

Nexora Commerce is a modern web application that supports **online retail operations**: customers browse a storefront, manage a shopping cart, place orders, and view history; **store administrators** manage products, categories, orders, users, reviews, and analytics through a dedicated admin panel. The solution is split into a **React (Vite) frontend** and a **Node.js / Express backend** backed by **MongoDB**, with optional **Redis** caching, **BullMQ** queues, and integrations such as **Stripe**, **Cloudinary**, and **SMTP** for production-style deployments.

---

## 2. Objectives 

| Objective | Description |
|-----------|-------------|
| **Sales channel** | Provide a clear, responsive shop experience for discovering products and completing purchases. |
| **Operations** | Give admins tools to maintain catalog health, fulfill orders, and monitor performance. |
| **Trust & security** | Enforce authentication, role-based access, rate limits, and separation between customer and admin flows. |
| **Maintainability** | Keep a modular backend (routes, services, repositories) and a feature-oriented frontend for ongoing development. |

---

## 3. Scope

### 3.1 In scope (current implementation)

- User registration, login, JWT access tokens, refresh tokens (including httpOnly cookie pattern on the API).
- Role model: **customer** vs **admin**, with RBAC permissions on sensitive API operations.
- Product catalog (public listing/detail), categories, cart (authenticated), order creation and checkout paths, order status lifecycle, customer order history.
- Admin panel: dashboard-oriented views, product CRUD (including image upload to server `/uploads`), order management, user listing, reviews moderation view, analytics endpoints consumption, settings placeholder page.
- Reviews tied to products and orders (with uniqueness rules per user/product).
- API documentation surface via **Swagger UI** at `/api/docs` (when the backend is running).
- Health checks for DB, Redis, queue, and optional metrics for authorized admins.

### 3.2 Out of scope / future (unless explicitly built)

- Exact payment UI flows depend on frontend/backend Stripe wiring in your deployment; treat payment as integration-ready rather than guaranteed end-user flow without verification.
- Full “draw.io” or “Mermaid” image assets are **not** stored in the repo by default; diagrams are specified in the **Technical Requirements Document** for reproduction in **Mermaid** (text) and **diagrams.net (Draw.io)**.

---

## 4. Entities and Roles

| Entity | Role | Primary interactions |
|--------|------|----------------------|
| **End customer** | Shops, uses cart/checkout (when not admin), views own orders, may submit reviews for purchased items. | Web storefront (`/`, `/shop`, `/products/:id`, `/cart`, `/checkout`, `/orders/history`). |
| **Store administrator** | Manages catalog, orders, users, reviews; views analytics; does **not** use customer cart/checkout for personal shopping in the designed UX. | Admin app (`/admin` and nested routes). |
| **System (API)** | Validates tokens, permissions, business rules; persists data; integrates with Redis, email, payments, media as configured. | REST API under `/api/...`. |
| **External services** | Optional infrastructure: MongoDB, Redis, SMTP, Cloudinary, Stripe. | Configured via environment variables (see TRD). |

---

## 5. Stakeholders (typical)

- **Product owner / business:** defines catalog, promotions, and service levels.  
- **Developers:** maintain frontend, backend, database, and DevOps.  
- **Operations / support:** monitor health endpoints, handle user and order issues.  
- **End users:** customers placing orders; admins running the store.

---

## 6. Related documents

| Document | Purpose |
|----------|---------|
| [Functional Requirements (FRD)](./FUNCTIONAL-REQUIREMENTS.md) | What the system must do from a user perspective (expanded v2). |
| [Database Schema](./DATABASE-SCHEMA.md) | Collections, fields, indexes, relationships, constraints. |
| [Technical Requirements (TRD)](./TECHNICAL-REQUIREMENTS.md) | Architecture, stack, infrastructure, diagrams (Mermaid + Draw.io guidance). |
| [API Documentation](./API-DOCUMENTATION.md) | Endpoints, auth, samples, integration guidelines. |
| [Bonuses (Swagger, Postman, tests)](./BONUSES.md) | Checklist for course bonus deliverables. |

---

## 7. Note for PDF packaging

When sending this package to a colleague, attach the **markdown or PDF exports** from `docs/` (overview, FRD, TRD, database schema, API doc, bonuses checklist, Postman README) together as needed. For diagrams, refer them to the TRD sections **“Mermaid diagrams”** and **“Draw.io (diagrams.net) guidance”** so visuals can be rendered or redrawn consistently.
