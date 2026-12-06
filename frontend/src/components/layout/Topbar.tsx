'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { LogOut, UserCircle } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { Role } from '@/types';
import { Badge } from '@/components/ui/Badge';

const ALL_ROLES: Role[] = [
  'PLATFORM_ADMIN',
  'ORG_OWNER',
  'PROJECT_MANAGER',
  'TEAM_MEMBER',
  'AUDITOR',
];

export function Topbar() {
  const router = useRouter();
  const { user, activeRole, setDemoRole, logout, permissions } = useAuth();

  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  return (
    <header className="h-16 bg-white border-b border-slate-200 px-6 flex items-center justify-between">
      <div className="flex items-center gap-3">
        <span className="text-sm text-slate-500">Active Role:</span>
        <Badge variant={permissions.isReadOnly ? 'warning' : 'info'}>{activeRole}</Badge>
        {permissions.isReadOnly && (
          <span className="text-xs text-amber-700 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded">
            Read-Only Mode
          </span>
        )}
      </div>

      <div className="flex items-center gap-4">
        {/* Role Simulator for RBAC Testing */}
        <div className="hidden md:flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1">
          <span className="text-xs text-slate-500">Test Role:</span>
          <select
            aria-label="Simulate Role"
            value={activeRole}
            onChange={(e) => setDemoRole(e.target.value as Role)}
            className="text-xs font-medium text-slate-800 bg-transparent focus:outline-none cursor-pointer"
          >
            {ALL_ROLES.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
        </div>

        {/* User Profile */}
        <div className="flex items-center gap-2 text-sm text-slate-700">
          <UserCircle className="h-5 w-5 text-slate-400" />
          <span className="font-medium">{user?.name || 'Guest'}</span>
        </div>

        <button
          onClick={handleLogout}
          title="Logout"
          className="p-2 text-slate-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
        >
          <LogOut className="h-4 w-4" />
        </button>
      </div>
    </header>
  );
}