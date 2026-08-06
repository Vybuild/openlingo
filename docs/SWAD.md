# OpenLingo - Software Architecture Document (SWAD)

**Document Version:** 1.0  
**Date:** February 2026  
**Status:** Draft

---

## 1. Introduction

### 1.1 Purpose
This Software Architecture Document (SWAD) provides a comprehensive architectural overview of the OpenLingo system. It describes the architecture through multiple views to address the concerns of different stakeholders.

### 1.2 Scope
This document covers:
- System decomposition and component interactions
- Data architecture and persistence strategy
- Integration patterns with external services
- Deployment and operational considerations
- Security architecture
- Cross-cutting concerns

### 1.3 Definitions
| Term | Definition |
|------|------------|
| FSRS | Free Spaced Repetition Scheduler - AI-optimized review algorithm |
| SRS | Spaced Repetition System |
| BFF | Backend for Frontend pattern |
| CQRS | Command Query Responsibility Segregation |
| DDD | Domain-Driven Design |

### 1.4 References
- [SRS.md](./SRS.md) - System Requirements Specification
- [DIAGRAMS.puml.md](./DIAGRAMS.puml.md) - PlantUML Diagrams
- [INSPIRATIONS.md](./INSPIRATIONS.md) - Reference Projects

---

## 2. Architectural Representation

### 2.1 Architecture Style
OpenLingo adopts a **Modular Monolith** architecture with plans for service extraction as the system scales. This approach provides:

- **Simplicity**: Single deployable unit reduces operational complexity
- **Development Velocity**: Shared codebase enables rapid iteration
- **Evolvability**: Well-defined module boundaries enable future decomposition

### 2.2 Architecture Principles

| Principle | Description | Implementation |
|-----------|-------------|----------------|
| **Offline-First** | Full functionality without connectivity | Local SQLite/Hive with sync |
| **API-First** | Contracts defined before implementation | OpenAPI/TypeScript schemas |
| **Mobile-First** | Optimized for mobile experience | Responsive UI, minimal payloads |
| **Content Separation** | Course content decoupled from platform | JSON-based course definitions |
| **Privacy by Design** | Minimal data collection | Local-first, opt-in analytics |

### 2.3 Architectural Views

```
┌─────────────────────────────────────────────────────────────────────────┐
│                         ARCHITECTURAL VIEWS                             │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐    │
│  │   Logical   │  │  Process    │  │ Development │  │  Physical   │    │
│  │    View     │  │    View     │  │    View     │  │    View     │    │
│  │             │  │             │  │             │  │             │    │
│  │ Components  │  │  Runtime    │  │  Packages   │  │ Deployment  │    │
│  │ Classes     │  │  Concurrency│  │  Modules    │  │ Topology    │    │
│  │ Interfaces  │  │  Data Flow  │  │  Build      │  │ Hardware    │    │
│  └─────────────┘  └─────────────┘  └─────────────┘  └─────────────┘    │
│                                                                         │
│                    ┌─────────────────────────┐                         │
│                    │     Use Case View       │                         │
│                    │                         │                         │
│                    │  User scenarios that    │                         │
│                    │  drive architecture     │                         │
│                    └─────────────────────────┘                         │
│                                                                         │
└─────────────────────────────────────────────────────────────────────────┘
```

---

## 3. Architectural Goals and Constraints

### 3.1 Goals

| ID | Goal | Rationale |
|----|------|-----------|
| AG-1 | Support 100K+ concurrent users | Expected growth trajectory |
| AG-2 | <200ms API response time (p95) | Mobile user expectations |
| AG-3 | 99.9% availability | Educational tool requires reliability |
| AG-4 | Full offline capability | Users in low-connectivity areas |
| AG-5 | Multi-platform parity | Consistent experience across devices |

### 3.2 Constraints

