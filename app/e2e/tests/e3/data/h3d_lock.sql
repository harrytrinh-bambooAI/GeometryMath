-- H1-01 / K-GEOH3D11 · bài giao khóa cho 15 đề từng lộ đáp số qua công cụ đo (TECH-HINH-3D 1.1): ca lock-asked.ui.spec.ts.
-- Đề nằm ở kho nền tảng nhưng bank riêng 'h3d_lock' (không trường nào thấy) nên Kho đề và các ca đếm đề không đổi.
-- Tổ chức riêng kiểu 'group', một giáo viên, một lớp, một học sinh; bài Sắp mở (T0 + 60 phút). Không ca nào đổi trạng thái.
-- Không seed bản dựng hình: máy chủ dựng cảnh theo mã đề (problem-specs.json), nên danh sách ẩn là của máy chủ.
-- UUID: 00000000-0000-7000-8000-0000003dxxxx (nn = số đề HKN).
-- KHÔNG đặt tệp này vào app/db/seed/e2e: IT máy chủ (AbstractE1IT.reseed) nạp mọi tệp ở đó và đếm đề kho. Chỉ
-- lock-asked.ui.spec.ts nạp (beforeAll) vào geo_e2e của lượt thử màn; chạy lại không nạp trùng; lượt sau reset xóa.
BEGIN;
SELECT pg_advisory_xact_lock(hashtext('e2e-h3d-lock'));
SELECT EXISTS (SELECT 1 FROM org WHERE id = '00000000-0000-7000-8000-0000003d0001') AS loaded \gset
\if :loaded
\else
CREATE TEMP TABLE t_h3d (n int, code text, level edu_level, kind solid_kind, statement text) ON COMMIT DROP;
INSERT INTO t_h3d VALUES
  (3, 'HKN-03', 'thpt', 'pyramid', 'Cho hình chóp S.ABCD có đáy ABCD là hình vuông cạnh a, SA vuông góc với mặt phẳng (ABCD) và SA = a. Tính khoảng cách từ A đến mặt phẳng (SBC).'),
  (5, 'HKN-05', 'thpt', 'pyramid', 'Cho hình chóp S.ABCD có đáy ABCD là hình vuông cạnh a, SA vuông góc với mặt phẳng (ABCD) và SA = a√3. Tính khoảng cách giữa hai đường thẳng AB và SD.'),
  (8, 'HKN-08', 'thpt', 'pyramid', 'Cho hình chóp S.ABCD có đáy ABCD là hình vuông cạnh a, SA vuông góc với mặt phẳng (ABCD) và SA = a. Tính khoảng cách từ B đến mặt phẳng (SAC).'),
  (9, 'HKN-09', 'thpt', 'pyramid', 'Cho hình chóp S.ABCD có đáy ABCD là hình vuông cạnh a, SA vuông góc với mặt phẳng (ABCD) và SA = a. Tính khoảng cách giữa hai đường thẳng chéo nhau BD và SC.'),
  (11, 'HKN-11', 'thpt', 'pyramid', 'Cho hình chóp tứ giác đều S.ABCD có cạnh đáy bằng a, O là tâm đáy và chiều cao SO = a/2. Tính khoảng cách từ O đến mặt phẳng (SBC).'),
  (13, 'HKN-13', 'thpt', 'pyramid', 'Cho hình chóp tứ giác đều S.ABCD có tất cả các cạnh đều bằng a. Tính khoảng cách giữa hai đường thẳng AB và SC.'),
  (16, 'HKN-16', 'thpt', 'pyramid', 'Hình chóp tứ giác đều S.ABCD có cạnh đáy 6 cm, chiều cao SO = 4 cm. Tính khoảng cách từ tâm đáy O đến mặt bên (SBC).'),
  (17, 'HKN-17', 'thpt', 'cube', 'Cho hình lập phương ABCD.A′B′C′D′ cạnh a. Tính khoảng cách từ A đến mặt phẳng (A′BD).'),
  (20, 'HKN-20', 'thpt', 'cube', 'Cho hình lập phương ABCD.A′B′C′D′ cạnh a. Tính khoảng cách giữa hai đường thẳng chéo nhau BB′ và AC′.'),
  (23, 'HKN-23', 'thpt', 'cube', 'Cho hình lập phương ABCD.A′B′C′D′ cạnh a. Tính khoảng cách từ A đến mặt phẳng (BDD′B′).'),
  (27, 'HKN-27', 'thpt', 'box', 'Cho hình hộp chữ nhật ABCD.A′B′C′D′ có AB = a, AD = 2a, AA′ = 2a. Tính khoảng cách từ A đến mặt phẳng (A′BD).'),
  (28, 'HKN-28', 'thpt', 'box', 'Cho hình hộp chữ nhật ABCD.A′B′C′D′ có AB = 3 cm, AD = 4 cm, AA′ = 5 cm. Tính khoảng cách giữa hai đường thẳng AA′ và BD.'),
  (32, 'HKN-32', 'thpt', 'prism', 'Cho hình lăng trụ tam giác đều ABC.A′B′C′ có cạnh đáy bằng a và AA′ = a. Tính khoảng cách từ A đến mặt phẳng (A′BC).'),
  (33, 'HKN-33', 'thpt', 'prism', 'Cho hình lăng trụ tam giác đều ABC.A′B′C′ có cạnh đáy bằng a và AA′ = 2a. Tính khoảng cách giữa hai đường thẳng AA′ và BC.'),
  (36, 'HKN-36', 'thpt', 'prism', 'Cho lăng trụ đứng ABC.A′B′C′ có đáy là tam giác vuông cân tại A với AB = AC = a và AA′ = a. Tính khoảng cách từ A đến mặt phẳng (A′BC).');

