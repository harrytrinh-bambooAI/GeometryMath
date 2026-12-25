import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import type { Locator } from '@playwright/test';
import { expect, RAW, test } from './kit.ts';
import { ORG_LIB, signIn } from '../tests/s2e4/s2e4.ts';
import { EXAMPLE, EXAMPLE_ASK, importCatalog } from '../tests/s2e4/lego.ts';

/**
 * K-GEOUX23, K-GEOUX32 (DEMO): màn "Soạn đề" trên app thật với AI THẬT, 8 cảnh theo ý chủ sản phẩm.
 * Chữ phụ đề lấy từ artifacts/GEO/work/lego/demo/narration.json (nguồn duy nhất, dùng chung với lời đọc).
 * AI thật trả lời mỗi lần một khác: chỉ chờ theo TRẠNG THÁI giao diện, không so nguyên văn.
 *   (cd artifacts/GEO/work/lego/demo && python3 tools/narrate.py tts)
 *   GEO_DEMO_REAL_AI=1 bash e2e/demo/stack-up.sh
 *   (cd e2e && env -u GEO_AI_API_KEY npx playwright test -c demo/demo.config.ts lego.demo.ts)
 *   (cd artifacts/GEO/work/lego/demo && python3 tools/narrate.py mux)
 */
const SIZE = { width: 1440, height: 900 };
test.use({ viewport: SIZE, screen: SIZE, video: { mode: 'on', size: SIZE }, launchOptions: { args: ['--window-size=1440,900'] } });

const DEMO = path.resolve(import.meta.dirname, '../../../artifacts/GEO/work/lego/demo');
const NARRATION = JSON.parse(readFileSync(path.join(DEMO, 'narration.json'), 'utf8')) as {
  voice: string;
  segments: Array<{ id: string; text: string }>;
};
const TEACHER = '00000000-0000-7000-8002-000862003500';
/** Chưa nói hỏi gì nên hệ thống hỏi lại (kho 3.057 bài: câu ví dụ tam giác cân đã ra bài ngay). */
const SQUARE_ASK = 'Tạo bài hình chóp đỉnh S, đáy hình vuông, SA vuông góc đáy.';
const SQUARE_VOLUME = 'hình chóp S.ABCD đáy hình vuông, SA vuông góc đáy. Tính thể tích khối chóp.';
/** Trần chờ một lượt AI thật (máy chủ tự cắt ở 90 giây mỗi bước). */
const AI_WAIT = 240_000;

/** Câu + độ dài tiếng đã sinh sẵn (cùng cách đặt tên tệp với narrate.py). */
function line(key: string) {
  const text = NARRATION.segments.find((s) => s.id === key)?.text;
  if (!text) throw new Error(`narration.json thiếu câu '${key}'`);
  const hash = createHash('sha1').update(`${NARRATION.voice}|${text}`).digest('hex').slice(0, 16);
  const file = path.join(DEMO, 'tts_cache', `${hash}.mp3`);
  const seconds = Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', file], { encoding: 'utf8' }));
  return { text, seconds };
}

