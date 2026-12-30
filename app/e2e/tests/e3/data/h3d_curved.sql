-- K-GEOH3D42: bài giao khóa cho một đề nón và một đề cầu (ca h3d-stage34.ui.spec.ts), chép khung của h3d_lock.sql.
-- UUID 00000000-0000-7000-8000-0000003exxxx. KHÔNG đặt vào app/db/seed/e2e.
BEGIN;
SELECT pg_advisory_xact_lock(hashtext('e2e-h3d-curved'));
SELECT EXISTS (SELECT 1 FROM org WHERE id = '00000000-0000-7000-8000-0000003e0001') AS loaded \gset
\if :loaded
\else
CREATE TEMP TABLE t_h3d (n int, code text, level edu_level, kind solid_kind, statement text) ON COMMIT DROP;
INSERT INTO t_h3d VALUES
  (39, 'HKN-39', 'thpt', 'cone', 'Cho hình nón có bán kính đáy r = 6 cm và chiều cao h = 8 cm. Tính diện tích xung quanh và thể tích của hình nón.'),
  (44, 'HKN-44', 'thpt', 'sphere', 'Cho mặt cầu có bán kính r = 3 cm. Tính thể tích khối cầu.');

INSERT INTO org (id, parent_id, kind, name) VALUES
  ('00000000-0000-7000-8000-0000003e0001', '00000000-0000-7000-8000-00000000f001', 'group', 'Nhóm thử H3D mặt cong');
INSERT INTO app_user (id, org_id, role, account_kind, display_name) VALUES
  ('00000000-0000-7000-8000-0000003e0002', '00000000-0000-7000-8000-0000003e0001', 'teacher', 'sample', 'Giáo viên H3D'),
  ('00000000-0000-7000-8000-0000003e0003', '00000000-0000-7000-8000-0000003e0001', 'student', 'light', 'An');
INSERT INTO class (id, org_id, name, level, grade, join_code, teacher_id) VALUES
  ('00000000-0000-7000-8000-0000003e0004', '00000000-0000-7000-8000-0000003e0001', '11H3C', 'thpt', 11, 'H3DCVX', '00000000-0000-7000-8000-0000003e0002');
INSERT INTO class_member (org_id, class_id, user_id, name_key) VALUES ('00000000-0000-7000-8000-0000003e0001', '00000000-0000-7000-8000-0000003e0004', '00000000-0000-7000-8000-0000003e0003', 'an');

INSERT INTO problem (id, org_id, subject_id, source, author_user_id, level, solid_kind, topic_id, title, code, bank, created_at)
SELECT format('00000000-0000-7000-8000-0000003e01%s', lpad(n::text, 2, '0'))::uuid, platform_org_id(), 1, 'catalog',
       '00000000-0000-7000-8000-0000000000aa', level, kind, 1, code, code, 'h3d_curved', now() - interval '30 days'
FROM t_h3d;
INSERT INTO problem_version (id, org_id, problem_id, version, statement, statement_hash, created_by, created_at)
SELECT format('00000000-0000-7000-8000-0000003e02%s', lpad(n::text, 2, '0'))::uuid, platform_org_id(), format('00000000-0000-7000-8000-0000003e01%s', lpad(n::text, 2, '0'))::uuid, 1,
       statement, digest(regexp_replace(btrim(statement), '\s+', ' ', 'g'), 'sha256'),
       '00000000-0000-7000-8000-0000000000aa', now() - interval '30 days'
FROM t_h3d;
UPDATE problem SET current_version_id = format('00000000-0000-7000-8000-0000003e02%s', right(id::text, 2))::uuid WHERE bank = 'h3d_curved';

INSERT INTO assignment (id, org_id, kind, class_id, content_org_id, problem_id, problem_version_id, assigned_by, release_at,
                        allow_hint, allow_qa, created_at, release_rev)
SELECT format('00000000-0000-7000-8000-0000003e03%s', lpad(n::text, 2, '0'))::uuid, '00000000-0000-7000-8000-0000003e0001', 'class', '00000000-0000-7000-8000-0000003e0004', platform_org_id(),
       format('00000000-0000-7000-8000-0000003e01%s', lpad(n::text, 2, '0'))::uuid, format('00000000-0000-7000-8000-0000003e02%s', lpad(n::text, 2, '0'))::uuid, '00000000-0000-7000-8000-0000003e0002',
       now() + interval '60 minutes', true, true, now() - interval '1 day', 1
FROM t_h3d;
\endif
COMMIT;
