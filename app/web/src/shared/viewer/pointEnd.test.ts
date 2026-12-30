/** K-GEOH3D66 (N4): điểm chia tỉ lệ hay điểm chạy không đè lên đỉnh. */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { addPointOn, allPoints, initialState } from './model.ts';
import { freePoint, keepOffVertex, slideTo } from './pointBar.ts';
import { BASE_SHAPES, basesFor, SOLID_CARDS } from './panel.ts';
import { buildSolid, type SolidSpec } from './solids.ts';

const HKG01: SolidSpec = { k: 'pyramid', base: { k: 'square', a: 1 }, h: 1, foot: 'A' };
const solid = (spec: SolidSpec) => {
  const r = buildSolid(spec);
  assert.ok(r.ok);
  return r.solid;
};

test('chia tỉ lệ sát đầu mút: báo, dùng lại đỉnh, không thêm điểm', () => {
  const s = initialState(solid(HKG01), 'open');
  for (const [m, n, who] of [[1_000_000, 1, 'B'], [1, 1_000_000, 'S']] as const) {
    const o = addPointOn(s, 'SB', { kind: 'ratio', m, n, from: 'S' });
    assert.equal(allPoints(o.state).length, allPoints(s).length);
    assert.equal(o.notice?.text, `Điểm này đã có trên hình, đó là ${who}.`);
  }
  assert.equal(allPoints(addPointOn(s, 'SB', { kind: 'ratio', m: 99, n: 1, from: 'S' }).state).length, allPoints(s).length + 1);
});

test('điểm chạy thả trùng đỉnh: báo tên đỉnh, đặt lại cạnh đó; giữa đoạn thì để yên', () => {
  const s = addPointOn(initialState(solid(HKG01), 'open'), 'SB', { kind: 'free', t: 0.4 }).state;
  assert.equal(keepOffVertex(s), null);
  const step = freePoint(s, 'M')!.step;
  for (const u of [0, 1]) {
    const kept = keepOffVertex(slideTo(s, step, u))!;
    assert.match(kept.notice.text, /Điểm này đã có trên hình, đó là [SB]: em dùng/);
    assert.equal(freePoint(kept.state, 'M')!.u, u ? 0.96 : 0.04);
  }
});

test('trang tứ diện chỉ cho đáy tam giác; trang hình chóp vẫn đủ kiểu đáy', () => {
  const card = (code: string) => SOLID_CARDS.find((c) => c.code === code)!.spec;
  assert.deepEqual(basesFor(card('tetra'), card('tetra')).map((b) => b.code), ['triEq', 'triRight']);
  assert.equal(basesFor(card('pyramid'), card('tetra')), BASE_SHAPES);
  assert.equal(basesFor(card('tetra'), card('pyramid')), BASE_SHAPES);
});
