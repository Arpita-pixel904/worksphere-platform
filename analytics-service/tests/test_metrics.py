from datetime import date
from worksphere_analytics import ProjectRecord, TaskRecord, compute_tenant_summary


def test_tenant_isolation_and_completion_rate():
    projects = [
        ProjectRecord(id="p1", organization_id="org_1", name="Alpha", status="ACTIVE", progress=50),
        ProjectRecord(id="p2", organization_id="org_2", name="Beta", status="ACTIVE", progress=80),
    ]
    tasks = [
        TaskRecord(
            id="t1",
            organization_id="org_1",
            project_id="p1",
            title="Setup CI",
            status="DONE",
            priority="MEDIUM",
            due_date=date(2026, 12, 1),
        ),
        TaskRecord(
            id="t2",
            organization_id="org_1",
            project_id="p1",
            title="Fix Auth Bug",
            status="IN_PROGRESS",
            priority="URGENT",
            due_date=date(2026, 12, 5),
        ),
        # Cross-tenant task (must be ignored for org_1)
        TaskRecord(
            id="t3",
            organization_id="org_2",
            project_id="p2",
            title="Secret Task",
            status="TODO",
            priority="URGENT",
            due_date=date(2026, 12, 1),
        ),
    ]

    summary = compute_tenant_summary("org_1", projects, tasks, as_of=date(2026, 12, 7))

    assert summary.total_projects == 1
    assert summary.total_tasks == 2
    assert summary.completed_tasks == 1
    assert summary.overdue_tasks == 1
    assert summary.urgent_open_tasks == 1
    assert summary.completion_rate_pct == 50.0
    assert summary.health_status == "AT_RISK"