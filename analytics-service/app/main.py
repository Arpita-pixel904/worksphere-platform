import os
from typing import Optional
import psycopg2
from psycopg2.extras import RealDictCursor
from fastapi import FastAPI, Header, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv

from worksphere_analytics import (
    ProjectRecord,
    TaskRecord,
    TenantAnalyticsSummary,
    compute_tenant_summary,
)

load_dotenv()

DATABASE_URL = os.getenv(
    "DATABASE_URL", "postgresql://postgres:postgres@localhost:5432/worksphere_db"
)
CORS_ORIGIN = os.getenv("CORS_ORIGIN", "http://localhost:3000")

app = FastAPI(
    title="WorkSphere Analytics Microservice",
    description="Multi-tenant KPI, task completion, and project health analytics service",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[CORS_ORIGIN, "*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


def get_db_connection():
    return psycopg2.connect(DATABASE_URL, cursor_factory=RealDictCursor)


@app.get("/health")
def health_check():
    return {"status": "ok", "service": "worksphere-analytics-api"}


@app.get("/api/v1/analytics/summary", response_model=TenantAnalyticsSummary)
def get_tenant_analytics_summary(
    x_organization_id: Optional[str] = Header(None, alias="x-organization-id")
):
    if not x_organization_id:
        raise HTTPException(
            status_code=400,
            detail="x-organization-id header is required for tenant-scoped analytics",
        )

    try:
        conn = get_db_connection()
        cur = conn.cursor()

        # 1. Verify organization exists
        cur.execute("SELECT id FROM organizations WHERE id = %s", (x_organization_id,))
        if cur.fetchone() is None:
            cur.close()
            conn.close()
            raise HTTPException(status_code=404, detail="Organization not found")

        # 2. Fetch tenant-scoped projects
        cur.execute(
            """
            SELECT id::text, organization_id::text, name, status, progress, due_date
            FROM projects
            WHERE organization_id = %s
            """,
            (x_organization_id,),
        )
        project_rows = cur.fetchall()

        # 3. Fetch tenant-scoped tasks
        cur.execute(
            """
            SELECT id::text, organization_id::text, project_id::text, title, status, priority,
                   assignee_id::text, due_date
            FROM tasks
            WHERE organization_id = %s
            """,
            (x_organization_id,),
        )
        task_rows = cur.fetchall()

        cur.close()
        conn.close()

        projects = [ProjectRecord(**row) for row in project_rows]
        tasks = [TaskRecord(**row) for row in task_rows]

        return compute_tenant_summary(x_organization_id, projects, tasks)

    except HTTPException:
        raise
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Analytics query failed: {str(exc)}")
        