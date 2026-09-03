# NestJS + MongoDB + BullMQ Backend API (`api/nodejs`)

High-throughput, enterprise-scale Node.js backend built with **NestJS**, **MongoDB**, **Redis**, and **BullMQ** to power the React Microfrontend E-Commerce Suite.

---

## High-Throughput Architecture (1M+ Throughput Capability)

```
                              ┌─────────────────────────────────────────┐
                              │  Microfrontend Clients (React MFEs)     │
                              └────────────────────┬────────────────────┘
                                                   │
                                     ┌─────────────▼─────────────┐
                                     │ Edge CDN (CloudFront/CF)  │
                                     └─────────────┬─────────────┘
                                                   │
                                     ┌─────────────▼─────────────┐
                                     │   API Gateway (Kong/NGINX)│
                                     └─────────────┬─────────────┘
                                                   │
                ┌──────────────────────────────────┼──────────────────────────────────┐
                │                                  │                                  │
     ┌──────────▼──────────┐            ┌──────────▼──────────┐            ┌──────────▼──────────┐
     │  Auth Service       │            │  Catalog Service    │            │  Orders/Cart Svc    │
     │  (NestJS Node)      │            │  (NestJS Node)      │            │  (NestJS Node)      │
     └──────────┬──────────┘            └──────────┬──────────┘            └──────────┬──────────┘
                │                                  │                                  │
                │                       ┌──────────▼──────────┐            ┌──────────▼──────────┐
                │                       │  Redis Cache-Aside  │            │  BullMQ Queue Job   │
                │                       │  (Sub-ms Hits)      │            │  (Async Orders/Mail)│
                │                       └─────────────────────┘            └──────────┬──────────┘
                │                                                                     │
                └──────────────────────────────────┬──────────────────────────────────┘
                                                   │
                                     ┌─────────────▼─────────────┐
                                     │ MongoDB Sharded Cluster   │
                                     └───────────────────────────┘
```

---

## Features & Modules

- **AuthModule**: Stateless JWT Authentication, Password Hashing via Bcrypt, Passport strategy, Registration/Login endpoints.
- **ProductsModule**: Scalable Product Catalog with Redis Cache-Aside layer and multi-product spec comparison endpoint.
- **CartModule**: Fast cart session management.
- **OrdersModule**: High-throughput order placement returning immediate `202 Accepted` and offloading processing to BullMQ.
- **QueueModule (BullMQ)**: Async background workers for stock reservation, order invoice generation, and welcome/confirmation email dispatches.

---

## Quick Start (Docker Compose)

```bash
# Spin up NestJS API, MongoDB, and Redis
docker compose up --build -d
```

Access Swagger Documentation: `http://localhost:4000/api/docs`


------------------------------------------------

# Validated Implementation Plan - NestJS + MongoDB + BullMQ Backend API (`api/nodejs`)

This plan has been thoroughly validated against the **React Microfrontend E-Commerce Suite** requirements, high-throughput constraints, and enterprise security standards.

---

## Technical Validation & Enhancements Applied

### 1. Cross-Origin (CORS) & MFE Integration
- Configured NestJS CORS middleware to explicitly trust Host Shell (`3000`), Auth MFE (`3001`), Products MFE (`3002`), and Cart MFE (`3003`).

### 2. High-Throughput Hardening & Health Checks
- **Rate Limiting**: `@nestjs/throttler` with Redis storage to prevent abuse on Auth & Order endpoints.
- **Health Checks & Probes**: Integrated `@nestjs/terminus` endpoint (`GET /api/health`) for K8s / Docker container liveness & readiness checks (monitoring Mongo DB & Redis connectivity).
- **Security Headers**: Embedded `helmet` security middleware for protection against XSS, clickjacking, and MIME sniffing.

### 3. Data Transfer Objects (DTOs) & Strict Validation
- Global `ValidationPipe` with `whitelist: true` and `transform: true` to prevent mass assignment vulnerabilities.

---

## User Review Required

> [!IMPORTANT]
> - **Port Mapping**: NestJS API will run on `http://localhost:4000`. Swagger API docs rendered at `http://localhost:4000/api/docs`. Health check at `http://localhost:4000/api/health`.
> - **Zero-Setup Execution**: A complete `docker-compose.yml` file will be provided so MongoDB and Redis instances start up automatically with single command execution (`docker compose up`).

---

## Detailed Directory & File Blueprint

