import assert from 'node:assert/strict';
import { test } from 'node:test';
import { canConfirm, canFinalize, layerRequest, missingCondition, primaryAction, solutionLabel, sortSuggestions, tierLabel, viewKind , checkBody, statementCells } from './logic.ts';
import type { Draft, Layer, Session, Suggestion } from './types.ts';

const layer = (facet: string, code: string, name = code): Layer => ({ facet, code, name, by: 'luat' });
const sug = (code: string, tier: number): Suggestion => ({ code, tier, stem: code, parts: [], solutionSource: 'nguon' });
const session = (over: Partial<Session> = {}): Session => ({
  id: 's',
  phase: 'tim-de',
  layers: [],
  matched: { items: 0, forms: 0 },
  next: null,
  suggestions: [],
  actions: [],
  messages: [],
  ...over,
});
const said = [{ role: 'teacher' as const, text: 'x' }];
const ask = { facet: 'C', question: '?', options: [{ code: 'C.GOC', name: 'Góc' }] };
const idle = { busy: false, failed: false, typing: false };

test('trạng thái màn theo phiên: mở màn, chưa nhận ra, hỏi, khớp đủ, không khớp đủ', () => {
  assert.equal(viewKind(session()), 'start');
  assert.equal(viewKind(session({ messages: said, next: { ...ask, facet: 'H' } })), 'unrecognized');
  assert.equal(viewKind(session({ messages: said, layers: [layer('H', 'H.CHOP')], next: ask })), 'ask');
  assert.equal(viewKind(session({ layers: [layer('H', 'H.CHOP')], suggestions: [sug('a', 1), sug('b', 2)] })), 'matched');
  assert.equal(viewKind(session({ layers: [layer('H', 'H.CHOP')], suggestions: [sug('b', 2)] })), 'near');
  assert.equal(viewKind(session({ layers: [layer('H', 'H.CHOP')], actions: ['tao-moi'] })), 'near');
});

test('mỗi màn đúng một nút chính (DQ-LEGO-06, 07)', () => {
  const asking = session({ messages: said, layers: [layer('H', 'H.CHOP')], next: ask });
  assert.equal(primaryAction(session(), idle), 'send');
  assert.equal(primaryAction(asking, idle), 'option');
  assert.equal(primaryAction(asking, { ...idle, typing: true }), 'send');
  assert.equal(primaryAction(asking, { ...idle, busy: true }), 'send');
  assert.equal(primaryAction(asking, { ...idle, failed: true }), 'retry');
  assert.equal(primaryAction(asking, { ...idle, failed: true, typing: true }), 'send'); // DQ-LEGO 6.3(a)
  assert.equal(primaryAction(session({ layers: [layer('H', 'x')], suggestions: [sug('a', 1)] }), idle), 'use');
  assert.equal(primaryAction(session({ layers: [layer('H', 'x')], suggestions: [sug('a', 2)] }), idle), 'create');
});

test('gộp sửa thẻ vào yêu cầu: đổi, bỏ, thêm tầng; không sửa mảng gốc', () => {
  const layers = [layer('H', 'H.CHOP.TG'), layer('D', 'D.TG.CAN')];
  assert.deepEqual(layerRequest(layers, 'D', 'D.TG.DEU'), { layers: { H: 'H.CHOP.TG', D: 'D.TG.DEU' } });
  assert.deepEqual(layerRequest(layers, 'D', null), { layers: { H: 'H.CHOP.TG' } });
  assert.deepEqual(layerRequest(layers, 'C', 'C.GOC'), { layers: { H: 'H.CHOP.TG', D: 'D.TG.CAN', C: 'C.GOC' } });
  assert.equal(layers.length, 2);
});

test('sắp gợi ý theo bậc khớp, cùng bậc giữ thứ tự máy chủ', () => {
  const list = [sug('c', 3), sug('a', 1), sug('b2', 2), sug('a2', 1)];
  assert.deepEqual(sortSuggestions(list).map((s) => s.code), ['a', 'a2', 'b2', 'c']);
  assert.equal(list[0]?.code, 'c');
});

test('nhãn bậc khớp và điều kiện còn thiếu (§3(c))', () => {
  assert.equal(tierLabel(sug('a', 1)), 'Khớp đủ');
  assert.equal(tierLabel(sug('a', 2)), 'Khác đáy');
  assert.equal(tierLabel(sug('a', 3)), 'Khác quan hệ');
  assert.equal(tierLabel({ ...sug('a', 2), tierLabel: 'Khác: đáy tam giác vuông' }), 'Khác: đáy tam giác vuông');
  const layers = [layer('D', 'd', 'Tam giác cân'), layer('Q', 'q', 'Cạnh bên vuông góc đáy')];
  assert.equal(missingCondition(session({ layers, suggestions: [sug('a', 2)] })), 'đáy tam giác cân');
  assert.equal(missingCondition(session({ layers, suggestions: [sug('a', 3)] })), 'quan hệ cạnh bên vuông góc đáy');
  assert.equal(missingCondition(session({ layers, suggestions: [sug('a', 1)] })), null);
});

