import type { Page } from '@playwright/test';
import { expect, test } from '../../support/fixtures.ts';
import { AI_FIGURE, FX10, MSG, NO_FIGURE, NO_FIGURE_NOTE, OWNER, aiScenario, bearer, draftsUrl, jpeg, ok, signIn, stage, teacher, tokenFor } from './s2e3.ts';

/**
 * T-261128-78 — màn GV Thêm đề sau lô UAT local 28/11 (AI giả lập): sửa đề sau Dựng hình (UAT-01), đề giao tuyến dựng
 * được hình 3D (UAT-03), nhãn đúng trạng thái (UAT-06), dán / kéo-thả ảnh (UAT-11), tải ảnh lỗi (N-1, N-2), "Thêm đề
 * khác" về tab Dán chữ (N-3), không thẻ trùng (UAT-05).
 */

const box = (page: Page) => page.getByTestId('s2e3-statement');

async function typeAndBuild(page: Page, text: string) {
  const saved = page.waitForResponse((r) => r.url().includes('/api/v1/teacher/problem-drafts') && ['POST', 'PUT'].includes(r.request().method()) && r.status() === 200);
  await box(page).fill(text);
  await saved;
  await page.getByTestId('s2e3-build').click();
}

/** Dán một tệp (giả lập Ctrl/Cmd+V) lên phần tử đang có tiêu điểm hoặc body. */
async function pasteFile(page: Page, bytes: Buffer, type = 'image/jpeg') {
  await page.evaluate(
    ([b64, t]) => {
      const bin = atob(b64);
      const u = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
      const dt = new DataTransfer();
      dt.items.add(new File([u], 'clip.jpg', { type: t }));
      document.body.dispatchEvent(new ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true }));
    },
    [bytes.toString('base64'), type] as const,
  );
}

test('@UAT-01 dán đề, gõ thêm / xoá được; sau Dựng hình ô đề vẫn sửa được và dựng lại được', async ({ page, request }, info) => {
  await signIn(page, request, teacher(24, info), '/gv/them-de');
  await typeAndBuild(page, FX10);
  await expect(stage(page, 'verify')).toHaveAttribute('data-state', 'done', { timeout: 15_000 });
  await expect(box(page)).toBeEditable();
  await expect(page.getByTestId('s2e3-edit-hint')).toBeVisible();
  const saved = page.waitForResponse((r) => r.url().includes('/problem-drafts/') && r.request().method() === 'PUT' && r.status() === 200);
  await box(page).press('End');
  await box(page).pressSequentially(' Vẽ hình.');
  await expect(box(page)).toHaveValue(`${FX10} Vẽ hình.`);
  await box(page).press('Backspace');
  await expect(box(page)).toHaveValue(`${FX10} Vẽ hình`);
  await saved;
  await expect(page.getByTestId('s2e3-build')).toBeEnabled();
});

test('@UAT-03 @UAT-06 đề giao tuyến của owner: dựng được hình 3D, lời giải nêu giao tuyến, nhãn "hình do AI dựng"', async ({ page, request }, info) => {
  await signIn(page, request, teacher(25, info), '/gv/them-de');
  await typeAndBuild(page, OWNER);
  await expect(stage(page, 'verify')).toHaveAttribute('data-state', 'done', { timeout: 15_000 });
  await expect(page.getByTestId('s2e3-stage-state-build')).toContainText('máy kiểm 7 điều kiện');
  await expect(page.getByTestId('s2e3-viewer')).toBeVisible();
  await expect(page.getByTestId('s2e3-step-1')).toContainText('SO');
  await expect(page.getByTestId('s2e3-unbuildable')).toHaveCount(0);
  await page.goto('/gv/de-cua-toi');
  const item = page.locator('[data-testid^="s2e3-item-"]');
  await expect(item).toHaveCount(1);
  await expect(item).toContainText(AI_FIGURE);
});

test('@UAT-06 dựng hình lỗi không có hình: nhãn "Chưa có hình", nút giao tắt kèm lý do', async ({ page, request }, info) => {
  const user = teacher(34, info);
  await aiScenario(request, user, 's2e3:build-garbage');
  try {
    await signIn(page, request, user, '/gv/them-de');
    await typeAndBuild(page, OWNER);
    await expect(stage(page, 'build')).toHaveAttribute('data-state', 'error', { timeout: 15_000 });
    await expect(page.getByTestId('s2e3-ai-figure')).toHaveText(NO_FIGURE);
    await page.goto('/gv/de-cua-toi');
    const item = page.locator('[data-testid^="s2e3-item-"]');
    await expect(item).toContainText(NO_FIGURE);
    await expect(item).not.toContainText('hình do AI dựng');
    await expect(item.locator('[data-testid^="s2e3-assign-note-"]')).toHaveText(NO_FIGURE_NOTE);
    const btn = item.locator('button[data-testid^="s2e3-assign-"]');
    await expect(btn).toBeDisabled();
    await expect(btn).toHaveAttribute('title', NO_FIGURE_NOTE);
  } finally {
    await aiScenario(request, user, '');
  }
});

