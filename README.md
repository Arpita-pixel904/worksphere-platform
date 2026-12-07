# WorkSphere — Multi-Tenant SaaS Project Management & Analytics Platform

WorkSphere is an enterprise multi-tenant project management and workflow analytics platform built across **Next.js (TypeScript)**, **Node.js/Express (TypeScript)**, **Python FastAPI**, and **PostgreSQL**, containerized with Docker and automated via GitHub Actions CI/CD.

## Live & Repository Links
- **Frontend Deployment (Vercel):** `https://worksphere-platform.vercel.app`
- **GitHub Repository:** `https://github.com/Arpita-pixel904/worksphere-platform`
- **Core API OpenAPI / Swagger Docs:** `http://localhost:5000/api/docs` (`/api/openapi.json`)
- **Analytics API Swagger Docs:** `http://localhost:8000/docs`

## System Architecture
- **`frontend/`**: Next.js App Router, TypeScript, Tailwind CSS, Zod validation, RBAC-aware UI, and tenant workspace isolation.
- **`backend/`**: Node.js + Express REST API (`/api/v1`), JWT authentication, `x-organization-id` multi-tenant isolation, RBAC guards (`PLATFORM_ADMIN`, `ORG_OWNER`, `PROJECT_MANAGER`, `TEAM_MEMBER`, `AUDITOR`), optimistic concurrency control (`version` / `ETag` `409 Conflict`), rate limiting, and HMAC-verified idempotent webhooks.
- **`analytics-service/`**: Python (`worksphere_analytics` package + FastAPI service) computing tenant workload balance, overdue task risk, and sprint throughput.
- **`docker-compose.yml`**: Multi-stage non-root Dockerfiles for all services with PostgreSQL 16, Redis 7, health checks, and internal network isolation.

## Assessments 01–15 Completion Index
| # | Assessment Area | Key Deliverables |
| :--- | :--- | :--- |
| **01–02** | Frontend Architecture & Multi-Tenancy | Next.js App Router, tenant switcher, Zod forms, RBAC UI |
| **03–04** | Core Backend & PostgreSQL Schema | Multi-tenant normalized schema (`schema.sql`, `seed.sql`), JWT auth, RBAC middleware |
| **05–07** | Python Analytics & Full-Stack Sync | `worksphere_analytics` package, FastAPI endpoints, live frontend API hooks |
| **08** | Third-Party Integrations & Webhooks | Email, presigned storage, sandbox billing, HMAC-SHA256 & idempotent `processed_webhook_events` |
| **09** | Docker & Multi-Service Orchestration | Non-root multi-stage Dockerfiles + `docker-compose.yml` (Postgres, Redis, healthchecks) |
| **10–11** | Git Collaboration & CI/CD Pipeline | `.github/CODEOWNERS`, PR template, `CONTRIBUTING.md`, GitHub Actions CI/CD |
| **12–13** | Testing Strategy & OpenAPI Docs | Security/RBAC/webhook test suites, `docs/TESTING_STRATEGY.md`, `/api/docs` Swagger UI |
| **14–15** | Production Hardening & Capstone | Rate limiting, `X-Request-Id` JSON tracing, `docs/OPERATIONS_RUNBOOK.md`, Optimistic Concurrency Control (`version`/`ETag`) |

## Quick Start (Local & Docker)
```bash
# Run all services with Docker Compose
docker compose up --build

# Run Backend Test Suites (Integrations, Security/RBAC, Concurrency)
cd backend && npx tsx --test tests/*.test.ts

# Run Python Analytics Test Suite
cd analytics-service && pytest -v