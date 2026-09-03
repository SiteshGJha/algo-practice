# FastAPI + PostgreSQL + Celery Financial & SDUI Backend (`api/fastapi`)

High-performance, async Python backend built with **FastAPI**, **PostgreSQL** (SQLAlchemy 2.0 Async), **Celery**, and **Redis** to power the Next.js SSR Financial Site and React Native SDUI App.

---

## High-Level Architecture

```
                  ┌──────────────────────────────────────────────┐
                  │ Next.js SDUI Admin Studio (/admin/sdui-builder) │
                  └──────────────────────┬───────────────────────┘
                                         │ Publish Layouts
                                         ▼
                  ┌──────────────────────────────────────────────┐
                  │      FastAPI Async Backend (Port 8000)       │
                  └──────────────┬────────────────┬──────────────┘
                                 │                │
            ┌────────────────────▼──┐          ┌──▼───────────────────┐
            │ PostgreSQL 16 DB      │          │ Redis Broker/Cache   │
            │ (Users, Stocks, SDUI) │          └──────────┬───────────┘
            └───────────────────────┘                     │
                                               ┌──────────▼───────────┐
                                               │ Celery Worker Pool   │
                                               │ (Email & Push Tasks) │
                                               └──────────────────────┘
```

---

## Features & Endpoints

- **`/api/v1/auth`**: OAuth2 Password hashing (Bcrypt) & JWT Access tokens.
- **`/api/v1/stocks`**: Stocks listing, query search, and multi-symbol comparison.
- **`/api/v1/sdui/schemas`**: SDUI JSON Layout Schema persistence and active layout retrieval.
- **`/api/v1/audit`**: Security audit logs.
- **`/api/v1/notifications`**: Triggers Celery background tasks (`send_email_task`, `send_push_notification_task`).

---

## Quick Start (Docker Compose)

```bash
docker compose up --build
```

- Swagger OpenAPI Documentation: `http://localhost:8000/docs`
- Health Probe: `http://localhost:8000/health`

----------------------------------------------------------------------

# Implementation Plan - FastAPI + PostgreSQL + Celery Backend & Next.js SDUI Admin Builder

This document outlines the architecture, technology stack recommendations, database schemas, background workers, and implementation steps for building the **FastAPI Financial Backend (`api/fastapi`)** with **PostgreSQL** and **Celery**, as well as adding a visual **SDUI Schema Generator & Admin Page** to the Next.js SSR Financial site.

---

## Recommended Technology Stack & Architecture

| Layer / Concern | Technology | Purpose / Justification |
| :--- | :--- | :--- |
| **API Framework** | **FastAPI (Python 3.11+)** | Asynchronous, ultra-high performance framework with Pydantic v2 auto-validation & OpenAPI/Swagger docs. |
| **Database & ORM** | **PostgreSQL + SQLAlchemy 2.0 (Async) + Alembic** | Enterprise relational database for financial audit logs, stock watchlists, users, and SDUI schemas. |
| **Task Queue & Broker** | **Celery + Redis** | Distributed background job processing for sending template emails and triggering push notifications. |
| **Caching Layer** | **Redis (asyncio)** | Sub-millisecond stock ticker caching and Celery result backend. |
| **Authentication** | **OAuth2 + JWT (`python-jose`, `passlib[bcrypt]`)** | Secure token-based auth for Next.js SSR and React Native mobile clients. |
| **SDUI Admin Studio** | **Next.js App Router (`/admin/sdui-builder`)** | Drag-and-drop / Form-based visual SDUI layout generator for dynamically creating stock cards & lists. |
| **Containerization** | **Docker Compose** | Orchestrates FastAPI Server, Celery Worker, PostgreSQL 16, and Redis 7.2. |

---

## User Review Required

> [!IMPORTANT]
> - **FastAPI Port**: Runs on `http://localhost:8000`. Interactive docs rendered at `http://localhost:8000/docs`.
> - **SDUI Admin Studio Path**: Located at `frontend/react/nextApp/src/app/admin/sdui-builder/page.tsx` on `http://localhost:3000/admin/sdui-builder`.
> - **Zero-Setup Execution**: A multi-container `docker-compose.yml` will be provided for `api/fastapi` to launch FastAPI, PostgreSQL, Redis, and Celery Workers together.

---

## Open Questions

> [!NOTE]
> 1. **Push Notification Gateway**: Should Celery push workers log push payloads to console or integrate Expo Server SDK (`exponent-server-sdk-python`)? *(Plan defaults to Expo Server SDK wrapper with console fallback log)*.
> 2. **Postgres Connection**: Local Docker PostgreSQL vs Remote Cloud Postgres (AWS RDS / Supabase)? *(Plan defaults to local Docker PostgreSQL with environment variable overrides)*.

---

## Detailed Directory & File Blueprint

### 1. FastAPI Financial Backend (`api/fastapi/`)

