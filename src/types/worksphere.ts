export type UserRole =
  | 'platform_admin'
  | 'org_owner'
  | 'project_manager'
  | 'team_member';

export interface Organization {
  id: string;
  name: string;
  plan: 'Enterprise' | 'Growth';
  activeUsers: number;
}

export interface Project {
  id: string;
  orgId: string;
  name: string;
  code: string;
  status: 'Active' | 'Planning' | 'At Risk';
  priority: 'LOW' | 'MEDIUM' | 'HIGH';
  progress: number;
  lead: string;
  dueDate: string;
}

export interface CoreModule {
  id: string;
  title: string;
  description: string;
  allowedRoles: UserRole[];
  status: 'Ready' | 'In Progress';
}