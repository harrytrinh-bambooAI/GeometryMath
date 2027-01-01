/**
 * K-GEOEX67 · chế độ khách (PO-153) trên MÁY CHỦ THẬT, qua API, cho cả hai vai. Không mock.
 * Fixture `request` ghi http.json; redact.ts che thẻ, mật khẩu, mã khôi phục, mã khách (K-GEOEX71). Trace thì tắt
 * (K-GEOEX72): nó ghi thân yêu cầu thô. Log chỉ in phương thức, đường dẫn, mã trạng thái; không đưa thân phản hồi
 * có bí mật vào expect.
 */
import { randomBytes } from 'node:crypto';
import type { APIRequestContext, TestInfo } from '@playwright/test';
import { expect, test } from '../../support/fixtures.ts';
import { API, ipOf, xff } from './s2e1.ts';

const CODE = /^guest_[1-9][0-9]{8}$/;
const PW = `Kh-${randomBytes(9).toString('base64url')}`;
const DAY = 86_400_000;
const run = randomBytes(6).toString('hex'); // IP giả khác nhau giữa các lượt chạy (bộ đếm 5 lần/giờ nằm trong bộ nhớ)

test.use({ trace: 'off' });

type Body = Record<string, unknown>;
async function call(
  ctx: APIRequestContext,
  method: 'get' | 'post',
  path: string,
  opts: { data?: Body; token?: string; ip?: string } = {},
) {
  const headers: Record<string, string> = {};
  if (opts.token) headers.Authorization = `Bearer ${opts.token}`;
  if (opts.ip) Object.assign(headers, xff(opts.ip));
  const res = await ctx[method](`${API}${path}`, { headers, data: opts.data });
  const text = await res.text();
  console.log(`[api] ${test.info().title.split(' @')[0]} | ${method.toUpperCase()} ${path} -> ${res.status()}`);
  return { status: res.status(), body: (text ? JSON.parse(text) : {}) as Body };
}

const ip = (info: TestInfo, salt = '') => ipOf(info, `${run}${salt}`);
const common = { password: PW, privacyAck: true, privacyVersion: '1.0' };
const guestReg = (ctx: APIRequestContext, role: string, addr: string, extra: Body = {}) =>
  call(ctx, 'post', '/api/v1/auth/register', { ip: addr, data: { guest: true, role, ...common, ...extra } });
/** Các trường của lỗi (code, message, details) - không có bí mật. */
const err = (b: Body) => JSON.stringify({ code: b.code, message: b.message, details: b.details });

