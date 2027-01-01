/**
 * K-GEOEX67 ca 7 · màn chế độ khách trên MÁY CHỦ THẬT (không page.route). Chữ theo đặc tả PO-153 v1.01.
 * Bằng chứng không được lộ bí mật (K-GEOEX72): tắt trace, video, ảnh tự động và ảnh trang khi lỗi (chúng ghi giá trị
 * gõ vào ô, mã trên màn). Chỉ chụp ảnh thủ công, có che, vào GEO_GUEST_SHOTS nếu có đặt.
 */
import { randomBytes } from 'node:crypto';
import type { Page } from '@playwright/test';
import { expect, MASK, redactText, test } from '../../support/fixtures.ts';
import { ipOf, xff } from './s2e1.ts';

const A = 'Không cần tên hay thông tin cá nhân. Nếu 30 ngày liền không dùng, tài khoản và dữ liệu sẽ bị xoá.';
const A_GV = ' Các lớp thầy cô tạo cũng sẽ đóng.';
const B1 = 'Hãy chép lại mã người dùng, mật khẩu và mã khôi phục.';
const B2 =
  'Mất mã người dùng thì không vào lại được; quên mật khẩu thì dùng mã khôi phục. 30 ngày liền không dùng, tài khoản sẽ bị xoá.';
const PW = `Kh-${randomBytes(9).toString('base64url')}`;
const DATE = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Ho_Chi_Minh', day: '2-digit', month: '2-digit', year: 'numeric' });

test.use({ trace: 'off', video: 'off', screenshot: 'off' }); // thắng cả GEO_E2E_EVIDENCE=full
process.env.PLAYWRIGHT_NO_COPY_PROMPT = '1'; // không chụp cây trang (có mã khôi phục) vào error-context.md

// Ca trượt: lời lỗi của expect kèm cây trang và giá trị thật trên màn / gõ vào ô; xoá và che trước khi ghi ra đĩa.
test.afterEach(({}, info) => {
  const clean = (s: string) => redactText(s.replace(/\u001b\[[0-9;]*m/g, '')).replaceAll(PW, MASK);
  for (const e of info.errors as Array<{ message?: string; stack?: string; value?: string; errorContext?: string }>) {
    delete e.errorContext;
    for (const k of ['message', 'stack', 'value'] as const) if (e[k]) e[k] = clean(e[k]);
  }
});

async function shot(page: Page, name: string) {
  const dir = process.env.GEO_GUEST_SHOTS;
  if (!dir) return;
  await page.screenshot({
    path: `${dir}/${test.info().project.name}-${name}.png`,
    fullPage: true,
    mask: [
      page.getByTestId('s2e1-password'),
      page.getByTestId('s2e1-user-code'),
      page.getByTestId('s2e1-recovery-code'),
      page.getByText(/guest_[1-9][0-9]{8}/),
    ],
  });
}

for (const [area, vai, home] of [
  ['hs', 'HS', /\/hs\/bai-cua-em$/],
  ['gv', 'GV', /\/gv\/kho-de$/],
] as const) {
  test(`${vai} ca 7: ba lời báo 30 ngày trên màn thật @TC-KHUNG-67`, async ({ page }, info) => {
    await page.setExtraHTTPHeaders(xff(ipOf(info, randomBytes(6).toString('hex'))));
    await page.goto(`/${area}/khach`);
    const warn = page.getByTestId('s2e1-guest-warning');
    await expect(warn).toHaveText(area === 'gv' ? A + A_GV : A);
    await expect(page.getByTestId('s2e1-name')).toHaveCount(0);
    await shot(page, `${area}-1-a`);

    await page.getByTestId('s2e1-password').fill(PW);
    await page.getByTestId('s2e1-privacy').check();
    await page.getByTestId('s2e1-register-submit').click();
    await expect(page.getByTestId('s2e1-codes')).toBeVisible();
    await expect(page.getByTestId('s2e1-user-code')).toHaveText(/^guest_[1-9][0-9]{8}$/);
    await expect(page.getByTestId('s2e1-recovery-code')).toBeVisible();
    await expect(page.getByTestId('s2e1-warning').locator('b')).toHaveText(B1);
    await expect(page.getByTestId('s2e1-warning').locator('span')).toHaveText(B2);
    await shot(page, `${area}-2-b`);

    await page.getByTestId('s2e1-saved').check();
    await page.getByTestId('s2e1-continue').click();
    await expect(page).toHaveURL(home);
    const day = DATE.format(new Date(Date.now() + 30 * 86_400_000));
    await expect(page.getByTestId('shell-guest-banner')).toHaveText(
      `Tài khoản khách · Sẽ bị xoá nếu không dùng lại trước ngày ${day}.`,
    );
    await shot(page, `${area}-3-c`);
  });
}
