import path from 'node:path';
import type { Locator } from '@playwright/test';
import { director, expect, FAST, LEGO_DIR, test, videoOptions } from './geo.ts';
import { ORG_LIB, signIn } from '../tests/s2e4/s2e4.ts';
import { EXAMPLE, EXAMPLE_ASK, importCatalog } from '../tests/s2e4/lego.ts';

/**
 * K-GEOUX23, K-GEOUX32 (DEMO): màn "Soạn đề" trên app thật với AI THẬT, 8 cảnh theo ý chủ sản phẩm.
 * Chữ phụ đề lấy từ artifacts/GEO/work/lego/demo/narration.json (nguồn duy nhất, dùng chung với lời đọc).
 * AI thật trả lời mỗi lần một khác: chỉ chờ theo TRẠNG THÁI giao diện, không so nguyên văn.
 *   (cd artifacts/GEO/work/lego/demo && python3 tools/narrate.py tts)   # chữ phụ đề: narration.json
 *   GEO_DEMO_REAL_AI=1 bash e2e/demo/stack-up.sh
 *   (cd e2e && env -u GEO_AI_API_KEY npx playwright test -c demo/demo.config.ts lego.demo.ts)
 *   (cd artifacts/GEO/work/lego/demo && python3 tools/narrate.py mux)
 */
test.use(videoOptions);

const TEACHER = '00000000-0000-7000-8002-000862003500';
/** Chưa nói hỏi gì nên hệ thống hỏi lại (kho 3.057 bài: câu ví dụ tam giác cân đã ra bài ngay). */
const SQUARE_ASK = 'Tạo bài hình chóp đỉnh S, đáy hình vuông, SA vuông góc đáy.';
const SQUARE_VOLUME = 'hình chóp S.ABCD đáy hình vuông, SA vuông góc đáy. Tính thể tích khối chóp.';
/** Trần chờ một lượt AI thật (máy chủ tự cắt ở 90 giây mỗi bước). */
const AI_WAIT = 240_000;

