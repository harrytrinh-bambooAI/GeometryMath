import assert from 'node:assert/strict';
import { test } from 'node:test';
import { paperWarnings, type PaperQuestion } from './paper.ts';

const q = (so: number, patch: Partial<PaperQuestion> = {}) => ({ so, loai_cau: 'tn4', de_bai: 'Tính thể tích.', ...patch }) as PaperQuestion;

test('đề giao được thì không cảnh báo', () => {
  assert.deepEqual(paperWarnings([q(1), q(2, { loai_cau: 'dung-sai' }), q(3, { loai_cau: 'tra-loi-ngan' })]), []);
  assert.deepEqual(paperWarnings([]), []);
});

test('MSG-DT-23, 24 · kèm số câu như câu máy chủ trả khi giao', () => {
  assert.deepEqual(paperWarnings([q(1), q(2, { loai_cau: 'tu-luan' }), q(3, { loai_cau: 'tu-luan' }), q(4, { de_bai: 'Cho hình vẽ bên.' })]), [
    'Bản này chỉ giao được câu một đáp án, đúng / sai, trả lời ngắn. Đề có câu tự luận: câu 2, câu 3.',
    'Bản này chưa phát được hình. Đề có câu cần hình: câu 4.',
  ]);
});

test('hình ở phương án, ở ý đúng / sai, ảnh nhúng, chữ hoa: đều là câu cần hình', () => {
  const figure = [
    q(1, { phuong_an: { A: 'Như HÌNH DƯỚI', B: '', C: '', D: '' } }),
    q(2, { y: [{ nhan: 'a', menh_de: 'Đường trong hình sau cắt trục.' }] }),
    q(3, { de_bai: '\\includegraphics{x}' }),
    q(4, { de_bai: '![](a.png)' }),
    q(5, { de_bai: 'Hình chóp tứ giác đều.' }),
  ];
  assert.deepEqual(paperWarnings(figure), ['Bản này chưa phát được hình. Đề có câu cần hình: câu 1, câu 2, câu 3, câu 4.']);
});

test('như máy chủ: "hình nào trong các hình sau" (phương án là tên hình) giao được; "hình minh hoạ sơ đồ" thì không', () => {
  assert.deepEqual(paperWarnings([q(1, { de_bai: 'Hình nào trong các hình sau là hình chóp?' })]), []);
  assert.equal(paperWarnings([q(1, { de_bai: 'Hình minh hoạ sơ đồ sân.' })]).length, 1);
  assert.equal(paperWarnings([q(1, { de_bai: 'Cho các hình sau.' })]).length, 1);
});
