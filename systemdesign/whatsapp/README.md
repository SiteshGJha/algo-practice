# WhatsApp System Design Document & Technical Architecture

## Executive Summary & Tech Stack Rationale

This document presents a production-grade system design for a real-time messaging platform modeled after WhatsApp. The design handles 1:1 messaging, group chats (up to 100 participants per group), offline message queuing with 30-day retention, media delivery via pre-signed URLs, presence/last-seen tracking, and end-to-end encryption (E2EE).

### Recommended Technology Stack

| Layer / Component | Technology Selected | Technical Justification |
| :--- | :--- | :--- |
| **Backend Framework** | **NestJS (TypeScript)** | Provides enterprise modularity, dependency injection, native WebSocket Gateways (`@nestjs/websockets`), and microservice module organization. |
| **Relational Database** | **PostgreSQL** | Provides ACID guarantees for users, group metadata, chat membership, and offline message queue fallback. |
| **In-Memory Store / PubSub**| **Redis** | Used for user-to-gateway node connection mapping (`user:session:<userId>`), real-time message routing across nodes via Pub/Sub, presence caching (`user:presence:<userId>`), and BullMQ job scheduling. |
| **Real-time Gateway** | **WebSockets (Socket.io / ws)** | Full-duplex persistent TCP connections for low-latency bidirectional messaging between clients and Gateway nodes. |
| **Async Queues & Background Workers** | **BullMQ (Redis-backed)** | Manages asynchronous task processing such as push notifications (FCM/APNS), media thumbnailing, and offline message purging. |
| **Media & Object Storage** | **AWS S3 / MinIO** | Scalable blob storage for user media (images, audio, videos). Clients upload directly to S3 via short-lived pre-signed URLs. |
| **Web Frontend** | **Next.js (React / TypeScript)** | SSR/SSG support for web app dashboard, optimized real-time state management via Zustand/Redux Toolkit, WebSockets client. |
| **Mobile Frontend** | **React Native (Expo / CLI)** | Cross-platform native mobile application (iOS & Android) with local SQLite message storage and background sync. |
| **End-to-End Encryption** | **Signal Protocol / Libsignal** | Ensures payload confidentiality; backend acts as a zero-knowledge transport relay for encrypted ciphertexts. |

---

## 1. Requirements

### Functional Requirements
1. **1:1 Direct Messaging**: Users can send real-time text and media messages to single contacts.
2. **Group Chats**: Users can create and participate in group chats with up to 100 participants.
3. **Offline Message Delivery**: Messages sent to offline users are stored and delivered automatically when they reconnect (with up to 30 days retention).
4. **Delivery Receipts**: Message status transitions from `SENT` (1 checkmark) $\rightarrow$ `DELIVERED` (2 checkmarks) $\rightarrow$ `READ` (2 blue checkmarks).
5. **Media Sharing**: Support sending encrypted images, videos, audio clips, and documents.
6. **Presence & Last-Seen**: Display online status and last-seen timestamp for contacts.

### Non-Functional Requirements
1. **Low Latency**: Sub-100ms end-to-end message transmission for online users.
2. **High Availability & Scalability**: Multi-region Gateway deployment capable of handling millions of concurrent WebSocket connections.
3. **End-to-End Security (E2EE)**: Messages and media are end-to-end encrypted; server cannot read payload contents.
4. **Minimal Server-side Message Persistence**: Messages are deleted from server storage immediately after successful delivery to all target devices.

---

## 2. System Architecture

