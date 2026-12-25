import assert from 'node:assert/strict';
import { test } from 'node:test';
import { inlineList, needsBlocks, toBlocks } from './blocks.ts';

// T-261128-79 · UAT-07 · npm test (node --test).
const DE =
  'Bài 1. Cho tứ giác ABCD sao cho các cạnh đối không song song và điểm S không thuộc (ABCD). 1. Tìm giao tuyến của (SAC) và (SBD). 2. Tìm giao tuyến của (SAB) và (SCD). 3. Tìm giao tuyến của (SAD) và (SBC).';

test('đề có câu con 1. 2. 3. trong một dòng -> đoạn dẫn + danh sách; "Bài 1." không bị tách', () => {
  const b = toBlocks(DE);
  assert.equal(b.length, 2);
  assert.deepEqual(b[0], { kind: 'p', text: 'Bài 1. Cho tứ giác ABCD sao cho các cạnh đối không song song và điểm S không thuộc (ABCD).' });
  assert.equal(b[1]!.kind, 'list');
  assert.deepEqual((b[1] as { items: string[] }).items, [
    '1. Tìm giao tuyến của (SAC) và (SBD).',
    '2. Tìm giao tuyến của (SAB) và (SCD).',
    '3. Tìm giao tuyến của (SAD) và (SBC).',
  ]);
});

test('"Ba việc cần làm: (1) … (2) … (3) …" -> danh sách', () => {
  const l = inlineList('Ba việc cần làm: (1) tìm hình chiếu H; (2) nối AH; (3) tính góc SAH.');
  assert.ok(l);
  assert.equal(l.intro, 'Ba việc cần làm:');
  assert.deepEqual(l.items, ['(1) tìm hình chiếu H;', '(2) nối AH;', '(3) tính góc SAH.']);
});

test('câu a) b) và dòng có dấu "-" / số', () => {
  assert.deepEqual(inlineList('Cho hình chóp. a) Tính SA. b) Tính góc.')?.items, ['a) Tính SA.', 'b) Tính góc.']);
  const lines = toBlocks('Mục tiêu:\n- Nhận biết góc\n- Tính góc\nTiến trình');
  assert.deepEqual(lines, [
    { kind: 'p', text: 'Mục tiêu:' },
    { kind: 'list', ordered: false, items: ['- Nhận biết góc', '- Tính góc'] },
    { kind: 'p', text: 'Tiến trình' },
  ]);
  // dòng không dấu nằm giữa hai ý = nối tiếp ý trước
  const steps = toBlocks('1. Dựng H\nVì sao: SH ⊥ (P)\n2. Tính góc');
  assert.deepEqual(steps, [{ kind: 'list', ordered: true, items: ['1. Dựng H\nVì sao: SH ⊥ (P)', '2. Tính góc'] }]);
});

test('không tách: số thập phân, công thức, một ý, câu thường', () => {
  assert.deepEqual(toBlocks('Cho $a = 1. 2$ và x'), [{ kind: 'p', text: 'Cho $a = 1. 2$ và x' }]);
  assert.equal(inlineList('Độ dài 1.5 cm và 2. Sau đó'), null);
  assert.equal(needsBlocks(toBlocks('1. Chỉ một ý')), false);
  assert.equal(needsBlocks(toBlocks('Cho hình chóp $S.ABCD$ có $SA\\perp(ABCD)$.')), false);
  assert.deepEqual(toBlocks(''), []);
});
