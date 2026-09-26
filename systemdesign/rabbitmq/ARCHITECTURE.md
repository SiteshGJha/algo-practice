# Detailed Architecture & System Design Document: Distributed Notification System

Based on the [SystemCraft Notification System High-Level Design (HLD)](https://systemcraft.in/hld/NotificationSystem/), this document describes the complete architecture, data models, message routing topologies, resilience patterns, and failure recovery protocols of the Notification Platform implemented using **NestJS**, **Next.js 14**, **RabbitMQ**, and **Prisma ORM**.

---

## Table of Contents
1. [System Overview & Design Goals](#1-system-overview--design-goals)
2. [End-to-End High-Level Architecture](#2-end-to-end-high-level-architecture)
3. [Component Breakdown](#3-component-breakdown)
4. [RabbitMQ AMQP Topology & Message Flow](#4-rabbitmq-amqp-topology--message-flow)
5. [Air Traffic Control (ATC) Layer](#5-air-traffic-control-atc-layer)
6. [Quiet Hours & Local Timezone Deferral](#6-quiet-hours--local-timezone-deferral)
7. [Resilience, Retry Queues & Dead Letter Exchange](#7-resilience-retry-queues--dead-letter-exchange)
8. [Multi-Channel Provider Adapters](#8-multi-channel-provider-adapters)
9. [Real-Time In-App WebSocket Gateway & Presence](#9-real-time-in-app-websocket-gateway--presence)
10. [Data Architecture & Prisma Models](#10-data-architecture--prisma-models)
11. [Swagger OpenAPI Integration](#11-swagger-openapi-integration)
12. [Scale & Operational Characteristics](#12-scale--operational-characteristics)

---

## 1. System Overview & Design Goals

The platform decouples internal product services (*"something happened"*, e.g., order placed, OTP requested, shipment dispatched) from the downstream transmission to users across mobile push, email, SMS, and in-app feeds (*"tell the user"*).

### Core Requirements
- **Multi-Channel Fan-out**: Send notifications through **Push (APNs/FCM)**, **Email (SES)**, **SMS (Twilio)**, and **In-App (WebSocket)**.
- **Preference-Aware (ATC)**: Respect per-user channel opt-ins, category opt-outs (Marketing vs Transactional), quiet hours, and frequency caps.
- **Delivery Reliability**: Guaranteed at-least-once delivery with exponential backoff retries for transient outages and a Dead Letter Queue (DLQ) for permanent failures.
- **Latency SLAs**:
  - Transactional (OTP, Security): P95 < 5s.
  - Marketing (Promo, Discounts): P95 < 5m.
- **Observability**: Per-attempt audit log, provider receipts, and error traces.

---

## 2. End-to-End High-Level Architecture

```mermaid
flowchart TD
    subgraph Clients["Intake & Client Surfaces"]
        Service["Internal Product Services<br/>(Order, Auth, Billing)"]
        WebClient["Next.js Web / Mobile Client"]
    end

    subgraph API_Layer["NestJS Intake API (Port 3001)"]
        NotifAPI["POST /v1/notifications"]
        IdemGuard["Idempotency Cache (24h)"]
        Outbox["Outbox Persistence (Prisma)"]
    end

    subgraph Broker["RabbitMQ Messaging Backbone (Port 5672)"]
        Exchange["Topic Exchange: notifications.exchange"]
        RouterQ["Queue: notifications.router.queue<br/>(Key: notification.requested)"]
        
        subgraph Channel_Queues["Priority Channel Lanes"]
            PushTxn["push.transactional.queue"]
            PushMkt["push.marketing.queue"]
            EmailTxn["email.transactional.queue"]
            EmailMkt["email.marketing.queue"]
            SmsTxn["sms.transactional.queue"]
            SmsMkt["sms.marketing.queue"]
            InAppQ["inapp.queue"]
        end
        
        RetryQ["Queue: notifications.retry.queue<br/>(x-dead-letter-exchange: notifications.exchange)"]
        DLX["Direct Exchange: notifications.dlx"]
        DLQ["Queue: notifications.dlq"]
    end

    subgraph Routing["Routing & Policy Core"]
        Router["Air Traffic Control (ATC) Router"]
        PrefSvc["Preference Service"]
        TmplSvc["Template Engine (Handlebars)"]
    end

    subgraph Workers["Channel Consumers & Providers"]
        WP["Push Worker"] --> FCM["APNs / FCM Gateway"]
        WE["Email Worker"] --> SES["AWS SES / SMTP"]
        WS["SMS Worker"] --> TW["Twilio Aggregator"]
        WI["In-App Worker"] --> WSG["WebSocket Gateway (/stream)"]
    end

    subgraph Storage["Storage Layer"]
        DB[("Database (Prisma / SQLite / Postgres)")]
    end

    Service -->|POST /v1/notifications| NotifAPI
    NotifAPI --> IdemGuard
    NotifAPI --> Outbox
    Outbox --> DB
    NotifAPI -->|Publish| Exchange
    Exchange -->|Route: notification.requested| RouterQ
    RouterQ --> Router
    Router --> PrefSvc
    PrefSvc --> DB
    Router --> TmplSvc
    
    Router -->|Fan-out push.*| PushTxn & PushMkt
    Router -->|Fan-out email.*| EmailTxn & EmailMkt
    Router -->|Fan-out sms.*| SmsTxn & SmsMkt
    Router -->|Fan-out inapp| InAppQ
    
    PushTxn & PushMkt --> WP
    EmailTxn & EmailMkt --> WE
    SmsTxn & SmsMkt --> WS
    InAppQ --> WI
    
    WSG -.->|Socket.io Event| WebClient
    
    WP & WE & WS -.Transient Error (5xx/429).-> RetryQ
    RetryQ -.TTL Expired.-> Exchange
    WP & WE & WS -.Permanent Error (400/Exhausted).-> DLX
    DLX --> DLQ
    
    WP & WE & WS & WI -->|Record Attempt| DB
```

---

## 3. Component Breakdown

### 3.1 Intake API Layer (`src/notifications/`)
- Entry point for all product teams.
- **Idempotency Check**: Client passes `Idempotency-Key: <uuid>`. Requests within 24 hours return the cached receipt immediately with zero re-processing.
- **Deduplication Check**: Validates `dedupKey` against notifications created in the last 24 hours. Exact duplicates are recorded as `SUPPRESSED` without hitting the broker.
- **Outbox Persistence**: Inserts the notification intent into the database with initial state `ACCEPTED`.
- **AMQP Publication**: Emits event to `notifications.exchange` with routing key `notification.requested`.

### 3.2 Air Traffic Control (ATC) Router (`src/router/`)
Consumes from `notifications.router.queue` and acts as the central policy decision point:
1. **Category Permission**: Validates whether the user has opted out of marketing. Transactional and Security messages always bypass.
2. **Frequency Capping**: Checks daily marketing counters (e.g. max 5 marketing messages per user per day).
3. **Quiet Hours Evaluation**: Converts recipient's local timezone (e.g., `Asia/Kolkata`) to current local time. If non-urgent and within quiet window (e.g., 22:00 - 08:00), suppresses or defers.
4. **Channel Selection**: Strips out channels disabled in user preferences.
5. **Priority Fan-Out**: Emits messages to channel-specific priority queues (`*.transactional` vs `*.marketing`).

---

## 4. RabbitMQ AMQP Topology & Message Flow

The broker implements topic routing, priority lanes, and dead-letter return channels:

```
                  ┌──────────────────────────────────────────────┐
                  │ notifications.exchange (Type: topic, durable)│
                  └──────────────────────┬───────────────────────┘
                                         │
        ┌───────────────────┬────────────┴───────┬────────────────────┐
        │ notification.requested                │ inapp              │ push.transactional
        ▼                                        ▼                    ▼
┌────────────────────────────┐        ┌─────────────────────┐ ┌───────────────────────┐
│ notifications.router.queue │        │     inapp.queue     │ │ push.transactional.q  │
└────────────────────────────┘        └─────────────────────┘ └───────────────────────┘
                                                                      │
                                         ┌────────────────────────────┘
                                         ▼
                            ┌────────────────────────┐
                            │ Transient Failure (5xx)│
                            └────────────┬───────────┘
                                         ▼
                 ┌─────────────────────────────────────────────────┐
                 │ notifications.retry.queue                       │
                 │ x-dead-letter-exchange: notifications.exchange  │
                 │ message-ttl: delayMs (exponential backoff)      │
                 └───────────────────────┬─────────────────────────┘
                                         │ TTL Expiration
                                         ▼
                  Re-enters notifications.exchange with original key!
```

### Queue Definitions & Specifications

| Queue Name | Bound Routing Key | Exchange | Purpose |
|---|---|---|---|
| `notifications.router.queue` | `notification.requested` | `notifications.exchange` | Ingestion & ATC policy evaluation |
| `push.transactional.queue` | `push.transactional` | `notifications.exchange` | High-priority mobile pushes (OTP, security) |
| `push.marketing.queue` | `push.marketing` | `notifications.exchange` | Promotional push notifications |
| `email.transactional.queue` | `email.transactional` | `notifications.exchange` | Receipts, order updates, invoices |
| `email.marketing.queue` | `email.marketing` | `notifications.exchange` | Newsletters, sales campaigns |
| `sms.transactional.queue` | `sms.transactional` | `notifications.exchange` | 2FA/OTP SMS verification |
| `sms.marketing.queue` | `sms.marketing` | `notifications.exchange` | Promotional SMS |
| `inapp.queue` | `inapp` | `notifications.exchange` | Live WebSocket & inbox persistence |
| `notifications.retry.queue` | *(Direct publish)* | - | Delayed backoff queue with DLX back to exchange |
| `notifications.dlq` | `notifications.dlq` | `notifications.dlx` | Unrecoverable failures & exhausted retries |

---

## 5. Air Traffic Control (ATC) Layer

The ATC layer prevents member fatigue and guarantees compliance:

```mermaid
flowchart TD
    Req["Incoming Notification Event"] --> CatCheck{"Category Check"}
    
    CatCheck -->|TRANSACTIONAL / SECURITY| Bypass["Bypass Fatigue Controls"]
    CatCheck -->|MARKETING / SOCIAL| PrefOpt{"User Opted-in?"}
    
    PrefOpt -->|No| SuppressOpt["SUPPRESSED: User Opted Out"]
    PrefOpt -->|Yes| FreqCap{"Frequency Cap Exceeded?<br/>(e.g., > 5/day)"}
    
    FreqCap -->|Yes| SuppressCap["SUPPRESSED: Frequency Cap Reached"]
    FreqCap -->|No| QuietHour{"In Quiet Hours?<br/>(User Timezone)"}
    
    QuietHour -->|Yes| DeferQuiet["DEFERRED / SUPPRESSED until Quiet End"]
    QuietHour -->|No| FilterCh["Filter Allowed Channels"]
    
    Bypass --> FilterCh
    FilterCh --> Fanout["Fan-out to Active Channel Queues"]
```

---

## 6. Quiet Hours & Local Timezone Deferral

Users configure quiet hours in their local timezone (e.g., `22:00` to `08:00` in `Asia/Kolkata` or `America/New_York`):
1. The server obtains the recipient's timezone from `UserPreference`.
2. Computes the recipient's local time:
   ```typescript
   const timeString = now.toLocaleTimeString('en-US', {
     timeZone: timezone,
     hour12: false,
     hour: '2-digit',
     minute: '2-digit',
   });
   ```
3. Handles midnight boundary conditions (`start > end`, e.g., 22:00 to 08:00).
4. If active, non-urgent notifications are deferred or suppressed; security notifications bypass quiet hours.

---

## 7. Resilience, Retry Queues & Dead Letter Exchange

### 7.1 The Outbox Pattern
Every notification is persisted in the database with status `ACCEPTED` before publication to the message broker. If RabbitMQ is momentarily down or reconnecting, the notification intent is never lost.

### 7.2 Exponential Backoff Retry Pattern
```
Attempt 1 -> Failed (503/429) -> Retry Queue (TTL: 2000ms)  -> Exchange
Attempt 2 -> Failed (503/429) -> Retry Queue (TTL: 4000ms)  -> Exchange
Attempt 3 -> Failed (503/429) -> Retry Queue (TTL: 8000ms)  -> Exchange
Attempt 4 -> Exhausted (Max 3) -> Dead Letter Queue (DLQ)
```

### 7.3 Dead Letter Queue (DLQ) Management
The platform provides a dedicated DLQ reconciler:
- **Inspection**: View error stack trace, failure timestamp, attempt counts, and payload.
- **Single-Click Replay**: Re-publishes the message back into its origin exchange lane.
- **Purge**: Clears resolved or invalid messages.

---

## 8. Multi-Channel Provider Adapters

Specialized adapters insulate the system from provider-specific protocols:

- **Push Adapter (APNs / FCM)**:
  - Supports `apns-collapse-id` / `collapse_key` matching the `notificationId` so retried banners replace rather than stack on the lock screen.
  - Automatically revokes bad device tokens upon receiving `400 BadDeviceToken`.
- **Email Adapter (AWS SES)**:
  - Renders responsive HTML and plain-text fallback templates.
  - Generates SES Message IDs for delivery tracking.
- **SMS Adapter (Twilio)**:
  - Calculates GSM 160-character message segments.
  - Tracks carrier delivery receipts.
- **In-App Adapter**:
  - Delivers live JSON frames over WebSocket to online users.
  - Stores unread notifications in persistent database inbox.

---

## 9. Real-Time In-App WebSocket Gateway & Presence

- **Endpoint**: `ws://localhost:3001/stream` (Socket.io)
- **Handshake**: Client connects with `userId` query parameter (`ws://localhost:3001?userId=u_1293847`).
- **Presence Tracking**: In-memory `Map<userId, Set<socketId>>` maintains live socket bindings.
- **Live Dispatch**: When an in-app message is processed:
  ```json
  {
    "type": "in_app",
    "id": "msg_uuid",
    "notificationId": "n_7a3f2e91",
    "title": "Your Order #ORD-9921 Has Shipped! 📦",
    "body": "Great news! Your package is on the way via BlueDart Express.",
    "category": "TRANSACTIONAL",
    "priority": "HIGH",
    "at": "2026-09-16T05:40:00.000Z"
  }
  ```
- **Offline Inbox Fallback**: When users are offline, messages are stored in the database. When the client reconnects, it retrieves unread messages via `GET /v1/users/:id/inbox`.

---

## 10. Data Architecture & Prisma Models

The database layer uses **Prisma ORM** with SQLite (`dev.db`) for immediate local operation and PostgreSQL for containerized deployments.

```prisma
model Notification {
  id             String    @id
  userId         String
  channels       String    // JSON array of ChannelType strings
  templateId     String
  category       String    @default("TRANSACTIONAL")
  priority       String    @default("NORMAL")
  status         String    @default("PENDING")
  dedupKey       String?
  variables      String?   // JSON string
  deeplink       String?
  suppressReason String?
  createdAt      DateTime  @default(now())
  dispatchedAt   DateTime?
  deliveredAt    DateTime?

  @@index([userId, createdAt])
  @@index([dedupKey])
  @@index([status])
}

model DeliveryAttempt {
  id               String   @id
  notificationId   String
  channel          String
  provider         String
  status           String
  providerResponse String?
  receipt          String?
  attemptNumber    Int      @default(1)
  error            String?
  createdAt        DateTime @default(now())

  @@index([notificationId])
}

model UserPreference {
  userId                 String   @id
  pushEnabled            Boolean  @default(true)
  emailEnabled           Boolean  @default(true)
  smsEnabled             Boolean  @default(true)
  inAppEnabled           Boolean  @default(true)
  marketingEnabled       Boolean  @default(true)
  transactionalEnabled   Boolean  @default(true)
  securityEnabled        Boolean  @default(true)
  quietHoursStart        String   @default("22:00")
  quietHoursEnd          String   @default("08:00")
  timezone               String   @default("Asia/Kolkata")
  locale                 String   @default("en-US")
  frequencyCapMarketing  Int      @default(5)
  updatedAt              DateTime @updatedAt
}

model DeviceToken {
  id        String   @id
  userId    String
  deviceId  String
  platform  String   // IOS, ANDROID, WEB
  pushToken String
  isActive  Boolean  @default(true)
  updatedAt DateTime @updatedAt

  @@index([userId])
}

model Template {
  id            String   @id
  version       Int      @default(1)
  category      String
  titleTemplate String
  bodyTemplate  String
  htmlTemplate  String?
  locale        String   @default("en")
  createdAt     DateTime @default(now())
}

model InAppMessage {
  id             String   @id
  userId         String
  notificationId String
  title          String
  body           String
  category       String
  priority       String
  data           String?  // JSON string
  read           Boolean  @default(false)
  createdAt      DateTime @default(now())

  @@index([userId])
}
```

---

## 11. Swagger OpenAPI Integration

The backend exposes interactive Swagger documentation at:
**`http://localhost:3001/api`**

### Tagged Endpoints
- **`Notifications`**:
  - `POST /v1/notifications`: Send notification (`Idempotency-Key` header supported).
  - `GET /v1/notifications/:id`: Get notification status and delivery attempt traces.
  - `GET /v1/notifications`: List notifications with filter queries.
  - `POST /v1/campaigns`: Batch segment broadcast.
  - `GET /v1/analytics/metrics`: Delivery rates and throughput stats.
- **`RabbitMQ`**:
  - `GET /v1/rabbitmq/status`: Live queue message counts and broker health.
  - `GET /v1/rabbitmq/topology`: Exchange and queue bindings specification.
- **`Users`**:
  - `GET /v1/users/:id/preferences`: Get user opt-ins and quiet hours.
  - `PUT /v1/users/:id/preferences`: Update preferences.
  - `GET /v1/users/:id/devices`: List registered push devices.
  - `POST /v1/users/:id/devices`: Register push device token.
  - `DELETE /v1/users/:id/devices/:token`: Revoke push device token.
- **`Templates`**:
  - `GET /v1/templates`: List versioned templates.
  - `GET /v1/templates/:id`: Get template by ID.
- **`In-App Inbox`**:
  - `GET /v1/users/:id/inbox`: Retrieve in-app messages and unread count.
  - `POST /v1/users/:id/inbox/:msgId/read`: Mark single notification read.
  - `POST /v1/users/:id/inbox/read-all`: Mark all notifications read.
- **`DLQ`**:
  - `GET /v1/dlq`: List dead-lettered messages.
  - `POST /v1/dlq/:id/replay`: Replay dead-lettered notification into exchange.
  - `DELETE /v1/dlq/:id`: Purge dead-lettered message.

---

## 12. Scale & Operational Characteristics

- **Zero-Dependency Fallback Engine**: If a RabbitMQ server is not running, the application switches automatically to an in-memory AMQP simulation engine with identical topic exchange, routing, TTL delays, and DLQ semantics.
- **Docker Compose Production Mode**: Orchestrates RabbitMQ 3 with management console (`15672`), Redis, PostgreSQL, NestJS backend, and Next.js frontend with 1 command (`docker-compose up --build`).