| ID | Constraint | Impact |
|----|------------|--------|
| AC-1 | Open source licensing (AGPL-3.0) | All code must be publicly available |
| AC-2 | Budget limitations | Use managed services over self-hosted |
| AC-3 | Small initial team (2-5 devs) | Prefer simplicity over optimization |
| AC-4 | Indian language support | Requires Unicode, RTL, complex scripts |
| AC-5 | GDPR/privacy compliance | Data minimization, user consent |

---

## 4. System Architecture

### 4.1 Logical View

#### 4.1.1 High-Level Component Decomposition

```
┌─────────────────────────────────────────────────────────────────────────┐
│                         CLIENT APPLICATIONS                             │
├────────────────────┬────────────────────┬───────────────────────────────┤
│    React Web       │    Flutter App     │    React Native App           │
│    (TypeScript)    │    (Dart)          │    (TypeScript)               │
└────────────────────┴────────────────────┴───────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                           API GATEWAY                                   │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐    │
│  │   Routing   │  │    Auth     │  │    Rate     │  │   Logging   │    │
│  │             │  │  Middleware │  │   Limiter   │  │   Tracing   │    │
│  └─────────────┘  └─────────────┘  └─────────────┘  └─────────────┘    │
└─────────────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                       DOMAIN SERVICES                                   │
├─────────────────────────────────────────────────────────────────────────┤
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐    │
│  │    User     │  │   Course    │  │   Lesson    │  │  Progress   │    │
│  │   Service   │  │   Service   │  │   Service   │  │   Service   │    │
│  └─────────────┘  └─────────────┘  └─────────────┘  └─────────────┘    │
│                                                                         │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐    │
│  │ Flashcard   │  │    FSRS     │  │ Gamification│  │   Content   │    │
│  │  Service    │  │   Engine    │  │   Engine    │  │   Service   │    │
│  └─────────────┘  └─────────────┘  └─────────────┘  └─────────────┘    │
└─────────────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                     INFRASTRUCTURE LAYER                                │
├─────────────────────────────────────────────────────────────────────────┤
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐    │
│  │  Database   │  │    Cache    │  │   Storage   │  │  External   │    │
│  │   (ORM)     │  │  (Redis)    │  │   (S3)      │  │    APIs     │    │
│  └─────────────┘  └─────────────┘  └─────────────┘  └─────────────┘    │
└─────────────────────────────────────────────────────────────────────────┘
```

#### 4.1.2 Domain Services Detail

**User Service**
- Responsibilities: Authentication, authorization, profile management
- Dependencies: Database, Cache, OAuth providers
- Interfaces: `/api/v1/auth/*`, `/api/v1/users/*`

**Course Service**
- Responsibilities: Course catalog, unit/lesson structure
- Dependencies: Database, Content Service
- Interfaces: `/api/v1/courses/*`, `/api/v1/units/*`

**Lesson Service**
- Responsibilities: Challenge delivery, answer validation
- Dependencies: Database, FSRS Engine, Translation API
- Interfaces: `/api/v1/lessons/*`, `/api/v1/challenges/*`

**Progress Service**
- Responsibilities: Learning progress, streaks, XP
- Dependencies: Database, Gamification Engine
- Interfaces: `/api/v1/user-progress/*`

**FSRS Engine**
- Responsibilities: Spaced repetition scheduling
- Dependencies: None (pure computation)
- Interfaces: Internal only

**Gamification Engine**
- Responsibilities: XP calculation, streak logic, leaderboards
- Dependencies: Database, Cache
- Interfaces: Internal + `/api/v1/leaderboards/*`

### 4.2 Process View

#### 4.2.1 Runtime Processes

