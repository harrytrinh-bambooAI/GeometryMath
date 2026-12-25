import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { expect, test } from '../../support/fixtures.ts';
import { PV } from '../e1/e1.ts';
import { API, bearer, sandbox, signIn } from '../e4/e4.ts';

/**
 * T-261128-79 · UAT-12 (bài giảng mở từ từ khoá có hình tĩnh, chú thích; phủ 100 % từ khoá) và UAT-13 ("Soát ngay" cho
 * giáo viên ngay tại nhãn "Nội dung đang chờ giáo viên soát"; học sinh không có nút; học sinh gọi duyệt -> 403).
 * AI giả lập. Ảnh sau sửa: artifacts/GEO/evidence/FIX-UAT-UI-20261128/.
 */
const EVIDENCE = path.resolve(import.meta.dirname, '../../../../artifacts/GEO/evidence/FIX-UAT-UI-20261128');
mkdirSync(EVIDENCE, { recursive: true });
const SLUG = 'goc-giua-duong-thang-va-mat-phang';
const PENDING = 'Nội dung đang chờ giáo viên soát';

test.describe.configure({ mode: 'serial' });

test('@UAT-12 mọi bài giảng có hình tĩnh + chú thích (bảng phủ 100 % từ khoá)', async ({ request }) => {
  const sb = await sandbox(request, [{ students: ['An'] }]);
  const t = sb.teacher.token;
  const kws = (await (await request.get(`${API}/api/v1/lectures/keywords`, { headers: bearer(t) })).json()) as {
    items: Array<{ term: string; slug: string }>;
  };
  expect(kws.items.length).toBeGreaterThan(0);
  const rows: string[] = ['| Từ khoá | Bài giảng | Có hình | Chú thích |', '|---|---|---|---|'];
  let covered = 0;
  for (const k of kws.items) {
    const l = (await (await request.get(`${API}/api/v1/lectures/${k.slug}`, { headers: bearer(t) })).json()) as {
      title: string;
      figure?: { caption: string; points: Record<string, number[]> } | null;
    };
    const ok = !!l.figure && Object.keys(l.figure.points).length >= 3 && l.figure.caption.length > 10;
    if (ok) covered++;
    rows.push(`| ${k.term} | ${l.title} | ${ok ? 'có' : 'KHÔNG'} | ${l.figure?.caption ?? ''} |`);
  }
  writeFileSync(
    path.join(EVIDENCE, 'uat-12-bang-phu-tu-khoa.md'),
    `Phiên bản: v1.0 · 2026-11-28 · T-261128-79 (sinh bởi e5/uat79-lecture.ui.spec.ts)\n\n# UAT-12 · Bảng phủ hình minh hoạ theo từ khoá\n\nPhủ: ${covered}/${kws.items.length} từ khoá (${Math.round((covered * 100) / kws.items.length)} %).\n\n${rows.join('\n')}\n`,
  );
  expect(covered).toBe(kws.items.length);
});

