import assert from 'node:assert/strict';
import { test } from 'node:test';
import { tid, uniqueIds } from './testid.ts';

test('uniqueIds: mã trùng sau khi bỏ dấu được thêm số đếm, mã đầu giữ nguyên', () => {
  const bc = [tid('e2', 'chip', 'BC'), tid('e2', 'chip', 'BC′')];
  assert.deepEqual(uniqueIds([...bc, 'e2-chip-BC-2']), ['e2-chip-BC', 'e2-chip-BC-2', 'e2-chip-BC-2-2']);
});
