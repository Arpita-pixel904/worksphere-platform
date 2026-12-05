# WorkSphere — Multi-Tenant Project Management & Workflow Automation SaaS

## Assessment 01: Frontend Architecture (Next.js App Router + TypeScript + Tailwind CSS)

WorkSphere is a multi-tenant enterprise SaaS frontend built with **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, **React Hook Form**, and **Zod**.

### Key Architectural Highlights
- **Multi-Tenant Organization Isolation:** Switch between isolated tenant workspaces (`Tayana Solutions Corp` and `Acme Cloud Labs`) with strict tenant-scoped project filtering.
- **Role-Based Access Control (RBAC) UI:** Supports all 4 platform roles (`Platform Administrator`, `Organization Owner`, `Project Manager`, and `Team Member`) with dynamic module unlocking and action restrictions.
- **Core Modules Coverage:** Maps all 10 WorkSphere modules (Organizations & Teams, User Directory, Projects & Milestones, Tasks & Subtasks, Comments & Attachments, Activity Timeline, Workflow Rules, Notifications, Analytics, and Audit Logs).
- **Schema Validation & Safe Error Handling:** Client-side input validation via Zod (`createProjectSchema`), route-level loading states (`loading.tsx`), and a sanitized error boundary (`error.tsx`).

### Folder Structure
```text
src/
├── __tests__/
│   └── worksphere.test.tsx       # Automated Jest + RTL test suite
├── app/
│   ├── error.tsx                 # Safe UI error boundary
│   ├── loading.tsx               # Workspace loading state
│   └── page.tsx                  # Multi-tenant & RBAC dashboard
├── components/
│   └── CreateProjectModal.tsx    # Zod-validated project creation modal
├── lib/
│   ├── mock-data.ts              # Tenant, role, and module definitions
│   └── validations.ts            # Zod input validation schemas
└── types/
    └── worksphere.ts             # TypeScript domain interfaces

npm install
npm run dev     # Runs app at http://localhost:3000
npm test        # Runs Jest & React Testing Library test suite