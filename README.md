# Actual Ice Mineral Company - Enterprise Water Management Platform

Production-ready, highly secure, scalable water delivery operations and business intelligence platform built for **Actual Ice Mineral Company**, located at **Kwesimintsim Highway, Opposite Risen Christ Church, Takoradi, Western Region, Ghana**.

---

## 🏗 System Architecture Overview

```
                        ┌─────────────────────────────────────────────────────────┐
                        │                  CLIENT APPLICATIONS                    │
                        ├──────────────────────────┬──────────────────────────────┤
                        │ Customer Mobile (Expo)   │ Driver Mobile (Expo)         │
                        │ Web Admin (Next.js 14)   │ WhatsApp/SMS Bot (Twilio)    │
                        └────────────┬─────────────┴──────────────┬───────────────┘
                                     │                            │
                                     ▼                            ▼
                        ┌─────────────────────────────────────────────────────────┐
                        │              NGINX REVERSE PROXY / CLOUDFLARE           │
                        │        SSL Termination, DDoS Shield, Edge Caching       │
                        └────────────────────────────┬────────────────────────────┘
                                                     │
                                                     ▼
                        ┌─────────────────────────────────────────────────────────┐
                        │           FASTIFY / NODE.JS API CLUSTER                 │
                        │  - JWT & Phone OTP Auth   - Order State Machine         │
                        │  - Bottle Ledger & CLV    - PostGIS Geofencing          │
                        │  - Real-Time WebSockets   - AI Agent Micro-Orchestrator │
                        └──────┬─────────────────────┬─────────────────────┬──────┘
                               │                     │                     │
                               ▼                     ▼                     ▼
          ┌───────────────────────────┐ ┌─────────────────────────┐ ┌───────────────┐
          │   PostgreSQL 16 + PostGIS │ │    Redis 7 / Valkey     │ │  OpenAI GPT-4o│
          │  ACID Ledger, Inventory,  │ │  BullMQ Task Queues,    │ │  BI Analyst & │
          │  Users, Orders, Audit Log │ │  Live Driver GPS PubSub │ │  Customer Bot │
          └───────────────────────────┘ └─────────────────────────┘ └───────────────┘
```

---

## 📂 Monorepo Structure

```
actual-ice-minerals/
├── apps/
│   ├── api/                     # Fastify high-throughput REST & WebSocket backend
│   │   ├── src/
│   │   │   ├── config/          # Zod environment validation
│   │   │   ├── modules/
│   │   │   │   ├── auth/        # OTP generation, rate limiting, JWT issuance
│   │   │   │   ├── orders/      # ACID order creation, bottle deposit logic
│   │   │   │   ├── inventory/   # Warehouse stock & empty bottle ledger
│   │   │   │   ├── tracking/    # Real-time driver GPS & route optimization
│   │   │   │   ├── finance/     # P&L, expense tracking, invoice generation
│   │   │   │   └── ai/          # Admin BI SQL agent & Customer chatbot
│   │   │   └── server.ts
│   │   └── package.json
│   ├── web-admin/               # Next.js 14 (App Router) + Tailwind + shadcn/ui
│   │   ├── app/                 # Dashboard, Orders, Fleet Map, Analytics, AI Studio
│   │   └── package.json
│   ├── mobile-customer/         # React Native (Expo SDK 51) for iOS & Android
│   └── mobile-driver/           # Lightweight Driver App with turn-by-turn navigation
├── packages/
│   ├── database/                # PostgreSQL schema DDL & Prisma ORM definitions
│   │   ├── schema.sql           # Raw PostgreSQL DDL with triggers & GIST indexes
│   │   └── prisma/schema.prisma # Prisma models & relations
│   ├── types/                   # Shared TypeScript contracts, DTOs & socket events
│   ├── ui/                      # Shared Tailwind UI components
│   └── eslint-config/           # Monorepo linting standards
├── docker-compose.yml           # Local dev environment (PostgreSQL + PostGIS + Redis)
├── turbo.json                   # Turborepo task pipeline
└── package.json                 # Monorepo workspace root
```

---

## 🚀 Quick Start (Local Development)

### 1. Prerequisites
- **Node.js**: `v20.x` or higher
- **pnpm**: `v9.x`
- **Docker Desktop**: For PostgreSQL with PostGIS & Redis

### 2. Environment Setup
```bash
# Clone the repository
git clone <repo-url>
cd "Actual Ice Minerals"

# Install all dependencies across monorepo
pnpm install

# Start PostgreSQL and Redis via Docker
docker-compose up -d

# Generate Prisma Client & Run Migrations
pnpm db:generate
pnpm db:migrate

# Start all applications concurrently
pnpm dev
```
