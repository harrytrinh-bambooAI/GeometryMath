-- K-GEOH3D50 (QC): bài giao khoá cho các đề mà ca dò của lock-asked.ui.spec.ts cần ngoài h3d_lock.sql (chép khung).
-- Cảnh dựng theo mã đề. HKN-61 nằm ở h3d_curved.sql (mã đề duy nhất: nạp hai nơi thì chạy chung cả bộ bị trượt).
-- UUID 00000000-0000-7000-8000-0000003fxxxx. KHÔNG đặt vào app/db/seed/e2e.
BEGIN;
SELECT pg_advisory_xact_lock(hashtext('e2e-h3d-qc50'));
SELECT EXISTS (SELECT 1 FROM org WHERE id = '00000000-0000-7000-8000-0000003f0001') AS loaded \gset
\if :loaded
\else
CREATE TEMP TABLE t_h3d (n int, code text, level edu_level, kind solid_kind, statement text) ON COMMIT DROP;
INSERT INTO t_h3d VALUES
  (1, 'HKN-01', 'thpt', 'pyramid', 'Ca QC K-GEOH3D50: đề HKN-01.'),
  (14, 'HKN-14', 'thpt', 'pyramid', 'Ca QC K-GEOH3D50: đề HKN-14.'),
  (47, 'HKN-47', 'thpt', 'cone', 'Ca QC K-GEOH3D50: đề HKN-47.'),
  (48, 'HKN-48', 'thpt', 'cone', 'Ca QC K-GEOH3D50: đề HKN-48.'),
  (21, 'HKN-21', 'thpt', 'pyramid', 'Ca QC K-GEOH3D50: đề HKN-21.'),
  (50, 'HKN-50', 'thcs', 'pyramid', 'Ca QC K-GEOH3D53: đề HKN-50.');

INSERT INTO org (id, parent_id, kind, name) VALUES
  ('00000000-0000-7000-8000-0000003f0001', '00000000-0000-7000-8000-00000000f001', 'group', 'Nhóm thử H3D QC');
INSERT INTO app_user (id, org_id, role, account_kind, display_name) VALUES
  ('00000000-0000-7000-8000-0000003f0002', '00000000-0000-7000-8000-0000003f0001', 'teacher', 'sample', 'Giáo viên H3D'),
  ('00000000-0000-7000-8000-0000003f0003', '00000000-0000-7000-8000-0000003f0001', 'student', 'light', 'An');
INSERT INTO class (id, org_id, name, level, grade, join_code, teacher_id) VALUES
  ('00000000-0000-7000-8000-0000003f0004', '00000000-0000-7000-8000-0000003f0001', '11H3Q', 'thpt', 11, 'H3DQCX', '00000000-0000-7000-8000-0000003f0002');
INSERT INTO class_member (org_id, class_id, user_id, name_key) VALUES ('00000000-0000-7000-8000-0000003f0001', '00000000-0000-7000-8000-0000003f0004', '00000000-0000-7000-8000-0000003f0003', 'an');

INSERT INTO problem (id, org_id, subject_id, source, author_user_id, level, solid_kind, topic_id, title, code, bank, created_at)
SELECT format('00000000-0000-7000-8000-0000003f01%s', lpad(n::text, 2, '0'))::uuid, platform_org_id(), 1, 'catalog',
       '00000000-0000-7000-8000-0000000000aa', level, kind, 1, code, code, 'h3d_qc50', now() - interval '30 days'
FROM t_h3d;
INSERT INTO problem_version (id, org_id, problem_id, version, statement, statement_hash, created_by, created_at)
SELECT format('00000000-0000-7000-8000-0000003f02%s', lpad(n::text, 2, '0'))::uuid, platform_org_id(), format('00000000-0000-7000-8000-0000003f01%s', lpad(n::text, 2, '0'))::uuid, 1,
       statement, digest(regexp_replace(btrim(statement), '\s+', ' ', 'g'), 'sha256'),
       '00000000-0000-7000-8000-0000000000aa', now() - interval '30 days'
FROM t_h3d;
UPDATE problem SET current_version_id = format('00000000-0000-7000-8000-0000003f02%s', right(id::text, 2))::uuid WHERE bank = 'h3d_qc50';

INSERT INTO assignment (id, org_id, kind, class_id, content_org_id, problem_id, problem_version_id, assigned_by, release_at,
                        allow_hint, allow_qa, created_at, release_rev)
SELECT format('00000000-0000-7000-8000-0000003f03%s', lpad(n::text, 2, '0'))::uuid, '00000000-0000-7000-8000-0000003f0001', 'class', '00000000-0000-7000-8000-0000003f0004', platform_org_id(),
       format('00000000-0000-7000-8000-0000003f01%s', lpad(n::text, 2, '0'))::uuid, format('00000000-0000-7000-8000-0000003f02%s', lpad(n::text, 2, '0'))::uuid, '00000000-0000-7000-8000-0000003f0002',
       now() + interval '60 minutes', true, true, now() - interval '1 day', 1
FROM t_h3d;
\endif
COMMIT;
