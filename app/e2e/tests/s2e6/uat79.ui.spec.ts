import { mkdirSync } from 'node:fs';
import path from 'node:path';
import type { APIRequestContext, Page } from '@playwright/test';
import { expect, test } from '../../support/fixtures.ts';
import { API, bearer, sandbox, signIn, type Person } from '../e4/e4.ts';

/**
 * T-261128-79 · lô sửa UAT local 28/11 (AI giả lập):
 *   UAT-04 "Đề của tôi": mọi thẻ mở được chi tiết (Xem / Sửa, bấm thẻ) — đang soạn, đã dựng, nháp chữ.
 *   UAT-07 đề có câu con 1. 2. 3. hiện thành danh sách (ol/li), KaTeX giữ nguyên.
 *   UAT-14 thẻ Kho của tôi: đề 255 ký tự -> ≤ 3 dòng + "…", rê chuột hiện toàn văn; đề ngắn không "…"; điện thoại không tràn.
 *   UAT-15 đề chưa có lời giải: "Tạo lời giải bằng AI" -> Soát -> Duyệt -> "Đề xuất vào Kho chung" bật; "Tự viết lời giải"
 *          3 bước có công thức -> hiện đúng ở Trình chiếu.
 */
const EVIDENCE = path.resolve(import.meta.dirname, '../../../../artifacts/GEO/evidence/FIX-UAT-UI-20261128');
mkdirSync(EVIDENCE, { recursive: true });
const shot = (page: Page, name: string) => page.screenshot({ path: path.join(EVIDENCE, `${name}-sau.png`) });

// Đề UAT-03 (255 ký tự, 3 câu con) — owner nhập 28/11.
export const DE_UAT03 =
  'Bài 1. Cho tứ giác ABCD sao cho các cạnh đối không song song với nhau và điểm S không thuộc mặt phẳng (ABCD). 1. Xác định giao tuyến của (SAC) và (SBD). 2. Xác định giao tuyến của (SAB) và (SCD). 3. Xác định giao tuyến của (SAD) và (SBC).';
const LIB = `${API}/api/v1/teacher/library`;

async function createDoc(request: APIRequestContext, t: Person, statement: string, title: string): Promise<string> {
  const r = await request.post(`${LIB}/problems`, { headers: bearer(t.token), data: { title, statement } });
  expect(r.status(), await r.text()).toBe(201);
  return ((await r.json()) as { id: string }).id;
}

async function teacher(page: Page, request: APIRequestContext) {
  const sb = await sandbox(request, [{ students: ['An'] }]);
  await signIn(page, sb.teacher, 'Cô Trang', '', 'teacher');
  return sb;
}

test('@UAT-14 thẻ Kho của tôi: 3 dòng + "…", tooltip toàn văn; đề ngắn không cắt; điện thoại không tràn', async ({ page, request }) => {
  const sb = await teacher(page, request);
  const longId = await createDoc(request, sb.teacher, DE_UAT03, DE_UAT03.slice(0, 60));
  const shortId = await createDoc(request, sb.teacher, 'Tam giác ABC vuông tại A, AB = 3, AC = 4. Tính BC.', 'Đề ngắn');
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('/gv/kho-de-cua-toi');
  const card = page.getByTestId(`s2e6-card-${longId}`);
  const pv = card.getByTestId('s2e6-card-preview');
  const linesOf = () =>
    pv.locator('.clamp-text').evaluate((el) => {
      const lh = parseFloat(getComputedStyle(el).lineHeight) || 22;
      return Math.round(el.getBoundingClientRect().height / lh);
    });
  await expect(pv.locator('.clamp-text')).toHaveCSS('-webkit-line-clamp', '3');
  await expect(card.getByTestId('s2e6-card-title')).toHaveAttribute('title', DE_UAT03);
  await expect(card.getByTestId('s2e6-card-title')).toHaveClass(/s2e6-cut/); // tiêu đề cắt từ đề -> có "…"
  expect(await linesOf()).toBeLessThanOrEqual(3);
  await shot(page, 'uat-14-kho-cua-toi');
  // khung hẹp (điện thoại): đề 255 ký tự vượt 3 dòng -> "…" + khung xem nhanh toàn văn
  await page.setViewportSize({ width: 390, height: 844 });
  await page.reload();
  await expect(pv).toHaveAttribute('data-clamped', 'true');
  expect(await linesOf()).toBeLessThanOrEqual(3);
  await expect(pv).toHaveAttribute('title', DE_UAT03);
  await pv.hover();
  await expect(card.getByTestId('s2e6-card-preview-tip')).toBeVisible();
  await expect(card.getByTestId('s2e6-card-preview-tip')).toContainText('3. Xác định giao tuyến của (SAD) và (SBC).');
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow).toBeLessThanOrEqual(1);
  await shot(page, 'uat-14-dien-thoai');
  // đề ngắn: không có "…"
  const sc = page.getByTestId(`s2e6-card-${shortId}`);
  if (await sc.getByTestId('s2e6-card-preview').count()) await expect(sc.getByTestId('s2e6-card-preview')).toHaveAttribute('data-clamped', 'false');
  await expect(sc.getByTestId('s2e6-card-title')).not.toHaveClass(/s2e6-cut/);
});