```
┌─────────────────────────────────────────────────────────────────────────┐
│                         RUNTIME ARCHITECTURE                            │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│  Main Process (Node.js)                                                │
│  ┌─────────────────────────────────────────────────────────────────┐   │
│  │  ┌─────────┐  ┌─────────┐  ┌─────────┐  ┌─────────┐            │   │
│  │  │ Express │  │ Request │  │ Business│  │Response │            │   │
│  │  │ Server  │─▶│ Pipeline│─▶│  Logic  │─▶│ Handler │            │   │
│  │  └─────────┘  └─────────┘  └─────────┘  └─────────┘            │   │
│  │       │                                                         │   │
│  │       ▼                                                         │   │
│  │  ┌─────────────────────────────────────────────────────────┐   │   │
│  │  │                 Connection Pools                         │   │   │
│  │  │  ┌───────────┐  ┌───────────┐  ┌───────────┐            │   │   │
│  │  │  │ PostgreSQL│  │   Redis   │  │  HTTP     │            │   │   │
│  │  │  │   Pool    │  │   Client  │  │  Client   │            │   │   │
│  │  │  │  (max:20) │  │           │  │ (AI APIs) │            │   │   │
│  │  │  └───────────┘  └───────────┘  └───────────┘            │   │   │
│  │  └─────────────────────────────────────────────────────────┘   │   │
│  └─────────────────────────────────────────────────────────────────┘   │
│                                                                         │
│  Background Workers (Bull/BullMQ)                                      │
│  ┌─────────────────────────────────────────────────────────────────┐   │
│  │  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐              │   │
│  │  │ Notification│  │    Sync     │  │  Analytics  │              │   │
│  │  │   Worker    │  │   Worker    │  │   Worker    │              │   │
│  │  │             │  │             │  │             │              │   │
│  │  │ - Push msgs │  │ - Offline  │  │ - Aggregate │              │   │
│  │  │ - Email     │  │   sync     │  │   stats     │              │   │
│  │  │ - Reminders │  │ - Conflict │  │ - Reports   │              │   │
│  │  └─────────────┘  └─────────────┘  └─────────────┘              │   │
│  └─────────────────────────────────────────────────────────────────┘   │
│                                                                         │
└─────────────────────────────────────────────────────────────────────────┘
```

#### 4.2.2 Request Flow

1. **Client Request** → API Gateway
2. **Authentication** → Validate JWT, extract user context
3. **Rate Limiting** → Check request quotas
4. **Routing** → Direct to appropriate service
5. **Business Logic** → Execute domain operations
6. **Data Access** → Query/mutate through ORM
7. **Response** → Serialize and return

#### 4.2.3 Async Processing

| Queue | Purpose | Priority |
|-------|---------|----------|
| `notifications` | Push notifications, emails | High |
| `sync` | Offline data synchronization | Medium |
| `analytics` | Usage tracking, reporting | Low |
| `media` | Audio/image processing | Low |

### 4.3 Development View

#### 4.3.1 Package Structure

```
openlingo/
├── client/                    # React Web Application
│   ├── src/
│   │   ├── components/        # React components
│   │   ├── hooks/             # Custom React hooks
│   │   ├── pages/             # Route pages
│   │   ├── lib/               # Utilities
│   │   └── styles/            # CSS/Tailwind
│   └── public/                # Static assets
│
├── server/                    # Express.js Backend
│   ├── index.ts               # Entry point
│   ├── routes.ts              # API routes
│   ├── storage.ts             # Data access layer
│   ├── seed.ts                # Database seeding
│   └── services/              # Domain services (planned)
│       ├── user/
│       ├── course/
│       ├── lesson/
│       ├── progress/
│       └── fsrs/
│
├── shared/                    # Shared code
│   ├── schema.ts              # Database schema (Drizzle)
│   ├── routes.ts              # API contracts (Zod)
│   └── models/                # Shared types
│
├── flutter_app/               # Flutter mobile app
│   ├── lib/
│   │   ├── core/              # Shared utilities
│   │   │   ├── algorithms/    # FSRS implementation
│   │   │   └── services/      # API, storage services
│   │   ├── features/          # Feature modules
│   │   │   ├── auth/
│   │   │   ├── courses/
│   │   │   ├── lessons/
│   │   │   └── profile/
│   │   └── main.dart
│   └── test/
│
├── react_native_app/          # React Native mobile app
│   ├── src/
│   │   ├── components/
│   │   ├── screens/
│   │   ├── services/
│   │   └── store/
│   └── __tests__/
│
└── docs/                      # Documentation
    ├── SRS.md
    ├── SWAD.md (this file)
    ├── SWDD.md
    └── DIAGRAMS.puml.md
```

