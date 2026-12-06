'use client';

import React, { useState } from 'react';
import { Plus } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { MOCK_PROJECTS, MOCK_TASKS, MOCK_USERS } from '@/lib/mockData';
import { Task } from '@/types';
import { CreateTaskFormValues } from '@/lib/validations';
import { DataTable, Column } from '@/components/ui/DataTable';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { CreateTaskForm } from '@/components/features/tasks/CreateTaskForm';

export default function TasksPage() {
  const { activeOrg, permissions } = useAuth();
  const [tasks, setTasks] = useState<Task[]>(MOCK_TASKS);
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [isModalOpen, setIsModalOpen] = useState(false);

  const orgProjects = MOCK_PROJECTS.filter((p) => p.organizationId === activeOrg.id);
  const orgTasks = tasks.filter(
    (t) =>
      t.organizationId === activeOrg.id &&
      (statusFilter === 'ALL' || t.status === statusFilter)
  );

  const handleCreateTask = (data: CreateTaskFormValues) => {
    const newTask: Task = {
      id: `task_${Date.now()}`,
      organizationId: activeOrg.id,
      projectId: data.projectId,
      title: data.title,
      description: data.description,
      status: data.status,
      priority: data.priority,
      assigneeId: data.assigneeId,
      dueDate: data.dueDate,
    };
    setTasks([newTask, ...tasks]);
    setIsModalOpen(false);
  };

  const columns: Column<Task>[] = [
    {
      header: 'Task',
      accessor: (row) => (
        <div>
          <p className="font-semibold text-slate-900">{row.title}</p>
          <p className="text-xs text-slate-500">{row.description}</p>
        </div>
      ),
    },
    {
      header: 'Project',
      accessor: (row) => {
        const proj = MOCK_PROJECTS.find((p) => p.id === row.projectId);
        return <span className="text-xs font-medium text-slate-700">{proj?.name || '-'}</span>;
      },
    },
    {
      header: 'Assignee',
      accessor: (row) => {
        const member = MOCK_USERS.find((u) => u.id === row.assigneeId);
        return member?.name || 'Unassigned';
      },
    },
    {
      header: 'Priority',
      accessor: (row) => (
        <Badge variant={row.priority === 'URGENT' ? 'danger' : 'default'}>{row.priority}</Badge>
      ),
    },
    {
      header: 'Status',
      accessor: (row) => (
        <Badge variant={row.status === 'DONE' ? 'success' : 'warning'}>{row.status}</Badge>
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
          <h1 className="text-2xl font-bold text-slate-900">Tasks</h1>
          <p className="text-sm text-slate-500">All tasks across {activeOrg.name}</p>
        </div>

        <div className="flex items-center gap-3">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700"
          >
            <option value="ALL">All Statuses</option>
            <option value="TODO">To Do</option>
            <option value="IN_PROGRESS">In Progress</option>
            <option value="IN_REVIEW">In Review</option>
            <option value="DONE">Done</option>
          </select>

          {permissions.canCreateTask && orgProjects.length > 0 && (
            <Button onClick={() => setIsModalOpen(true)}>
              <Plus className="h-4 w-4 mr-1.5" /> Create Task
            </Button>
          )}
        </div>
      </div>

      <DataTable columns={columns} data={orgTasks} />

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={`New Task in ${activeOrg.name}`}
      >
        <CreateTaskForm
          projects={orgProjects}
          onSubmitTask={handleCreateTask}
          onCancel={() => setIsModalOpen(false)}
        />
      </Modal>
    </div>
  );
}