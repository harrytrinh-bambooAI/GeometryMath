/** K-GEOH3D75 (PO duyệt 31/12): màn dựng hình 3D là mặc định; `geo.h3d = '0'` là đường tắt trên từng máy. */
import assert from 'node:assert/strict';
import { afterEach, test } from 'node:test';
import { h3dEnabled } from './h3dFlag.ts';

const before = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
const storage = (get: () => unknown) => Object.defineProperty(globalThis, 'localStorage', { configurable: true, get });
const stored = (value: string | null) => storage(() => ({ getItem: (k: string) => (k === 'geo.h3d' ? value : null) }));

afterEach(() => {
  if (before) Object.defineProperty(globalThis, 'localStorage', before);
  else delete (globalThis as { localStorage?: unknown }).localStorage;
});

test('chưa đặt thì bật', () => {
  stored(null);
  assert.equal(h3dEnabled(), true);
});
test("'1' thì bật", () => {
  stored('1');
  assert.equal(h3dEnabled(), true);
});
test("'0' thì tắt", () => {
  stored('0');
  assert.equal(h3dEnabled(), false);
});
test('trình duyệt chặn localStorage thì vẫn bật', () => {
  storage(() => {
    throw new Error('SecurityError');
  });
  assert.equal(h3dEnabled(), true);
});
