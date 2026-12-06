'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  FolderKanban,
  CheckSquare,
  Users,
  ShieldCheck,
  Layers,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { OrgSwitcher } from './OrgSwitcher';

export function Sidebar() {
  const pathname = usePathname();
  const { permissions } = useAuth();

  const navItems = [
    { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard, visible: true },
    { name: 'Projects', href: '/projects', icon: FolderKanban, visible: true },
    { name: 'Tasks', href: '/tasks', icon: CheckSquare, visible: true },
    { name: 'Team & Roles', href: '/team', icon: Users, visible: permissions.canManageTeam },
    { name: 'Audit Logs', href: '/audit-logs', icon: ShieldCheck, visible: permissions.canViewAuditLogs },
  ];

  return (
    <aside className="w-64 bg-white border-r border-slate-200 flex flex-col min-h-screen shrink-0">
      {/* Brand Header */}
      <div className="h-16 flex items-center gap-2.5 px-6 border-b border-slate-200">
        <div className="h-8 w-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white">
          <Layers className="h-5 w-5" />
        </div>
        <span className="text-lg font-bold tracking-tight text-slate-900">WorkSphere</span>
      </div>

      {/* Organization Tenant Switcher */}
      <OrgSwitcher />

      {/* Navigation Links */}
      <nav className="flex-1 px-3 py-4 space-y-1">
        {navItems
          .filter((item) => item.visible)
          .map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-indigo-50 text-indigo-700'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <Icon className={`h-4 w-4 ${isActive ? 'text-indigo-600' : 'text-slate-400'}`} />
                {item.name}
              </Link>
            );
          })}
      </nav>

      {/* Footer Info */}
      <div className="p-4 border-t border-slate-200 text-xs text-slate-400">
        Multi-Tenant SaaS • v1.0
      </div>
    </aside>
  );
}