INSERT INTO org (id, parent_id, kind, name) VALUES
  ('00000000-0000-7000-8000-0000003d0001', '00000000-0000-7000-8000-00000000f001', 'group', 'Nhóm thử H3D');
INSERT INTO app_user (id, org_id, role, account_kind, display_name) VALUES
  ('00000000-0000-7000-8000-0000003d0002', '00000000-0000-7000-8000-0000003d0001', 'teacher', 'sample', 'Giáo viên H3D'),
  ('00000000-0000-7000-8000-0000003d0003', '00000000-0000-7000-8000-0000003d0001', 'student', 'light', 'An');
INSERT INTO class (id, org_id, name, level, grade, join_code, teacher_id) VALUES
  ('00000000-0000-7000-8000-0000003d0004', '00000000-0000-7000-8000-0000003d0001', '11H3D', 'thpt', 11, 'H3DLKX', '00000000-0000-7000-8000-0000003d0002');
INSERT INTO class_member (org_id, class_id, user_id, name_key) VALUES ('00000000-0000-7000-8000-0000003d0001', '00000000-0000-7000-8000-0000003d0004', '00000000-0000-7000-8000-0000003d0003', 'an');

INSERT INTO problem (id, org_id, subject_id, source, author_user_id, level, solid_kind, topic_id, title, code, bank, created_at)
SELECT format('00000000-0000-7000-8000-0000003d01%s', lpad(n::text, 2, '0'))::uuid, platform_org_id(), 1, 'catalog',
       '00000000-0000-7000-8000-0000000000aa', level, kind, 1, code, code, 'h3d_lock', now() - interval '30 days'
FROM t_h3d;
INSERT INTO problem_version (id, org_id, problem_id, version, statement, statement_hash, created_by, created_at)
SELECT format('00000000-0000-7000-8000-0000003d02%s', lpad(n::text, 2, '0'))::uuid, platform_org_id(), format('00000000-0000-7000-8000-0000003d01%s', lpad(n::text, 2, '0'))::uuid, 1,
       statement, digest(regexp_replace(btrim(statement), '\s+', ' ', 'g'), 'sha256'),
       '00000000-0000-7000-8000-0000000000aa', now() - interval '30 days'
FROM t_h3d;
UPDATE problem SET current_version_id = format('00000000-0000-7000-8000-0000003d02%s', right(id::text, 2))::uuid WHERE bank = 'h3d_lock';

INSERT INTO assignment (id, org_id, kind, class_id, content_org_id, problem_id, problem_version_id, assigned_by, release_at,
                        allow_hint, allow_qa, created_at, release_rev)
SELECT format('00000000-0000-7000-8000-0000003d03%s', lpad(n::text, 2, '0'))::uuid, '00000000-0000-7000-8000-0000003d0001', 'class', '00000000-0000-7000-8000-0000003d0004', platform_org_id(),
       format('00000000-0000-7000-8000-0000003d01%s', lpad(n::text, 2, '0'))::uuid, format('00000000-0000-7000-8000-0000003d02%s', lpad(n::text, 2, '0'))::uuid, '00000000-0000-7000-8000-0000003d0002',
       now() + interval '60 minutes', true, true, now() - interval '1 day', 1
FROM t_h3d;
\endif
COMMIT;
