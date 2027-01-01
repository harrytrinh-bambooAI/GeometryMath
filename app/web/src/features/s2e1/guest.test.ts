import assert from 'node:assert/strict';
import { test } from 'node:test';
import { guestNotice, isGuestName } from './guest.ts';

test('nhận ra mã khách theo PO-153 D1, không phân biệt hoa thường', () => {
  assert.equal(isGuestName('guest_123456789'), true);
  assert.equal(isGuestName('GUEST_123456789'), true);
  for (const n of ['guest_12345678', 'guest_1234567890', 'An', 'HS-ABCD-EFGH', undefined]) assert.equal(isGuestName(n), false);
});

test('dải nhắc ghi ngày xoá dd/mm/yyyy theo giờ Việt Nam (D5c)', () => {
  assert.equal(
    guestNotice({ guest: true, deleteAfter: '2027-01-30T18:00:00Z' }),
    'Tài khoản khách · Sẽ bị xoá nếu không dùng lại trước ngày 31/01/2027.',
  );
});

test('không phải khách, thiếu hoặc hỏng ngày thì không có dải nhắc', () => {
  assert.equal(guestNotice({ guest: false, deleteAfter: '2027-01-30T18:00:00Z' }), null);
  assert.equal(guestNotice({}), null);
  assert.equal(guestNotice({ guest: true }), null);
  assert.equal(guestNotice({ guest: true, deleteAfter: 'xx' }), null);
});
