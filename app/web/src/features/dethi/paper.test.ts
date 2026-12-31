import assert from 'node:assert/strict';
import { test } from 'node:test';
import { paperWarnings, type PaperQuestion } from './paper.ts';

const q = (so: number, patch: Partial<PaperQuestion> = {}): PaperQuestion => ({ so, loai_cau: 'tn4', ...patch });

test('đề giao được thì không cảnh báo', () => {
  assert.deepEqual(paperWarnings([q(1), q(2, { loai_cau: 'dung-sai' }), q(3, { loai_cau: 'tra-loi-ngan' })]), []);
  assert.deepEqual(paperWarnings([]), []);
});

test('MSG-DT-23, 24 · kèm số câu như câu máy chủ trả khi giao', () => {
  assert.deepEqual(paperWarnings([q(1), q(2, { loai_cau: 'tu-luan' }), q(3, { loai_cau: 'tu-luan' }), q(4, { can_hinh: true })]), [
    'Bản này chỉ giao được câu một đáp án, đúng / sai, trả lời ngắn. Đề có câu tự luận: câu 2, câu 3.',
    'Bản này chưa phát được hình. Đề có câu cần hình: câu 4.',
  ]);
});

test('A03-SC5 (PO-142): chỉ theo cờ can_hinh của máy chủ, không tự đọc chữ đề', () => {
  const words = { de_bai: 'Cho hình vẽ bên.' } as Partial<PaperQuestion>;
  assert.deepEqual(paperWarnings([q(1), q(2, { can_hinh: true }), q(3, { ...words, can_hinh: false })]), [
    'Bản này chưa phát được hình. Đề có câu cần hình: câu 2.',
  ]);
});

test('PO-142: máy chủ chưa trả can_hinh thì coi như không cần hình (máy chủ vẫn chặn lúc giao)', () => {
  assert.deepEqual(paperWarnings([q(1, { de_bai: 'Như hình vẽ.' } as Partial<PaperQuestion>)]), []);
});
