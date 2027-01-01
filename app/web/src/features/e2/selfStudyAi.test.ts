import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { ApiError } from '../../shared/api/errors.ts';
import type { Features } from '../../shared/flags/flags.ts';
import { aiRefusalText, showAiInput } from './selfStudyAi.ts';

const FULL = 'Hôm nay em đã dùng hết 20 lượt dựng hình. Lượt mới mở lúc 00:00.';
const NOW = Date.parse('2027-01-01T11:00:00Z'); // 18:00 giờ Việt Nam
const limited = (retryAfterSeconds?: number, message = FULL) => new ApiError({ code: 'RATE_LIMITED', status: 429, message, retryAfterSeconds });

describe('công tắc và trần lượt bài tự học AI mô tả (PO-155)', () => {
  const f = (selfStudyAiEnabled?: boolean) => ({ selfStudyAiEnabled }) as Features;

  it('tắt thì ẩn ô nhập đề; đang đọc cờ chưa hiện; không đọc được cờ thì để máy chủ chặn', () => {
    assert.equal(showAiInput(f(false)), false);
    assert.equal(showAiInput(f(true)), true);
    assert.equal(showAiInput(undefined), false);
    assert.equal(showAiInput(null), true);
    assert.equal(showAiInput(f()), true); // máy chủ cũ chưa có trường
  });

  it('403 hiện đúng câu máy chủ gửi', () => {
    const off = 'Dựng hình từ đề em tự nhập đang tạm tắt.';
    assert.equal(aiRefusalText(new ApiError({ code: 'FORBIDDEN', status: 403, message: off }), NOW), off);
  });

  it('429: kèm giờ thử lại theo Retry-After; câu máy chủ đã có đúng giờ đó thì không lặp', () => {
    assert.equal(aiRefusalText(limited(6 * 3600), NOW), FULL);
    assert.equal(aiRefusalText(limited(6 * 3600), NOW + 3000), FULL); // đồng hồ máy em lệch vài giây
    assert.equal(aiRefusalText(limited(120, 'Bạn thao tác quá nhanh.'), NOW), 'Bạn thao tác quá nhanh. Em thử lại được từ 18:02.');
    assert.equal(aiRefusalText(limited(undefined), NOW), FULL);
  });

  it('lỗi khác để nơi gọi xử lý', () => {
    assert.equal(aiRefusalText(new ApiError({ code: 'VALIDATION_FAILED', status: 400 }), NOW), null);
    assert.equal(aiRefusalText(new Error('x'), NOW), null);
  });
});