test('@UAT-15 @UAT-07 đề chưa có lời giải: Tạo lời giải bằng AI -> Soát -> Duyệt; đề hiện danh sách câu con', async ({ page, request }) => {
  const sb = await teacher(page, request);
  const id = await createDoc(request, sb.teacher, DE_UAT03, DE_UAT03.slice(0, 60));
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto(`/gv/kho-de-cua-toi/de/${id}`);
  // UAT-07: 3 câu con thành danh sách
  await expect(page.getByTestId('s2e6-doc-statement').locator('ol.mt-list > li')).toHaveCount(3);
  await expect(page.getByTestId('s2e6-doc-statement').locator('ol.mt-list > li').first()).toContainText('1. Xác định giao tuyến');
  // UAT-15: hai cách, Soát lời giải tắt khi chưa có lời giải
  await expect(page.getByTestId('s2e6-author')).toBeVisible();
  await expect(page.getByTestId('s2e6-open-review')).toBeDisabled();
  await expect(page.getByTestId('s2e6-solution-ai')).toBeEnabled();
  await expect(page.getByTestId('s2e6-solution-write')).toBeEnabled();
  await shot(page, 'uat-15-chua-co-loi-giai');
  await page.getByTestId('s2e6-solution-ai').click();
  await expect(page.getByTestId('s2e6-author')).toHaveCount(0, { timeout: 20_000 });
  await expect(page.getByTestId('s2e6-doc-human')).toHaveText(/AI soạn/);
  await expect(page.getByTestId('s2e6-open-review')).toHaveAttribute('href', `/gv/soat-loi-giai/${id}`);
  await shot(page, 'uat-15-ai-da-soan');
  // Soát -> Duyệt
  await page.getByTestId('s2e6-open-review').click();
  await expect(page.getByTestId('s2e5-approve')).toBeVisible({ timeout: 15_000 });
  await page.getByTestId('s2e5-approve').click();
  if (await page.getByTestId('s2e5-confirm').isVisible().catch(() => false)) await page.getByTestId('s2e5-confirm-yes').click();
  else
    await page
      .getByTestId('s2e5-confirm-yes')
      .click({ timeout: 3000 })
      .catch(() => undefined);
  await expect(page.getByTestId('s2e5-approved')).toBeVisible({ timeout: 15_000 });
  await page.goto(`/gv/kho-de-cua-toi/de/${id}`);
  await expect(page.getByTestId('s2e6-doc-human')).toHaveText('Giáo viên đã duyệt');
  await expect(page.getByTestId('s2e6-submit')).toBeEnabled();
  await expect(page.getByTestId('s2e6-present')).toBeEnabled();
  await shot(page, 'uat-15-da-duyet');
});