test('10-lego-soan-de | Soạn đề bằng chat', async ({ page, request, demo }) => {
  test.setTimeout(1_200_000);
  await page.addInitScript(() => {
    document.addEventListener('DOMContentLoaded', () => {
      const badge = document.getElementById('__demo_badge');
      if (badge) {
        badge.textContent = 'Bản demo · dữ liệu mẫu · AI thật (Claude Sonnet)';
        // góc trên phải che chip trạng thái của màn; dời xuống góc dưới trái
        Object.assign(badge.style, { top: 'auto', right: 'auto', bottom: '2px', left: '50%', transform: 'translateX(-50%)', fontSize: '12px', padding: '2px 10px', background: 'none', color: '#94a3b8', whiteSpace: 'nowrap' });
      }
      const st = document.createElement('style');
      // Phụ đề nằm ở dải riêng dưới đáy: app cuộn trong #root thấp hơn màn hình, nên phụ đề không đè lên dòng nào.
      st.textContent = `#__demo_cap{font-size:25px!important;width:max-content;max-width:1100px!important;bottom:26px!important;padding:8px 30px!important}
        html,body{overflow:hidden}
        #root{height:calc(100vh - 112px);overflow-y:auto}
        body:has(#root)::after{content:'';position:fixed;left:0;right:0;bottom:0;height:112px;background:#0f172a;z-index:2147483646}`;
      document.head.appendChild(st);
    });
  });
  await importCatalog(request);

  const log: { card: number; cues: Array<{ id: string; t: number }> } = { card: 0, cues: [] };
  const setCaption = (text: string) =>
    page.evaluate((t) => {
      try {
        sessionStorage.setItem('__demo_cap', t);
      } catch {
        // about:blank (màn tiêu đề) không cho dùng sessionStorage
      }
      const el = document.getElementById('__demo_cap');
      if (el) el.textContent = t;
    }, text);
  /** In đúng câu của narration.json và giữ đủ lâu cho tiếng đọc. */
  const say = async (key: string) => {
    const { text, seconds } = line(key);
    await setCaption(text);
    await expect(page.locator('#__demo_cap')).toHaveText(text);
    log.cues.push({ id: key, t: Date.now() });
    writeFileSync(path.join(RAW, 'lego-cues.json'), JSON.stringify(log, null, 1));
    await page.waitForTimeout(seconds * 1000 + 600);
  };

  const id = (x: string) => page.getByTestId(x);
  const look = async (loc: Locator, block: 'start' | 'center' = 'center') => {
    await loc.first().waitFor({ timeout: 60_000 });
    await loc.first().evaluate((e, b) => e.scrollIntoView({ behavior: 'smooth', block: b }), block);
    await page.waitForTimeout(700);
  };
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
    await demo.tap(loc, 400);
    if (waiting) await say(waiting);
    expect((await done).status()).toBe(200);
    await expect(id('s2e4-lego-busy')).toHaveCount(0, { timeout: AI_WAIT });
    console.log(`chờ ${urlPart}: ${((Date.now() - started) / 1000).toFixed(1)}s`);
  };
  const type = async (text: string) => {
    const box = id('s2e4-lego-input');
    await look(box, 'center');
    await box.click();
    await box.pressSequentially(text, { delay: 22 });
    await page.waitForTimeout(500);
    await press(id('s2e4-lego-send'), '/messages');
  };
  const fresh = async () => {
    await setCaption('');
    await page.goto('/gv/soan-de');
    await expect(id('s2e4-lego-start')).toBeVisible({ timeout: 30_000 });
  };
  const scene = async (label: string, fn: () => Promise<void>) => {
    // cảnh sau dựa vào cảnh trước: lỗi thì dừng ngay, không quay tiếp clip hỏng
    const ok = await demo.step(label, fn);
    if (!ok) await page.screenshot({ path: path.join(RAW, 'fail.png'), fullPage: true });
    expect(ok, demo.failures.join('\n')).toBe(true);
  };
  /** Chờ đề xuất sửa; AI hỏi lại thay vì đề xuất thì in câu hỏi vào nhật ký rồi trượt. */
  const proposal = async () => {
    await expect(id('s2e4-proposal').or(id('s2e4-lego-remove'))).toBeVisible({ timeout: 10_000 }).catch(async (e) => {
      console.log('KHÔNG CÓ ĐỀ XUẤT:', (await id('s2e4-lego-thread').innerText()).slice(-600));
      throw e;
    });
  };

  await page.goto('about:blank');
  await page.setContent(`<!doctype html><meta charset="utf-8"><body style="margin:0;height:100vh;display:flex;flex-direction:column;
    align-items:center;justify-content:center;background:linear-gradient(135deg,#0f172a,#1e3a8a);color:#fff;font-family:system-ui,-apple-system,sans-serif">
    <div style="font:600 22px system-ui;letter-spacing:.12em;color:#93c5fd;text-transform:uppercase">Hình Học Không Gian Cùng AI</div>
    <h1 style="font-size:64px;margin:28px 60px 18px;text-align:center">Soạn đề bằng chat</h1>
    <div style="font-size:30px;color:#cbd5e1;text-align:center;max-width:1100px">Giáo viên gõ điều kiện, hệ thống tìm bài trong kho hoặc soạn bài mới</div>
    <div id="__demo_cap" style="position:fixed;left:50%;bottom:32px;transform:translateX(-50%);width:max-content;max-width:1100px;
      background:rgba(2,6,23,.86);color:#fff;font:600 25px/1.35 system-ui;padding:14px 30px;border-radius:14px;text-align:center"></div>
    </body>`);
  await page.waitForTimeout(200);
  log.card = Date.now() - 200;
  await say('intro');

  await scene('1. gõ câu tự do', async () => {
    await signIn(page, request, TEACHER, '/gv/soan-de', ORG_LIB);
    await expect(id('s2e4-lego-start')).toBeVisible({ timeout: 30_000 });
    await expect(id('s2e4-lego-ai-mock')).toHaveCount(0); // đúng là AI thật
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

  await scene('2. bài có sẵn trong kho', async () => {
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

  await scene('3. không khớp, tạo mới với AI', async () => {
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

  await scene('4. chỉnh bằng chat', async () => {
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

  await scene('5. chốt đề vào dạng', async () => {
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

  await scene('6. tìm lại bài vừa lưu', async () => {
    await look(id('s2e4-lego-new').first(), 'center');
    await demo.tap(id('s2e4-lego-new'));
    await expect(id('s2e4-lego-start')).toBeVisible({ timeout: 30_000 });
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

  await scene('7. đề từ ảnh', async () => {
    await fresh();
    await look(id('s2e4-lego-drop'));
    await demo.mark(id('s2e4-lego-image'), 900);
    await say('g1');
    const read = page.waitForResponse((r) => r.url().includes('/problem-drafts') && r.request().method() === 'POST', { timeout: AI_WAIT });
    await id('s2e4-lego-file').setInputFiles(path.join(DEMO, 'de-anh-v103.jpg'));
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
      await demo.tap(unsure.first());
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

  await scene('8. đề in lỗi', async () => {
    await fresh();
    await look(id('s2e4-lego-drop'));
    await say('h1');
    await id('s2e4-lego-file').setInputFiles(path.join(DEMO, 'de-loi-in-v104.jpg'));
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
