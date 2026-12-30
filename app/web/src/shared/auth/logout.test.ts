import assert from 'node:assert/strict';
import { test } from 'node:test';
import { hasDrafts } from '../viewer/draftPurge.ts';
import { loginPath } from './logout.ts';

const storage = (...keys: string[]) => ({ length: keys.length, key: (i: number) => keys[i] ?? null, getItem: () => null, setItem: () => undefined, removeItem: () => undefined });

test('đăng xuất về đúng trang đăng nhập của vùng và cách đã đăng nhập', () => {
  assert.equal(loginPath('hs', false), '/hs/vao-lop');
  assert.equal(loginPath('gv', false), '/gv/dang-nhap');
  assert.equal(loginPath('hs', true), '/hs/dang-nhap-ma');
  assert.equal(loginPath('gv', true), '/gv/dang-nhap-ma');
});

test('còn phần vẽ trên máy thì hỏi lại; khóa khác của app không tính', () => {
  assert.equal(hasDrafts(storage('geo.theme')), false);
  assert.equal(hasDrafts(storage('geo.theme', 'geo.h3d.draft:u1:bai1')), true);
  assert.equal(hasDrafts(undefined), false);
});
