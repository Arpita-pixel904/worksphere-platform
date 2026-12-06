from datetime import date
from typing import Optional
from pydantic import BaseModel


class ProjectRecord(BaseModel):
    id: str
    organization_id: str
    name: str
    status: str
    progress: int = 0
    due_date: Optional[date] = None


class TaskRecord(BaseModel):
    id: str
    organization_id: str
    project_id: str
    title: str
    status: str  # TODO, IN_PROGRESS, IN_REVIEW, DONE
    priority: str  # LOW, MEDIUM, HIGH, URGENT
    assignee_id: Optional[str] = None
    due_date: Optional[date] = None


class TenantAnalyticsSummary(BaseModel):
    organization_id: str
    total_projects: int
    active_projects: int
    total_tasks: int
    completed_tasks: int
    overdue_tasks: int
    urgent_open_tasks: int
    completion_rate_pct: float
    health_status: str  # HEALTHY, AT_RISK, CRITICAL