'use client';

import React from 'react';
import Link from 'next/link';
import { FolderKanban, CheckCircle2, Clock, AlertTriangle, ArrowRight } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { MOCK_PROJECTS, MOCK_TASKS } from '@/lib/mockData';
import { Badge } from '@/components/ui/Badge';

export default function DashboardPage() {
  const { activeOrg, activeRole, user } = useAuth();

  // Tenant-scoped data filtering
  const orgProjects = MOCK_PROJECTS.filter((p) => p.organizationId === activeOrg.id);
  const orgTasks = MOCK_TASKS.filter((t) => t.organizationId === activeOrg.id);

  const completedTasks = orgTasks.filter((t) => t.status === 'DONE').length;
  const urgentTasks = orgTasks.filter((t) => t.priority === 'URGENT' && t.status !== 'DONE').length;

  const stats = [
    {
      label: 'Active Projects',
      value: orgProjects.length,
      icon: FolderKanban,
      color: 'text-indigo-600 bg-indigo-50',
    },
    {
      label: 'Total Tasks',
      value: orgTasks.length,
      icon: Clock,
      color: 'text-amber-600 bg-amber-50',
    },
    {
      label: 'Completed Tasks',
      value: completedTasks,
      icon: CheckCircle2,
      color: 'text-emerald-600 bg-emerald-50',
    },
    {
      label: 'Urgent Attention',
      value: urgentTasks,
      icon: AlertTriangle,
      color: 'text-red-600 bg-red-50',
    },
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Welcome back, {user?.name.split(' ')[0]}
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Workspace: <span className="font-semibold text-slate-700">{activeOrg.name}</span> • Role:{' '}
            <span className="font-medium text-indigo-600">{activeRole}</span>
          </p>
        </div>
        <Link
          href="/projects"
          className="inline-flex items-center gap-2 text-sm font-medium text-indigo-600 hover:text-indigo-700"
        >
          View all projects <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div
              key={stat.label}
              className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm flex items-center justify-between"
            >
              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
                  {stat.label}
                </p>
                <p className="text-2xl font-bold text-slate-900 mt-1">{stat.value}</p>
              </div>
              <div className={`h-11 w-11 rounded-lg flex items-center justify-center ${stat.color}`}>
                <Icon className="h-5 w-5" />
              </div>
            </div>
          );
        })}
      </div>

      {/* Projects & Tasks Snapshot */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Active Projects Card */}
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-slate-900">Organization Projects</h2>
            <Link href="/projects" className="text-xs font-medium text-indigo-600 hover:underline">
              Manage
            </Link>
          </div>
          <div className="space-y-4">
            {orgProjects.map((project) => (
              <div key={project.id} className="p-3.5 rounded-lg border border-slate-100 bg-slate-50">
                <div className="flex items-center justify-between">
                  <Link
                    href={`/projects/${project.id}`}
                    className="font-semibold text-sm text-slate-900 hover:text-indigo-600"
                  >
                    {project.name}
                  </Link>
                  <Badge variant={project.status === 'ACTIVE' ? 'success' : 'info'}>
                    {project.status}
                  </Badge>
                </div>
                <p className="text-xs text-slate-500 mt-1 line-clamp-1">{project.description}</p>
                <div className="mt-3">
                  <div className="flex justify-between text-xs text-slate-500 mb-1">
                    <span>Progress</span>
                    <span>{project.progress}%</span>
                  </div>
                  <div className="w-full bg-slate-200 rounded-full h-1.5">
                    <div
                      className="bg-indigo-600 h-1.5 rounded-full"
                      style={{ width: `${project.progress}%` }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Tasks Card */}
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-slate-900">Recent Tasks</h2>
            <Link href="/tasks" className="text-xs font-medium text-indigo-600 hover:underline">
              View All
            </Link>
          </div>
          <div className="divide-y divide-slate-100">
            {orgTasks.map((task) => (
              <div key={task.id} className="py-3 flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-medium text-slate-900">{task.title}</p>
                  <p className="text-xs text-slate-500">Due: {task.dueDate}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <Badge variant={task.priority === 'URGENT' ? 'danger' : 'default'}>
                    {task.priority}
                  </Badge>
                  <Badge variant={task.status === 'DONE' ? 'success' : 'warning'}>
                    {task.status}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}