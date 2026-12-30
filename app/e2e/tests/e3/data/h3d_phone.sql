-- Làn riêng của h3d-phone (k = d: chromium, e: dự án khác): bài HKG-01 để bấm "Mở ngay" mà không đụng làn của ca khác.
-- Nạp nhiều lần được. Cùng dạng với db/seed/e2e/300_e3_core.sql.
INSERT INTO class (id, org_id, name, level, grade, join_code, teacher_id)
SELECT format('00000000-0000-7000-8000-000000e3001%s', to_hex(k))::uuid, '00000000-0000-7000-8000-000000e30001',
       format('11E3-%s', k), 'thpt', 11, format('E3AN%sX', substr('23456789ABCDEF', k, 1)), '00000000-0000-7000-8000-000000e30003'
FROM generate_series(13, 14) AS k
ON CONFLICT DO NOTHING;

INSERT INTO app_user (id, org_id, role, account_kind, display_name)
SELECT format('00000000-0000-7000-8000-000000e3002%s', to_hex(k))::uuid, '00000000-0000-7000-8000-000000e30001', 'student', 'light', 'An'
FROM generate_series(13, 14) AS k
ON CONFLICT DO NOTHING;

INSERT INTO class_member (org_id, class_id, user_id, name_key)
SELECT '00000000-0000-7000-8000-000000e30001', format('00000000-0000-7000-8000-000000e3001%s', to_hex(k))::uuid,
       format('00000000-0000-7000-8000-000000e3002%s', to_hex(k))::uuid, 'an'
FROM generate_series(13, 14) AS k
ON CONFLICT DO NOTHING;

-- Bài HKG-01 Sắp mở (giờ mở T0 + 60 phút, như BG-1)
INSERT INTO assignment (id, org_id, kind, class_id, content_org_id, problem_id, problem_version_id, assigned_by, release_at,
                        allow_hint, allow_qa, created_at, release_rev)
SELECT format('00000000-0000-7000-8000-000000e3004%s', to_hex(k))::uuid, '00000000-0000-7000-8000-000000e30001', 'class',
       format('00000000-0000-7000-8000-000000e3001%s', to_hex(k))::uuid, platform_org_id(),
       '00000000-0000-7000-8000-000000000031', '00000000-0000-7000-8000-000000100031',
       '00000000-0000-7000-8000-000000e30003', now() + interval '60 minutes', true, true,
       now() - interval '1 day', 1
FROM generate_series(13, 14) AS k
ON CONFLICT DO NOTHING;
