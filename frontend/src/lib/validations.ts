import { z } from 'zod';

export const loginSchema = z.object({
  email: z.string().email('Please enter a valid work email'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

export const createProjectSchema = z.object({
  name: z.string().min(3, 'Project name must be at least 3 characters').max(80),
  description: z.string().min(10, 'Description must be at least 10 characters').max(500),
  status: z.enum(['PLANNING', 'ACTIVE', 'ON_HOLD', 'COMPLETED']),
  dueDate: z.string().min(1, 'Due date is required'),
});

export const createTaskSchema = z.object({
  title: z.string().min(3, 'Task title must be at least 3 characters').max(120),
  description: z.string().min(5, 'Add a brief description').max(500),
  projectId: z.string().min(1, 'Select a project'),
  priority: z.enum(['LOW', 'MEDIUM', 'HIGH', 'URGENT']),
  status: z.enum(['TODO', 'IN_PROGRESS', 'IN_REVIEW', 'DONE']),
  assigneeId: z.string().min(1, 'Assign to a team member'),
  dueDate: z.string().min(1, 'Due date is required'),
});

export type LoginFormValues = z.infer<typeof loginSchema>;
export type CreateProjectFormValues = z.infer<typeof createProjectSchema>;
export type CreateTaskFormValues = z.infer<typeof createTaskSchema>;