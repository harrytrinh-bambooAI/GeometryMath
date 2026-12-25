import assert from 'node:assert/strict';
import { test } from 'node:test';
import { layerRequest, missingCondition, primaryAction, sortSuggestions, tierLabel, viewKind } from './logic.ts';
import type { Layer, Session, Suggestion } from './types.ts';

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
  assert.equal(primaryAction(asking, { ...idle, failed: true, typing: true }), 'send');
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
