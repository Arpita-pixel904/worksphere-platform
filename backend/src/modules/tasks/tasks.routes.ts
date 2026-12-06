import { Router, Response } from 'express';
import { z } from 'zod';
import { pool } from '../../config/db';
import {
  authenticateJWT,
  requireTenantMembership,
  AuthenticatedRequest,
} from '../../middlewares/authMiddleware';
import { authorizeRoles } from '../../middlewares/rbacMiddleware';

const router = Router();

router.use(authenticateJWT, requireTenantMembership);

const createTaskSchema = z.object({
  projectId: z.string().uuid(),
  title: z.string().min(3).max(200),
  description: z.string().optional(),
  status: z.enum(['TODO', 'IN_PROGRESS', 'IN_REVIEW', 'DONE']).default('TODO'),
  priority: z.enum(['LOW', 'MEDIUM', 'HIGH', 'URGENT']).default('MEDIUM'),
  assigneeId: z.string().uuid().optional(),
  dueDate: z.string().optional(),
});

// GET /api/v1/tasks
router.get('/', async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  const orgId = req.tenant!.organizationId;
  const { projectId, status } = req.query;

  const conditions = ['organization_id = $1'];
  const values: unknown[] = [orgId];

  if (projectId) {
    values.push(projectId);
    conditions.push(`project_id = $${values.length}`);
  }
  if (status) {
    values.push(status);
    conditions.push(`status = $${values.length}`);
  }

  const query = `SELECT * FROM tasks WHERE ${conditions.join(' AND ')} ORDER BY created_at DESC`;
  const result = await pool.query(query, values);
  res.json({ data: result.rows });
});

// POST /api/v1/tasks (Blocked for AUDITOR)
router.post(
  '/',
  authorizeRoles('PLATFORM_ADMIN', 'ORG_OWNER', 'PROJECT_MANAGER', 'TEAM_MEMBER'),
  async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    const parsed = createTaskSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.flatten() });
      return;
    }

    const orgId = req.tenant!.organizationId;
    const { projectId, title, description, status, priority, assigneeId, dueDate } = parsed.data;

    // Verify project belongs to same tenant
    const projCheck = await pool.query(
      'SELECT id FROM projects WHERE id = $1 AND organization_id = $2',
      [projectId, orgId]
    );
    if (projCheck.rows.length === 0) {
      res.status(404).json({ error: 'Project not found in your organization' });
      return;
    }

    const result = await pool.query(
      `INSERT INTO tasks (organization_id, project_id, title, description, status, priority, assignee_id, due_date)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *`,
      [orgId, projectId, title, description || '', status, priority, assigneeId || null, dueDate || null]
    );

    res.status(201).json({ data: result.rows[0] });
  }
);

// PATCH /api/v1/tasks/:taskId (Optimistic Concurrency Control)
router.patch(
  '/:taskId',
  authorizeRoles('PLATFORM_ADMIN', 'ORG_OWNER', 'PROJECT_MANAGER', 'TEAM_MEMBER'),
  async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    const orgId = req.tenant!.organizationId;
    const { taskId } = req.params;
    const { status, priority, expectedVersion } = req.body;

    if (typeof expectedVersion !== 'number') {
      res.status(400).json({ error: 'expectedVersion (number) is required to prevent stale updates' });
      return;
    }

    const result = await pool.query(
      `UPDATE tasks
       SET status = COALESCE($1, status),
           priority = COALESCE($2, priority),
           version = version + 1,
           updated_at = NOW()
       WHERE id = $3 AND organization_id = $4 AND version = $5
       RETURNING *`,
      [status || null, priority || null, taskId, orgId, expectedVersion]
    );

    if (result.rows.length === 0) {
      res.status(409).json({
        error: 'Conflict: Task was modified by another user or does not exist. Refresh and retry.',
      });
      return;
    }

    res.json({ data: result.rows[0] });
  }
);

export default router;