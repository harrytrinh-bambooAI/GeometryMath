import assert from 'node:assert/strict';
import { test } from 'node:test';
import { fromScene } from './adapter.ts';
import { initialState, type Target } from './model.ts';
import { objectRows, quantities, sliders, SOLID_CARDS, BASE_SHAPES, validName, kindKey } from './panel.ts';
import { buildSolid, type SolidSpec } from './solids.ts';
import { ACTIONS, actionsFor, guideFor, pickTarget, runAction } from './tools.ts';

const solid = (spec: SolidSpec) => {
  const r = buildSolid(spec);
  assert.ok(r.ok);
  return r.solid;
};
const HKG01: SolidSpec = { k: 'pyramid', base: { k: 'square', a: 1 }, h: 1, foot: 'A' };
const P = (id: string): Target => ({ kind: 'point', id });
const L = (id: string): Target => ({ kind: 'line', id });
const F = (id: string): Target => ({ kind: 'face', id });

test('mỗi công cụ và số vật đã chọn có đúng một câu hướng dẫn', () => {
  const all = new Set<string>();
  for (const a of ACTIONS) {
    for (let n = 0; n < a.steps.length; n++) {
      const text = guideFor(a.id, Array.from({ length: n }, () => P('A')));
      assert.equal(text, a.steps[n]);
      assert.ok(!all.has(text), text);
      all.add(text);
    }
  }
  assert.ok(guideFor(null, []).length > 0);
});

test('công cụ theo vật đang chọn; nhóm không có công cụ thì vật mới thành lựa chọn', () => {
  assert.deepEqual(actionsFor([L('AB')]), ['mid', 'free', 'ratio', 'length', 'extend']);
  assert.deepEqual(actionsFor([P('A'), P('B')]), ['mid', 'segment', 'length']);
  assert.deepEqual(actionsFor([P('S'), P('A'), P('C')]), ['plane', 'angle']);
  assert.deepEqual(actionsFor([L('AB'), L('CD')]), ['meet', 'length']);
  assert.deepEqual(actionsFor([P('B'), F('(SAC)')]), ['length']);
  assert.deepEqual(actionsFor([F('b:s:0')]), []);
  assert.deepEqual(pickTarget([P('A')], P('A')), []);
  assert.deepEqual(pickTarget([P('A')], null), []);
  assert.deepEqual(pickTarget([P('A'), P('B'), P('C')], P('D')), [P('D')]);
  assert.deepEqual(pickTarget([P('A')], L('SB')), [P('A'), L('SB')]);
});

test('chạy công cụ: trung điểm hai điểm, mặt phẳng, đo một cạnh, và liệt kê vật đã vẽ', () => {
  let s = initialState(solid(HKG01), 'open');
  s = runAction(s, 'mid', [P('A'), P('C')]).state;
  s = runAction(s, 'plane', [P('S'), P('B'), P('D')]).state;
  s = runAction(s, 'length', [L('AB')]).state;
  assert.equal(s.measures[0]!.label, 'AB');
  assert.deepEqual(objectRows(s.doc).map((r) => r.how), ['đoạn AC', 'trung điểm AC', 'mặt phẳng qua S, B, D', 'đo AB']);
  assert.equal(objectRows(s.doc)[1]!.renamable, true);
});

test('đề cho r, l thì không có thanh trượt h; bán kính đang khóa không ghi số', () => {
  assert.deepEqual(sliders({ k: 'coneRl', r: 3, l: 5 }).map((x) => x.key), ['r', 'l']);
  assert.deepEqual(sliders({ k: 'cone', r: 3, h: 4 }).map((x) => x.key), ['r', 'h']);
  assert.equal(sliders({ k: 'sphere', r: 2 }, true)[0]!.text, null);
});

test('thể tích, diện tích khi khóa đi qua concealsQuantity', () => {
  const given = { ...solid(HKG01), unit: { symbol: 'a', value: 1 }, hiddenMeasures: [{ kind: 'vol' as const }] };
  const s = initialState(given, 'locked');
  const rows = Object.fromEntries(quantities(given, s.base.conceal, 'locked').map((r) => [r.key, r.text]));
  assert.equal(rows.volume, null);
  assert.equal(rows.base, 'a²');
  assert.equal(quantities(given, s.base.conceal, 'open')[0]!.text, 'a³/3');
});

test('mọi thẻ hình và kiểu đáy dựng được; đổi đáy cùng số cạnh vẫn một loại', () => {
  for (const c of SOLID_CARDS) assert.ok(buildSolid(c.spec).ok, c.code);
  for (const b of BASE_SHAPES) assert.ok(buildSolid({ k: 'pyramid', base: b.base, h: 2, foot: 'center' }).ok, b.code);
  assert.equal(kindKey({ k: 'pyramid', base: BASE_SHAPES[2]!.base, h: 1, foot: 'A' }), 'pyramid4');
  assert.equal(validName('M', new Set(['A'])), true);
  assert.equal(validName('A', new Set(['A'])), false);
  assert.equal(validName('mn', new Set()), false);
});

test('đề theo a không có tham số tên "a" (HKN-36: ab, ac, h) vẫn ghi số theo a: BC = a√2', () => {
  const scene = {
    template: 'prism_tri_right', params: { ab: 1, ac: 1, h: 1 }, unit: 'a',
    points: [['A', 0, 0, 0], ['B', 1, 0, 0], ['C', 0, 1, 0]].map(([name, x, y, z]) => ({ name, x, y, z })),
    edges: [['B', 'C']], faces: [['A', 'B', 'C']], surfaces: [], chips: [], hiddenMeasures: [],
  } as unknown as Parameters<typeof fromScene>[0];
  const s = runAction(initialState(fromScene(scene), 'open'), 'length', [L('BC')]).state;
  assert.equal(s.measures[0]!.text, 'a√2');
});
