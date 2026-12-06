'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Plus, Search } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { MOCK_PROJECTS } from '@/lib/mockData';
import { Project } from '@/types';
import { CreateProjectFormValues } from '@/lib/validations';
import { DataTable, Column } from '@/components/ui/DataTable';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { CreateProjectForm } from '@/components/features/projects/CreateProjectForm';

export default function ProjectsPage() {
  const { activeOrg, permissions, user } = useAuth();
  const [projects, setProjects] = useState<Project[]>(MOCK_PROJECTS);
  const [search, setSearch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);

  const filteredProjects = projects.filter(
    (p) =>
      p.organizationId === activeOrg.id &&
      p.name.toLowerCase().includes(search.toLowerCase())
  );

  const handleCreateProject = (data: CreateProjectFormValues) => {
    const newProject: Project = {
      id: `proj_${Date.now()}`,
      organizationId: activeOrg.id,
      name: data.name,
      description: data.description,
      status: data.status,
      managerId: user?.id || 'u1',
      dueDate: data.dueDate,
      progress: 0,
    };
    setProjects([newProject, ...projects]);
    setIsModalOpen(false);
  };

  const columns: Column<Project>[] = [
    {
      header: 'Project Name',
      accessor: (row) => (
        <div>
          <Link
            href={`/projects/${row.id}`}
            className="font-semibold text-indigo-600 hover:underline"
          >
            {row.name}
          </Link>
          <p className="text-xs text-slate-500 mt-0.5 line-clamp-1">{row.description}</p>
        </div>
      ),
    },
    {
      header: 'Status',
      accessor: (row) => (
        <Badge
          variant={
            row.status === 'ACTIVE'
              ? 'success'
              : row.status === 'COMPLETED'
              ? 'info'
              : 'warning'
          }
        >
          {row.status}
        </Badge>
      ),
    },
    {
      header: 'Progress',
      accessor: (row) => (
        <div className="w-32">
          <span className="text-xs font-medium text-slate-700">{row.progress}%</span>
          <div className="w-full bg-slate-200 rounded-full h-1.5 mt-1">
            <div
              className="bg-indigo-600 h-1.5 rounded-full"
              style={{ width: `${row.progress}%` }}
            />
          </div>
        </div>
      ),
    },
    {
      header: 'Due Date',
      accessor: 'dueDate',
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Projects</h1>
          <p className="text-sm text-slate-500">
            Showing projects isolated to <span className="font-medium">{activeOrg.name}</span>
          </p>
        </div>

        {permissions.canCreateProject && (
          <Button onClick={() => setIsModalOpen(true)}>
            <Plus className="h-4 w-4 mr-1.5" /> New Project
          </Button>
        )}
      </div>

      {/* Search Bar */}
      <div className="relative max-w-sm">
        <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          placeholder="Search projects..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-9 pr-4 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />
      </div>

      <DataTable columns={columns} data={filteredProjects} />

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={`Create Project in ${activeOrg.name}`}
      >
        <CreateProjectForm
          onSubmitProject={handleCreateProject}
          onCancel={() => setIsModalOpen(false)}
        />
      </Modal>
    </div>
  );
}