test('@UAT-11 dán ảnh (Ctrl/Cmd+V) ở Thêm đề: ảnh đi luồng AI đọc ảnh; dán chữ ở ô ảnh báo nhẹ; ảnh quá 5 MB báo rõ', async ({ page, request }, info) => {
  await signIn(page, request, teacher(37, info), '/gv/them-de');
  await page.getByTestId('s2e3-tab-image').click();
  await expect(page.getByTestId('s2e3-paste-hint')).toContainText('Có thể dán ảnh (Ctrl/Cmd+V)');
  // dán chữ (không phải ảnh) khi đang ở ô ảnh
  await page.evaluate(() => {
    const dt = new DataTransfer();
    dt.setData('text/plain', 'chữ thường');
    document.body.dispatchEvent(new ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true }));
  });
  await expect(page.getByTestId('s2e3-notice')).toContainText('Ô này nhận ảnh');
  // ảnh quá trần
  await pasteFile(page, jpeg('S2E3-CLEAR', 5_242_881));
  await expect(page.getByTestId('s2e3-notice')).toHaveText(MSG.imageTooBig);
  // ảnh đúng: cùng luồng tải ảnh, chữ đề hiện trong ô để sửa
  const put = page.waitForResponse((r) => r.url().includes('/image?') && r.request().method() === 'PUT');
  await pasteFile(page, jpeg('S2E3-CLEAR'));
  expect((await put).status()).toBe(200);
  await expect(box(page)).toHaveValue(FX10);
  await expect(box(page)).toBeEditable();
});

test('@UAT-11 kéo-thả ảnh vào ô tải ảnh cũng đọc được đề', async ({ page, request }, info) => {
  await signIn(page, request, teacher(38, info), '/gv/them-de');
  await page.getByTestId('s2e3-tab-image').click();
  const dt = await page.evaluateHandle((b64) => {
    const bin = atob(b64);
    const u = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
    const d = new DataTransfer();
    d.items.add(new File([u], 'de.jpg', { type: 'image/jpeg' }));
    return d;
  }, jpeg('S2E3-CLEAR').toString('base64'));
  const put = page.waitForResponse((r) => r.url().includes('/image?') && r.request().method() === 'PUT');
  await page.getByTestId('s2e3-drop').dispatchEvent('dragover', { dataTransfer: dt });
  await page.getByTestId('s2e3-drop').dispatchEvent('drop', { dataTransfer: dt });
  expect((await put).status()).toBe(200);
  await expect(box(page)).toHaveValue(FX10);
  // N-3: "Thêm đề khác" mở tab Dán chữ
  await page.getByTestId('s2e3-new').click();
  await expect(page.getByTestId('s2e3-tab-text')).toHaveAttribute('aria-selected', 'true');
  await expect(box(page)).toHaveValue('');
});

test('@N-1 @N-2 tải ảnh mà AI trả lời bằng lời: báo rõ, ô tải ảnh còn, tải lại không thêm thẻ "(đề trống)"', async ({ page, request }, info) => {
  const user = teacher(39, info);
  await aiScenario(request, user, 's2e3:ocr-garbage');
  try {
    await signIn(page, request, user, '/gv/them-de');
    await page.getByTestId('s2e3-tab-image').click();
    for (let i = 0; i < 2; i++) {
      const put = page.waitForResponse((r) => r.url().includes('/image?') && r.request().method() === 'PUT');
      await page.getByTestId('s2e3-file').setInputFiles({ name: 'de.jpg', mimeType: 'image/jpeg', buffer: jpeg('S2E3-CLEAR') });
      expect((await put).status()).toBe(503);
      await expect(page.getByTestId('s2e3-notice')).toContainText('AI chưa đọc được chữ trong ảnh');
      await expect(page.getByTestId('s2e3-drop')).toBeVisible();
    }
    const t = await tokenFor(request, user);
    expect((await ok<{ items: unknown[] }>(await request.get(draftsUrl, { headers: bearer(t) }))).items).toHaveLength(0);
  } finally {
    await aiScenario(request, user, '');
  }
});

test('@UAT-05 dựng lại cùng một đề (qua "Thêm đề khác") chỉ còn một thẻ trong "Đề của tôi"', async ({ page, request }, info) => {
  await signIn(page, request, teacher(12, info), '/gv/them-de');
  for (let i = 0; i < 2; i++) {
    await typeAndBuild(page, FX10);
    await expect(stage(page, 'verify')).toHaveAttribute('data-state', 'done', { timeout: 15_000 });
    await page.getByTestId('s2e3-new').click();
  }
  await page.goto('/gv/de-cua-toi');
  await expect(page.locator('[data-testid^="s2e3-item-"]')).toHaveCount(1);
});
