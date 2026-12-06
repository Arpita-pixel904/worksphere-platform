import { Organization, User, Membership, Project, Task, AuditEvent } from '@/types';

export const MOCK_USERS: User[] = [
  { id: 'u1', name: 'Aarav Sharma', email: 'aarav@worksphere.io' },
  { id: 'u2', name: 'Priya Nair', email: 'priya@worksphere.io' },
  { id: 'u3', name: 'Rohan Verma', email: 'rohan@worksphere.io' },
  { id: 'u4', name: 'Sneha Kulkarni', email: 'sneha@worksphere.io' },
];

export const MOCK_ORGANIZATIONS: Organization[] = [
  { id: 'org_1', name: 'Acme Tech Solutions', slug: 'acme-tech', plan: 'PRO' },
  { id: 'org_2', name: 'Nova FinTech Corp', slug: 'nova-fintech', plan: 'ENTERPRISE' },
];

export const MOCK_MEMBERSHIPS: Membership[] = [
  { id: 'm1', userId: 'u1', organizationId: 'org_1', role: 'ORG_OWNER' },
  { id: 'm2', userId: 'u1', organizationId: 'org_2', role: 'AUDITOR' },
  { id: 'm3', userId: 'u2', organizationId: 'org_1', role: 'PROJECT_MANAGER' },
  { id: 'm4', userId: 'u3', organizationId: 'org_1', role: 'TEAM_MEMBER' },
  { id: 'm5', userId: 'u4', organizationId: 'org_1', role: 'AUDITOR' },
];

export const MOCK_PROJECTS: Project[] = [
  {
    id: 'proj_1',
    organizationId: 'org_1',
    name: 'Cloud Migration v2',
    description: 'Migrate legacy monolith workloads to containerized Kubernetes clusters.',
    status: 'ACTIVE',
    managerId: 'u2',
    dueDate: '2026-12-28',
    progress: 68,
  },
  {
    id: 'proj_2',
    organizationId: 'org_1',
    name: 'Customer Portal Redesign',
    description: 'Revamp self-service onboarding and billing flows with Next.js.',
    status: 'PLANNING',
    managerId: 'u2',
    dueDate: '2027-01-15',
    progress: 25,
  },
  {
    id: 'proj_3',
    organizationId: 'org_2',
    name: 'Payment Gateway Compliance',
    description: 'PCI-DSS audit readiness and real-time fraud webhook integration.',
    status: 'ACTIVE',
    managerId: 'u1',
    dueDate: '2026-12-20',
    progress: 82,
  },
];

export const MOCK_TASKS: Task[] = [
  {
    id: 'task_1',
    organizationId: 'org_1',
    projectId: 'proj_1',
    title: 'Configure PostgreSQL Read Replicas',
    description: 'Set up streaming replication and verify failover latency.',
    status: 'IN_PROGRESS',
    priority: 'HIGH',
    assigneeId: 'u3',
    dueDate: '2026-12-12',
  },
  {
    id: 'task_2',
    organizationId: 'org_1',
    projectId: 'proj_1',
    title: 'Implement JWT Refresh Rotation',
    description: 'Add token family tracking and reuse detection in auth middleware.',
    status: 'DONE',
    priority: 'URGENT',
    assigneeId: 'u2',
    dueDate: '2026-12-08',
  },
  {
    id: 'task_3',
    organizationId: 'org_1',
    projectId: 'proj_2',
    title: 'Design Role-Based Dashboard Wireframes',
    description: 'Create responsive layouts for Owner, PM, and Auditor views.',
    status: 'TODO',
    priority: 'MEDIUM',
    assigneeId: 'u3',
    dueDate: '2026-12-18',
  },
  {
    id: 'task_4',
    organizationId: 'org_2',
    projectId: 'proj_3',
    title: 'Verify Webhook HMAC Signatures',
    description: 'Ensure incoming payment webhooks reject invalid timestamps.',
    status: 'IN_REVIEW',
    priority: 'URGENT',
    assigneeId: 'u1',
    dueDate: '2026-12-10',
  },
];

export const MOCK_AUDIT_EVENTS: AuditEvent[] = [
  {
    id: 'aud_1',
    organizationId: 'org_1',
    actorName: 'Aarav Sharma',
    action: 'Updated role for Sneha Kulkarni to AUDITOR',
    entityType: 'MEMBER',
    timestamp: '2026-12-06 10:15 AM',
  },
  {
    id: 'aud_2',
    organizationId: 'org_1',
    actorName: 'Priya Nair',
    action: 'Created project "Customer Portal Redesign"',
    entityType: 'PROJECT',
    timestamp: '2026-12-05 04:40 PM',
  },
  {
    id: 'aud_3',
    organizationId: 'org_2',
    actorName: 'Aarav Sharma',
    action: 'Exported compliance audit trail CSV',
    entityType: 'AUTH',
    timestamp: '2026-12-06 09:05 AM',
  },
];