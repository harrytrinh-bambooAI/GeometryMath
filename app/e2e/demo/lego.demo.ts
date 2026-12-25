import { mkdirSync } from 'node:fs';
import path from 'node:path';
import type { Locator, Page } from '@playwright/test';
import { expect, test } from './kit.ts';
import { ORG_LIB, signIn } from '../tests/s2e4/s2e4.ts';
import { EXAMPLE, EXAMPLE_ASK, importCatalog } from '../tests/s2e4/lego.ts';

/**
 * K-GEOUX23 (DEMO): màn "Soạn đề" trên app thật, AI giả lập. Cảnh theo 8 ý chủ sản phẩm (BAI-TOAN-PHAN-LOAI §10).
 *   bash e2e/demo/stack-up.sh
 *   (cd e2e && GEO_DEMO_VOICE=Linh GEO_DEMO_RATE=250 npx playwright test -c demo/demo.config.ts lego.demo.ts)
 */
const SIZE = { width: 1440, height: 900 };
test.use({ viewport: SIZE, screen: SIZE, video: { mode: 'on', size: SIZE }, launchOptions: { args: ['--window-size=1440,900'] } });

const SHOTS = path.resolve(import.meta.dirname, '../../../artifacts/GEO/work/lego/demo/shots');
const TEACHER = '00000000-0000-7000-8002-000862003500';
const SQUARE_VOLUME = 'hình chóp S.ABCD đáy hình vuông, SA vuông góc đáy. Tính thể tích khối chóp.';
const NOTE = 'Video này dùng AI giả lập; đọc ảnh và tạo đề thật sẽ dùng Claude Sonnet';
/** Đề in trên "tờ giấy" của ảnh mẫu, trùng nội dung đáp mẫu LEGO-CHOP của AI giả lập. */
const PAPER = `<body style="margin:0;background:#fff;color:#111;font:30px/1.7 'Times New Roman',serif;padding:36px 44px">
<b>Câu 4.</b> Cho hình chóp <i>S.ABC</i> có đáy <i>ABC</i> là tam giác cân tại <i>A</i>, <i>AB = AC = a</i>, góc <i>BAC</i> = 120°,<br>
<i>SA</i> ⊥ (<i>ABC</i>), <i>SA = a</i>√3/2.<br>Gọi <i>H</i>, <i>K</i> lần lượt là trung điểm của <i>SB</i>, <i>SC</i>.<br>
Tính góc giữa hai mặt phẳng (<i>AHK</i>) và (<i>ABC</i>).</body>`;