for (const [vai, role, ROLE] of [
  ['HS', 'student', 'STUDENT'],
  ['GV', 'teacher', 'TEACHER'],
] as const) {
  test.describe(`khách ${vai}`, () => {
    test(`${vai} ca 1: đăng ký khách không tên @TC-KHUNG-67`, async ({ request }, info) => {
      const r = await guestReg(request, role, ip(info));
      expect(r.status).toBe(200);
      expect(String(r.body.userCode)).toMatch(CODE);
      expect(r.body.displayName).toBe(r.body.userCode);
      expect(r.body.role).toBe(ROLE);
      expect(r.body.guest).toBe(true);
      expect(r.body.inactiveDeleteDays).toBe(30);
      expect(/^RC-/.test(String(r.body.recoveryCode)), 'có mã khôi phục').toBe(true);
    });

    test(`${vai} ca 2: guest kèm displayName bị 400 @TC-KHUNG-67`, async ({ request }, info) => {
      for (const [i, displayName] of ['Bạn Thử', ''].entries()) {
        const r = await guestReg(request, role, ip(info, String(i)), { displayName });
        expect(r.status, err(r.body)).toBe(400);
        expect(err(r.body)).toContain('displayName');
      }
    });

    test(`${vai} ca 3: account/me có guest và deleteAfter +30 ngày @TC-KHUNG-67`, async ({ request }, info) => {
      const r = await guestReg(request, role, ip(info));
      expect(r.status).toBe(200);
      const me = await call(request, 'get', '/api/v1/account/me', { token: String(r.body.token) });
      expect(me.status).toBe(200);
      expect(me.body.guest).toBe(true);
      const days = (Date.parse(String(me.body.deleteAfter)) - Date.now()) / DAY;
      console.log(`[api] ${vai} ca 3: deleteAfter=${String(me.body.deleteAfter)} (còn ${days.toFixed(3)} ngày)`);
      expect(days).toBeGreaterThan(29.9);
      expect(days).toBeLessThanOrEqual(30.01);
    });

    test(`${vai} ca 4: đăng xuất, đăng nhập mã đúng và sai mật khẩu @TC-KHUNG-67`, async ({ request }, info) => {
      const addr = ip(info);
      const r = await guestReg(request, role, addr);
      expect(r.status).toBe(200);
      const userCode = String(r.body.userCode);
      const token = String(r.body.token);
      expect((await call(request, 'post', '/api/v1/auth/logout', { token })).status).toBe(204);
      expect((await call(request, 'get', '/api/v1/account/me', { token })).status).toBe(401);
      const login = (data: Body) => call(request, 'post', '/api/v1/auth/code-login', { ip: addr, data });
      const bad = await login({ userCode, password: `${PW}x` });
      expect(bad.status).toBeGreaterThanOrEqual(400);
      expect(bad.status).toBeLessThan(500);
      expect('token' in bad.body).toBe(false);
      console.log(`[api] ${vai} ca 4: sai mật khẩu -> ${bad.status} ${err(bad.body)}`);
      for (const typed of [userCode, `  ${userCode.toUpperCase()} `]) {
        const ok = await login({ userCode: typed, password: PW });
        expect(ok.status, err(ok.body)).toBe(200);
        expect(ok.body.userCode).toBe(userCode);
        expect(ok.body.role).toBe(ROLE);
        const me = await call(request, 'get', '/api/v1/account/me', { token: String(ok.body.token) });
        expect(me.body.guest).toBe(true);
      }
    });

    test(`${vai} ca 5: 20 lần đăng ký khách ra 20 mã khác nhau @TC-KHUNG-67`, async ({ request }, info) => {
      const codes: string[] = [];
      for (let i = 0; i < 20; i++) {
        const r = await guestReg(request, role, ip(info, `n${i}`)); // mỗi lần một IP giả
        expect(r.status, err(r.body)).toBe(200);
        codes.push(String(r.body.userCode));
      }
      expect(codes.every((c) => CODE.test(c))).toBe(true);
      expect(new Set(codes).size).toBe(20);
    });

    // PO-154: khách học sinh 60 đăng ký / giờ / mạng; khách giáo viên giữ trần chung 5 (PO-63)
    const limit = role === 'student' ? 60 : 5;
    test(`${vai} ca 5b: cùng một IP thì lần ${limit + 1} bị 429 (hạn mức PO-63, PO-154) @TC-KHUNG-67`, async ({ request }, info) => {
      const addr = ip(info);
      const statuses: number[] = [];
      for (let i = 0; i <= limit; i++) statuses.push((await guestReg(request, role, addr)).status);
      expect(statuses).toEqual([...Array<number>(limit).fill(200), 429]);
    });

    test(`${vai} ca 6: đăng ký thường tên bắt đầu guest_ bị từ chối @TC-KHUNG-67`, async ({ request }, info) => {
      for (const [i, displayName] of ['guest_123456789', 'Guest_abc', 'GUEST _1', '  guest_x'].entries()) {
        const r = await call(request, 'post', '/api/v1/auth/register', {
          ip: ip(info, String(i)),
          data: { displayName, role, ...common },
        });
        console.log(`[api] ${vai} ca 6: ${JSON.stringify(displayName)} -> ${r.status} ${err(r.body)}`);
        expect(r.status).toBe(400);
        expect(err(r.body)).toContain('displayName');
      }
    });

    test(`${vai} ca 8: người dùng thường không có deleteAfter @TC-KHUNG-67`, async ({ request }, info) => {
      const r = await call(request, 'post', '/api/v1/auth/register', {
        ip: ip(info),
        data: { displayName: `Thử thường ${vai}`, role, ...common },
      });
      expect(r.status).toBe(200);
      expect(r.body.guest).toBe(false);
      expect('inactiveDeleteDays' in r.body).toBe(false);
      expect(String(r.body.userCode)).toMatch(role === 'teacher' ? /^GV-/ : /^HS-/);
      const me = await call(request, 'get', '/api/v1/account/me', { token: String(r.body.token) });
      expect(me.status).toBe(200);
      expect(me.body.guest).toBe(false);
      expect('deleteAfter' in me.body).toBe(false);
    });
  });
}
