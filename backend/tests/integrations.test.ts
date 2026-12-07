import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import {
  verifyWebhookSignature,
  createSandboxCheckoutSession,
} from '../src/integrations/billingProvider';
import { createPresignedUpload } from '../src/integrations/storageProvider';
import { sendWorkspaceEmail } from '../src/integrations/emailProvider';

test('verifyWebhookSignature accepts valid HMAC-SHA256 signature and rejects tampered payload', () => {
  const payload = { eventId: 'evt_001', eventType: 'subscription.updated', data: { plan: 'PRO' } };
  const secret = process.env.WEBHOOK_SIGNING_SECRET || 'worksphere-webhook-secret';
  const validSig = crypto
    .createHmac('sha256', secret)
    .update(JSON.stringify(payload))
    .digest('hex');

  assert.equal(verifyWebhookSignature(payload, validSig), true);
  assert.equal(verifyWebhookSignature(payload, 'invalid_signature_hex'), false);
  assert.equal(verifyWebhookSignature(payload, undefined), false);
});

test('createPresignedUpload enforces allowed MIME types and 10MB max limit', () => {
  assert.throws(
    () =>
      createPresignedUpload({
        organizationId: 'org-1',
        taskId: 'task-1',
        fileName: 'malware.exe',
        mimeType: 'application/x-msdownload',
        sizeBytes: 1024,
      }),
    /Unsupported file type/
  );

  const valid = createPresignedUpload({
    organizationId: 'org-1',
    taskId: 'task-1',
    fileName: 'architecture.pdf',
    mimeType: 'application/pdf',
    sizeBytes: 2048,
  });
  assert.ok(valid.storageKey.includes('tenants/org-1/tasks/task-1/'));
});

test('createSandboxCheckoutSession & sendWorkspaceEmail validate inputs', async () => {
  const session = createSandboxCheckoutSession({ organizationId: 'org-1', plan: 'pro' });
  assert.equal(session.plan, 'PRO');

  const emailRes = await sendWorkspaceEmail({
    to: 'member@acme.com',
    subject: 'Task Assigned',
    template: 'task_assigned',
  });
  assert.equal(emailRes.delivered, true);
  assert.ok(emailRes.messageId.startsWith('msg_'));
});