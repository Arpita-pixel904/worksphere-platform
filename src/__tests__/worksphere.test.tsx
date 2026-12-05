import { fireEvent, render, screen } from '@testing-library/react';
import WorkSphereDashboard from '@/app/page';
import { createProjectSchema } from '@/lib/validations';

describe('WorkSphere Assessment 01 - Frontend Architecture', () => {
  test('enforces multi-tenant data isolation when switching organizations', () => {
    render(<WorkSphereDashboard />);

    expect(screen.getByText('Orion LMS Core Migration')).toBeInTheDocument();
    expect(screen.queryByText('Billing Webhook Pipeline')).not.toBeInTheDocument();

    const tenantSelect = screen.getByLabelText(/select organization/i);
    fireEvent.change(tenantSelect, { target: { value: 'org-acme' } });

    expect(screen.getByText('Billing Webhook Pipeline')).toBeInTheDocument();
    expect(screen.queryByText('Orion LMS Core Migration')).not.toBeInTheDocument();
  });

  test('enforces role-based UI access for project creation', () => {
    render(<WorkSphereDashboard />);

    expect(screen.getByRole('button', { name: /new project/i })).toBeInTheDocument();

    const roleSelect = screen.getByLabelText(/active role/i);
    fireEvent.change(roleSelect, { target: { value: 'team_member' } });

    expect(screen.queryByRole('button', { name: /new project/i })).not.toBeInTheDocument();
    expect(
      screen.getByText(/project creation restricted to org owner \/ pm/i)
    ).toBeInTheDocument();
  });

  test('validates project creation schema inputs with Zod', () => {
    const invalidResult = createProjectSchema.safeParse({
      name: 'AB',
      code: 'invalid',
      priority: 'HIGH',
      dueDate: '',
    });
    expect(invalidResult.success).toBe(false);

    const validResult = createProjectSchema.safeParse({
      name: 'Customer Onboarding Portal',
      code: 'ORN-05',
      priority: 'HIGH',
      dueDate: '2026-12-30',
    });
    expect(validResult.success).toBe(true);
  });
});