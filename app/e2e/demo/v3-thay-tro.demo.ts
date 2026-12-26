import path from 'node:path';
import type { Locator } from '@playwright/test';
import { DEMO_DIR, director, expect, FAST, test, videoOptions } from './geo.ts';
import { EXAMPLE, EXAMPLE_ASK, importCatalog } from '../tests/s2e4/lego.ts';

/**
 * K-GEODEMO7 (DEMO): video 3 "Thầy cô và học sinh cùng làm việc" trên app thật (kịch bản SCRIPT-V3-thay-tro.md).
 * Đăng nhập thật bằng mã trên màn (tài khoản seed dev, không phải dữ liệu thật). Chạy lại: artifacts/GEO/demo/README.md.
 */
test.use(videoOptions);

/** Mật khẩu dữ liệu thử của seed dev (app/db/seed/fixture-ids.d/s3.json). */
const PASSWORD: Record<'gv' | 'hs', string> = { gv: 'Lan@2026x', hs: 'HocSinh#2026' };
const LAN = 'GV-7K2M-9QPA';
const AN = 'HS-4P9T-37WD';
const SAMPLE_TEACHER = 'GQ7KX2MTB4HN';
const F = (n: number) => `00000000-0000-7000-8003-${String(n).padStart(12, '0')}`;
const WEEK16 = F(52);
const BG1 = '00000000-0000-7000-8000-000000000040';
const AI_WAIT = 240_000;

