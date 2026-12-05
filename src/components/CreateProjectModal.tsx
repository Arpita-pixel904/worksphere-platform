'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { AlertCircle, X } from 'lucide-react';
import { CreateProjectInput, createProjectSchema } from '@/lib/validations';
import { Project } from '@/types/worksphere';

interface Props {
  orgId: string;
  onClose: () => void;
  onCreate: (project: Project) => void;
}

export function CreateProjectModal({ orgId, onClose, onCreate }: Props) {
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<CreateProjectInput>({
    resolver: zodResolver(createProjectSchema),
    defaultValues: {
      name: '',
      code: '',
      priority: 'MEDIUM',
      dueDate: '',
    },
  });

  const onSubmit = async (data: CreateProjectInput) => {
    setServerError(null);
    try {
      await new Promise((resolve) => setTimeout(resolve, 300));
      const newProject: Project = {
        id: `PRJ-${Math.floor(100 + Math.random() * 900)}`,
        orgId,
        name: data.name,
        code: data.code,
        status: 'Planning',
        priority: data.priority,
        progress: 0,
        lead: 'Arpita Gupta',
        dueDate: data.dueDate,
      };
      onCreate(newProject);
      onClose();
    } catch {
      setServerError('Unable to create project right now. Please try again.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
      <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-lg font-semibold text-slate-900">Create New Project</h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg p-1 text-slate-500 hover:bg-slate-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {serverError && (
          <div className="mb-4 flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{serverError}</span>
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <div>
            <label htmlFor="project-name" className="block text-sm font-medium text-slate-700">
              Project Name
            </label>
            <input
              id="project-name"
              type="text"
              placeholder="e.g. Customer Onboarding Portal"
              {...register('name')}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
            />
            {errors.name && (
              <p className="mt-1 text-xs text-red-600">{errors.name.message}</p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="project-code" className="block text-sm font-medium text-slate-700">
                Project Code
              </label>
              <input
                id="project-code"
                type="text"
                placeholder="ORN-05"
                {...register('code')}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
              />
              {errors.code && (
                <p className="mt-1 text-xs text-red-600">{errors.code.message}</p>
              )}
            </div>

            <div>
              <label htmlFor="project-priority" className="block text-sm font-medium text-slate-700">
                Priority
              </label>
              <select
                id="project-priority"
                {...register('priority')}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
              >
                <option value="LOW">Low</option>
                <option value="MEDIUM">Medium</option>
                <option value="HIGH">High</option>
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="project-due" className="block text-sm font-medium text-slate-700">
              Target Due Date
            </label>
            <input
              id="project-due"
              type="date"
              {...register('dueDate')}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
            />
            {errors.dueDate && (
              <p className="mt-1 text-xs text-red-600">{errors.dueDate.message}</p>
            )}
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-60"
            >
              {isSubmitting ? 'Creating...' : 'Create Project'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}