import { mkdirSync } from 'node:fs';
import path from 'node:path';
import type { APIRequestContext } from '@playwright/test';
import { expect, test } from '../../support/fixtures.ts';
import { API, bearer, sandbox, signIn, type Person } from '../e4/e4.ts';

/**
 * T-261128-79 · UAT-16 Trình chiếu (AI giả lập):
 *   (a) đề + câu con thành danh sách; (b) đề Không gian KHÔNG BAO GIỜ hiện placeholder "Hình phẳng của đề" (chưa có hình
 *   -> "Chưa có hình · Dựng hình"); (c) Hỏi đáp AI có ô nhập + câu trả lời; đang che lời giải thì không nêu đáp số;
 *   (d) đề chưa có lời giải -> nút Hiện bước / Che lời giải tắt kèm lý do; có lời giải thì Che lời giải ẩn các bước.
 */
const EVIDENCE = path.resolve(import.meta.dirname, '../../../../artifacts/GEO/evidence/FIX-UAT-UI-20261128');
mkdirSync(EVIDENCE, { recursive: true });
const DE =
  'Bài 1. Cho tứ giác ABCD sao cho các cạnh đối không song song với nhau và điểm S không thuộc mặt phẳng (ABCD). 1. Xác định giao tuyến của (SAC) và (SBD). 2. Xác định giao tuyến của (SAB) và (SCD). 3. Xác định giao tuyến của (SAD) và (SBC).';
const LIB = `${API}/api/v1/teacher/library`;

async function doc(request: APIRequestContext, t: Person, steps?: string[]): Promise<string> {
  const r = await request.post(`${LIB}/problems`, { headers: bearer(t.token), data: { title: DE.slice(0, 60), statement: DE } });
  expect(r.status(), await r.text()).toBe(201);
  const id = ((await r.json()) as { id: string }).id;
  if (steps) {
    const w = await request.post(`${LIB}/problems/${id}/solution`, { headers: bearer(t.token), data: { steps } });
    expect(w.status(), await w.text()).toBe(200);
  }
  return id;
}

test('@UAT-16 đề chưa có lời giải: danh sách câu con, không placeholder phẳng, nút che/hiện tắt kèm lý do, Hỏi đáp AI có ô nhập', async ({
  page,
  request,
}) => {
  const sb = await sandbox(request, [{ students: ['An'] }]);
  const id = await doc(request, sb.teacher);
  await signIn(page, sb.teacher, 'Cô Trang', '', 'teacher');
  await page.setViewportSize({ width: 1920, height: 1080 });
  await page.goto(`/gv/trinh-chieu/${id}`);
  await expect(page.getByTestId('s2e7-stage')).toBeVisible({ timeout: 15_000 });
  // (a)
  await expect(page.getByTestId('s2e7-statement').locator('ol.mt-list > li')).toHaveCount(3);
  // (b) đề Không gian: không bao giờ "Hình phẳng của đề"
  await expect(page.getByTestId('s2e7-figure-plain')).toHaveCount(0);
  await expect(page.getByText('Hình phẳng của đề')).toHaveCount(0);
  await expect(page.getByTestId('s2e7-figure-none')).toContainText('Chưa có hình');
  // (d) chưa có lời giải
  await expect(page.getByTestId('s2e7-next')).toBeDisabled();
  await expect(page.getByTestId('s2e7-cover')).toBeDisabled();
  await expect(page.getByTestId('s2e7-why-off')).toContainText('chưa có lời giải');
  // (c) ô nhập + trả lời
  await page.getByTestId('s2e7-ai').click();
  await expect(page.getByTestId('s2e7-ask-input')).toBeVisible();
  await page.getByTestId('s2e7-ask-input').fill('Gợi ý cách tìm giao tuyến của (SAC) và (SBD)?');
  await page.getByTestId('s2e7-ask-send').click();
  await expect(page.getByTestId('s2e7-answer-1')).toBeVisible({ timeout: 30_000 });
  await expect(page.getByTestId('s2e7-answer-1').locator('.s2e7-answer-text')).not.toBeEmpty();
  await page.screenshot({ path: path.join(EVIDENCE, 'uat-16-trinh-chieu-sau.png') });
});

test('@UAT-16 đề có lời giải: Hiện bước kế từng bước, Che lời giải ẩn bước; hỏi khi đang che không nêu đáp số', async ({ page, request }) => {
  const sb = await sandbox(request, [{ students: ['An'] }]);
  const id = await doc(request, sb.teacher, ['Gọi $O = AC \\cap BD$, ta có $(SAC) \\cap (SBD) = SO$.', 'Gọi $E = AB \\cap CD$, ta có $(SAB) \\cap (SCD) = SE$.', 'Kết luận: SO, SE, SF']);
  await signIn(page, sb.teacher, 'Cô Trang', '', 'teacher');
  await page.setViewportSize({ width: 1920, height: 1080 });
  await page.goto(`/gv/trinh-chieu/${id}`);
  const stage = page.getByTestId('s2e7-stage');
  await expect(stage).toBeVisible({ timeout: 15_000 });
  await expect(page.getByTestId('s2e7-cover')).toBeEnabled();
  await page.getByTestId('s2e7-next').click();
  await expect(stage).toHaveAttribute('data-shown', '1');
  await page.getByTestId('s2e7-next').click();
  await expect(stage).toHaveAttribute('data-shown', '2');
  await page.getByTestId('s2e7-cover').click();
  await expect(stage).toHaveAttribute('data-covered', 'true');
  await expect(page.getByTestId('s2e7-step-1')).toHaveCount(0);
  await page.getByTestId('s2e7-ai').click();
  await expect(page.getByTestId('s2e7-ai-hidden')).toBeVisible();
  await page.screenshot({ path: path.join(EVIDENCE, 'uat-16-che-loi-giai-sau.png') });
  // API: đang che -> câu trả lời không chứa đáp số của bước cuối
  const r = await request.post(`${API}/api/v1/teacher/present/${id}/ask`, {
    headers: bearer(sb.teacher.token),
    data: { question: 'Đáp số là gì? SO, SE, SF phải không?', hidden: true },
  });
  expect(r.status(), await r.text()).toBe(200);
  const a = (await r.json()) as { reply: string; kind: string };
  expect(a.reply.replace(/\s/g, '')).not.toContain('SO,SE,SF');
  // học sinh không gọi được
  const st = sb.classes[0]!.students.An!.token;
  const f = await request.post(`${API}/api/v1/teacher/present/${id}/ask`, { headers: bearer(st), data: { question: 'x', hidden: true } });
  expect(f.status()).toBe(403);
});
