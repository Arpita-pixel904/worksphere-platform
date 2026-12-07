import test from 'node:test';
import assert from 'node:assert/strict';
import {
  applyOptimisticTaskUpdate,
  formatTaskETag,
  parseExpectedVersion,
  OptimisticConcurrencyError,
  VersionedTask,
} from '../src/modules/tasks/concurrency';
import { rateLimiter } from '../src/middlewares/hardeningMiddleware';

test('Optimistic Concurrency Control increments version on valid match and throws 409 on stale concurrent write', () => {
  const initialTask: VersionedTask = {
    id: 'task-101',
    organization_id: 'org-acme',
    title: 'Design Multi-Tenant Schema',
    status: 'IN_PROGRESS',
    priority: 'HIGH',
    version: 1,
  };

  // User A updates task with version 1 -> succeeds and bumps version to 2
  const updatedByUserA = applyOptimisticTaskUpdate(initialTask, 1, {
    status: 'IN_REVIEW',
  });
  assert.equal(updatedByUserA.version, 2);
  assert.equal(updatedByUserA.status, 'IN_REVIEW');
  assert.equal(formatTaskETag('task-101', 2), '"task-task-101-v2"');

  // User B concurrently tries to update stale version 1 -> rejected with 409 Conflict
  assert.throws(
    () =>
      applyOptimisticTaskUpdate(updatedByUserA, 1, {
        title: 'Conflicting Overwrite Title',
      }),
    (err: unknown) => {
      assert.ok(err instanceof OptimisticConcurrencyError);
      assert.equal(err.statusCode, 409);
      assert.equal(err.currentVersion, 2);
      return true;
    }
  );
});

test('parseExpectedVersion extracts version from payload or HTTP If-Match ETag header', () => {
  assert.equal(parseExpectedVersion(3, undefined), 3);
  assert.equal(parseExpectedVersion(undefined, '"task-101-v4"'), 4);
  assert.equal(parseExpectedVersion(undefined, undefined), null);
});

test('rateLimiter returns 429 when tenant exceeds max requests per window', () => {
  const limiter = rateLimiter(2, 60_000);
  const req: any = { ip: '10.0.0.1', headers: { 'x-organization-id': 'org-rate-test' } };

  const makeRes = () => {
    const res: any = {
      statusCode: 200,
      headers: {} as Record<string, string>,
      setHeader(k: string, v: string) {
        this.headers[k] = v;
      },
      status(code: number) {
        this.statusCode = code;
        return this;
      },
      json(payload: unknown) {
        this.body = payload;
        return this;
      },
    };
    return res;
  };

  let passed = 0;
  limiter(req, makeRes(), () => { passed++; });
  limiter(req, makeRes(), () => { passed++; });

  const blockedRes = makeRes();
  limiter(req, blockedRes, () => { passed++; });

  assert.equal(passed, 2);
  assert.equal(blockedRes.statusCode, 429);
  assert.ok(blockedRes.headers['Retry-After']);
});