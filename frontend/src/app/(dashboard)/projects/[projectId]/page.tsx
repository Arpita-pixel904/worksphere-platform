'use client';

import React, { useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Plus, Calendar } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { MOCK_PROJECTS, MOCK_TASKS, MOCK_USERS } from '@/lib/mockData';
import { Task, TaskStatus } from '@/types';
import { CreateTaskFormValues } from '@/lib/validations';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { CreateTaskForm } from '@/components/features/tasks/CreateTaskForm';

export default function ProjectDetailPage() {
  const params = useParams();
  const projectId = params.projectId as string;
  const { activeOrg, permissions } = useAuth();

  const project = MOCK_PROJECTS.find(
    (p) => p.id === projectId && p.organizationId === activeOrg.id
  );

  const [tasks, setTasks] = useState<Task[]>(MOCK_TASKS);
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);

  if (!project) {
    return (
      <div className="bg-white rounded-xl border border-slate-200 p-10 text-center space-y-3">
        <h2 className="text-lg font-semibold text-slate-900">
          Project not found in {activeOrg.name}
        </h2>
        <p className="text-sm text-slate-500">
          Either this project does not exist or belongs to another organization tenant.
        </p>
        <Link href="/projects" className="inline-block text-sm font-medium text-indigo-600">
          ← Back to Projects
        </Link>
      </div>
    );
  }

  const projectTasks = tasks.filter(
    (t) => t.projectId === project.id && t.organizationId === activeOrg.id
  );

  const handleAddTask = (data: CreateTaskFormValues) => {
    const newTask: Task = {
      id: `task_${Date.now()}`,
      organizationId: activeOrg.id,
      projectId: project.id,
      title: data.title,
      description: data.description,
      status: data.status,
      priority: data.priority,
      assigneeId: data.assigneeId,
      dueDate: data.dueDate,
    };
    setTasks([newTask, ...tasks]);
    setIsTaskModalOpen(false);
  };

  const handleStatusChange = (taskId: string, newStatus: TaskStatus) => {
    if (permissions.isReadOnly) return;
    setTasks(tasks.map((t) => (t.id === taskId ? { ...t, status: newStatus } : t)));
  };

  return (
    <div className="space-y-6">
      <Link
        href="/projects"
        className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-900"
      >
        <ArrowLeft className="h-4 w-4" /> Back to Projects
      </Link>

      {/* Project Header Card */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold text-slate-900">{project.name}</h1>
            <Badge variant="success">{project.status}</Badge>
          </div>
          <p className="text-sm text-slate-600 max-w-2xl">{project.description}</p>
          <div className="flex items-center gap-4 text-xs text-slate-500 pt-1">
            <span className="inline-flex items-center gap-1">
              <Calendar className="h-3.5 w-3.5" /> Due: {project.dueDate}
            </span>
            <span>Completion: {project.progress}%</span>
          </div>
        </div>

        {permissions.canCreateTask && (
          <Button onClick={() => setIsTaskModalOpen(true)}>
            <Plus className="h-4 w-4 mr-1.5" /> Add Task
          </Button>
        )}
      </div>

      {/* Tasks List */}
      <div className="space-y-3">
        <h2 className="text-lg font-semibold text-slate-900">
          Project Tasks ({projectTasks.length})
        </h2>

        {projectTasks.length === 0 ? (
          <div className="bg-white rounded-xl border border-slate-200 p-8 text-center text-sm text-slate-500">
            No tasks created for this project yet.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {projectTasks.map((task) => {
              const assignee = MOCK_USERS.find((u) => u.id === task.assigneeId);
              return (
                <div
                  key={task.id}
                  className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm flex flex-col justify-between gap-4"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-semibold text-slate-900 text-sm">{task.title}</h3>
                      <Badge variant={task.priority === 'URGENT' ? 'danger' : 'info'}>
                        {task.priority}
                      </Badge>
                    </div>
                    <p className="text-xs text-slate-500 mt-1">{task.description}</p>
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t border-slate-100 text-xs">
                    <span className="text-slate-600">
                      Assignee: <strong>{assignee?.name || 'Unassigned'}</strong>
                    </span>

                    <select
                      disabled={permissions.isReadOnly}
                      value={task.status}
                      onChange={(e) => handleStatusChange(task.id, e.target.value as TaskStatus)}
                      className="rounded border border-slate-300 bg-slate-50 px-2 py-1 text-xs font-medium text-slate-800 disabled:opacity-60"
                    >
                      <option value="TODO">TODO</option>
                      <option value="IN_PROGRESS">IN_PROGRESS</option>
                      <option value="IN_REVIEW">IN_REVIEW</option>
                      <option value="DONE">DONE</option>
                    </select>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <Modal
        isOpen={isTaskModalOpen}
        onClose={() => setIsTaskModalOpen(false)}
        title="Add Task to Project"
      >
        <CreateTaskForm
          projects={[project]}
          defaultProjectId={project.id}
          onSubmitTask={handleAddTask}
          onCancel={() => setIsTaskModalOpen(false)}
        />
      </Modal>
    </div>
  );
}