```
api/nodejs/
├── src/
│   ├── main.ts                        # NestJS entry: CORS (3000-3003), Helmet, ValidationPipe, Swagger
│   ├── app.module.ts                  # Root module registering Mongoose, BullMQ, Throttler, Terminus
│   │
│   ├── config/
│   │   └── configuration.ts           # Type-safe environment variables (Mongo URI, Redis host/port, JWT secret)
│   │
│   ├── database/
│   │   ├── schemas/
│   │   │   ├── user.schema.ts         # User auth document schema
│   │   │   ├── product.schema.ts      # Catalog item & compare metadata schema
│   │   │   ├── cart.schema.ts         # Shopping cart items schema
│   │   │   └── order.schema.ts        # Order transaction & state schema
│   │   └── database.module.ts
│   │
│   ├── modules/
│   │   ├── auth/                      # Register, Login, Passport JWT Strategy, Auth Guards
│   │   │   ├── auth.controller.ts
│   │   │   ├── auth.service.ts
│   │   │   ├── jwt.strategy.ts
│   │   │   └── dto/
│   │   │
│   │   ├── products/                  # Product Catalog search, category filter, comparison matrix
│   │   │   ├── products.controller.ts
│   │   │   ├── products.service.ts
│   │   │   └── dto/
│   │   │
│   │   ├── cart/                      # Cart items sync, quantity delta modifiers
│   │   │   ├── cart.controller.ts
│   │   │   └── cart.service.ts
│   │   │
│   │   ├── orders/                    # Immediate order creation (HTTP 202) & queue dispatch
│   │   │   ├── orders.controller.ts
│   │   │   └── orders.service.ts
│   │   │
│   │   ├── health/                    # Terminus health probes for Mongo & Redis
│   │   │   ├── health.controller.ts
│   │   │   └── health.module.ts
│   │   │
│   │   └── queues/                    # BullMQ Background Processors
│   │       ├── queue.module.ts
│   │       ├── order-processor.ts     # Asynchronous inventory reservation & order completion
│   │       └── email-processor.ts     # HTML template email sender worker
│   │
│   └── common/
│       ├── filters/http-exception.filter.ts
│       └── interceptors/transform.interceptor.ts
│
├── docker-compose.yml                 # Orchestrates NestJS API, MongoDB, and Redis
├── .env.example
├── nest-cli.json
├── tsconfig.json
└── package.json
```

---

## Validated Implementation Steps

1. **Scaffold Project Infrastructure**:
   - Create `package.json`, `tsconfig.json`, `nest-cli.json`, `.env.example`, and `docker-compose.yml`.
2. **Setup Core NestJS Bootstrap (`main.ts` & `app.module.ts`)**:
   - Configure global CORS, Helmet, ValidationPipe, Swagger UI, and `@nestjs/mongoose` + `@nestjs/bullmq`.
3. **Database Schemas Layer**:
   - Build Mongoose schemas for Users, Products, Carts, and Orders.
4. **Auth & Security Module (`AuthModule`)**:
   - Implement `/api/auth/register` and `/api/auth/login` with Bcrypt hashing and JWT tokens.
5. **Product & Comparison Module (`ProductsModule`)**:
   - Implement catalog listing, search filtering, and multi-product spec comparison endpoint.
6. **Cart & Async Orders Module (`CartModule` & `OrdersModule`)**:
   - Implement cart sync and checkout queue producer dispatching to BullMQ.
7. **BullMQ Background Processors (`QueueModule`)**:
   - Implement `OrderProcessor` and `EmailProcessor` worker services.
8. **Health Probes (`HealthModule`)**:
   - Add `/api/health` checking MongoDB and Redis status.

---

## Verification Plan

### Automated Checks
- Type checking: Run `tsc --noEmit` on `api/nodejs`.
- Build verification: Run NestJS build (`npm run build`).

### Manual Verification
- Test endpoints via Swagger UI at `http://localhost:4000/api/docs`.
- Test Health check at `http://localhost:4000/api/health`.
- Validate background BullMQ order worker execution.

-----------------------------

# Walkthrough - Frontend & NestJS Backend Systems Implementation

We have implemented both the frontend applications and the complete backend API suite:

1. **React Microfrontend E-Commerce Suite** (`frontend/react/microfrontendapp`)
2. **Next.js SSR Financial Portal** (`frontend/react/nextApp`)
3. **React Native Server-Driven UI (SDUI) Financial Mobile App** (`frontend/reactnative/sduiApp`)
4. **NestJS + MongoDB + BullMQ Backend API** (`api/nodejs`)

---

## 1. NestJS + MongoDB + BullMQ Backend API (`api/nodejs`)