```mermaid
flowchart TB
    subgraph Clients
        RNClient["Mobile App (React Native + SQLite)"]
        NextClient["Web App (Next.js)"]
    end

    subgraph LoadBalancerLayer["Load Balancer & API Gateway"]
        ALB["Application Load Balancer (AWS ALB / NGINX)"]
    end

    subgraph GatewayLayer["NestJS WebSocket Gateways (Stateful Nodes)"]
        GW1["WS Gateway Node 1"]
        GW2["WS Gateway Node 2"]
        GW3["WS Gateway Node N"]
    end

    subgraph CoreServices["NestJS Microservices (Stateless REST/gRPC)"]
        AuthSvc["Auth & User Service"]
        GroupSvc["Group Management Service"]
        MediaSvc["Media Service (Pre-signed URLs)"]
        PushSvc["Push Notification Worker (BullMQ)"]
    end

    subgraph DataStorage["Data & Storage Layer"]
        PG[(PostgreSQL Primary DB)]
        RedisCluster[(Redis Cluster - Pub/Sub & Sessions)]
        S3Bucket[(AWS S3 Media Bucket)]
    end

    RNClient <-->|WSS Connection| ALB
    NextClient <-->|WSS Connection| ALB
    ALB <-->|Sticky WebSocket Routing| GW1
    ALB <-->|Sticky WebSocket Routing| GW2
    ALB <-->|Sticky WebSocket Routing| GW3

    RNClient -->|REST / HTTPS| ALB
    NextClient -->|REST / HTTPS| ALB
    ALB -->|HTTP Route| AuthSvc
    ALB -->|HTTP Route| GroupSvc
    ALB -->|HTTP Route| MediaSvc

    GW1 <-->|Session Registry & PubSub| RedisCluster
    GW2 <-->|Session Registry & PubSub| RedisCluster
    GW3 <-->|Session Registry & PubSub| RedisCluster

    GW1 -->|Read/Write Offline Msgs| PG
    GW2 -->|Read/Write Offline Msgs| PG
    GW3 -->|Read/Write Offline Msgs| PG

    GroupSvc --> PG
    AuthSvc --> PG
    MediaSvc --> S3Bucket

    GW1 -.->|Trigger Push| PushSvc
    PushSvc -->|FCM / APNS| RNClient
```

---

## 3. Data Models & Database Schemas

### PostgreSQL Relational Schema

```sql
-- 1. Users Table
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    phone_number VARCHAR(20) UNIQUE NOT NULL,
    public_key TEXT NOT NULL, -- Public identity key for E2EE
    display_name VARCHAR(100),
    avatar_url TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 2. Groups Table
CREATE TABLE groups (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(100) NOT NULL,
    avatar_url TEXT,
    created_by UUID REFERENCES users(id) ON DELETE SET NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 3. Group Memberships
CREATE TABLE group_members (
    group_id UUID REFERENCES groups(id) ON DELETE CASCADE,
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    role VARCHAR(20) DEFAULT 'MEMBER', -- 'ADMIN', 'MEMBER'
    joined_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (group_id, user_id)
);

-- 4. Offline Message Queue (Persisted until delivered or 30 days)
CREATE TABLE offline_messages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    sender_id UUID NOT NULL REFERENCES users(id),
    recipient_id UUID NOT NULL REFERENCES users(id),
    group_id UUID REFERENCES groups(id), -- NULL for 1:1 messages
    encrypted_payload TEXT NOT NULL, -- Encrypted ciphertext
    message_type VARCHAR(20) NOT NULL DEFAULT 'TEXT', -- 'TEXT', 'MEDIA', 'LOCATION'
    sequence_id BIGINT NOT NULL, -- Sequence/Snowflake ID for ordering
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    expires_at TIMESTAMP WITH TIME ZONE DEFAULT (CURRENT_TIMESTAMP + INTERVAL '30 days')
);

CREATE INDEX idx_offline_msg_recipient ON offline_messages(recipient_id, created_at);
CREATE INDEX idx_offline_msg_expires ON offline_messages(expires_at);
```

### Redis Data Structures

1. **User Active Gateway Connection Mapping**:
   - `Key`: `user:session:<userId>`
   - `Value`: Hash `{ gatewayNodeId: "gw-node-02", socketId: "s_abc123", connectedAt: "1725300000" }`
   - `TTL`: Heartbeat updated every 30s.

2. **Presence & Last-Seen Status**:
   - `Key`: `user:presence:<userId>`
   - `Value`: Hash `{ status: "ONLINE", lastSeen: "2026-09-02T21:49:01Z" }`

3. **Node Pub/Sub Channels**:
   - `Channel`: `gw:node:<gatewayNodeId>`
   - `Message`: JSON payload detailing recipient socket ID and encrypted payload.

---

## 4. API & Protocol Specifications

### REST APIs (HTTP/2)

#### 1. Obtain Media Pre-Signed Upload URL
- **Endpoint**: `POST /api/v1/media/presigned-url`
- **Headers**: `Authorization: Bearer <JWT>`
- **Request Body**:
  ```json
  {
    "contentType": "image/jpeg",
    "fileSizeBytes": 2048576,
    "checksumSha256": "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855"
  }
  ```
- **Response**:
  ```json
  {
    "mediaId": "med_987654321",
    "uploadUrl": "https://s3.amazonaws.com/whatsapp-media/med_987654321?AWSAccessKeyId=...",
    "expiresInSeconds": 900
  }
  ```