test('@UAT-15 Tự viết lời giải 3 bước có công thức -> hiện đúng ở Trình chiếu', async ({ page, request }) => {
  const sb = await teacher(page, request);
  const id = await createDoc(request, sb.teacher, DE_UAT03, DE_UAT03.slice(0, 60));
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto(`/gv/kho-de-cua-toi/de/${id}`);
  await page.getByTestId('s2e6-solution-write').click();
  const steps = [
    'Gọi $O = AC \\cap BD$. Khi đó $O \\in (SAC) \\cap (SBD)$, nên $(SAC) \\cap (SBD) = SO$.',
    'Gọi $E = AB \\cap CD$. Khi đó $(SAB) \\cap (SCD) = SE$.',
    'Gọi $F = AD \\cap BC$. Khi đó $(SAD) \\cap (SBC) = SF$.',
  ];
  for (let i = 0; i < 3; i++) await page.getByTestId(`s2e6-editor-input-${i + 1}`).fill(steps[i]!);
  await expect(page.getByTestId('s2e6-editor-preview-1').locator('.katex').first()).toBeVisible();
  await shot(page, 'uat-15-tu-viet');
  await page.getByTestId('s2e6-editor-save').click();
  await expect(page.getByTestId('s2e6-author')).toHaveCount(0, { timeout: 15_000 });
  await expect(page.getByTestId('s2e6-doc-human')).toHaveText('Đang sửa');
  // Trình chiếu: 3 bước KaTeX
  await page.goto(`/gv/trinh-chieu/${id}`);
  const stage = page.getByTestId('s2e7-stage');
  await expect(stage).toBeVisible({ timeout: 15_000 });
  for (let i = 0; i < 3; i++) await page.getByTestId('s2e7-next').click();
  await expect(stage).toHaveAttribute('data-shown', '3');
  await expect(page.getByTestId('s2e7-step-3').locator('.katex').first()).toBeVisible();
  await expect(page.getByTestId('s2e7-step-1')).toContainText('Gọi');
});

test('@UAT-04 Đề của tôi: mọi thẻ mở được chi tiết (Xem / Sửa, bấm thẻ)', async ({ page, request }) => {
  const sb = await teacher(page, request);
  const t = sb.teacher.token;
  const drafts = `${API}/api/v1/teacher/problem-drafts`;
  const mk = async (statement: string) => {
    const r = await request.post(drafts, { headers: bearer(t), data: { source: 'text', statement } });
    expect(r.status(), await r.text()).toBe(200);
    return (await r.json()) as { id: string };
  };
  const a = await mk(DE_UAT03);
  const b = await mk('Tam giác ABC có AB = 5, AC = 12, BC = 13; tính góc A.');
  // một nháp đã dựng (AI giả lập)
  const c = await mk('Cho hình chóp S.ABCD, đáy ABCD là hình vuông cạnh a, SA ⊥ (ABCD), SA = a√2. Tính góc giữa SC và mặt phẳng đáy.');
  const built = await request.post(`${drafts}/${c.id}/build`, { headers: bearer(t), data: {} });
  expect([200, 409]).toContain(built.status());
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('/gv/de-cua-toi');
  await expect(page.getByTestId('s2e3-mine')).toBeVisible();
  await shot(page, 'uat-04-de-cua-toi');
  // danh sách thật của "Đề của tôi" (máy chủ có thể gộp nháp đang soạn): mở được MỌI thẻ đang hiện
  const listed = (await (await request.get(drafts, { headers: bearer(t) })).json()) as { items: Array<{ id: string; status: string }> };
  expect(listed.items.length).toBeGreaterThanOrEqual(2);
  void b;
  const ids = listed.items.map((x) => x.id);
  const failed: string[] = [];
  for (const id of ids) {
    await page.goto('/gv/de-cua-toi');
    const open = page.getByTestId(`s2e6-mine-open-${id}`);
    await page.getByTestId('s2e3-mine').waitFor();
    if (!(await open.waitFor({ timeout: 10_000 }).then(() => true).catch(() => false))) {
      failed.push(`${id}: không có nút Xem / Sửa`);
      continue;
    }
    await open.click();
    try {
      await expect(page.getByTestId('s2e6-draft')).toBeVisible({ timeout: 10_000 });
      await expect(page.getByTestId('s2e6-draft-statement')).not.toBeEmpty();
      await expect(page.getByTestId('s2e6-draft-edit')).toBeVisible();
    } catch {
      failed.push(`${id}: không mở được chi tiết`);
    }
  }
  expect(failed).toEqual([]);
  // bấm vùng thẻ cũng mở chi tiết; đề có câu con hiện danh sách
  await page.goto('/gv/de-cua-toi');
  const withList = listed.items.find((x) => x.id === a.id) ? a.id : ids[0]!;
  await page.getByTestId(`s2e3-item-${withList}`).locator('.s2e3-sub').click();
  await expect(page).toHaveURL(new RegExp(`/gv/de-cua-toi/${withList}$`));
  if (withList === a.id) await expect(page.getByTestId('s2e6-draft-statement').locator('ol.mt-list > li')).toHaveCount(3);
  await shot(page, 'uat-04-chi-tiet');
});
