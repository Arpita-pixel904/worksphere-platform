import { CoreModule, Organization, Project, UserRole } from '@/types/worksphere';

export const ROLE_LABELS: Record<UserRole, { label: string; badge: string; scope: string }> = {
  platform_admin: {
    label: 'Platform Administrator',
    badge: 'bg-purple-100 text-purple-800 border-purple-200',
    scope: 'Global multi-tenant governance, system health & audit oversight',
  },
  org_owner: {
    label: 'Organization Owner',
    badge: 'bg-blue-100 text-blue-800 border-blue-200',
    scope: 'Tenant settings, billing, user directory & org-wide analytics',
  },
  project_manager: {
    label: 'Project Manager',
    badge: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    scope: 'Projects, milestones, task assignment & workflow automation rules',
  },
  team_member: {
    label: 'Team Member',
    badge: 'bg-amber-100 text-amber-800 border-amber-200',
    scope: 'Assigned tasks, subtasks, file attachments & activity timeline',
  },
};

export const ORGANIZATIONS: Organization[] = [
  { id: 'org-tayana', name: 'Tayana Solutions Corp', plan: 'Enterprise', activeUsers: 48 },
  { id: 'org-acme', name: 'Acme Cloud Labs', plan: 'Growth', activeUsers: 19 },
];

export const INITIAL_PROJECTS: Project[] = [
  {
    id: 'PRJ-101',
    orgId: 'org-tayana',
    name: 'Orion LMS Core Migration',
    code: 'ORN-01',
    status: 'Active',
    priority: 'HIGH',
    progress: 74,
    lead: 'Arpita Gupta',
    dueDate: '2026-12-28',
  },
  {
    id: 'PRJ-102',
    orgId: 'org-tayana',
    name: 'Automated SLA Notification Engine',
    code: 'SLA-04',
    status: 'Planning',
    priority: 'MEDIUM',
    progress: 35,
    lead: 'Rohan Sharma',
    dueDate: '2027-01-15',
  },
  {
    id: 'PRJ-201',
    orgId: 'org-acme',
    name: 'Billing Webhook Pipeline',
    code: 'ACM-09',
    status: 'At Risk',
    priority: 'HIGH',
    progress: 52,
    lead: 'Sneha Nair',
    dueDate: '2026-12-22',
  },
];

export const CORE_MODULES: CoreModule[] = [
  {
    id: 'orgs-teams',
    title: 'Organizations & Teams',
    description: 'Tenant isolation boundaries, workspace roles, and team structures.',
    allowedRoles: ['platform_admin', 'org_owner'],
    status: 'Ready',
  },
  {
    id: 'user-directory',
    title: 'User Directory',
    description: 'Role-based member directory with invite and access controls.',
    allowedRoles: ['platform_admin', 'org_owner', 'project_manager'],
    status: 'Ready',
  },
  {
    id: 'projects-milestones',
    title: 'Projects & Milestones',
    description: 'Delivery roadmaps, sprint targets, and milestone health tracking.',
    allowedRoles: ['platform_admin', 'org_owner', 'project_manager', 'team_member'],
    status: 'Ready',
  },
  {
    id: 'tasks-subtasks',
    title: 'Tasks & Subtasks',
    description: 'Granular work breakdown, priorities, assignees, and due dates.',
    allowedRoles: ['org_owner', 'project_manager', 'team_member'],
    status: 'Ready',
  },
  {
    id: 'comments-attachments',
    title: 'Comments & Attachments',
    description: 'Threaded task discussions and scoped file uploads.',
    allowedRoles: ['org_owner', 'project_manager', 'team_member'],
    status: 'Ready',
  },
  {
    id: 'activity-timeline',
    title: 'Activity Timeline',
    description: 'Real-time chronological feed of project and task updates.',
    allowedRoles: ['platform_admin', 'org_owner', 'project_manager', 'team_member'],
    status: 'Ready',
  },
  {
    id: 'workflow-rules',
    title: 'Workflow Rules',
    description: 'Trigger-action automation for status transitions and escalations.',
    allowedRoles: ['org_owner', 'project_manager'],
    status: 'Ready',
  },
  {
    id: 'notifications',
    title: 'Notifications',
    description: 'In-app alerts and SLA deadline reminders per user.',
    allowedRoles: ['platform_admin', 'org_owner', 'project_manager', 'team_member'],
    status: 'Ready',
  },
  {
    id: 'analytics',
    title: 'Analytics',
    description: 'Cycle time, throughput, and team workload performance metrics.',
    allowedRoles: ['platform_admin', 'org_owner', 'project_manager'],
    status: 'Ready',
  },
  {
    id: 'audit-logs',
    title: 'Audit Logs',
    description: 'Immutable security and permission change records per tenant.',
    allowedRoles: ['platform_admin', 'org_owner'],
    status: 'Ready',
  },
];