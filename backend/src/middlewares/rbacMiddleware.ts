import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from './authMiddleware';

type AllowedRole = 'PLATFORM_ADMIN' | 'ORG_OWNER' | 'PROJECT_MANAGER' | 'TEAM_MEMBER' | 'AUDITOR';

export function authorizeRoles(...allowedRoles: AllowedRole[]) {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
    if (!req.tenant) {
      res.status(403).json({ error: 'Tenant context not established' });
      return;
    }

    if (!allowedRoles.includes(req.tenant.role)) {
      res.status(403).json({
        error: `Forbidden: Role '${req.tenant.role}' does not have permission for this action`,
      });
      return;
    }

    next();
  };
}