test('10-lego-soan-de | Soạn đề bằng chat', async ({ page, request, demo }) => {
  test.setTimeout(1_200_000);
  await importCatalog(request);

  const d = await director(page, demo, path.join(LEGO_DIR, 'narration.json'));
  const { say, caption: setCaption, look: lookAt, wait } = d;

  const id = (x: string) => page.getByTestId(x);
  const look = lookAt;
  /** Màn đang báo lỗi thì trượt; công thức còn là chữ trần thì ghi ra để soát. */
  const clean = async (where: string) => {
    await expect(page.locator('[data-testid$="-error"]')).toHaveCount(0);
    const raw = (await id('s2e4-lego').innerText()).split('\n').filter((l) => /\$|\\(frac|sqrt|perp|circ)/.test(l));
    if (raw.length) console.log(`CHỮ TRẦN ở ${where}: ${raw.slice(0, 3).join(' | ')}`);
  };
  /** Bấm, (tuỳ chọn) nói trong lúc chờ, rồi chờ máy chủ trả 200 và màn hết bận. */
  const press = async (loc: Locator, urlPart: string, waiting?: string) => {
    const done = page.waitForResponse((r) => r.url().includes(urlPart) && r.request().method() !== 'GET', { timeout: AI_WAIT });
    const started = Date.now();
    await d.click(loc, 250);
    // AI soạn mới mất vài chục giây: về đầu trang để thấy dấu đang xử lý, không quay màn trống
    if (urlPart === '/create') await d.top();
    if (waiting) await say(waiting);
    expect((await done).status()).toBe(200);
    await expect(id('s2e4-lego-busy')).toHaveCount(0, { timeout: AI_WAIT });
    console.log(`chờ ${urlPart}: ${((Date.now() - started) / 1000).toFixed(1)}s`);
  };
  const type = async (text: string) => {
    const box = id('s2e4-lego-input');
    await look(box, 'center');
    await d.click(box, 150);
    await box.pressSequentially(text, { delay: 22 });
    await wait(500);
    await press(id('s2e4-lego-send'), '/messages');
  };
  const fresh = async () => {
    await setCaption('');
    await page.goto('/gv/soan-de');
    await expect(id('s2e4-lego-start')).toBeVisible({ timeout: 30_000 });
  };
  const scene = d.scene;
  /** Chờ đề xuất sửa; AI hỏi lại thay vì đề xuất thì in câu hỏi vào nhật ký rồi trượt. */
  const proposal = async () => {
    await expect(id('s2e4-proposal').or(id('s2e4-lego-remove'))).toBeVisible({ timeout: 10_000 }).catch(async (e) => {
      console.log('KHÔNG CÓ ĐỀ XUẤT:', (await id('s2e4-lego-thread').innerText()).slice(-600));
      throw e;
    });
  };

  await d.marker();

  await scene('go-cau-tu-do', async () => {
    await signIn(page, request, TEACHER, '/gv/soan-de', ORG_LIB);
    await expect(id('s2e4-lego-start')).toBeVisible({ timeout: 30_000 });
    if (!FAST) await expect(id('s2e4-lego-ai-mock')).toHaveCount(0); // đúng là AI thật
    await say('intro');
    await say('a1');
    await type(SQUARE_ASK);
    await look(id('s2e4-lego-layers'), 'start');
    await demo.mark(id('s2e4-lego-layers'), 900);
    await say('a2');
    await look(id('s2e4-lego-question'));
    await demo.mark(id('s2e4-lego-options'), 800);
    await clean('cảnh 1');
    await say('a3');
  });

  await scene('bai-trong-kho', async () => {
    await fresh();
    await say('b1');
    await type(SQUARE_VOLUME);
    await expect(id('s2e4-lego-tier').first()).toHaveText('Khớp đủ', { timeout: 30_000 });
    await expect(id('s2e4-lego-detail')).not.toContainText('Đang mở bài');
    // tìm trong danh sách một bài khớp đủ có lời giải theo đề gốc
    const items = page.locator('[data-testid^="s2e4-lego-item-"]:not([data-testid="s2e4-lego-item-error"])');
    const n = await items.count();
    for (let i = 0; i < n; i++) {
      await items.nth(i).click();
      await expect(id('s2e4-lego-detail')).not.toContainText('Đang mở bài');
      const src = id('s2e4-lego-source');
      if ((await src.count()) && (await src.first().innerText()).includes('đề gốc')) break;
    }
    await expect(id('s2e4-lego-source')).toContainText('đề gốc');
    await look(id('s2e4-lego-detail'), 'start');
    await clean('cảnh 2');
    await say('b2');
    await look(id('s2e4-lego-source'), 'start');
    await demo.mark(id('s2e4-lego-source'), 700);
    await say('b3');
  });

  await scene('tao-moi-ai', async () => {
    await fresh();
    await say('c1');
    await type(EXAMPLE);
    await type(EXAMPLE_ASK);
    await expect(id('s2e4-lego-miss')).toContainText('Chưa có bài khớp đủ', { timeout: 30_000 });
    await look(id('s2e4-lego-miss'), 'start');
    console.log('số bài gần nhất:', await page.locator('[data-testid^="s2e4-lego-item-"]').count());
    await clean('cảnh 3 gần đúng');
    await say('c2');
    await look(id('s2e4-lego-create'));
    await press(id('s2e4-lego-create'), '/create', 'c3');
    await expect(id('s2e4-lego-draft')).toBeVisible({ timeout: AI_WAIT });
    await look(id('s2e4-lego-draft'), 'start');
    await clean('cảnh 3 đề AI');
    await say('c4');
    const chip = await id('s2e4-lego-machine').innerText();
    console.log('nhãn máy:', chip.trim(), '·', (await id('s2e4-lego-machine-note').allInnerTexts()).join(' '));
    await demo.mark(id('s2e4-lego-machine'), 700);
    if (chip.includes('đã kiểm chứng')) await say('c5ok');
    else {
      await expect(id('s2e4-lego-machine-note')).toBeVisible();
      await demo.mark(id('s2e4-lego-machine-note'), 900);
      await say('c5review');
    }
    await look(id('s2e4-lego-source'), 'start');
    await demo.mark(id('s2e4-lego-source'), 700);
    await clean('cảnh 3 lời giải');
    await say('c6');
  });

  await scene('chinh-bang-chat', async () => {
    const draft = id('s2e4-lego-draft');
    await say('d1');
    await type('đổi SA = 3a');
    await proposal();
    await look(id('s2e4-proposal'), 'start');
    await clean('cảnh 4 đổi số');
    await say('d2');
    await look(id('s2e4-accept'), 'center');
    await press(id('s2e4-accept'), '/accept', 'd3');
    await expect(id('s2e4-proposal')).toHaveCount(0);
    await look(draft, 'start');
    await clean('cảnh 4 đã nhận');
    await say('d4');
    await say('d5');
    await type('thêm câu tính thể tích khối chóp S.ABC');
    await proposal();
    await look(id('s2e4-proposal'), 'start');
    await clean('cảnh 4 thêm ý');
    await look(id('s2e4-accept'), 'center');
    await press(id('s2e4-accept'), '/accept', 'd6');
    await expect(id('s2e4-proposal')).toHaveCount(0);
    await look(draft, 'start');
    await expect(draft).toContainText('thể tích');
    await clean('cảnh 4 có ý mới');
    await say('d7');
    await look(id('s2e4-lego-undo'), 'center');
    await press(id('s2e4-lego-undo'), '/undo');
    await look(draft, 'start');
    await clean('cảnh 4 hoàn tác');
    await say('d8');
  });

  await scene('chot-de', async () => {
    // hoàn tác mà bản nháp chưa có lời giải thì soạn lại trước khi chốt
    if (await id('s2e4-lego-solve').count()) await press(id('s2e4-lego-solve'), '/solve');
    await look(id('s2e4-lego-finalize'), 'center');
    await say('e1');
    await press(id('s2e4-lego-finalize'), '/save');
    await look(id('s2e4-lego-saved'), 'start');
    await expect(id('s2e4-lego-saved')).toContainText('chờ soát');
    await demo.mark(id('s2e4-lego-form'), 800);
    await clean('cảnh 5');
    await say('e2');
  });

  await scene('tim-lai-bai', async () => {
    await look(id('s2e4-lego-new').first(), 'center');
    await d.click(id('s2e4-lego-new'));
    await expect(id('s2e4-lego-start')).toBeVisible({ timeout: 30_000 });
    await d.top();
    await say('f1');
    await type(EXAMPLE);
    await type(EXAMPLE_ASK);
    await expect(id('s2e4-lego-tier').first()).toHaveText('Khớp đủ', { timeout: 30_000 });
    await expect(id('s2e4-lego-detail')).not.toContainText('Đang mở bài');
    await expect(id('s2e4-lego-source')).toContainText('AI');
    await look(id('s2e4-lego-detail'), 'start');
    await demo.mark(id('s2e4-lego-tier'), 700);
    await clean('cảnh 6');
    await say('f2');
    await look(id('s2e4-lego-report'), 'center');
    await press(id('s2e4-lego-report'), '/check');
    await expect(id('s2e4-lego-reported')).toBeVisible();
    await look(id('s2e4-lego-reported'), 'center');
    await say('f3');
  });

  await scene('de-tu-anh', async () => {
    await fresh();
    await look(id('s2e4-lego-drop'));
    await demo.mark(id('s2e4-lego-image'), 900);
    await say('g1');
    const read = page.waitForResponse((r) => r.url().includes('/problem-drafts') && r.request().method() === 'POST', { timeout: AI_WAIT });
    await id('s2e4-lego-file').setInputFiles(path.join(LEGO_DIR, 'de-anh-v103.jpg'));
    await say('g2');
    expect((await read).ok()).toBe(true);
    await expect(id('s2e4-lego-ocr')).toBeVisible({ timeout: AI_WAIT });
    await look(id('s2e4-lego-ocr'), 'start');
    await clean('cảnh 7 đọc ảnh');
    await say('g3');
    // ô AI chưa chắc (màu vàng): soát từng ô rồi mới xác nhận được
    const unsure = page.locator('[data-testid^="s2e3-cell-ok-"]');
    for (let i = 0; i < 6 && (await id('s2e4-lego-confirm-image').isDisabled()) && (await unsure.count()); i++) {
      console.log('ô chưa chắc:', await unsure.count());
      const saved = page.waitForResponse((r) => r.url().includes('/problem-drafts/') && r.request().method() === 'PUT');
      await d.click(unsure.first());
      expect((await saved).status()).toBe(200);
      await page.waitForTimeout(800);
    }
    await expect(id('s2e4-lego-confirm-image')).toBeEnabled();
    await look(id('s2e4-lego-confirm-image'), 'center');
    await press(id('s2e4-lego-confirm-image'), '/lego/sessions');
    await expect(id('s2e4-lego-draft')).toBeVisible({ timeout: AI_WAIT });
    await look(id('s2e4-lego-layers'), 'start');
    await clean('cảnh 7 nhãn');
    await say('g4');
    await look(id('s2e4-lego-detail'), 'start');
    await expect(id('s2e4-lego-detail')).not.toContainText('Đang mở bài');
    await clean('cảnh 7 bài tương tự');
    await say('g5');
  });

  await scene('de-in-loi', async () => {
    await fresh();
    await look(id('s2e4-lego-drop'));
    await say('h1');
    await id('s2e4-lego-file').setInputFiles(path.join(LEGO_DIR, 'de-loi-in-v104.jpg'));
    await expect(id('s2e4-lego-ocr')).toBeVisible({ timeout: AI_WAIT });
    await look(id('s2e4-lego-ocr'), 'start');
    await expect(id('s2e3-suspects')).toBeVisible();
    console.log('chỗ nghi in lỗi:', await id('s2e3-suspects').innerText());
    await demo.mark(id('s2e3-suspects'), 1500);
    await clean('cảnh 8');
    await say('h2');
  });

  expect(demo.failures).toEqual([]);
});