```
api/fastapi/
├── app/
│   ├── main.py                        # FastAPI entry point, CORS, Middlewares, OpenAPI metadata
│   ├── config.py                      # Pydantic BaseSettings for env vars (POSTGRES_URI, REDIS_URI, JWT_SECRET)
│   ├── database.py                    # Async SQLAlchemy 2.0 engine & SessionLocal factory
│   ├── models/                        # SQLAlchemy Database Models
│   │   ├── user.py                    # User account model
│   │   ├── stock.py                   # Stock ticker & market metrics model
│   │   ├── audit_log.py               # Security audit log model
│   │   └── sdui_schema.py             # Stored SDUI JSON layout schema model
│   ├── schemas/                       # Pydantic v2 Models (DTOs)
│   │   ├── user.py
│   │   ├── stock.py
│   │   ├── audit_log.py
│   │   └── sdui.py                    # SDUI Node & Component JSON validators
│   ├── api/                           # API Route Handlers
│   │   ├── v1/
│   │   │   ├── auth.py                # Login, Register, Token refresh
│   │   │   ├── stocks.py              # Search stocks, Stock comparison matrix
│   │   │   ├── audit.py               # Query audit logs with IP & timestamp filters
│   │   │   ├── sdui.py                # CRUD endpoints for SDUI schemas (/api/v1/sdui/schemas)
│   │   │   └── notifications.py       # Trigger Async Celery Emails & Push Notifications
│   ├── workers/                       # Celery Background Workers
│   │   ├── celery_app.py              # Celery instance configuration with Redis broker
│   │   └── tasks.py                   # Async tasks: send_email_task, send_push_notification_task
│   └── middleware/
│       └── audit_middleware.py        # Automatic request audit logger middleware
├── alembic/                           # Database Migration Scripts
├── docker-compose.yml                 # FastAPI, Celery, Postgres, Redis stack
├── Dockerfile
├── requirements.txt
└── README.md
```

### 2. Next.js SDUI Admin Studio (`frontend/react/nextApp/`)

```
frontend/react/nextApp/
├── src/
│   ├── app/
│   │   └── admin/
│   │       └── sdui-builder/
│   │           └── page.tsx           # Visual SDUI Layout Generator & Schema Editor Page
│   └── components/
│       ├── SduiBuilderForm.tsx        # Interactive Form to add Stock Cards, Metrics, Lists
│       └── SduiLivePreview.tsx        # Live rendering preview of generated SDUI JSON schema
```

---

## Data Flow & SDUI Admin Generator Lifecycle

```mermaid
sequenceDiagram
    autonumber
    actor Admin as 👨‍💼 Admin User
    participant Studio as 🖥️ Next.js SDUI Studio (/admin/sdui-builder)
    participant FastAPI as ⚡ FastAPI Backend (Port 8000)
    participant Postgres as 🐘 PostgreSQL Database
    participant MobileApp as 📱 React Native SDUI App

    Admin->>Studio: Open SDUI Layout Builder
    Studio->>Admin: Render Card & List Generator Form
    Admin->>Studio: Add Stock Card (Symbol: "NVDA", Price: $721, Push Action)
    Admin->>Studio: Click "Publish SDUI Schema"
    Studio->>FastAPI: POST /api/v1/sdui/schemas (Schema JSON)
    FastAPI->>Postgres: Save Schema Record (version: 2.5.0)
    FastAPI-->>Studio: HTTP 201 Created (Schema Saved)
    
    Note over MobileApp, FastAPI: Mobile App dynamically loads newly published layout
    MobileApp->>FastAPI: GET /api/v1/sdui/schemas/active
    FastAPI->>Postgres: Fetch Active SDUI Layout
    Postgres-->>FastAPI: Return JSON Schema
    FastAPI-->>MobileApp: HTTP 200 OK (New Layout Schema)
    MobileApp->>MobileApp: SduiRenderer parses & displays new Stock Cards!
```

---

## Validated Implementation Steps

1. **Scaffold FastAPI Environment (`api/fastapi`)**:
   - Create `requirements.txt`, `config.py`, `database.py`, and `docker-compose.yml` (PostgreSQL 16 + Redis + Celery Worker).
2. **SQLAlchemy Models & Pydantic Schemas**:
   - Define database models: `User`, `Stock`, `AuditLog`, `SduiSchema`.
   - Build Pydantic schemas for request validation & SDUI nodes.
3. **Celery Workers & Tasks**:
   - Configure `celery_app.py` with Redis broker.
   - Implement `send_email_task` (HTML template email) and `send_push_notification_task`.
4. **FastAPI Endpoints**:
   - Auth endpoints (`/api/v1/auth`).
   - Stock search & comparison endpoints (`/api/v1/stocks`).
   - SDUI schema CRUD endpoints (`/api/v1/sdui/schemas`).
   - Audit log query endpoint (`/api/v1/audit`).
5. **Next.js SDUI Admin Studio**:
   - Build `/admin/sdui-builder` in `nextApp`.
   - Add card generator, list generator, live JSON preview, and backend API save action.
6. **Documentation & Verification**:
   - Create architectural docs with sequence diagrams (`docs/fastapi_sdui_architecture.md`).
   - Verify Python type checks & Next.js build.

---

