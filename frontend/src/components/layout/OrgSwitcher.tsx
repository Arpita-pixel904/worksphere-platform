'use client';

import React from 'react';
import { Building2, ChevronsUpDown } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

export function OrgSwitcher() {
  const { activeOrg, userOrgs, switchOrganization } = useAuth();

  return (
    <div className="p-4 border-b border-slate-200">
      <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
        Workspace / Tenant
      </label>
      <div className="relative">
        <div className="flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2">
          <Building2 className="h-4 w-4 text-indigo-600 shrink-0" />
          <select
            aria-label="Switch Organization"
            value={activeOrg.id}
            onChange={(e) => switchOrganization(e.target.value)}
            className="w-full bg-transparent text-sm font-semibold text-slate-800 focus:outline-none appearance-none cursor-pointer pr-6"
          >
            {userOrgs.map((org) => (
              <option key={org.id} value={org.id}>
                {org.name} ({org.plan})
              </option>
            ))}
          </select>
          <ChevronsUpDown className="h-4 w-4 text-slate-400 pointer-events-none absolute right-2.5" />
        </div>
      </div>
    </div>
  );
}