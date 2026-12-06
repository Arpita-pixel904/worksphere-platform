'use client';

import React, { useState } from 'react';
import { ShieldAlert } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { MOCK_MEMBERSHIPS, MOCK_USERS } from '@/lib/mockData';
import { Role } from '@/types';
import { Badge } from '@/components/ui/Badge';

export default function TeamPage() {
  const { activeOrg, permissions } = useAuth();
  const [memberships, setMemberships] = useState(MOCK_MEMBERSHIPS);

  if (!permissions.canManageTeam) {
    return (
      <div className="bg-white rounded-xl border border-red-200 p-8 text-center space-y-2">
        <ShieldAlert className="h-8 w-8 text-red-500 mx-auto" />
        <h2 className="text-lg font-semibold text-slate-900">Access Restricted</h2>
        <p className="text-sm text-slate-500">
          Only Organization Owners and Platform Admins can manage team members and roles.
        </p>
      </div>
    );
  }

  const orgMembers = memberships.filter((m) => m.organizationId === activeOrg.id);

  const handleRoleUpdate = (membershipId: string, newRole: Role) => {
    setMemberships(
      memberships.map((m) => (m.id === membershipId ? { ...m, role: newRole } : m))
    );
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Team & Access Control</h1>
        <p className="text-sm text-slate-500">
          Manage member roles and RBAC permissions for {activeOrg.name}
        </p>
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
          <thead className="bg-slate-50 text-xs font-semibold uppercase text-slate-600">
            <tr>
              <th className="px-6 py-3.5">Member</th>
              <th className="px-6 py-3.5">Email</th>
              <th className="px-6 py-3.5">Current Role</th>
              <th className="px-6 py-3.5">Change Role</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {orgMembers.map((member) => {
              const userInfo = MOCK_USERS.find((u) => u.id === member.userId);
              return (
                <tr key={member.id}>
                  <td className="px-6 py-4 font-medium text-slate-900">
                    {userInfo?.name || 'Unknown'}
                  </td>
                  <td className="px-6 py-4 text-slate-600">{userInfo?.email}</td>
                  <td className="px-6 py-4">
                    <Badge variant="info">{member.role}</Badge>
                  </td>
                  <td className="px-6 py-4">
                    <select
                      value={member.role}
                      onChange={(e) => handleRoleUpdate(member.id, e.target.value as Role)}
                      className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs font-medium text-slate-800"
                    >
                      <option value="ORG_OWNER">ORG_OWNER</option>
                      <option value="PROJECT_MANAGER">PROJECT_MANAGER</option>
                      <option value="TEAM_MEMBER">TEAM_MEMBER</option>
                      <option value="AUDITOR">AUDITOR</option>
                    </select>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}