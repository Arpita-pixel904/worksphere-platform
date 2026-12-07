# WorkSphere Production Hardening & Incident Runbook (Assessment 14)

## 1. Security & Observability Controls
- **HTTP Hardening:** `helmet()` security headers, strict `CORS_ORIGIN` allowlist, and JWT expiry verification.
- **Rate Limiting:** Sliding-window per-tenant/IP rate limiter (`120 req/min`) returning `429 Too Many Requests` with `Retry-After` headers.
- **Correlation Tracing:** Every request receives an `X-Request-Id` UUID header and emits structured JSON logs (`requestId`, `organizationId`, `statusCode`, `durationMs`).
- **Database Integrity:** Parameterized SQL queries, `organization_id` tenant scoping, and `processed_webhook_events` primary-key idempotency lock.

## 2. Incident Response & Rollback Runbook
| Incident Scenario | Detection Signal | Immediate Mitigation |
| :--- | :--- | :--- |
| **API Latency / DB Pool Saturation** | `durationMs > 2000ms` or `503` on `/health` | Check PostgreSQL active connections (`pg_stat_activity`), scale API replicas, inspect slow queries. |
| **Webhook Replay / Billing Spike** | High volume on `/api/v1/integrations/webhooks/provider` | Verify `x-webhook-signature` HMAC rejection logs; `processed_webhook_events` guarantees zero double-billing. |
| **Bad Deployment Regression** | GitHub Actions / Vercel health alert | Roll back Vercel deployment to last green commit or run `docker compose up -d --no-deps --build` on previous Git tag. |
| **Database Recovery** | Corrupted write or accidental deletion | Restore latest automated PostgreSQL snapshot (`pg_restore`) and replay verified audit/webhook logs. |