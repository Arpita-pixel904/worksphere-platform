export type Role =
  | 'PLATFORM_ADMIN'
  | 'ORG_OWNER'
  | 'PROJECT_MANAGER'
  | 'TEAM_MEMBER'
  | 'AUDITOR';

export interface User {
  id: string;
  name: string;
  email: string;
  avatarUrl?: string;
}

export interface Organization {
  id: string;
  name: string;
  slug: string;
  plan: 'FREE' | 'PRO' | 'ENTERPRISE';
}

export interface Membership {
  id: string;
  userId: string;
  organizationId: string;
  role: Role;
}

export type ProjectStatus = 'PLANNING' | 'ACTIVE' | 'ON_HOLD' | 'COMPLETED';

export interface Project {
  id: string;
  organizationId: string;
  name: string;
  description: string;
  status: ProjectStatus;
  managerId: string;
  dueDate: string;
  progress: number; // 0 to 100
}

export type TaskStatus = 'TODO' | 'IN_PROGRESS' | 'IN_REVIEW' | 'DONE';
export type TaskPriority = 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';

export interface Task {
  id: string;
  organizationId: string;
  projectId: string;
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  assigneeId: string;
  dueDate: string;
}

export interface AuditEvent {
  id: string;
  organizationId: string;
  actorName: string;
  action: string;
  entityType: 'PROJECT' | 'TASK' | 'MEMBER' | 'AUTH';
  timestamp: string;
}