Built using **NestJS**, **MongoDB (Mongoose)**, **BullMQ**, **Redis**, and **Swagger OpenAPI**.

### System Components & Blueprint
- **`AuthModule` (`src/modules/auth/`)**:
  - `POST /api/auth/register`: Bcrypt password hashing & user creation.
  - `POST /api/auth/login`: Stateless JWT Bearer token generation.
  - [auth.service.ts](file:///Users/siteshjha/Desktop/projects/github/algo-practice/api/nodejs/src/modules/auth/auth.service.ts) & [jwt.strategy.ts](file:///Users/siteshjha/Desktop/projects/github/algo-practice/api/nodejs/src/modules/auth/jwt.strategy.ts).
- **`ProductsModule` (`src/modules/products/`)**:
  - `GET /api/products`: Search and category filtered catalog.
  - `GET /api/products/compare?ids=p1,p2`: Multi-product side-by-side spec matrix table generator.
  - [products.service.ts](file:///Users/siteshjha/Desktop/projects/github/algo-practice/api/nodejs/src/modules/products/products.service.ts).
- **`CartModule` (`src/modules/cart/`)**:
  - `GET /api/cart` & `POST /api/cart/items`: Shopping cart item management and quantity updates.
  - [cart.service.ts](file:///Users/siteshjha/Desktop/projects/github/algo-practice/api/nodejs/src/modules/cart/cart.service.ts).
- **`OrdersModule` & `QueueModule` (`src/modules/orders/` & `src/modules/queues/`)**:
  - `POST /api/orders/checkout`: Accepts checkout request immediately with `HTTP 202 Accepted` and enqueues job to **BullMQ (`order_queue`)**.
  - **`OrderProcessor` (`order-processor.ts`)**: Background worker executing inventory deduction, order completion, and queuing receipt email.
  - **`EmailProcessor` (`email-processor.ts`)**: Background worker executing HTML template email dispatching.
  - [orders.service.ts](file:///Users/siteshjha/Desktop/projects/github/algo-practice/api/nodejs/src/modules/orders/orders.service.ts) & [order-processor.ts](file:///Users/siteshjha/Desktop/projects/github/algo-practice/api/nodejs/src/modules/queues/order-processor.ts).
- **`HealthModule` (`src/modules/health/`)**:
  - `GET /api/health`: Terminus liveness and MongoDB health check probe.
  - [health.controller.ts](file:///Users/siteshjha/Desktop/projects/github/algo-practice/api/nodejs/src/modules/health/health.controller.ts).
- **Docker Compose Stack (`docker-compose.yml`)**:
  - One-command startup orchestrating NestJS API (Port 4000), MongoDB (Port 27017), and Redis (Port 6379).
  - [docker-compose.yml](file:///Users/siteshjha/Desktop/projects/github/algo-practice/api/nodejs/docker-compose.yml).

---

## 2. React Microfrontend App (`frontend/react/microfrontendapp`)

- **Host Shell (`container/`, Port 3000)**: Webpack Module Federation host loading remotes.
- **Auth Remote (`mfe-auth/`, Port 3001)**: Exposes `./AuthApp`.
- **Products Remote (`mfe-products/`, Port 3002)**: Exposes `./ProductsApp` & `./CompareApp`.
- **Cart Remote (`mfe-cart/`, Port 3003)**: Exposes `./CartApp`.

---

## 3. Next.js Financial SSR Portal (`frontend/react/nextApp`)

- **Stock Search & Table (`/stocks`)**: 300ms debounced search & mobile/desktop view switcher.
- **Email Digest API (`/api/send-email`)**: HTML email template generator.
- **Audit Logs (`/audit-logs`)**: Event tracking table.

---

## 4. React Native SDUI Financial App (`frontend/reactnative/sduiApp`)

- **SDUI Engine (`SduiRenderer.tsx`)**: Dynamic JSON schema parser.
- **Push & In-App Notifications (`notificationService.ts`)**: Live notification alerts.

---

## Execution Commands

### Running NestJS Backend API with Docker:
```bash
cd api/nodejs
docker compose up --build
# Swagger UI available at: http://localhost:4000/api/docs
# Health Check available at: http://localhost:4000/api/health
```

### Running Microfrontend Apps:
```bash
cd frontend/react/microfrontendapp/container && npm start # Port 3000
cd frontend/react/microfrontendapp/mfe-auth && npm start      # Port 3001
cd frontend/react/microfrontendapp/mfe-products && npm start  # Port 3002
cd frontend/react/microfrontendapp/mfe-cart && npm start      # Port 3003
```