#### 4.3.2 Module Dependencies

```
┌─────────────────────────────────────────────────────────────────────────┐
│                       MODULE DEPENDENCY GRAPH                           │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│    ┌──────────┐     ┌──────────┐     ┌──────────┐                      │
│    │  client  │     │  server  │     │ flutter  │                      │
│    └────┬─────┘     └────┬─────┘     └────┬─────┘                      │
│         │                │                │                            │
│         └────────────────┼────────────────┘                            │
│                          │                                             │
│                          ▼                                             │
│                    ┌──────────┐                                        │
│                    │  shared  │                                        │
│                    │          │                                        │
│                    │ - schema │                                        │
│                    │ - routes │                                        │
│                    │ - models │                                        │
│                    └──────────┘                                        │
│                                                                         │
│  Legend:                                                               │
│  ───────▶ depends on                                                   │
│                                                                         │
└─────────────────────────────────────────────────────────────────────────┘
```

### 4.4 Physical View

#### 4.4.1 Deployment Topology

**Development Environment**
```
┌─────────────────────────────────────────────────────────────────────────┐
│  Developer Machine                                                      │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐                     │
│  │ Vite Dev    │  │ Express Dev │  │ PostgreSQL  │                     │
│  │ Server      │  │ Server      │  │ (Docker)    │                     │
│  │ :5173       │  │ :5000       │  │ :5432       │                     │
│  └─────────────┘  └─────────────┘  └─────────────┘                     │
└─────────────────────────────────────────────────────────────────────────┘
```

**Production Environment**
```
┌─────────────────────────────────────────────────────────────────────────┐
│                        PRODUCTION TOPOLOGY                              │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│   ┌─────────────────────────────────────────────────────────────┐      │
│   │                    CDN (Cloudflare/Vercel)                   │      │
│   │  - Static assets                                             │      │
│   │  - Edge caching                                              │      │
│   │  - DDoS protection                                           │      │
│   └────────────────────────────┬────────────────────────────────┘      │
│                                │                                        │
│   ┌────────────────────────────▼────────────────────────────────┐      │
│   │                    Load Balancer                             │      │
│   │                    (health checks, SSL termination)          │      │
│   └───────────┬─────────────────────────────────┬───────────────┘      │
│               │                                 │                       │
│   ┌───────────▼───────────┐     ┌───────────────▼───────────┐          │
│   │   API Server 1        │     │   API Server 2            │          │
│   │   (Railway/Fly.io)    │     │   (Railway/Fly.io)        │          │
│   │   - Express.js        │     │   - Express.js            │          │
│   │   - Node.js 20        │     │   - Node.js 20            │          │
│   └───────────┬───────────┘     └───────────────┬───────────┘          │
│               │                                 │                       │
│               └─────────────┬───────────────────┘                       │
│                             │                                           │
│   ┌─────────────────────────▼───────────────────────────────────┐      │
│   │              Managed Database (Neon/Supabase)                │      │
│   │  - PostgreSQL 15                                             │      │
│   │  - Auto-scaling                                              │      │
│   │  - Point-in-time recovery                                    │      │
│   └─────────────────────────────────────────────────────────────┘      │
│                                                                         │
│   ┌─────────────────────┐      ┌─────────────────────────────────┐     │
│   │  Redis (Upstash)    │      │  Object Storage (R2/S3)         │     │
│   │  - Session cache    │      │  - Audio files                  │     │
│   │  - Rate limiting    │      │  - Images                       │     │
│   │  - Job queues       │      │  - Course exports               │     │
│   └─────────────────────┘      └─────────────────────────────────┘     │
│                                                                         │
└─────────────────────────────────────────────────────────────────────────┘
```

#### 4.4.2 Scaling Strategy

| Component | Scaling Method | Trigger |
|-----------|---------------|---------|
| API Servers | Horizontal (containers) | CPU > 70%, requests/sec |
| Database | Vertical + Read replicas | Connection saturation |
| Cache | Horizontal (cluster) | Memory > 80% |
| CDN | Auto-scaled by provider | - |

