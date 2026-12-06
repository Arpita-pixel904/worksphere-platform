import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { pool } from '../config/db';

export interface AuthUserPayload {
  userId: string;
  email: string;
  isPlatformAdmin: boolean;
}

export interface AuthenticatedRequest extends Request {
  user?: AuthUserPayload;
  tenant?: {
    organizationId: string;
    role: 'PLATFORM_ADMIN' | 'ORG_OWNER' | 'PROJECT_MANAGER' | 'TEAM_MEMBER' | 'AUDITOR';
  };
}

export function authenticateJWT(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): void {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Missing or invalid Authorization header' });
    return;
  }

  const token = authHeader.split(' ')[1];
  try {
    const secret = process.env.JWT_ACCESS_SECRET || 'worksphere_access_secret_key_2026';
    const decoded = jwt.verify(token, secret) as AuthUserPayload;
    req.user = decoded;
    next();
  } catch {
    res.status(401).json({ error: 'Access token expired or invalid' });
  }
}

export async function requireTenantMembership(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  if (!req.user) {
    res.status(401).json({ error: 'Unauthorized' });
    return;
  }

  const orgId = req.headers['x-organization-id'] as string;
  if (!orgId) {
    res.status(400).json({ error: 'x-organization-id header is required for tenant scoping' });
    return;
  }

  try {
    if (req.user.isPlatformAdmin) {
      req.tenant = { organizationId: orgId, role: 'PLATFORM_ADMIN' };
      next();
      return;
    }

    const result = await pool.query(
      'SELECT role FROM memberships WHERE user_id = $1 AND organization_id = $2',
      [req.user.userId, orgId]
    );

    if (result.rows.length === 0) {
      res.status(403).json({ error: 'Access denied: You are not a member of this organization' });
      return;
    }

    req.tenant = {
      organizationId: orgId,
      role: result.rows[0].role,
    };
    next();
  } catch (err) {
    console.error('Tenant verification error:', err);
    res.status(500).json({ error: 'Internal server error during tenant check' });
  }
}