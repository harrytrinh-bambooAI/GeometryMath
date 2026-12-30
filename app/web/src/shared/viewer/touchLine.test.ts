import assert from 'node:assert/strict';
import { test } from 'node:test';
import { dist, dot, sub } from './geometry.ts';
import { rightMarks } from './marks.ts';
import { initialState, pointPos, type FigureState, type Target } from './model.ts';
import { itemsOf } from './stage2Tools.ts';
import { buildSolid, type SolidSpec } from './solids.ts';
import { moreEntries } from './surfaceTools.ts';

const start = (spec: SolidSpec): FigureState => {
  const r = buildSolid(spec);
  assert.ok(r.ok);
  return initialState(r.solid, 'open');
};
const point = (s: FigureState, name: string): Target => ({ kind: 'point', id: name });
const ball = (s: FigureState): Target => ({ kind: 'face', id: 'b:s:0' });
const run = (s: FigureState, ts: Target[], label: string) => {
  const e = moreEntries(s, itemsOf(s, ts)).find((x) => x.label === label);
  assert.ok(e?.run, `thiếu "${label}": ${moreEntries(s, itemsOf(s, ts)).map((x) => x.label)}`);
  return e.run(s);
};

test('L6: tiếp tuyến từ điểm vẽ đoạn tới tiếp điểm, bán kính, dấu vuông góc và nói máy vẽ đường nào', () => {
  let s = run(start({ k: 'sphere', r: 2 }), [], 'Điểm trên mặt').state;
  const on = s.userPoints.at(-1)!.name;
  s = run(s, [point(s, on), ball(s)], 'Điểm ngoài cầu').state;
  const out = s.userPoints.at(-1)!.name;
  const made = run(s, [point(s, out), ball(s)], 'Tiếp tuyến từ điểm');
  s = made.state;
  const h = s.userPoints.at(-1)!.name;
  const has = (a: string, b: string) => s.segments.some((g) => g.ends.includes(a) && g.ends.includes(b)) || s.base.edges.some((e) => e.id === a + b);
  assert.ok(has(out, h), 'đoạn từ điểm ngoài tới tiếp điểm');
  assert.ok(has('O', h), 'bán kính tới tiếp điểm');
  const [P, H, O] = [out, h, 'O'].map((n) => pointPos(s, n)!) as [ReturnType<typeof pointPos> & object, never, never];
  assert.ok(Math.abs(dot(sub(P, H), sub(O, H))) < 1e-9);
  assert.ok(Math.abs(dist(O, H) - 2) < 1e-9);
  assert.equal(rightMarks(s, (v) => ({ x: v[0], y: v[2] })).length, 1);
  assert.match(made.notice!.text, /vô số tiếp tuyến/);
});

test('L6: nón, trụ không có "Tiếp tuyến từ điểm" (chỉ có tiếp diện)', () => {
  for (const spec of [{ k: 'cone', r: 3, h: 4 }, { k: 'cylinder', r: 2, h: 3 }] as SolidSpec[]) {
    let s = run(start(spec), [], 'Điểm trên mặt').state;
    const p = s.base.points.find((x) => x.name === 'M')!.name;
    const labels = moreEntries(s, itemsOf(s, [point(s, p), ball(s)])).map((e) => e.label);
    assert.ok(!labels.includes('Tiếp tuyến từ điểm'), String(labels));
  }
});
