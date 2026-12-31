import assert from 'node:assert/strict';
import { beforeEach, test } from 'node:test';

// nạp qua chuỗi: session.ts dùng `window`, cấu hình kiểu của tệp kiểm (tsconfig.node) không có DOM
const path: string = './session.ts';
const { clearToken, getToken, markCodeLogin, setToken, signalUnauthenticated } = (await import(path)) as {
  clearToken(): void;
  getToken(): string | null;
  markCodeLogin(area: 'gv' | 'hs'): void;
  setToken(token: string): void;
  signalUnauthenticated(): void;
};

const store = new Map<string, string>();
const calls: { url: string; init: RequestInit; tokenStillThere: boolean }[] = [];
let online = true;

Object.assign(globalThis, {
  sessionStorage: {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => void store.set(k, v),
    removeItem: (k: string) => void store.delete(k),
    key: (i: number) => [...store.keys()][i] ?? null,
    get length() {
      return store.size;
    },
  },
  window: { location: { assign: () => undefined }, dispatchEvent: () => true },
  fetch: (url: string, init: RequestInit) => {
    calls.push({ url, init, tokenStillThere: store.has('geo.token') });
    return online ? Promise.resolve(new Response(null, { status: 204 })) : Promise.reject(new TypeError('offline'));
  },
});

beforeEach(() => {
  store.clear();
  calls.length = 0;
  online = true;
});

test('đăng xuất: gọi máy chủ thu hồi thẻ rồi mới xóa ở máy, yêu cầu sống qua việc đổi trang', () => {
  setToken('fake-token');
  clearToken();
  assert.equal(calls.length, 1);
  assert.equal(calls[0].url, '/api/v1/auth/logout');
  assert.equal(calls[0].init.method, 'POST');
  assert.equal(calls[0].init.keepalive, true);
  assert.deepEqual(calls[0].init.headers, { Authorization: 'Bearer fake-token' });
  assert.equal(calls[0].tokenStillThere, true);
  assert.equal(getToken(), null);
});

test('mất mạng vẫn đăng xuất ở máy; không có thẻ thì không gọi', async () => {
  online = false;
  setToken('fake-token');
  clearToken();
  assert.equal(getToken(), null);
  clearToken();
  assert.equal(calls.length, 1);
  await new Promise((r) => setImmediate(r)); // lời hứa bị từ chối không được làm đỏ tiến trình
});

test('máy chủ đã trả 401 thì chỉ xóa ở máy, không gọi đăng xuất', () => {
  setToken('fake-token');
  signalUnauthenticated();
  setToken('fake-token');
  markCodeLogin('hs');
  signalUnauthenticated();
  assert.equal(getToken(), null);
  assert.equal(calls.length, 0);
});

test('đăng xuất xoá giỏ đề đang lập; hết phiên (401) thì giữ', () => {
  store.set('geo.dt.tray:u1:new', '{}');
  setToken('fake-token');
  signalUnauthenticated();
  assert.equal(store.has('geo.dt.tray:u1:new'), true);
  setToken('fake-token');
  clearToken();
  assert.equal(store.has('geo.dt.tray:u1:new'), false);
});
