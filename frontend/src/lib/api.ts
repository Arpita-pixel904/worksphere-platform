const CORE_API_URL =
  process.env.NEXT_PUBLIC_CORE_API_URL || 'http://localhost:5000/api/v1';
const ANALYTICS_API_URL =
  process.env.NEXT_PUBLIC_ANALYTICS_API_URL || 'http://localhost:8000/api/v1';

interface RequestOptions extends RequestInit {
  organizationId?: string;
  accessToken?: string;
}

export async function coreApiFetch<T>(
  endpoint: string,
  { organizationId, accessToken, headers, ...options }: RequestOptions = {}
): Promise<T> {
  const token =
    accessToken ||
    (typeof window !== 'undefined' ? localStorage.getItem('ws_access_token') : null);
  const orgId =
    organizationId ||
    (typeof window !== 'undefined' ? localStorage.getItem('ws_org_id') : null);

  const response = await fetch(`${CORE_API_URL}${endpoint}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(orgId ? { 'x-organization-id': orgId } : {}),
      ...headers,
    },
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.error || `API request failed (${response.status})`);
  }
  return data as T;
}

export interface LiveAnalyticsSummary {
  organization_id: string;
  total_projects: number;
  active_projects: number;
  total_tasks: number;
  completed_tasks: number;
  overdue_tasks: number;
  urgent_open_tasks: number;
  completion_rate_pct: number;
  health_status: 'HEALTHY' | 'AT_RISK' | 'CRITICAL';
}

export async function fetchTenantAnalytics(
  organizationId: string
): Promise<LiveAnalyticsSummary> {
  const response = await fetch(`${ANALYTICS_API_URL}/analytics/summary`, {
    headers: {
      'x-organization-id': organizationId,
    },
  });

  if (!response.ok) {
    throw new Error('Failed to load analytics summary');
  }
  return response.json();
}