test('@UAT-12 @UAT-13 giáo viên: bài giảng có hình SVG, bấm Soát ngay -> Duyệt -> nhãn Đã duyệt', async ({ page, request }) => {
  const sb = await sandbox(request, [{ students: ['An'] }]);
  await signIn(page, sb.teacher, 'Giáo viên mẫu', '', 'teacher');
  await page.setViewportSize({ width: 1920, height: 1080 });
  await page.goto(`/gv/de/${PV('HKG-01')}`);
  // chỉ duyệt đúng bài "Góc giữa đường thẳng và mặt phẳng" (ca e4 TC-GEO-0494 cần bài "hình chiếu" ở trạng thái chờ soát)
  const kw = page.getByTestId('e4-teacher-hints').locator(`[data-testid="e4-kw-${SLUG}"]`).first();
  await expect(kw).toBeVisible();
  await kw.click();
  const dlg = page.getByTestId('e4-lecture');
  await expect(dlg).toBeVisible();
  // UAT-12: có phần tử hình tĩnh (SVG) + chú thích, vừa khung
  const fig = dlg.getByTestId('sl-figure');
  await expect(fig.locator('svg')).toBeVisible();
  await expect(fig.getByTestId('sl-figure-caption')).not.toBeEmpty();
  await expect(fig.locator('[data-hl="main"]').first()).toBeAttached();
  const box = (await fig.locator('svg').boundingBox())!;
  expect(box.width).toBeLessThanOrEqual(1920);
  expect(box.height).toBeGreaterThan(120);
  // UAT-07: nội dung "(1) … (2) … (3) …" của bài giảng thành danh sách
  const bodyText = (await dlg.getByTestId('e4-lecture-body').textContent()) ?? '';
  if (/\(1\)[\s\S]*\(2\)/.test(bodyText)) await expect(dlg.getByTestId('e4-lecture-body').locator('ol.mt-list').first()).toBeVisible();
  await page.screenshot({ path: path.join(EVIDENCE, 'uat-12-bai-giang-co-hinh-sau.png') });

  // UAT-13: nhãn chờ soát giữ nguyên chữ; giáo viên có nút Soát ngay
  if (await dlg.getByTestId('e4-lecture-review').count()) await expect(dlg.getByTestId('e4-lecture-review')).toHaveText(PENDING);
  await dlg.getByTestId('sl-review-open').click();
  await expect(dlg.getByTestId('sl-review-box')).toBeVisible();
  await expect(dlg.getByTestId('sl-review-body')).not.toBeEmpty();
  await page.screenshot({ path: path.join(EVIDENCE, 'uat-13-soat-ngay-sau.png') });
  await dlg.getByTestId('sl-review-approve').click();
  await expect(dlg.getByTestId('sl-review-state')).toHaveAttribute('data-state', 'approved');
  await expect(dlg.getByTestId('sl-review-state')).toContainText('Đã duyệt');
  await expect(dlg.getByTestId('sl-review-state')).toContainText('bởi bạn');
  await expect(dlg.getByTestId('e4-lecture-review')).toHaveCount(0);
  await expect(dlg.getByTestId('sl-review-open')).toHaveCount(0);
  await page.screenshot({ path: path.join(EVIDENCE, 'uat-13-da-duyet-sau.png') });

  // học sinh thấy bản đã duyệt (không còn nhãn chờ soát), không có quyền soát
  const st = sb.classes[0]!.students.An!.token;
  const view = (await (await request.get(`${API}/api/v1/lectures/${SLUG}`, { headers: bearer(st) })).json()) as {
    reviewNote?: string | null;
    canReview: boolean;
    reviewStatus: string;
  };
  expect(view.canReview).toBe(false);
  expect(view.reviewStatus).toBe('approved');
  expect(view.reviewNote ?? null).toBeNull();

  // trả lại để giữ trạng thái chung cho ca khác (dòng chờ soát hiện lại)
  const back = await request.post(`${API}/api/v1/lectures/${SLUG}/review`, {
    headers: bearer(sb.teacher.token),
    data: { action: 'return', reason: 'Trả lại sau ca kiểm UAT-13' },
  });
  expect(back.status(), await back.text()).toBe(200);
  expect(((await back.json()) as { reviewNote?: string | null }).reviewNote).toBe(PENDING);
});

test('@UAT-13 học sinh: không có quyền soát (API 403), hộp bài giảng không có nút', async ({ request }) => {
  const sb = await sandbox(request, [{ students: ['An'] }]);
  const st = sb.classes[0]!.students.An!.token;
  const r = await request.post(`${API}/api/v1/lectures/${SLUG}/review`, { headers: bearer(st), data: { action: 'approve' } });
  expect(r.status()).toBe(403);
  const v = (await (await request.get(`${API}/api/v1/lectures/${SLUG}`, { headers: bearer(st) })).json()) as { canReview: boolean; figure: unknown };
  expect(v.canReview).toBe(false);
  expect(v.figure).toBeTruthy();
  // trả lại không có lý do -> 400
  const bad = await request.post(`${API}/api/v1/lectures/${SLUG}/review`, {
    headers: bearer(sb.teacher.token),
    data: { action: 'return', reason: 'x' },
  });
  expect(bad.status()).toBe(400);
});

test('@UAT-12 hình bài giảng vừa khung điện thoại', async ({ page, request }) => {
  const sb = await sandbox(request, [{ students: ['An'] }]);
  await page.setViewportSize({ width: 390, height: 844 });
  await signIn(page, sb.teacher, 'Giáo viên mẫu', '', 'teacher');
  await page.goto(`/gv/de/${PV('HKG-01')}`);
  await page.getByTestId('e4-teacher-hints').locator('.e4-kw').first().click();
  const svg = page.getByTestId('sl-figure').locator('svg');
  await expect(svg).toBeVisible();
  const b = (await svg.boundingBox())!;
  expect(b.x).toBeGreaterThanOrEqual(0);
  expect(b.x + b.width).toBeLessThanOrEqual(391);
  await page.screenshot({ path: path.join(EVIDENCE, 'uat-12-dien-thoai-sau.png') });
});