---

## 5. Data Architecture

### 5.1 Data Flow

```
┌─────────────────────────────────────────────────────────────────────────┐
│                           DATA FLOW DIAGRAM                             │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│   Mobile App                 API Server                 Database        │
│   ┌───────┐                  ┌───────┐                 ┌───────┐       │
│   │ Local │                  │       │                 │       │       │
│   │ Hive/ │                  │Express│                 │Postgres│       │
│   │ SQLite│                  │       │                 │       │       │
│   └───┬───┘                  └───┬───┘                 └───┬───┘       │
│       │                          │                         │           │
│       │   1. Sync Request        │                         │           │
│       │────────────────────────▶│                         │           │
│       │                          │   2. Query changes     │           │
│       │                          │───────────────────────▶│           │
│       │                          │                         │           │
│       │                          │   3. Return delta      │           │
│       │                          │◀───────────────────────│           │
│       │   4. Apply changes       │                         │           │
│       │◀────────────────────────│                         │           │
│       │                          │                         │           │
│       │   5. Push local changes  │                         │           │
│       │────────────────────────▶│                         │           │
│       │                          │   6. Merge & persist   │           │
│       │                          │───────────────────────▶│           │
│       │   7. Confirm sync        │                         │           │
│       │◀────────────────────────│                         │           │
│                                                                         │
└─────────────────────────────────────────────────────────────────────────┘
```

### 5.2 Caching Strategy

| Data Type | Cache Location | TTL | Invalidation |
|-----------|---------------|-----|--------------|
| Session data | Redis | 24h | On logout |
| Course catalog | Redis + CDN | 1h | On course update |
| Leaderboards | Redis | 5m | Periodic refresh |
| User progress | Memory (request) | Request scope | N/A |
| Static assets | CDN | 1 year | Hash-based versioning |

### 5.3 Offline Sync

**Conflict Resolution Strategy: Last Write Wins with Merge**

```typescript
interface SyncPayload {
  lastSyncTimestamp: number;
  changes: {
    table: string;
    id: string;
    operation: 'INSERT' | 'UPDATE' | 'DELETE';
    data: Record<string, any>;
    timestamp: number;
  }[];
}

// Server-side merge logic
function resolveConflict(local: Change, server: Change): Change {
  // For progress data: merge by taking maximum values
  if (local.table === 'lesson_progress') {
    return {
      ...server,
      data: {
        completed: local.data.completed || server.data.completed,
        score: Math.max(local.data.score, server.data.score),
      }
    };
  }
  // Default: server wins
  return server;
}
```

---

## 6. Integration Architecture

### 6.1 External Service Integration

```
┌─────────────────────────────────────────────────────────────────────────┐
│                    INTEGRATION ARCHITECTURE                             │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│   ┌─────────────────────────────────────────────────────────────────┐  │
│   │                    OpenLingo API Server                          │  │
│   │                                                                  │  │
│   │   ┌─────────────┐  ┌─────────────┐  ┌─────────────┐             │  │
│   │   │ Translation │  │    ASR      │  │    Auth     │             │  │
│   │   │   Client    │  │   Client    │  │   Client    │             │  │
│   │   └──────┬──────┘  └──────┬──────┘  └──────┬──────┘             │  │
│   └──────────┼────────────────┼────────────────┼────────────────────┘  │
│              │                │                │                        │
│              ▼                ▼                ▼                        │
│   ┌──────────────────┐ ┌──────────────┐ ┌──────────────────┐           │
│   │  AI4Bharat       │ │  AI4Bharat   │ │  OAuth Providers │           │
│   │  IndicTrans2     │ │  IndicASR    │ │                  │           │
│   │                  │ │              │ │  - Google        │           │
│   │  Endpoints:      │ │  Endpoints:  │ │  - Apple         │           │
│   │  /translate      │ │  /transcribe │ │  - GitHub        │           │
│   │                  │ │              │ │                  │           │
│   │  Rate: 100/min   │ │  Rate: 50/min│ │  Rate: N/A       │           │
│   │  Timeout: 5s     │ │  Timeout: 10s│ │  Timeout: 10s    │           │
│   └──────────────────┘ └──────────────┘ └──────────────────────────────┘
│                                                                         │
└─────────────────────────────────────────────────────────────────────────┘
```

