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

const projectSchema = z.object({
  name: z.string().min(3).max(150),
  description: z.string().optional(),
  status: z.enum(['PLANNING', 'ACTIVE', 'ON_HOLD', 'COMPLETED']).default('PLANNING'),
  dueDate: z.string().optional(),
});

// GET /api/v1/projects (All roles in the tenant can view)
router.get('/', async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  const orgId = req.tenant!.organizationId;
  const result = await pool.query(
    'SELECT * FROM projects WHERE organization_id = $1 ORDER BY created_at DESC',
    [orgId]
  );
  res.json({ data: result.rows });
});

// POST /api/v1/projects (Only Admin, Owner, PM)
router.post(
  '/',
  authorizeRoles('PLATFORM_ADMIN', 'ORG_OWNER', 'PROJECT_MANAGER'),
  async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    const parsed = projectSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.flatten() });
      return;
    }

    const orgId = req.tenant!.organizationId;
    const { name, description, status, dueDate } = parsed.data;

    const result = await pool.query(
      `INSERT INTO projects (organization_id, name, description, status, manager_id, due_date)
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
      [orgId, name, description || '', status, req.user!.userId, dueDate || null]
    );

    await pool.query(
      `INSERT INTO audit_events (organization_id, actor_id, entity_type, entity_id, action)
       VALUES ($1, $2, 'PROJECT', $3, $4)`,
      [orgId, req.user!.userId, result.rows[0].id, `Created project "${name}"`]
    );

    res.status(201).json({ data: result.rows[0] });
  }
);

export default router;