const draft = (over: Partial<Draft> = {}): Draft => ({
  id: 'd',
  stem: 'x',
  parts: ['a)'],
  answer: '1',
  solution: 'vì thế',
  solutionSource: 'ai',
  confirmed: 0,
  threshold: 3,
  machine: 'ok',
  proposal: null,
  undoSteps: 0,
  ...over,
});
const pending = { target: 'statement' as const, before: 'a', after: 'b', source: 's', state: 'pending' as const };

test('nhãn nguồn lời giải: đúng một nhãn, theo số xác nhận và ngưỡng', () => {
  assert.deepEqual(solutionLabel('nguon', 0, 3), { kind: 'nguon', text: 'Lời giải theo đề gốc', count: null });
  assert.deepEqual(solutionLabel('ai', 2, 3), { kind: 'ai', text: 'Lời giải của AI — cần thầy cô kiểm lại', count: '2/3 thầy cô đã kiểm' });
  assert.deepEqual(solutionLabel('ai', 3, 3), { kind: 'nguoi-dung', text: 'Lời giải đã được 3 thầy cô kiểm', count: null });
  assert.equal(solutionLabel('nguoi-dung', 4, 3)?.text, 'Lời giải đã được 4 thầy cô kiểm');
  assert.equal(solutionLabel(null, 0, 3), null);
});

test('khi nào cho bấm "Tôi đã kiểm, đúng"', () => {
  assert.equal(canConfirm(draft(), false), true);
  assert.equal(canConfirm(draft({ proposal: pending }), false), false);
  assert.equal(canConfirm(draft(), true), false); // đã xác nhận rồi
  assert.equal(canConfirm(draft({ solution: null, solutionSource: null }), false), false);
  assert.equal(canConfirm(draft({ solutionSource: 'nguon' }), false), false);
});

test('"Chốt đề" chỉ khi đề đủ đáp số, lời giải và không còn đề xuất chờ; "Cần xem lại" vẫn chốt được', () => {
  assert.equal(canFinalize(draft()), true);
  assert.equal(canFinalize(draft({ machine: 'review' })), true);
  assert.equal(canFinalize(draft({ proposal: pending })), false);
  assert.equal(canFinalize(draft({ solution: null })), false);
  assert.equal(canFinalize(draft({ answer: null })), false);
});

test('nút chính theo trạng thái nháp, sau chốt, trùng bài', () => {
  const s = (over: Partial<Session>) => session({ phase: 'chinh-de', ...over });
  assert.equal(primaryAction(s({ draft: draft() }), idle), 'finalize');
  assert.equal(primaryAction(s({ draft: draft({ proposal: pending }) }), idle), 'accept');
  assert.equal(primaryAction(s({ draft: draft({ solution: null }) }), idle), 'solve');
  assert.equal(primaryAction(s({ draft: draft() }), { ...idle, failed: true }), 'retry');
  assert.equal(primaryAction(s({ draft: draft() }), { ...idle, typing: true }), 'send');
  assert.equal(primaryAction(s({ saved: { docId: 'x', added: true, form: { id: 'f', name: 'n', isNew: true, status: 'moi-cho-soat' }, solutionLabel: 'ai' } }), idle), 'assign');
  assert.equal(primaryAction(s({ draft: draft(), duplicate: { code: 'c', stem: 's', parts: [] } }), idle), 'use-existing');
});

test('checkBody: mã bài kho gửi itemCode, id tài liệu / nháp gửi docId', () => {
  assert.deepEqual(checkBody('l11d3-69', 'dung'), { itemCode: 'l11d3-69', verdict: 'dung' });
  const id = '01940000-0000-7000-8000-00000000000a';
  assert.deepEqual(checkBody(id, 'sai'), { docId: id, verdict: 'sai' });
});

test('statementCells: cả đề vào ô đầu, các ô sau rỗng, không còn ô chưa chắc', () => {
  assert.deepEqual(statementCells(3, 'Đề mới'), [
    { text: 'Đề mới', state: 'confirmed' },
    { text: '', state: 'confirmed' },
    { text: '', state: 'confirmed' },
  ]);
});