### 6.2 Integration Patterns

**Circuit Breaker (for AI4Bharat APIs)**
```typescript
const translationCircuit = new CircuitBreaker(translateService, {
  failureThreshold: 5,
  resetTimeout: 30000,
  fallback: (text) => ({ translation: text, error: 'Service unavailable' })
});
```

**Retry with Exponential Backoff**
```typescript
const retryConfig = {
  maxRetries: 3,
  baseDelay: 1000,
  maxDelay: 10000,
  backoffFactor: 2
};
```

---

## 7. Security Architecture

### 7.1 Authentication Flow

```
┌─────────────────────────────────────────────────────────────────────────┐
│                    AUTHENTICATION ARCHITECTURE                          │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│   Client              API Server           Auth Service     Database   │
│     │                     │                     │              │       │
│     │  POST /auth/login   │                     │              │       │
│     │────────────────────▶│                     │              │       │
│     │                     │  Validate creds     │              │       │
│     │                     │────────────────────▶│              │       │
│     │                     │                     │  Query user  │       │
│     │                     │                     │─────────────▶│       │
│     │                     │                     │◀─────────────│       │
│     │                     │  User + hash        │              │       │
│     │                     │◀────────────────────│              │       │
│     │                     │                     │              │       │
│     │                     │  Verify password    │              │       │
│     │                     │  Generate JWT       │              │       │
│     │                     │  Store refresh token│              │       │
│     │                     │                     │              │       │
│     │  {accessToken,      │                     │              │       │
│     │   refreshToken}     │                     │              │       │
│     │◀────────────────────│                     │              │       │
│     │                     │                     │              │       │
│     │  Store tokens       │                     │              │       │
│     │  (Secure Storage)   │                     │              │       │
│                                                                         │
└─────────────────────────────────────────────────────────────────────────┘
```

### 7.2 Authorization Model

**Role-Based Access Control (RBAC)**

| Role | Permissions |
|------|-------------|
| `guest` | View landing, demo lesson |
| `user` | Full learning features, personal data |
| `creator` | Create/edit courses, view analytics |
| `admin` | User management, system config |

### 7.3 Data Protection

```
┌─────────────────────────────────────────────────────────────────────────┐
│                    DATA PROTECTION LAYERS                               │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│   ┌─────────────────────────────────────────────────────────────────┐  │
│   │  Transport Layer                                                 │  │
│   │  - TLS 1.3 for all connections                                  │  │
│   │  - Certificate pinning on mobile                                │  │
│   └─────────────────────────────────────────────────────────────────┘  │
│                                │                                        │
│   ┌─────────────────────────────────────────────────────────────────┐  │
│   │  Application Layer                                               │  │
│   │  - Input validation (Zod schemas)                               │  │
│   │  - SQL injection prevention (Drizzle ORM)                       │  │
│   │  - XSS prevention (React auto-escaping)                         │  │
│   └─────────────────────────────────────────────────────────────────┘  │
│                                │                                        │
│   ┌─────────────────────────────────────────────────────────────────┐  │
│   │  Storage Layer                                                   │  │
│   │  - Encryption at rest (AES-256)                                 │  │
│   │  - Password hashing (Argon2id)                                  │  │
│   │  - PII encryption in database                                   │  │
│   └─────────────────────────────────────────────────────────────────┘  │
│                                                                         │
└─────────────────────────────────────────────────────────────────────────┘
```

---

## 8. Cross-Cutting Concerns

### 8.1 Logging & Observability

