from datetime import date
from typing import List, Optional
from .models import ProjectRecord, TaskRecord, TenantAnalyticsSummary


def filter_by_tenant(
    organization_id: str,
    projects: List[ProjectRecord],
    tasks: List[TaskRecord],
) -> tuple[List[ProjectRecord], List[TaskRecord]]:
    scoped_projects = [p for p in projects if p.organization_id == organization_id]
    scoped_tasks = [t for t in tasks if t.organization_id == organization_id]
    return scoped_projects, scoped_tasks


def compute_tenant_summary(
    organization_id: str,
    projects: List[ProjectRecord],
    tasks: List[TaskRecord],
    as_of: Optional[date] = None,
) -> TenantAnalyticsSummary:
    reference_date = as_of or date.today()
    org_projects, org_tasks = filter_by_tenant(organization_id, projects, tasks)

    total_projects = len(org_projects)
    active_projects = sum(1 for p in org_projects if p.status == "ACTIVE")

    total_tasks = len(org_tasks)
    completed_tasks = sum(1 for t in org_tasks if t.status == "DONE")
    overdue_tasks = sum(
        1
        for t in org_tasks
        if t.status != "DONE" and t.due_date is not None and t.due_date < reference_date
    )
    urgent_open_tasks = sum(
        1 for t in org_tasks if t.status != "DONE" and t.priority == "URGENT"
    )

    completion_rate = round((completed_tasks / total_tasks) * 100, 2) if total_tasks > 0 else 0.0

    if overdue_tasks >= 3 or urgent_open_tasks >= 3:
        health_status = "CRITICAL"
    elif overdue_tasks >= 1 or urgent_open_tasks >= 1:
        health_status = "AT_RISK"
    else:
        health_status = "HEALTHY"

    return TenantAnalyticsSummary(
        organization_id=organization_id,
        total_projects=total_projects,
        active_projects=active_projects,
        total_tasks=total_tasks,
        completed_tasks=completed_tasks,
        overdue_tasks=overdue_tasks,
        urgent_open_tasks=urgent_open_tasks,
        completion_rate_pct=completion_rate,
        health_status=health_status,
    )