test('30-v3-thay-tro | Thầy cô và học sinh', async ({ page, request, demo }) => {
  test.setTimeout(1_500_000);
  await importCatalog(request);
  const d = await director(page, demo, path.join(DEMO_DIR, 'narration-v3.json'));
  const id = (x: string) => page.getByTestId(x);

  /** Đổi tài khoản: xoá phiên của tab rồi mở màn đăng nhập. */
  const switchTo = async (url: string) => {
    await d.caption('');
    await page.evaluate(() => sessionStorage.clear()).catch(() => {});
    await page.goto(url);
  };
  const codeLogin = async (area: 'gv' | 'hs', code: string) => {
    await switchTo(`/${area}/dang-nhap-ma`);
    await d.type(id('s2e1-login-code'), code, 45);
    await d.type(id('s2e1-login-password'), PASSWORD[area], 45);
    await d.click(id('s2e1-login-submit'));
    await expect(id('s2e1-login-submit')).toHaveCount(0, { timeout: 30_000 });
    await d.wait(600);
  };
  const go = async (url: string) => {
    await d.caption('');
    await page.goto(url);
  };
  const localValue = (days: number, clock: string) => {
    const x = new Date(Date.now() + days * 86_400_000);
    const p = (n: number) => String(n).padStart(2, '0');
    return `${x.getFullYear()}-${p(x.getMonth() + 1)}-${p(x.getDate())}T${clock}`;
  };

  await d.marker();

  await d.scene('co-lan-dang-nhap', async () => {
    await switchTo('/gv/dang-nhap-ma');
    await d.say('a1', () => codeLogin('gv', LAN));
    await go('/gv/tong-quan');
    await expect(id('s3e4-overview')).toBeVisible({ timeout: 30_000 });
    await d.say('a2', async () => {
      for (const c of ['s3e4-card-assigned', 's3e4-card-locked', 's3e4-card-pending']) {
        await d.moveTo(id(c), 700);
        await d.wait(600);
      }
    });
  });

  await d.scene('giao-bo-bai', async () => {
    await d.say('b1', async () => {
      await go('/gv/bo-bai');
      await expect(id('s3e2-teacher-sets')).toBeVisible({ timeout: 30_000 });
      const open = id(`s3e2-open-${WEEK16}`);
      if (!(await open.isVisible().catch(() => false))) {
        for (const tab of await page.locator('[data-testid^="s3e2-tab-"]').all()) {
          await d.click(tab);
          if (await open.isVisible().catch(() => false)) break;
        }
      }
      await d.click(open);
      await expect(id('s3e2-compose')).toBeVisible();
    });
    await d.say('b2', async () => {
      await d.look(id('s3e2-due'));
      await d.click(id('s3e2-due'), 200);
      await id('s3e2-due').fill(localValue(6, '20:00'));
      await d.wait(700);
      await d.click(id('s3e2-release'), 200);
      await id('s3e2-release').fill(localValue(8, '08:00'));
      await d.wait(700);
      await d.moveTo(id('s3e2-class'));
      await id('s3e2-class').selectOption({ label: '11A1' });
      await d.click(id('s3e2-save'));
      await expect(id('s3e2-note')).toHaveText('Đã lưu nháp');
    });
    await d.click(id('s3e2-assign'));
      // đề mẫu còn mang nhãn "Cần xem lại": máy nhắc, cô chọn giữ đề rồi mới tới bước xác nhận giao
      await expect(id('s3e2-review-banner').or(id('s3e2-confirm'))).toBeVisible();
      if (await id('s3e2-review-banner').isVisible()) {
        await d.say('b3', async () => {
          await d.look(id('s3e2-review-banner'), 'nearest');
          await d.wait(1200);
          await d.click(id('s3e2-review-keep'));
        });
      }
      await expect(id('s3e2-confirm')).toBeVisible();
      await d.wait(900);
      await d.click(id('s3e2-confirm-ok'));
      await expect(id('s3e2-status')).toHaveText('Đã giao');
      await d.top();
    await d.wait(1200);
  });

  await d.scene('hoc-sinh-lam-bai', async () => {
    await d.say('c1', async () => {
      await codeLogin('hs', AN);
      await go('/hs/thong-bao');
      await expect(id('s3e4-notifications')).toBeVisible({ timeout: 30_000 });
      await d.moveTo(id('s3e4-notification'));
    });
    await d.shot('thong-bao');
    await d.say('c2', async () => {
      await go('/hs/bo-bai');
      await d.click(id(`s3e2-hs-open-${WEEK16}`));
      await expect(id('s3e2-hs-items')).toBeVisible();
      await d.click(id('s3e2-hs-play'));
      await expect(id('s2e8-question')).toBeVisible({ timeout: 30_000 });
      await d.wait(1200);
      for (const k of ['2', '4']) await d.click(id(`s2e8-key-${k}`), 250);
      await d.click(id('s2e8-check'));
    });
    await d.say('c3', async () => {
      await expect(id('s2e8-feedback')).toContainText('Đúng');
      await d.look(id('s2e8-feedback'), 'nearest');
    });
  });

  await d.scene('ket-qua-lop', async () => {
    await d.say('d1', async () => {
      await codeLogin('gv', LAN);
      await go('/gv/ket-qua-lop');
      await expect(id('s3e3-page')).toBeVisible({ timeout: 30_000 });
      await d.moveTo(id('s3e3-class-select'));
      await id('s3e3-class-select').selectOption({ label: '11A1' });
      await d.moveTo(id('s3e3-set-select'));
      await id('s3e3-set-select').selectOption({ label: 'Bộ bài tuần 15' });
      await expect(id('s3e3-board')).toBeVisible();
    });
    await d.say('d2', async () => {
      await d.look(id('s3e3-board-card'), 'start');
      for (const name of ['Hà My', 'Khánh Linh']) {
        await d.moveTo(id('s3e3-row').filter({ hasText: name }), 700);
        await d.wait(700);
      }
    });
  });

  await d.scene('bai-lam-cua-em', async () => {
    await d.say('e1', async () => {
      await d.click(id('s3e3-row').filter({ hasText: 'Bình An' }).getByTestId('s3e3-cell').nth(1));
      await expect(id('s3e3-ev-attempt').first()).toBeVisible({ timeout: 30_000 });
      await d.look(id('s3e3-evidence'), 'start');
    });
    await d.shot('bang-chung');
    await d.click(id('s3e3-open-work'));
    await expect(id('s3e3-work')).toBeVisible();
    await d.top();
    await d.wait(2000);
    await d.shot('bai-lam');
    await d.click(id('s3e3-work-back'));
    await d.top();
  });

  await d.scene('cho-vuong', async () => {
    await d.look(id('s3e3-stuck'), 'start');
    await expect(id('s3e3-stuck-loading')).toHaveCount(0, { timeout: AI_WAIT });
    await expect(id('s3e3-insight').first()).toBeVisible({ timeout: AI_WAIT });
    await d.say('f1', async () => {
      await d.look(id('s3e3-insight').first(), 'start');
      await d.moveTo(id('s3e3-insight-title'));
    });
    console.log('nhận định:', (await id('s3e3-stuck').innerText()).slice(0, 600));
    await d.shot('nhan-dinh');
    await d.say('f2', async () => {
      await d.click(id('s3e6-fix'));
      await expect(id('s3e6-ask').or(id('s3e6-present'))).toBeVisible();
      await d.wait(1500);
      if (await id('s3e6-ask').isVisible()) await d.click(id('s3e6-ask-continue'));
    });
  });

  await d.scene('chieu-loi-giai', async () => {
    await expect(id('s3e6-present-statement')).toBeVisible({ timeout: 30_000 });
    await d.top();
    await d.say('g1', async () => {
      await d.wait(1200);
      await d.click(id('s3e6-present-next'));
      await expect(id('s3e6-present')).toHaveAttribute('data-step', '2');
      await d.wait(1500);
    });
    await d.shot('buoc-cuoi');
    await d.click(id('s3e6-present-exit'));
  });

  await d.scene('theo-doi-lop', async () => {
    await switchTo('/gv/dang-nhap');
    await id('e1-teacher-login-code').fill(SAMPLE_TEACHER);
    await id('e1-teacher-login-submit').click();
    await expect(page).toHaveURL(/\/gv\/kho-de$/);
    await go(`/gv/theo-doi/${BG1}`);
    await expect(id('e7-monitor')).toBeVisible({ timeout: 30_000 });
    await d.say('h1', async () => {
      await d.moveTo(id('e7-students'), 900);
      await d.wait(900);
      await d.moveTo(id('e7-group').first(), 900);
    });
    await d.shot('theo-doi');
    await d.say('h2', async () => {
      await d.click(id('e6-open-now'));
      await expect(id('e6-confirm')).toBeVisible();
      await d.wait(1500);
      await d.click(id('e6-confirm-ok'));
      await expect(id('e6-release-opened').or(id('e6-toast')).first()).toBeVisible();
    });
    await d.wait(1200);
  });

  // ---------------------------------------------------------------- Soạn đề (AI thật)
  /** `toTop`: về đầu trang ngay sau khi bấm để thấy dấu đang xử lý, không quay màn trống trong lúc chờ AI. */
  const press = async (loc: Locator, urlPart: string, toTop = false, during?: () => Promise<unknown>) => {
    const done = page.waitForResponse((r) => r.url().includes(urlPart) && r.request().method() !== 'GET', { timeout: AI_WAIT });
    await d.click(loc, 250);
    if (toTop) await d.top();
    if (during) await during();
    expect((await done).status()).toBe(200);
    await expect(id('s2e4-lego-busy')).toHaveCount(0, { timeout: AI_WAIT });
  };
  const chat = async (text: string) => {
    await d.click(id('s2e4-lego-input'), 150);
    await id('s2e4-lego-input').pressSequentially(text, { delay: FAST ? 0 : 25 });
    await d.wait(400);
    await press(id('s2e4-lego-send'), '/messages');
  };

  await d.scene('soan-de-tim-kho', async () => {
    await codeLogin('gv', LAN);
    await go('/gv/soan-de');
    await expect(id('s2e4-lego-start')).toBeVisible({ timeout: 30_000 });
    if (!FAST) await expect(id('s2e4-lego-ai-mock')).toHaveCount(0);
    await d.say('i1', () => chat(EXAMPLE));
    await d.say('i2', () => chat(EXAMPLE_ASK));
    await d.look(id('s2e4-lego-layers'), 'start');
    await d.wait(1500);
  });

  await d.scene('soan-de-tao-sua-chot', async () => {
    await d.look(id('s2e4-lego-create'));
    await d.say('i3');
    await press(id('s2e4-lego-create'), '/create', true, () => d.say('i3w'));
    await expect(id('s2e4-lego-draft')).toBeVisible({ timeout: AI_WAIT });
    await d.look(id('s2e4-lego-draft'), 'start');
    await d.wait(3000);
    await d.shot('de-ai');
    await d.say('i4', () => chat('đổi SA = a/2'));
    await expect(id('s2e4-proposal')).toBeVisible({ timeout: 10_000 });
    await d.say('i5', async () => {
      await d.look(id('s2e4-proposal'), 'start');
      await d.wait(2500);
      await d.look(id('s2e4-accept'));
      await press(id('s2e4-accept'), '/accept');
    });
    await expect(id('s2e4-proposal')).toHaveCount(0);
    await d.shot('da-nhan');
    if (await id('s2e4-lego-solve').count()) await press(id('s2e4-lego-solve'), '/solve', true);
    await d.say('i6', async () => {
      await d.look(id('s2e4-lego-source'), 'start');
      await d.wait(2500);
      await d.look(id('s2e4-lego-finalize'));
      await press(id('s2e4-lego-finalize'), '/save');
      await d.look(id('s2e4-lego-saved'), 'start');
    });
    await d.wait(1200);
  });

  await d.scene('kho-va-trinh-chieu', async () => {
    await d.say('j1', async () => {
      await d.click(page.locator('a[href="/gv/kho-de-cua-toi"]').first());
      await expect(page).toHaveURL(/kho-de-cua-toi/);
      const card = page.locator('[data-testid^="s2e6-card-"]:not([data-testid="s2e6-card-title"])').first();
      await expect(card.or(id('s2e6-doc'))).toBeVisible({ timeout: 30_000 });
      if (await card.isVisible()) await d.click(card.locator('a, button').first());
      await expect(id('s2e6-doc')).toBeVisible();
    });
    await d.say('j2', async () => {
      await d.click(id('s2e6-present'));
      await d.wait(2500);
    });
    await d.wait(1500);
  });

  await d.caption('');
  expect(demo.failures).toEqual([]);
});