**Structured Logging Format**
```json
{
  "timestamp": "2026-02-01T10:30:00.000Z",
  "level": "info",
  "service": "api-server",
  "traceId": "abc123",
  "userId": "user_xxx",
  "action": "lesson.complete",
  "duration": 150,
  "metadata": {
    "lessonId": 42,
    "score": 85
  }
}
```

**Metrics to Collect**
- Request latency (p50, p95, p99)
- Error rate by endpoint
- Active users (DAU, WAU, MAU)
- Lesson completion rate
- Hearts consumption rate

### 8.2 Error Handling

**Error Response Format**
```typescript
interface APIError {
  code: string;           // e.g., "LESSON_NOT_FOUND"
  message: string;        // Human-readable message
  details?: unknown;      // Additional context
  traceId: string;        // For support reference
}
```

**Error Categories**
| Code Range | Category | Retry |
|------------|----------|-------|
| 400-499 | Client errors | No |
| 500-503 | Server errors | Yes |
| 504 | Timeout | Yes |

### 8.3 Internationalization

**Supported Locales**
- UI: en, hi, ta, te, bn, mr, gu, kn, ml, pa, or
- Content: Course-specific languages

**Implementation**
- React: react-i18next
- Flutter: flutter_localizations + intl
- Server: Accept-Language header parsing

---

## 9. Quality Attributes

### 9.1 Performance

| Metric | Target | Measurement |
|--------|--------|-------------|
| API Response Time (p95) | <200ms | APM tooling |
| Time to First Byte | <100ms | Synthetic monitoring |
| App Launch Time | <2s | Device metrics |
| Lesson Load Time | <500ms | Client telemetry |

### 9.2 Reliability

| Metric | Target | Strategy |
|--------|--------|----------|
| Uptime | 99.9% | Multi-AZ deployment |
| Data Durability | 99.999% | Geo-redundant backups |
| Recovery Time | <15 min | Automated failover |

### 9.3 Scalability

| Dimension | Current | Target | Strategy |
|-----------|---------|--------|----------|
| Users | 1K | 1M | Horizontal API scaling |
| Requests/sec | 100 | 10K | Load balancing, caching |
| Database Size | 1GB | 100GB | Read replicas, sharding |

---

## 10. Architectural Decisions

### ADR-001: Modular Monolith over Microservices

**Context**: Need to balance development velocity with scalability.

**Decision**: Start with modular monolith, extract services as needed.

**Consequences**:
- (+) Faster initial development
- (+) Simpler deployment and debugging
- (-) Requires discipline to maintain module boundaries
- (-) May need refactoring for high-scale features

### ADR-002: PostgreSQL as Primary Database

**Context**: Need a reliable, feature-rich database for learning data.

**Decision**: Use PostgreSQL with Drizzle ORM.

**Consequences**:
- (+) Strong ACID compliance for progress data
- (+) JSON columns for flexible schemas
- (+) Excellent tooling ecosystem
- (-) Vertical scaling limits

### ADR-003: Multiple Mobile Frameworks

**Context**: Need mobile apps for iOS and Android.

**Decision**: Build both Flutter and React Native apps.

**Consequences**:
- (+) Compare cross-platform frameworks in practice
- (+) Community can choose preferred technology
- (+) Educational value for contributors
- (-) Maintenance burden of two codebases

---

## Appendices

### A. Technology Stack Summary

| Layer | Technology |
|-------|------------|
| Web Frontend | React, TypeScript, Tailwind CSS, Vite |
| Mobile (Flutter) | Dart, Riverpod, GoRouter, Hive |
| Mobile (React Native) | TypeScript, Zustand, React Navigation |
| API Server | Node.js, Express, TypeScript |
| Database | PostgreSQL, Drizzle ORM |
| Cache | Redis (Upstash) |
| Storage | Cloudflare R2 / AWS S3 |
| Hosting | Railway, Vercel, Cloudflare |
| CI/CD | GitHub Actions |

### B. Document History

| Version | Date | Author | Changes |
|---------|------|--------|---------|
| 1.0 | Feb 2026 | Architecture Team | Initial version |

---

*Document maintained by OpenLingo Architecture Team*