## Verification Plan

### Automated Checks
- Python Syntax & Type Checking: Run `flake8` or `mypy` / Python compile check on `api/fastapi`.
- Next.js Build: Verify Next.js compilation of the new SDUI Admin page.

### Manual Verification
- Test FastAPI endpoints via Swagger UI (`http://localhost:8000/docs`).
- Test SDUI schema creation via Next.js Admin Studio (`http://localhost:3000/admin/sdui-builder`).
- Test Celery background tasks (Email & Push Notifications).


-------------------------------------------

# Complete Walkthrough - All Frontend & Backend Architectures

We have implemented all frontend, admin studio, and backend architectures across the codebase:

1. **React Microfrontend E-Commerce Suite** (`frontend/react/microfrontendapp`)
2. **Next.js SSR Financial Portal & SDUI Admin Studio** (`frontend/react/nextApp`)
3. **React Native Server-Driven UI (SDUI) Financial Mobile App** (`frontend/reactnative/sduiApp`)
4. **NestJS + MongoDB + BullMQ Backend API** (`api/nodejs`)
5. **FastAPI + PostgreSQL + Celery Backend API** (`api/fastapi`)

---

## 1. FastAPI + PostgreSQL + Celery Financial API (`api/fastapi`)

Built using **FastAPI (Python 3.11+)**, **PostgreSQL (Async SQLAlchemy 2.0)**, **Celery**, and **Redis**.

### Services & Endpoint Modules
- **Authentication (`/api/v1/auth`)**: OAuth2 Password Flow, Bcrypt hashing, and JWT bearer tokens (`app/api/v1/auth.py`).
- **Stocks Market (`/api/v1/stocks`)**: Stock search queries and multi-symbol comparison matrix (`app/api/v1/stocks.py`).
- **SDUI Schema Engine (`/api/v1/sdui/schemas`)**: Active layout schema retrieval (`GET /schemas/active`) and schema publication (`POST /schemas`) (`app/api/v1/sdui.py`).
- **Security Audit Logs (`/api/v1/audit`)**: Audit entry tracking with timestamp and status filters (`app/api/v1/audit.py`).
- **Celery Task Triggers (`/api/v1/notifications`)**: Async dispatching for email templates (`send_email_task`) and mobile push alerts (`send_push_notification_task`) (`app/api/v1/notifications.py` & `app/workers/tasks.py`).
- **Docker Compose Stack (`docker-compose.yml`)**: Single-command startup launching FastAPI, Celery Worker, PostgreSQL 16, and Redis 7.2.

---

## 2. Next.js SDUI Admin Studio Builder (`frontend/react/nextApp`)

Added an Admin SDUI Studio builder route at **`/admin/sdui-builder`**:
- **Form Generator (`SduiBuilderForm.tsx`)**: Allows admins to add/delete Stock Cards, configure metrics, set action handlers (Push Alert / Celery Email), and set page layout metadata.
- **Live Preview (`SduiLivePreview.tsx`)**: Renders a live mobile device mockup of the generated SDUI schema alongside a raw JSON inspector view.
- **One-Click Publish**: Publishes the compiled SDUI layout directly to the FastAPI server at `http://localhost:8000/api/v1/sdui/schemas`.
- [page.tsx](file:///Users/siteshjha/Desktop/projects/github/algo-practice/frontend/react/nextApp/src/app/admin/sdui-builder/page.tsx) & [SduiBuilderForm.tsx](file:///Users/siteshjha/Desktop/projects/github/algo-practice/frontend/react/nextApp/src/components/SduiBuilderForm.tsx).

---

## 3. NestJS + MongoDB + BullMQ Backend API (`api/nodejs`)

- **Modules**: `AuthModule`, `ProductsModule`, `CartModule`, `OrdersModule`, `QueueModule`, `HealthModule`.
- **Async Queue Checkout**: `POST /api/orders/checkout` returns `202 Accepted` and offloads stock reservation to BullMQ workers.

---

## 4. React Native SDUI Mobile App (`frontend/reactnative/sduiApp`)

- **SDUI Engine (`SduiRenderer.tsx`)**: Parses dynamic server JSON schema nodes into native mobile components.
- **Push & In-App Alerts (`notificationService.ts`)**: Real-time alert toasts.

---

## 5. React Microfrontend E-Commerce Suite (`frontend/react/microfrontendapp`)

- **Container Host (Port 3000)**: Webpack Module Federation shell.
- **Remotes**: Auth MFE (3001), Products & Compare MFE (3002), Cart MFE (3003).

---

## Execution Commands

### Running FastAPI + Celery Stack:
```bash
cd api/fastapi
docker compose up --build
# Swagger UI available at: http://localhost:8000/docs
```

### Running Next.js SSR Financial Site & SDUI Admin Studio:
```bash
cd frontend/react/nextApp
npm run dev
# Admin Studio available at: http://localhost:3000/admin/sdui-builder
```

### Running NestJS Backend API:
```bash
cd api/nodejs
docker compose up --build
# Swagger UI available at: http://localhost:4000/api/docs
```

