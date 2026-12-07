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

  const loadWorkspaceData = useCallback(async (orgId: string) => {
    const [projRes, taskRes, analyticsRes] = await Promise.allSettled([
      coreApiFetch<{ projects: WorkspaceProject[] }>('/projects', { organizationId: orgId }),
      coreApiFetch<{ tasks: WorkspaceTask[] }>('/tasks', { organizationId: orgId }),
      fetchTenantAnalytics(orgId),
    ]);

    return {
      projects: projRes.status === 'fulfilled' ? projRes.value.projects || [] : [],
      tasks: taskRes.status === 'fulfilled' ? taskRes.value.tasks || [] : [],
      analytics: analyticsRes.status === 'fulfilled' ? analyticsRes.value : null,
    };
  }, []);

  const refreshData = useCallback(async () => {
    if (!organizationId) return;
    setLoading(true);
    setError(null);
    try {
      const data = await loadWorkspaceData(organizationId);
      setProjects(data.projects);
      setTasks(data.tasks);
      setAnalytics(data.analytics);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Workspace sync failed';
      setError(message);
    } finally {
      setLoading(false);
    }
  }, [organizationId, loadWorkspaceData]);

  useEffect(() => {
    if (!organizationId) return;
    let active = true;

    loadWorkspaceData(organizationId)
      .then((data) => {
        if (!active) return;
        setProjects(data.projects);
        setTasks(data.tasks);
        setAnalytics(data.analytics);
        setError(null);
      })
      .catch((err: unknown) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Workspace sync failed');
      });

    return () => {
      active = false;
    };
  }, [organizationId, loadWorkspaceData]);

  return { projects, tasks, analytics, loading, error, refreshData };
}