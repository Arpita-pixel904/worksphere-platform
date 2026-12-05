import { z } from 'zod';

export const createProjectSchema = z.object({
  name: z
    .string()
    .trim()
    .min(3, 'Project name must be at least 3 characters')
    .max(60, 'Project name cannot exceed 60 characters'),
  code: z
    .string()
    .trim()
    .regex(/^[A-Z]{2,5}-\d{2}$/, 'Code must follow format like ORN-01'),
  priority: z.enum(['LOW', 'MEDIUM', 'HIGH']),
  dueDate: z.string().min(1, 'Target due date is required'),
});

export type CreateProjectInput = z.infer<typeof createProjectSchema>;