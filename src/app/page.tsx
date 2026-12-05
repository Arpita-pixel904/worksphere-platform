'use client';

import { useState } from 'react';
import {
  Building2,
  CheckCircle2,
  FolderKanban,
  Layers,
  Lock,
  Plus,
  ShieldCheck,
  Users,
} from 'lucide-react';
import {
  CORE_MODULES,
  INITIAL_PROJECTS,
  ORGANIZATIONS,
  ROLE_LABELS,
} from '@/lib/mock-data';
import { Project, UserRole } from '@/types/worksphere';
import { CreateProjectModal } from '@/components/CreateProjectModal';

export default function WorkSphereDashboard() {
  const [selectedOrgId, setSelectedOrgId] = useState<string>(ORGANIZATIONS[0].id);
  const [activeRole, setActiveRole] = useState<UserRole>('project_manager');
  const [projects, setProjects] = useState<Project[]>(INITIAL_PROJECTS);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const currentOrg = ORGANIZATIONS.find((o) => o.id === selectedOrgId) ?? ORGANIZATIONS[0];
  const tenantProjects = projects.filter((p) => p.orgId === currentOrg.id);
  const accessibleModules = CORE_MODULES.filter((m) => m.allowedRoles.includes(activeRole));
  const canCreateProject = activeRole === 'org_owner' || activeRole === 'project_manager';

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Top Workspace Bar */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white px-6 py-3.5">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-600 font-bold text-white">
              W
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base font-bold tracking-tight">WorkSphere</h1>
                <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600">
                  Multi-Tenant SaaS
                </span>
              </div>
              <p className="text-xs text-slate-500">
                Project Management &amp; Workflow Automation Platform
              </p>
            </div>
          </div>

          {/* Tenant & Role Switchers */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5">
              <Building2 className="h-4 w-4 text-slate-500" />
              <label htmlFor="tenant-select" className="sr-only">
                Select Organization
              </label>
              <select
                id="tenant-select"
                value={selectedOrgId}
                onChange={(e) => setSelectedOrgId(e.target.value)}
                className="bg-transparent text-sm font-medium text-slate-800 focus:outline-none"
              >
                {ORGANIZATIONS.map((org) => (
                  <option key={org.id} value={org.id}>
                    {org.name} ({org.plan})
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5">
              <ShieldCheck className="h-4 w-4 text-blue-600" />
              <label htmlFor="role-select" className="sr-only">
                Active Role
              </label>
              <select
                id="role-select"
                value={activeRole}
                onChange={(e) => setActiveRole(e.target.value as UserRole)}
                className="bg-transparent text-sm font-medium text-slate-800 focus:outline-none"
              >
                {(Object.keys(ROLE_LABELS) as UserRole[]).map((roleKey) => (
                  <option key={roleKey} value={roleKey}>
                    Role: {ROLE_LABELS[roleKey].label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-6 px-6 py-6">
        {/* Active Role & Tenant Banner */}
        <section className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div>
            <div className="flex items-center gap-2.5">
              <span
                className={`rounded-full border px-3 py-0.5 text-xs font-semibold ${ROLE_LABELS[activeRole].badge}`}
              >
                {ROLE_LABELS[activeRole].label}
              </span>
              <span className="text-xs text-slate-500">
                Tenant Scope: <strong>{currentOrg.name}</strong>
              </span>
            </div>
            <p className="mt-2 text-sm text-slate-600">{ROLE_LABELS[activeRole].scope}</p>
          </div>

          {canCreateProject ? (
            <button
              type="button"
              onClick={() => setIsModalOpen(true)}
              className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
            >
              <Plus className="h-4 w-4" />
              New Project
            </button>
          ) : (
            <div className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-500">
              <Lock className="h-3.5 w-3.5" />
              Project creation restricted to Org Owner / PM
            </div>
          )}
        </section>

        {/* KPI Cards */}
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between text-slate-500">
              <span className="text-xs font-medium uppercase">Isolated Tenant Projects</span>
              <FolderKanban className="h-4 w-4 text-blue-600" />
            </div>
            <p className="mt-2 text-2xl font-bold">{tenantProjects.length}</p>
            <p className="mt-1 text-xs text-slate-500">Visible only within {currentOrg.name}</p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between text-slate-500">
              <span className="text-xs font-medium uppercase">Active Workspace Members</span>
              <Users className="h-4 w-4 text-emerald-600" />
            </div>
            <p className="mt-2 text-2xl font-bold">{currentOrg.activeUsers}</p>
            <p className="mt-1 text-xs text-slate-500">Role-based access enforced</p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between text-slate-500">
              <span className="text-xs font-medium uppercase">Unlocked Core Modules</span>
              <Layers className="h-4 w-4 text-purple-600" />
            </div>
            <p className="mt-2 text-2xl font-bold">
              {accessibleModules.length} / {CORE_MODULES.length}
            </p>
            <p className="mt-1 text-xs text-slate-500">Scoped for {ROLE_LABELS[activeRole].label}</p>
          </div>
        </section>

        {/* Tenant Projects Table */}
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Projects — {currentOrg.name}
              </h2>
              <p className="text-xs text-slate-500">
                Switch organizations in the top bar to verify strict multi-tenant data isolation.
              </p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                  <th className="py-2.5 pr-4">Code</th>
                  <th className="py-2.5 pr-4">Project Name</th>
                  <th className="py-2.5 pr-4">Lead</th>
                  <th className="py-2.5 pr-4">Priority</th>
                  <th className="py-2.5 pr-4">Progress</th>
                  <th className="py-2.5">Due Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {tenantProjects.map((project) => (
                  <tr key={project.id} className="hover:bg-slate-50">
                    <td className="py-3 pr-4 font-mono text-xs font-semibold text-blue-600">
                      {project.code}
                    </td>
                    <td className="py-3 pr-4 font-medium text-slate-900">{project.name}</td>
                    <td className="py-3 pr-4 text-slate-600">{project.lead}</td>
                    <td className="py-3 pr-4">
                      <span className="rounded bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700">
                        {project.priority}
                      </span>
                    </td>
                    <td className="py-3 pr-4">
                      <div className="flex items-center gap-2">
                        <div className="h-2 w-24 overflow-hidden rounded-full bg-slate-200">
                          <div
                            className="h-full bg-blue-600"
                            style={{ width: `${project.progress}%` }}
                          />
                        </div>
                        <span className="text-xs text-slate-600">{project.progress}%</span>
                      </div>
                    </td>
                    <td className="py-3 text-xs text-slate-600">{project.dueDate}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Core Modules Grid */}
        <section className="space-y-3">
          <h2 className="text-base font-semibold text-slate-900">
            WorkSphere Core Modules ({accessibleModules.length} Accessible for Current Role)
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {CORE_MODULES.map((mod) => {
              const isAllowed = mod.allowedRoles.includes(activeRole);
              return (
                <div
                  key={mod.id}
                  className={`rounded-xl border p-4 transition ${
                    isAllowed
                      ? 'border-slate-200 bg-white shadow-sm'
                      : 'border-slate-200/70 bg-slate-100/70 opacity-60'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-semibold text-slate-900">{mod.title}</h3>
                    {isAllowed ? (
                      <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                    ) : (
                      <Lock className="h-4 w-4 text-slate-400" />
                    )}
                  </div>
                  <p className="mt-1.5 text-xs text-slate-600">{mod.description}</p>
                </div>
              );
            })}
          </div>
        </section>
      </main>

      {isModalOpen && (
        <CreateProjectModal
          orgId={currentOrg.id}
          onClose={() => setIsModalOpen(false)}
          onCreate={(project) => setProjects((prev) => [project, ...prev])}
        />
      )}
    </div>
  );
}