'use client';

import { useState, useEffect, useCallback } from 'react';
import {
  coreApiFetch,
  fetchTenantAnalytics,
  LiveAnalyticsSummary,
} from '@/lib/api';

export interface WorkspaceProject {
  id: string;
  name: string;
  description?: string;
  status: string;
  progress?: number;
  due_date?: string;
}

export interface WorkspaceTask {
  id: string;
  project_id: string;
  title: string;
  status: string;
  priority: string;
  assignee_id?: string;
  due_date?: string;
}

export function useLiveWorkspace(organizationId?: string) {
  const [projects, setProjects] = useState<WorkspaceProject[]>([]);
  const [tasks, setTasks] = useState<WorkspaceTask[]>([]);
  const [analytics, setAnalytics] = useState<LiveAnalyticsSummary | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refreshData = useCallback(async () => {
    if (!organizationId) return;
    setLoading(true);
    setError(null);
    try {
      const [projRes, taskRes, analyticsRes] = await Promise.allSettled([
        coreApiFetch<{ projects: WorkspaceProject[] }>('/projects', { organizationId }),
        coreApiFetch<{ tasks: WorkspaceTask[] }>('/tasks', { organizationId }),
        fetchTenantAnalytics(organizationId),
      ]);

      if (projRes.status === 'fulfilled') setProjects(projRes.value.projects || []);
      if (taskRes.status === 'fulfilled') setTasks(taskRes.value.tasks || []);
      if (analyticsRes.status === 'fulfilled') setAnalytics(analyticsRes.value);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Workspace sync failed';
      setError(message);
    } finally {
      setLoading(false);
    }
  }, [organizationId]);

  useEffect(() => {
    refreshData();
  }, [refreshData]);

  return { projects, tasks, analytics, loading, error, refreshData };
}