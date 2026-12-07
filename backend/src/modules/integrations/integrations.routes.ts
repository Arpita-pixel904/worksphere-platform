import { Router, Response, NextFunction } from 'express';
import { pool } from '../../config/db';
import {
  AuthenticatedRequest,
  authenticateJWT,
  requireTenantMembership,
} from '../../middlewares/authMiddleware';
import { authorizeRoles } from '../../middlewares/rbacMiddleware';
import { sendWorkspaceEmail } from '../../integrations/emailProvider';
import { createPresignedUpload } from '../../integrations/storageProvider';
import {
  createSandboxCheckoutSession,
  verifyWebhookSignature,
} from '../../integrations/billingProvider';

const router = Router();

// 1. Sandbox Billing Checkout (PLATFORM_ADMIN or ORG_OWNER only)
router.post(
  '/billing/checkout',
  authenticateJWT,
  requireTenantMembership,
  authorizeRoles('PLATFORM_ADMIN', 'ORG_OWNER'),
  async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const session = createSandboxCheckoutSession({
        organizationId: req.tenant!.organizationId,
        plan: req.body.plan,
      });
      res.status(201).json(session);
    } catch (err) {
      next(err);
    }
  }
);

// 2. Presigned Attachment Upload + DB Metadata (TEAM_MEMBER+)
router.post(
  '/tasks/:taskId/attachments/presign',
  authenticateJWT,
  requireTenantMembership,
  authorizeRoles('PLATFORM_ADMIN', 'ORG_OWNER', 'PROJECT_MANAGER', 'TEAM_MEMBER'),
  async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const taskId = String(req.params.taskId);      
      const { fileName, mimeType, sizeBytes } = req.body;
      const orgId = req.tenant!.organizationId;

      const taskCheck = await pool.query(
        'SELECT id FROM tasks WHERE id = $1 AND organization_id = $2',
        [taskId, orgId]
      );
      if (taskCheck.rows.length === 0) {
        res.status(404).json({ error: 'Task not found in this organization' });
        return;
      }

      const presigned = createPresignedUpload({
        organizationId: orgId,
        taskId,
        fileName,
        mimeType,
        sizeBytes,
      });

      const saved = await pool.query(
        `INSERT INTO attachments (organization_id, task_id, uploaded_by, file_name, mime_type, size_bytes, storage_key)
         VALUES ($1, $2, $3, $4, $5, $6, $7)
         RETURNING id, file_name, mime_type, size_bytes, storage_key, created_at`,
        [orgId, taskId, req.user!.userId, fileName, mimeType, sizeBytes, presigned.storageKey]
      );

      res.status(201).json({ attachment: saved.rows[0], upload: presigned });
    } catch (err) {
      next(err);
    }
  }
);

// 3. Calendar / Email Notification Dispatch (PROJECT_MANAGER+)
router.post(
  '/notifications/test-email',
  authenticateJWT,
  requireTenantMembership,
  authorizeRoles('PLATFORM_ADMIN', 'ORG_OWNER', 'PROJECT_MANAGER'),
  async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const result = await sendWorkspaceEmail({
        to: req.body.to,
        subject: req.body.subject || 'WorkSphere Task Reminder',
        template: 'task_reminder',
      });
      res.json(result);
    } catch (err) {
      next(err);
    }
  }
);

// 4. Idempotent Webhook Receiver (Signature Verified + Duplicate Safe)
router.post(
  '/webhooks/provider',
  async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    const client = await pool.connect();
    try {
      const signature = req.headers['x-webhook-signature'] as string | undefined;
      if (!verifyWebhookSignature(req.body, signature)) {
        res.status(401).json({ error: 'Invalid webhook signature' });
        return;
      }

      const {
        eventId,
        provider = 'sandbox-stripe',
        eventType,
        organizationId,
        data = {},
      } = req.body;

      if (!eventId || !eventType) {
        res.status(400).json({ error: 'eventId and eventType are required' });
        return;
      }

      await client.query('BEGIN');

      // Idempotency lock: insert eventId; if conflict, event was already processed
      const insertEvent = await client.query(
        `INSERT INTO processed_webhook_events (event_id, provider, event_type, organization_id, payload)
         VALUES ($1, $2, $3, $4, $5)
         ON CONFLICT (event_id) DO NOTHING
         RETURNING event_id`,
        [eventId, provider, eventType, organizationId || null, JSON.stringify(data)]
      );

      if (insertEvent.rowCount === 0) {
        await client.query('COMMIT');
        res.status(200).json({
          status: 'duplicate_ignored',
          eventId,
          message: 'Webhook event already processed idempotently',
        });
        return;
      }

      if (eventType === 'subscription.updated' && organizationId && data.plan) {
        await client.query(
          'UPDATE organizations SET plan = $1 WHERE id = $2',
          [String(data.plan).toUpperCase(), organizationId]
        );
        await client.query(
          `INSERT INTO audit_events (organization_id, action, entity_type, entity_id, metadata)
           VALUES ($1, 'SUBSCRIPTION_UPDATED', 'organization', $1, $2)`,
          [organizationId, JSON.stringify({ eventId, plan: data.plan })]
        );
      }

      await client.query('COMMIT');
      res.status(200).json({ status: 'processed', eventId, eventType });
    } catch (err) {
      await client.query('ROLLBACK');
      next(err);
    } finally {
      client.release();
    }
  }
);

export default router;