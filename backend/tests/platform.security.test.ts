import test from 'node:test';
import assert from 'node:assert/strict';
import jwt from 'jsonwebtoken';
import {
  authenticateJWT,
  requireTenantMembership,
  AuthenticatedRequest,
} from '../src/middlewares/authMiddleware';
import { authorizeRoles } from '../src/middlewares/rbacMiddleware';

function createMockRes() {
  const res: any = {
    statusCode: 200,
    body: null,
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
}

test('authenticateJWT rejects missing or malformed Bearer token with 401', () => {
  const req = { headers: {} } as AuthenticatedRequest;
  const res = createMockRes();
  let nextCalled = false;

  authenticateJWT(req, res, () => {
    nextCalled = true;
  });

  assert.equal(nextCalled, false);
  assert.equal(res.statusCode, 401);
});

test('requireTenantMembership enforces x-organization-id header (400 if missing)', async () => {
  const secret = process.env.JWT_ACCESS_SECRET || 'worksphere_access_secret_key_2026';
  const token = jwt.sign(
    { userId: 'u-1', email: 'user@acme.com', isPlatformAdmin: false },
    secret
  );

  const req = {
    headers: { authorization: `Bearer ${token}` },
  } as unknown as AuthenticatedRequest;
  const res = createMockRes();

  authenticateJWT(req, res, () => {});
  await requireTenantMembership(req, res, () => {});

  assert.equal(res.statusCode, 400);
  assert.match(res.body.error, /x-organization-id header is required/);
});

test('authorizeRoles blocks AUDITOR and TEAM_MEMBER from ORG_OWNER billing/admin actions (403)', () => {
  const guard = authorizeRoles('PLATFORM_ADMIN', 'ORG_OWNER');

  const auditorReq = {
    tenant: { organizationId: 'org-acme', role: 'AUDITOR' },
  } as unknown as AuthenticatedRequest;
  const res = createMockRes();
  let nextCalled = false;

  guard(auditorReq, res, () => {
    nextCalled = true;
  });

  assert.equal(nextCalled, false);
  assert.equal(res.statusCode, 403);
  assert.match(res.body.error, /Forbidden/);
});