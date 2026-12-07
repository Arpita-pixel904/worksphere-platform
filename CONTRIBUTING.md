# Engineering Collaboration & Git Workflow

## Branching Strategy
- `main`: Protected production-ready branch (requires passing CI checks and PR review).
- `feat/<scope>-<short-description>`: New features (e.g., `feat/tasks-optimistic-locking`).
- `fix/<scope>-<short-description>`: Bug fixes (e.g., `fix/webhooks-idempotency`).
- `chore/<scope>-<short-description>`: CI/CD, Docker, and dependency updates.

## Conventional Commit Format
All commits follow `<type>(<scope>): <subject>`:
- `feat(backend): add optimistic concurrency version check on task updates`
- `fix(frontend): prevent stale tenant state on workspace switch`
- `ci(github): add multi-service lint, test, and docker build pipeline`

## Branch Protection Policy (Recommended GitHub Settings)
1. Require a pull request before merging into `main`.
2. Require status checks to pass before merging (`frontend-ci`, `backend-ci`, `analytics-ci`, `docker-build-check`).
3. Require code owner review via `.github/CODEOWNERS`.
4. Disallow force pushes to `main`.