#### 2. Create Group Chat
- **Endpoint**: `POST /api/v1/groups`
- **Request Body**:
  ```json
  {
    "name": "Architecture Team",
    "memberUserIds": ["uuid-user-1", "uuid-user-2", "uuid-user-3"]
  }
  ```

---

### WebSocket Protocol (Gateway Payload Rules)

#### Client $\rightarrow$ Server: Send Message (`SEND_MSG`)
```json
{
  "event": "SEND_MSG",
  "data": {
    "messageId": "msg_123456789",
    "recipientId": "uuid-recipient-user",
    "groupId": null,
    "encryptedPayload": "BASE64_E2EE_CIPHERTEXT",
    "messageType": "TEXT",
    "timestamp": 1725300100
  }
}
```

#### Server $\rightarrow$ Client: Receive Message (`RECV_MSG`)
```json
{
  "event": "RECV_MSG",
  "data": {
    "messageId": "msg_123456789",
    "senderId": "uuid-sender-user",
    "groupId": null,
    "encryptedPayload": "BASE64_E2EE_CIPHERTEXT",
    "sequenceId": 8945763920194857,
    "timestamp": 1725300100
  }
}
```

#### Client $\rightarrow$ Server: Acknowledge Message Delivery (`MSG_ACK`)
```json
{
  "event": "MSG_ACK",
  "data": {
    "messageId": "msg_123456789",
    "senderId": "uuid-sender-user",
    "status": "DELIVERED" // Options: 'DELIVERED', 'READ'
  }
}
```

---

## 5. Critical Technical Deep Dives

### 1. Real-time Message Delivery Lifecycle (Online vs. Offline)

```mermaid
sequenceDiagram
    autonumber
    participant Alice as Alice (Client A)
    participant GW1 as Gateway Node 1
    participant Redis as Redis Cluster
    participant GW2 as Gateway Node 2
    participant PG as PostgreSQL DB
    participant Bob as Bob (Client B)

    Alice->>GW1: SEND_MSG (recipient: Bob, payload: Ciphertext)
    GW1->>Redis: GET user:session:Bob
    
    alt Bob is Online (connected to GW2)
        Redis-->>GW1: Session { node: "GW2", socketId: "s_bob" }
        GW1->>Redis: PUBLISH channel "gw:node:GW2" (Message Payload)
        Redis->>GW2: Deliver Message Payload via Pub/Sub
        GW2->>Bob: RECV_MSG (Message Payload)
        Bob-->>GW2: MSG_ACK (status: DELIVERED)
        GW2->>Redis: PUBLISH channel "gw:node:GW1" (ACK DELIVERED)
        Redis->>GW1: Deliver ACK
        GW1-->>Alice: MSG_ACK_NOTIFICATION (status: DELIVERED)
    else Bob is Offline
        Redis-->>GW1: Session Key Not Found (Null)
        GW1->>PG: INSERT INTO offline_messages (sender: Alice, recipient: Bob, payload)
        GW1-->>Alice: MSG_ACK_NOTIFICATION (status: SENT - 1 checkmark)
        GW1->>Redis: Push Job to BullMQ (Trigger Push Notification)
    end
```

### 2. Group Messaging Routing Strategy (Limit: 100 Members)
When a message is posted to a group:
1. Sender posts `SEND_MSG` with `groupId`.
2. NestJS Gateway retrieves member list for `groupId` from local in-memory cache or PostgreSQL (`group_members`).
3. For each member $M_i \neq \text{Sender}$:
   - Check `user:session:<M_i>` in Redis.
   - If connected, publish to target node channel.
   - If offline, batch insert into `offline_messages`.
4. Because max group size is limited to 100 members, fan-out on write is handled synchronously with low latency.

### 3. Media Upload Flow Architecture
1. Client encrypts media file locally using symmetric key $K_{media}$.
2. Client requests pre-signed upload URL from NestJS `MediaService`.
3. Client directly uploads encrypted media payload to AWS S3.
4. Client sends message via WebSocket containing encrypted S3 file link and $K_{media}$ encrypted via recipient's public key.
5. Recipient downloads media directly from S3 and decrypts locally.

---

## Summary & Future Optimization Pathways
- **Database Sharding**: As offline storage grows, shard `offline_messages` by `recipient_id`.
- **Global Edge Gateways**: Deploy WebSocket Gateways close to users worldwide (AWS Global Accelerator / Cloudflare WebSocket proxying) to minimize RTT.
