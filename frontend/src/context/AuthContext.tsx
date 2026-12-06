'use client';

import React, { createContext, useContext, useState, useMemo } from 'react';
import { User, Organization, Role } from '@/types';
import { MOCK_USERS, MOCK_ORGANIZATIONS, MOCK_MEMBERSHIPS } from '@/lib/mockData';

interface AuthContextType {
  user: User | null;
  activeOrg: Organization;
  activeRole: Role;
  userOrgs: Organization[];
  login: (email: string) => void;
  logout: () => void;
  switchOrganization: (orgId: string) => void;
  setDemoRole: (role: Role) => void;
  permissions: {
    canManageTeam: boolean;
    canCreateProject: boolean;
    canCreateTask: boolean;
    canViewAuditLogs: boolean;
    isReadOnly: boolean;
  };
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(MOCK_USERS[0]);
  const [activeOrgId, setActiveOrgId] = useState<string>(MOCK_ORGANIZATIONS[0].id);
  const [overrideRole, setOverrideRole] = useState<Role | null>(null);

  const userOrgs = useMemo(() => {
    if (!user) return [];
    const orgIds = MOCK_MEMBERSHIPS.filter((m) => m.userId === user.id).map((m) => m.organizationId);
    return MOCK_ORGANIZATIONS.filter((o) => orgIds.includes(o.id));
  }, [user]);

  const activeOrg = useMemo(
    () => userOrgs.find((o) => o.id === activeOrgId) || MOCK_ORGANIZATIONS[0],
    [userOrgs, activeOrgId]
  );

  const activeRole: Role = useMemo(() => {
    if (overrideRole) return overrideRole;
    if (!user) return 'TEAM_MEMBER';
    const membership = MOCK_MEMBERSHIPS.find(
      (m) => m.userId === user.id && m.organizationId === activeOrg.id
    );
    return membership?.role || 'TEAM_MEMBER';
  }, [user, activeOrg, overrideRole]);

  const permissions = useMemo(() => {
    const isReadOnly = activeRole === 'AUDITOR';
    return {
      canManageTeam: activeRole === 'PLATFORM_ADMIN' || activeRole === 'ORG_OWNER',
      canCreateProject: ['PLATFORM_ADMIN', 'ORG_OWNER', 'PROJECT_MANAGER'].includes(activeRole),
      canCreateTask: ['PLATFORM_ADMIN', 'ORG_OWNER', 'PROJECT_MANAGER', 'TEAM_MEMBER'].includes(activeRole),
      canViewAuditLogs: ['PLATFORM_ADMIN', 'ORG_OWNER', 'AUDITOR'].includes(activeRole),
      isReadOnly,
    };
  }, [activeRole]);

  const login = (email: string) => {
    const found = MOCK_USERS.find((u) => u.email.toLowerCase() === email.toLowerCase()) || MOCK_USERS[0];
    setUser(found);
    setOverrideRole(null);
  };

  const logout = () => {
    setUser(null);
    setOverrideRole(null);
  };

  const switchOrganization = (orgId: string) => {
    setActiveOrgId(orgId);
    setOverrideRole(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        activeOrg,
        activeRole,
        userOrgs,
        login,
        logout,
        switchOrganization,
        setDemoRole: setOverrideRole,
        permissions,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}