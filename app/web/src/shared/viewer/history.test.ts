import assert from 'node:assert/strict';
import { test } from 'node:test';
import { amend, commit, startHistory, undo } from './history.ts';

test('thay kết quả vừa ghi: một lần hoàn tác vẫn về trước thao tác', () => {
  const h = amend(commit(startHistory('trước'), 'mặt gần'), 'mặt khuất');
  assert.equal(h.present, 'mặt khuất');
  assert.equal(undo(h).present, 'trước');
});
