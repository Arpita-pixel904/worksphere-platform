-- Seed Organizations
INSERT INTO organizations (id, name, slug, plan) VALUES
  ('11111111-1111-1111-1111-111111111111', 'Acme Tech Solutions', 'acme-tech', 'PRO'),
  ('22222222-2222-2222-2222-222222222222', 'Nova FinTech Corp', 'nova-fintech', 'ENTERPRISE')
ON CONFLICT (slug) DO NOTHING;

-- Seed Users (Password for all: Password@123)
INSERT INTO users (id, name, email, password_hash, is_platform_admin) VALUES
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa1', 'Aarav Sharma', 'aarav@worksphere.io', '$2a$10$CwTycUXWue0Thq9StjUM0uJ8wE6b0vK5h2tB9eQ3X7n4mP1rS8yGa', TRUE),
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa2', 'Priya Nair', 'priya@worksphere.io', '$2a$10$CwTycUXWue0Thq9StjUM0uJ8wE6b0vK5h2tB9eQ3X7n4mP1rS8yGa', FALSE),
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa3', 'Rohan Verma', 'rohan@worksphere.io', '$2a$10$CwTycUXWue0Thq9StjUM0uJ8wE6b0vK5h2tB9eQ3X7n4mP1rS8yGa', FALSE)
ON CONFLICT (email) DO NOTHING;

-- Seed Memberships
INSERT INTO memberships (user_id, organization_id, role) VALUES
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa1', '11111111-1111-1111-1111-111111111111', 'ORG_OWNER'),
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa1', '22222222-2222-2222-2222-222222222222', 'AUDITOR'),
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa2', '11111111-1111-1111-1111-111111111111', 'PROJECT_MANAGER'),
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa3', '11111111-1111-1111-1111-111111111111', 'TEAM_MEMBER')
ON CONFLICT (user_id, organization_id) DO NOTHING;