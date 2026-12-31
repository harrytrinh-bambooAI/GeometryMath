import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ApiError, isQuizOpen } from './errors.ts';

test('B04 · chỉ 409 quiz/QUIZ_OPEN mới là "đang làm bài"', () => {
  const locked = new ApiError({ code: 'CONFLICT', status: 409, details: [{ field: 'quiz', message: 'QUIZ_OPEN' }] });
  assert.equal(isQuizOpen(locked), true);
  assert.equal(isQuizOpen(new ApiError({ code: 'CONFLICT', status: 409, details: [{ field: 'status', message: 'submitted' }] })), false);
  assert.equal(isQuizOpen(new ApiError({ code: 'INTERNAL', status: 500 })), false);
  assert.equal(isQuizOpen(new Error('x')), false);
});
