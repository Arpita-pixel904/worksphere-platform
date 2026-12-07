'use client';

import { useState, useEffect, useCallback } from 'react';
import {
  coreApiFetch,
  fetchTenantAnalytics,
  LiveAnalyticsSummary,
} from '@/lib/api';

export function useLiveWorkspace(organizationId?: string) {
  const [projects, setProjects] = useState<any[]>([]);
  const [tasks, setTasks] = useState<any[]>([]);
  const [analytics, setAnalytics] = useState<LiveAnalyticsSummary | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refreshData = useCallback(async () => {
    if (!organizationId) return;
    setLoading(true);
    setError(null);
    try {
      const [projRes, taskRes, analyticsRes] = await Promise.allSettled([
        coreApiFetch<{ projects: any[] }>('/projects', { organizationId }),
        coreApiFetch<{ tasks: any[] }>('/tasks', { organizationId }),
        fetchTenantAnalytics(organizationId),
      ]);

      if (projRes.status === 'fulfilled') setProjects(projRes.value.projects || []);
      if (taskRes.status === 'fulfilled') setTasks(taskRes.value.tasks || []);
      if (analyticsRes.status === 'fulfilled') setAnalytics(analyticsRes.value);
    } catch (err: any) {
      setError(err.message || 'Workspace sync failed');
    } finally {
      setLoading(false);
    }
  }, [organizationId]);

  useEffect(() => {
    refreshData();
  }, [refreshData]);

  return { projects, tasks, analytics, loading, error, refreshData };
}