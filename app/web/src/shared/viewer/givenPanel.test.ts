import assert from 'node:assert/strict';
import { test } from 'node:test';
import { GIVEN_HINT } from './given.ts';
import { addFact, equalEdges, footRule, measOf, parseValue, solveFacts, staleSetup } from './givenPanel.ts';
import { buildSolid, type SolidSpec } from './solids.ts';

test('nhận a√3, 2a, a√2/2, 2,5, 60°; chữ lạ thì không', () => {
  const len = (t: string) => parseValue(t, false);
  assert.ok(Math.abs(len('a√3')! - Math.sqrt(3)) < 1e-12);
  assert.ok(Math.abs(len('a√2/2')! - Math.SQRT1_2) < 1e-12);
  assert.deepEqual([len('2a'), len('a'), len('2,5'), len('3√2 ') !== null], [2, 1, 2.5, true]);
  assert.deepEqual([parseValue('60°', true), parseValue('60', true)], [60, 60]);
  for (const bad of ['', 'abc', 'a+1', '1/0', '√']) assert.equal(len(bad), null, bad);
  assert.equal(parseValue('a', true), null);
  assert.equal(len('60°'), null);
});

test('vật đang chọn thành số đo cần nhập', () => {
  const P = (id: string) => ({ kind: 'point' as const, id });
  const sc = { kind: 'line' as const, ends: ['S', 'C'] as [string, string] };
  const base = { kind: 'face' as const, names: ['A', 'B', 'C', 'D'] };
  assert.equal(measOf([sc])?.label, 'SC');
  assert.equal(measOf([P('S'), P('A')])?.label, 'SA');
  assert.equal(measOf([P('A'), P('S'), P('B')])?.label, 'góc ASB');
  assert.equal(measOf([sc, base])?.label, 'góc (SC, (ABCD))');
  assert.equal(measOf([P('A'), base])?.label, 'd(A, (ABCD))');
  assert.equal(measOf([base, { kind: 'face', names: ['S', 'B', 'C'] }])?.label, 'nhị diện [A, BC, S]');
  assert.equal(measOf([base, { kind: 'face', names: ['E', 'F', 'G'] }])?.label, 'góc ((ABCD), (EFG))');
  assert.equal(measOf([sc, { kind: 'line', ends: ['A', 'B'] }])?.label, 'd(SC, AB)');
  assert.equal(measOf([P('S')]), null);
});

const spec: SolidSpec = { k: 'pyramid', base: { k: 'square', a: 1 }, h: 2, foot: 'A' };
const built = buildSolid(spec);
assert.ok(built.ok);
const params = built.solid.params.map((p) => p.key);

test('đủ dữ kiện thì đặt được hình; thiếu thì giữ dữ kiện và báo thiếu', () => {
  const ab = addFact(spec, [], measOf([{ kind: 'line', ends: ['A', 'B'] }])!, 'a', {});
  assert.equal(ab.message, GIVEN_HINT.missing);
  assert.equal(ab.facts.length, 1);
  const sa = addFact(ab.spec!, ab.facts, measOf([{ kind: 'line', ends: ['S', 'A'] }])!, 'a√3', {});
  assert.equal(sa.message, GIVEN_HINT.solved);
  assert.deepEqual(sa.facts.map((f) => f.label), ['AB = a', 'SA = a√3']);
  assert.ok(sa.spec?.k === 'pyramid' && Math.abs(sa.spec.h - Math.sqrt(3)) < 1e-6);
  assert.equal(params.length, 2);
});

test('còn khóa: hàm xử lý không làm gì, không trả khớp hay mâu thuẫn, dù số đúng hay sai', () => {
  const lock = { locked: true, given: built.solid };
  const meas = measOf([{ kind: 'line', ends: ['S', 'A'] }])!;
  const none = { facts: [], message: '', others: [] };
  for (const text of ['2a', '7a', 'chữ lạ']) assert.deepEqual(addFact(spec, [], meas, text, { lock }), none, text);
  assert.deepEqual(solveFacts(spec, [{ meas: meas.meas, value: 2, label: 'SA = 2a' }], { lock }), none);
});

test('bài khóa lại: hình do "Đặt theo đề" dựng quay về hình của đề; hình khác giữ nguyên', () => {
  const made = { k: 'spec' as const, spec };
  const solved = new WeakMap<object, unknown>([[made, {}]]);
  assert.equal(staleSetup(true, made, solved), true);
  assert.equal(staleSetup(false, made, solved), false);
  assert.equal(staleSetup(true, { k: 'spec', spec }, solved), false);
});

test('mọi cạnh bằng nhau: chóp đáy vuông ra đường cao a√2/2', () => {
  const out = equalEdges(spec, [], { foot: { at: 'center' } });
  assert.equal(out.facts.length, 8);
  assert.ok(out.spec?.k === 'pyramid' && Math.abs(out.spec.h - Math.SQRT1_2) < 1e-6, out.message);
});

test('chân đường cao: tâm, đỉnh, trung điểm, trọng tâm, trực tâm, chưa biết', () => {
  assert.deepEqual(['center', 'v:A', 'm:A B', 'centroid:A B C', 'ortho:A B C', 'free', ''].map(footRule), [
    { at: 'center' }, { at: 'vertex', v: 'A' }, { at: 'mid', of: ['A', 'B'] },
    { at: 'centroid', of: ['A', 'B', 'C'] }, { at: 'ortho', of: ['A', 'B', 'C'] }, { at: 'free' }, undefined,
  ]);
});
