# Distributed Notification System Platform

A production-grade, multi-channel notification platform built with **NestJS**, **Next.js 14**, **RabbitMQ**, and **Prisma ORM**, designed around the architectural specifications of the [SystemCraft Notification System High-Level Design (HLD)](https://systemcraft.in/hld/NotificationSystem/).

---

## 🏛️ Architecture Overview

The system decouples *"something happened"* from *"tell the user"* through an event-driven AMQP message bus and an **Air Traffic Control (ATC)** routing layer.

```mermaid
flowchart TD
    Client["Internal Service / Product Team"] -->|POST /v1/notifications| API["NestJS Notification API"]
    API -->|1. Idempotency & Outbox Store| DB[("Relational DB (Prisma - SQLite / Postgres)")]
    API -->|2. Publish to AMQP Exchange| EX["RabbitMQ: notifications.exchange (Topic)"]
    
    EX -->|Routing: notification.requested| ROUTER["Router (Air Traffic Control)"]
    ROUTER -->|Query Preferences & Caps| PREFS["Preference & ATC Service"]
    
    ROUTER -->|Quiet Hours Check| DELAY["Delayed Queue (TTL / Redis ZSET)"]
    
    ROUTER -->|Route: push.*| QP["push.transactional & push.marketing"]
    ROUTER -->|Route: email.*| QE["email.transactional & email.marketing"]
    ROUTER -->|Route: sms.*| QS["sms.transactional & sms.marketing"]
    ROUTER -->|Route: inapp| QI["inapp.queue"]
    
    QP --> WP["Push Worker (APNs / FCM)"]
    QE --> WE["Email Worker (SES)"]
    QS --> WS["SMS Worker (Twilio)"]
    QI --> WI["In-App Worker"]
    
    WI --> WSG["WebSocket Gateway (/v1/users/:id/stream)"]
    WSG -->|Live Socket Frame| FRONTEND["Next.js Real-time Client"]
    
    WP -.Transient Failure (5xx / 429).-> RETRY["RabbitMQ notifications.retry (TTL + Backoff)"]
    WE -.Transient Failure.-> RETRY
    WS -.Transient Failure.-> RETRY
    RETRY -.Expiry Back to Exchange.-> EX
    
    WP -.Permanent Failure (Bad Token / Max Retries).-> DLQ["RabbitMQ notifications.dlq (DLX)"]
    WE -.Permanent Failure.-> DLQ
    WS -.Permanent Failure.-> DLQ
    
    WP -->|Record Attempt| ATTEMPTS[("Delivery Attempts Audit")]
    WE -->|Record Attempt| ATTEMPTS
    WS -->|Record Attempt| ATTEMPTS
    WI -->|Record Attempt| ATTEMPTS
```

---

## 🚀 Key Features & Deep Dives (from SystemCraft HLD)

1. **RabbitMQ Topic Exchange & Priority Queues (Deep Dive 3)**:
   - Topic Exchange `notifications.exchange` with dedicated lanes:
     - `push.transactional.queue` & `push.marketing.queue`
     - `email.transactional.queue` & `email.marketing.queue`
     - `sms.transactional.queue` & `sms.marketing.queue`
     - `inapp.queue`
   - High-priority security and transactional notifications bypass marketing queues and rate-limits.

2. **Exponential Backoff & Dead Letter Exchange (FR-3 & Deep Dive 3)**:
   - Transient failures (e.g. 503 gateway unavailable or 429 throttle) route to `notifications.retry.queue` with message TTL and dead-letter return to the exchange.
   - Permanent failures (e.g. 400 bad device token or 3 exhausted retries) are routed to `notifications.dlq` via direct dead-letter exchange `notifications.dlx`.
   - DLQ Reconciler Console allows ops to inspect error stacks and replay messages with a single click.

3. **Air Traffic Control (ATC) Layer (Deep Dive 4)**:
   - **24-hour Deduplication**: exact `dedupKey` matches within 24 hours are suppressed.
   - **Category Permissions**: Marketing opt-outs drop promotional messages, while transactional/security notifications always punch through.
   - **Daily Frequency Capping**: Limits marketing messages per user (default 5/day).

4. **Quiet Hours Timezone Deferral (Deep Dive 5)**:
   - Evaluates recipient local timezone (e.g. Asia/Kolkata, America/New_York) and quiet windows (e.g. 22:00 to 08:00).
   - Non-urgent notifications within quiet hours are suppressed or deferred; urgent OTPs bypass.

5. **Real-Time In-App WebSocket Stream (Deep Dive 7)**:
   - Socket.io gateway for live notification frames.
   - Unread badge counter, persistent inbox storage, and read receipts (`POST /v1/users/:id/inbox/:id/read`).

6. **Interactive Multi-Device Simulator (Next.js 14)**:
   - **Smartphone Push Screen**: Visualizes floating iOS / Android banners with real-time audio/vibration simulation and collapse IDs.
   - **In-App Notification Center**: Bell icon with live badge counter and inbox drawer.
   - **Webmail Client**: Responsive HTML email rendering.
   - **SMS Chat**: Mobile text thread with GSM segment calculations.

---

## 📦 Directory Structure

```
├── docker-compose.yml       # Multi-container orchestration (RabbitMQ, Postgres, Redis, Backend, Frontend)
├── backend/                 # NestJS Application
│   ├── prisma/              # Prisma schema and database migrations
│   ├── src/
│   │   ├── prisma/          # PrismaService & PrismaModule
│   │   ├── common/          # Shared enums and types
│   │   ├── rabbitmq/        # AMQP broker manager, topic exchanges, DLX, retry queue
│   │   ├── notifications/   # API controller, outbox pattern, idempotency guard
│   │   ├── router/          # ATC router, fan-out logic, frequency cap, quiet hours
│   │   ├── workers/         # Specialized Push, Email, SMS, In-App consumers
│   │   ├── providers/       # Mock APNs/FCM, SES, Twilio adapters with fault injection
│   │   ├── preferences/     # User preferences & device token registry
│   │   ├── templates/       # Handlebars engine with pre-seeded templates
│   │   ├── realtime/        # WebSocket Gateway & in-app inbox
│   │   └── dlq/             # Dead Letter Queue inspector and replay service
└── frontend/                # Next.js 14 Application (Tailwind CSS, Lucide, Socket.io)
    └── src/
        ├── app/             # App Router pages & layout
        └── components/      # Architecture Visualizer, Dispatch Studio, Device Simulator, DLQ Console
```

---

## 🛠️ Quickstart Guide

### Option 1: Run with Docker Compose (Full Stack)

To run the complete system with RabbitMQ Management UI, Postgres, Redis, NestJS backend, and Next.js frontend:

```bash
docker-compose up --build
```

- **Frontend Studio**: [http://localhost:3000](http://localhost:3000)
- **Backend API**: [http://localhost:3001](http://localhost:3001)
- **RabbitMQ Management Console**: [http://localhost:15672](http://localhost:15672) (guest / guest)

---

### Option 2: Run Locally in Development Mode

#### 1. Start the NestJS Backend
```bash
cd backend
npm install
npm run start:dev
```
The backend automatically connects to RabbitMQ at `amqp://guest:guest@localhost:5672`. If RabbitMQ is not running yet, it seamlessly runs with its built-in AMQP Engine with full topic exchange and DLQ support!

#### 2. Start the Next.js Frontend
```bash
cd frontend
npm install
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) to view the interactive studio.

---

## 🔌 API Endpoints Reference

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/v1/notifications` | Send notification (`Idempotency-Key` header supported) |
| `GET` | `/v1/notifications/:id` | Get status and per-provider delivery attempts |
| `GET` | `/v1/notifications` | List notifications with filter queries |
| `GET` | `/v1/rabbitmq/status` | Real-time queue depths, consumer counts, broker mode |
| `GET` | `/v1/rabbitmq/topology` | AMQP Exchange bindings and routing topology |
| `GET` | `/v1/users/:id/preferences` | Retrieve user preferences and quiet hours |
| `PUT` | `/v1/users/:id/preferences` | Update channel opt-ins and frequency caps |
| `GET` | `/v1/users/:id/inbox` | Get persistent in-app notifications |
| `POST` | `/v1/users/:id/inbox/:msgId/read` | Mark in-app message as read |
| `GET` | `/v1/dlq` | List messages in Dead Letter Queue |
| `POST` | `/v1/dlq/:id/replay` | Replay dead-lettered message back into RabbitMQ |
| `WS` | `/stream` | Real-time WebSocket connection for live in-app notifications |