test('10-lego-soan-de | Soạn đề bằng chat', async ({ page, request, demo, browser }) => {
  mkdirSync(SHOTS, { recursive: true });
  await page.addInitScript(() => {
    document.addEventListener('DOMContentLoaded', () => {
      const badge = document.getElementById('__demo_badge');
      if (badge) {
        badge.textContent = 'Bản demo · dữ liệu mẫu · AI giả lập';
        // góc trên phải che chip trạng thái của màn; dời xuống góc dưới trái
        Object.assign(badge.style, { top: 'auto', right: 'auto', bottom: '6px', left: '6px', fontSize: '13px' });
      }
      // chừa chỗ để phụ đề ở đáy không che nút cuối trang
      document.body.style.paddingBottom = '200px';
    });
  });
  await importCatalog(request);

  // ảnh đề thật (chụp từ một trang trắng), gắn dấu để AI giả lập trả đúng đáp mẫu
  const paper = await browser.newPage({ viewport: { width: 900, height: 340 } });
  await paper.setContent(PAPER);
  const jpg = await paper.screenshot({ type: 'jpeg', quality: 92 });
  await paper.close();
  const mark = Buffer.from('GEO-S2E3:LEGO-CHOP', 'latin1');
  const photo = Buffer.concat([jpg.subarray(0, 2), Buffer.from([0xff, 0xfe, 0, mark.length + 2]), mark, jpg.subarray(2)]);

  const id = (x: string) => page.getByTestId(x);
  const look = async (loc: Locator, block: 'start' | 'center' = 'center') => {
    await loc.first().waitFor();
    await loc.first().evaluate((e, b) => e.scrollIntoView({ behavior: 'smooth', block: b }), block);
    await page.waitForTimeout(700);
  };
  /** Ảnh mỗi cảnh; màn đang báo lỗi thì trượt. */
  const shot = async (name: string) => {
    await expect(page.locator('[data-testid$="-error"], [role="alert"]')).toHaveCount(0);
    await page.screenshot({ path: path.join(SHOTS, `${name}.png`) });
  };
  /** Bấm và chờ máy chủ trả 200. */
  const press = async (loc: Locator, urlPart: string) => {
    const done = page.waitForResponse((r) => r.url().includes(urlPart) && r.request().method() !== 'GET');
    await demo.tap(loc, 400);
    expect((await done).status()).toBe(200);
    await expect(id('s2e4-lego-busy')).toHaveCount(0);
  };
  const type = async (text: string) => {
    const box = id('s2e4-lego-input');
    await look(box, 'center');
    await box.click();
    await box.pressSequentially(text, { delay: 18 });
    await page.waitForTimeout(500);
    await press(id('s2e4-lego-send'), '/messages');
  };
  const fresh = async (p: Page = page) => {
    await p.goto('/gv/soan-de');
    await expect(id('s2e4-lego-start')).toBeVisible();
  };
  const scene = async (label: string, fn: () => Promise<void>) => {
    // cảnh sau dựa vào cảnh trước: lỗi thì dừng ngay, không quay tiếp clip hỏng
    expect(await demo.step(label, fn), demo.failures.join('\n')).toBe(true);
  };

  await demo.card('Soạn đề bằng chat', 'Giáo viên gõ điều kiện, hệ thống tìm bài trong kho hoặc soạn bài mới', 3500, NOTE);

  await scene('a. gõ câu tự do', async () => {
    await signIn(page, request, TEACHER, '/gv/soan-de', ORG_LIB);
    await expect(id('s2e4-lego-start')).toBeVisible();
    await demo.say('Thầy cô vào mục "Soạn đề". ' + NOTE + '.');
    await demo.say('Gõ điều kiện bằng lời thường, như đang nói với đồng nghiệp.', 1800);
    await type(EXAMPLE);
    await expect(id('s2e4-lego-layers')).toBeVisible();
    await look(id('s2e4-lego-layers'), 'start');
    await demo.say('Hệ thống nhận ra từng lớp: hình, đáy, quan hệ. Bấm vào thẻ để sửa.');
    await demo.mark(id('s2e4-lego-layers'), 900);
    await look(id('s2e4-lego-question'));
    await demo.say('Còn thiếu câu hỏi, hệ thống hỏi lại và đưa sẵn nút lựa chọn.');
    await demo.mark(id('s2e4-lego-options'), 800);
    await shot('a-nhan-va-cau-hoi');
  });

  await scene('b. bài có sẵn trong kho', async () => {
    await fresh();
    await demo.say('Khi điều kiện đã có trong kho, hệ thống trả ngay bài khớp.', 2000);
    await type(SQUARE_VOLUME);
    await expect(id('s2e4-lego-tier').first()).toHaveText('Khớp đủ');
    await look(id('s2e4-lego-item-lop11-047'), 'start');
    await demo.say('Danh sách bài khớp đủ. Mở một bài có lời giải theo đề gốc.');
    await demo.tap(id('s2e4-lego-item-lop11-047'));
    await expect(id('s2e4-lego-source')).toContainText('đề gốc');
    await look(id('s2e4-lego-detail'), 'start');
    await demo.say('Đề bài, đáp số và công thức hiển thị đầy đủ.');
    await shot('b1-bai-khop');
    await look(id('s2e4-lego-source'), 'start');
    await demo.say('Nhãn nguồn ghi rõ: lời giải theo đề gốc.');
    await demo.mark(id('s2e4-lego-source'), 700);
    await shot('b2-loi-giai-de-goc');
  });

  await scene('c. không khớp, tạo mới với AI', async () => {
    await fresh();
    await demo.say('Giờ thử một đề mà kho chưa có: đáy tam giác cân.', 2000);
    await type(EXAMPLE);
    await type(EXAMPLE_ASK);
    await expect(id('s2e4-lego-miss')).toContainText('Chưa có bài khớp đủ');
    await look(id('s2e4-lego-miss'), 'start');
    await demo.say('Hệ thống nói thẳng: chưa có bài khớp đủ, và đưa bài gần nhất, khác đáy.');
    await shot('c1-gan-dung');
    await look(id('s2e4-lego-create'));
    await demo.say('Bấm "Tạo mới với AI" để soạn đúng theo yêu cầu.', 1800);
    await press(id('s2e4-lego-create'), '/create');
    await expect(id('s2e4-lego-draft')).toBeVisible();
    await look(id('s2e4-lego-draft'), 'start');
    await demo.say('AI (đang giả lập) soạn đề mới. Máy chưa tự tính được nên ghi "Cần xem lại".');
    await expect(id('s2e4-lego-machine')).toHaveText('Cần xem lại');
    await demo.mark(id('s2e4-lego-machine'), 700);
    await shot('c2-de-ai');
    await look(id('s2e4-lego-source'), 'start');
    await demo.say('Lời giải gắn nhãn của AI, thầy cô cần kiểm lại trước khi dùng.');
    await demo.mark(id('s2e4-lego-source'), 700);
    await shot('c3-loi-giai-ai');
  });

  await scene('d. chỉnh bằng chat', async () => {
    await demo.say('Muốn đổi số? Cứ nói với hệ thống.', 1800);
    await type('đổi SA = a/2');
    await look(id('s2e4-proposal'), 'start');
    await demo.say('Đề chưa đổi ngay: hiện bản trước và bản sau để thầy cô so.');
    await shot('d1-truoc-sau');
    await look(id('s2e4-accept'), 'center');
    await press(id('s2e4-accept'), '/accept');
    await look(id('s2e4-lego-draft'), 'start');
    await demo.say('Đã nhận: SA = a/2, đáp số và lời giải đổi theo.');
    await shot('d2-da-nhan');
    await type('thêm câu tính thể tích');
    await look(id('s2e4-proposal'), 'start');
    await demo.say('Thêm một ý hỏi cũng bằng một câu.');
    await look(id('s2e4-accept'), 'center');
    await press(id('s2e4-accept'), '/accept');
    await expect(id('s2e4-lego-draft')).toContainText('Tính thể tích');
    await look(id('s2e4-lego-draft'), 'start');
    await demo.say('Đề giờ có thêm ý tính thể tích.');
    await shot('d3-them-y');
    await look(id('s2e4-lego-undo'), 'center');
    await demo.say('Đổi ý thì bấm "Hoàn tác".', 1500);
    await press(id('s2e4-lego-undo'), '/undo');
    await expect(id('s2e4-lego-draft')).not.toContainText('Tính thể tích');
    await look(id('s2e4-lego-draft'), 'start');
    await demo.say('Ý vừa thêm đã được gỡ.');
    await shot('d4-hoan-tac');
  });

  await scene('e. chốt đề vào dạng', async () => {
    await look(id('s2e4-lego-finalize'), 'center');
    await demo.say('Ưng ý rồi thì bấm "Chốt đề".', 1500);
    await press(id('s2e4-lego-finalize'), '/save');
    await look(id('s2e4-lego-saved'), 'start');
    await expect(id('s2e4-lego-saved')).toContainText('chờ soát');
    await demo.say('Dạng này chưa có, hệ thống tạo dạng mới ở trạng thái "Mới, chờ soát" và lưu bài vào đó.');
    await demo.mark(id('s2e4-lego-form'), 800);
    await shot('e-da-luu');
  });

  await scene('f. tìm lại bài vừa lưu', async () => {
    await look(id('s2e4-lego-new').first(), 'center');
    await demo.tap(id('s2e4-lego-new'));
    await expect(id('s2e4-lego-start')).toBeVisible();
    await demo.say('"Ra đề mới", gõ lại đúng câu lúc nãy.', 1800);
    await type(EXAMPLE);
    await type(EXAMPLE_ASK);
    await expect(id('s2e4-lego-tier').first()).toHaveText('Khớp đủ');
    await look(id('s2e4-lego-detail'), 'start');
    await demo.say('Lần này khớp đủ: chính là bài vừa lưu vào kho.');
    await demo.mark(id('s2e4-lego-tier'), 700);
    await shot('f-khop-du-bai-vua-luu');
  });

  await scene('g. nhận diện đề từ ảnh', async () => {
    await fresh();
    await look(id('s2e4-lego-drop'));
    await demo.say('Có sẵn đề trên giấy? Tải ảnh chụp đề lên.', 2000);
    await demo.mark(id('s2e4-lego-image'), 900);
    await id('s2e4-lego-file').setInputFiles({ name: 'de-chop.jpg', mimeType: 'image/jpeg', buffer: photo });
    await expect(id('s2e4-lego-ocr')).toBeVisible();
    await look(id('s2e4-lego-ocr'), 'start');
    await demo.say('AI đọc ảnh (trong video là giả lập) và đánh dấu chỗ chưa chắc.');
    await shot('g1-doc-anh');
    const cell = id('s2e3-cell-input-1');
    await look(cell);
    await demo.say('Thầy cô soát lại ô màu vàng rồi xác nhận.', 1800);
    await cell.fill('$SA\\perp(ABC)$, SA = a√3/2.');
    const saved = page.waitForResponse((r) => r.url().includes('/problem-drafts/') && r.request().method() === 'PUT');
    await demo.tap(id('s2e3-cell-ok-1'));
    expect((await saved).status()).toBe(200);
    await expect(id('s2e4-lego-confirm-image')).toBeEnabled();
    await look(id('s2e4-lego-confirm-image'), 'center');
    await press(id('s2e4-lego-confirm-image'), '/lego/sessions');
    await expect(id('s2e4-lego-draft')).toBeVisible();
    await look(id('s2e4-lego-layers'), 'start');
    await demo.say('Từ ảnh, hệ thống cũng gắn nhãn theo các lớp.');
    await shot('g2-nhan-tu-anh');
    await look(id('s2e4-lego-detail'), 'start');
    await demo.say('Và đưa luôn bài tương tự đang có.');
    await shot('g3-bai-tuong-tu');
  });

  await demo.say('Hết. Cảm ơn thầy cô đã xem.', 2000);
  expect(demo.failures).toEqual([]);
});
