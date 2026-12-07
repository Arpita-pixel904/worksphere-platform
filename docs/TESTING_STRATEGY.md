# WorkSphere Testing Strategy (Assessment 12)

## 1. Test Pyramid & Coverage Layers
| Layer | Tooling | Scope & Verification |
| :--- | :--- | :--- |
| **Frontend Component & UI Tests** | Jest + React Testing Library (`frontend/__tests__/`) | Tenant switcher isolation, role-aware action rendering, form validation |
| **Backend Unit & Security Tests** | Node Test Runner + `tsx` (`backend/tests/*.test.ts`) | JWT verification, `x-organization-id` scoping, RBAC guards, HMAC webhook signatures, optimistic concurrency (`409`) |
| **Python Analytics Tests** | `pytest` (`analytics-service/tests/`) | Workload calculation, deadline risk scoring, tenant aggregation isolation |
| **Container & CI Gateways** | GitHub Actions (`.github/workflows/ci.yml`) | Automated lint, `tsc --noEmit`, unit/integration suites, and multi-stage Docker builds on every PR/push |

## 2. Critical Failure & Edge-Case Scenarios Covered
1. **Cross-Tenant Access Attempt:** Request without `x-organization-id` returns `400`; non-member `orgId` returns `403`.
2. **Privilege Escalation:** `AUDITOR` or `TEAM_MEMBER` calling `ORG_OWNER` endpoints receives `403 Forbidden`.
3. **Duplicate / Spoofed Webhooks:** Invalid HMAC signature returns `401`; replayed `eventId` is ignored idempotently via `processed_webhook_events` primary key lock.
4. **Concurrent Task Edits:** Stale `version` header/payload on `PATCH /api/v1/tasks/:id` returns `409 Conflict` with latest server state.