## Summary
<!-- Briefly describe what changed and why -->

## Linked Assessment / Issue
- Assessment #: 

## Type of Change
- [ ] Feature (`feat`)
- [ ] Bug Fix (`fix`)
- [ ] Security / Tenant Isolation Hardening (`security`)
- [ ] CI/CD or Infrastructure (`chore` / `ci`)
- [ ] Documentation (`docs`)

## Engineering & Multi-Tenancy Checklist
- [ ] Every database query is strictly scoped by `organization_id`
- [ ] Role-based access control (`authorizeRoles`) verified for all protected endpoints
- [ ] No `.env` files, secrets, or credentials committed
- [ ] Frontend lint & TypeScript checks pass (`npm run lint`, `tsc --noEmit`)
- [ ] Backend unit & integration tests pass (`npx tsx --test`)
- [ ] Python analytics `pytest` suite passes