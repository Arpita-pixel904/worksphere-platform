import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { AuthProvider, useAuth } from '@/context/AuthContext';
import ProjectsPage from '@/app/(dashboard)/projects/page';
import { OrgSwitcher } from '@/components/layout/OrgSwitcher';

function TestWrapper({ children }: { children: React.ReactNode }) {
  return <AuthProvider>{children}</AuthProvider>;
}

function RoleControlHelper() {
  const { setDemoRole } = useAuth();
  return (
    <div>
      <button onClick={() => setDemoRole('AUDITOR')}>Set Auditor</button>
      <button onClick={() => setDemoRole('ORG_OWNER')}>Set Owner</button>
    </div>
  );
}

describe('WorkSphere Multi-Tenant Isolation & RBAC', () => {
  test('isolates projects strictly by active organization tenant', () => {
    render(
      <TestWrapper>
        <OrgSwitcher />
        <ProjectsPage />
      </TestWrapper>
    );

    // Default tenant: Acme Tech Solutions
    expect(screen.getByText('Cloud Migration v2')).toBeInTheDocument();
    expect(screen.queryByText('Payment Gateway Compliance')).not.toBeInTheDocument();

    // Switch tenant to Nova FinTech Corp (org_2)
    const switcher = screen.getByLabelText('Switch Organization');
    fireEvent.change(switcher, { target: { value: 'org_2' } });

    // Nova FinTech project should appear, Acme Tech project must disappear
    expect(screen.getByText('Payment Gateway Compliance')).toBeInTheDocument();
    expect(screen.queryByText('Cloud Migration v2')).not.toBeInTheDocument();
  });

  test('enforces RBAC: hides New Project button for AUDITOR role', () => {
    render(
      <TestWrapper>
        <RoleControlHelper />
        <ProjectsPage />
      </TestWrapper>
    );

    // ORG_OWNER can see New Project button
    expect(screen.getByRole('button', { name: /New Project/i })).toBeInTheDocument();

    // Switch role to AUDITOR (read-only)
    fireEvent.click(screen.getByText('Set Auditor'));

    // AUDITOR must not see New Project button
    expect(screen.queryByRole('button', { name: /New Project/i })).not.toBeInTheDocument();
  });
});