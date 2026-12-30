import assert from 'node:assert/strict';
import { test } from 'node:test';
import { GIVEN_HINT } from './given.ts';
import { addFact, measOf, parseValue } from './givenPanel.ts';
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
  assert.equal(measOf([base, { kind: 'face', names: ['S', 'B', 'C'] }])?.label, 'góc ((ABCD), (SBC))');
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

test('còn khóa: dữ kiện là đại lượng đề hỏi bị từ chối y hệt dù số đúng hay sai', () => {
  const given = { ...built.solid, unit: { symbol: 'a', value: 1 }, chips: ['AB = a'], hiddenMeasures: [{ kind: 'len' as const, a: 'S', b: 'A' }] };
  const meas = measOf([{ kind: 'line', ends: ['S', 'A'] }])!;
  const lock = { locked: true, given };
  const right = addFact(spec, [], meas, '2a', { lock });
  const wrong = addFact(spec, [], meas, '7a', { lock });
  assert.equal(right.message, GIVEN_HINT.locked);
  assert.deepEqual([right.message, right.facts, right.spec, right.hidden], [wrong.message, wrong.facts, wrong.spec, wrong.hidden]);
  // dữ kiện khác: tham số bị ẩn được báo để thanh trượt không ghi tỉ lệ
  const other = addFact(spec, [], measOf([{ kind: 'line', ends: ['A', 'B'] }])!, 'a', { lock });
  assert.ok(other.hidden.includes('h'), `${other.hidden}`);
});
