import assert from 'node:assert/strict';
import { test } from 'node:test';
import { DEFAULT_VIEW, eyeDir, type ViewState } from './camera.ts';
import { fitFigure } from './fitFigure.ts';
import { dot, sub, type Vec3 } from './geometry.ts';
import { homeView } from './homeView.ts';
import { initialState, type FigureState } from './model.ts';
import { HIDDEN_LINE, HIDDEN_POINT, LINE_RADIUS, pick, POINT_RADIUS } from './pick.ts';
import { buildRender, inPoly, nearestOnSegment } from './render.ts';
import { buildSolid, type SolidSpec } from './solids.ts';
import { isHidden, occludersOf } from './visibility.ts';

const SPECS: Array<[string, SolidSpec]> = [
  ['chóp đáy vuông', { k: 'pyramid', base: { k: 'square', a: 2 }, h: 2, foot: 'center' }],
  ['chóp SA vuông góc đáy', { k: 'pyramid', base: { k: 'square', a: 2 }, h: 2, foot: 'A' }],
  ['tứ diện', { k: 'pyramid', base: { k: 'triEq', a: 2 }, h: 1.633, foot: 'center' }],
  ['lăng trụ', { k: 'prism', base: { k: 'triEq', a: 2 }, h: 3, shift: [0, 0] }],
  ['hộp', { k: 'prism', base: { k: 'rect', a: 3, b: 2 }, h: 2, shift: [0, 0] }],
  ['lập phương', { k: 'cube', a: 2 }],
];

function figure(spec: SolidSpec): FigureState {
  const r = buildSolid(spec);
  assert.ok(r.ok);
  return initialState(r.solid, 'locked');
}

/** Mặt quay về phía mắt (khối lồi), tính riêng bằng pháp tuyến Newell hướng ra ngoài. */
function facing(poly: readonly Vec3[], center: Vec3, eye: Vec3): boolean {
  const n: [number, number, number] = [0, 0, 0];
  for (let i = 0; i < poly.length; i++) {
    const a = sub(poly[i]!, center);
    const b = sub(poly[(i + 1) % poly.length]!, center);
    n[0] += a[1] * b[2] - a[2] * b[1];
    n[1] += a[2] * b[0] - a[0] * b[2];
    n[2] += a[0] * b[1] - a[1] * b[0];
  }
  const out = dot(n, sub(poly[0]!, center)) < 0 ? -1 : 1;
  return (dot(n, eye) * out) / Math.hypot(...n) > 0.02;
}

test('chạm trong lòng mặt đang thấy thì chọn đúng mặt đó: mọi khối, 4 góc nhìn, lưới 5 px', () => {
  const wrong: string[] = [];
  let total = 0;
  for (const [name, spec] of SPECS) {
    const fig = figure(spec);
    const c = fig.base.center;
    const occ = occludersOf(fig.base.faces.map((f) => f.poly));
    const views: ViewState[] = [homeView(fig), { ...DEFAULT_VIEW, yaw: -60, pitch: 25 }, { ...DEFAULT_VIEW, yaw: 115, pitch: 15 }, { ...DEFAULT_VIEW, yaw: -150, pitch: 50 }];
    for (const [v, raw] of views.entries()) {
      const view = fitFigure(fig, raw, 390, 330, []);
      const rm = buildRender(fig, view, 390, 330);
      const eye = eyeDir(view);
      const front = rm.faces.filter((f) => facing(fig.base.faces.find((b) => b.id === f.id)!.poly, c, eye));
      const hidden = new Set(rm.points.filter((p) => isHidden(p.pos, eye, occ, fig.base.radius)).map((p) => p.name));
      for (let x = 2; x < 390; x += 5)
        for (let y = 2; y < 330; y += 5) {
          const on = front.filter((f) => inPoly(f.pts, x, y));
          if (on.length !== 1) continue;
          if (rm.points.some((p) => Math.hypot(p.x - x, p.y - y) <= (hidden.has(p.name) ? HIDDEN_POINT : POINT_RADIUS))) continue;
          if (rm.lines.some((l) => nearestOnSegment(l.a, l.b, x, y).d <= (l.style === 'dashed' ? HIDDEN_LINE : LINE_RADIUS))) continue;
          total += 1;
          const hit = pick(rm, x, y, { seen: true })?.target;
          if (hit?.kind !== 'face' || hit.id !== on[0]!.id) wrong.push(`${name} góc ${v} (${x},${y}): ${hit?.kind} ${hit?.id} thay vì ${on[0]!.id}`);
        }
    }
  }
  console.log(`điểm chạm đã quét: ${total}`);
  assert.ok(total > 3000, `${total}`);
  assert.deepEqual(wrong.slice(0, 8), [], `${wrong.length}/${total} sai`);
});

test('cạnh khuất vẫn chọn được khi chạm thật sát; lệch ra thì được mặt', () => {
  const fig = figure(SPECS[0]![1]);
  const rm = buildRender(fig, fitFigure(fig, homeView(fig), 390, 330, []), 390, 330);
  const dashed = rm.lines.filter((l) => l.style === 'dashed');
  assert.ok(dashed.length > 0);
  for (const l of dashed) {
    const at = (t: number) => [l.a.x + (l.b.x - l.a.x) * t, l.a.y + (l.b.y - l.a.y) * t] as const;
    const spots = [0.3, 0.4, 0.5, 0.6, 0.7].map(at).filter(([x, y]) => rm.lines.every((o) => o.style === 'dashed' || nearestOnSegment(o.a, o.b, x, y).d > LINE_RADIUS));
    assert.ok(spots.some(([x, y]) => pick(rm, x, y, { seen: true })?.target.id === l.id), l.id);
  }
});

test('đặt tay đúng điểm khuất thì không bị điểm đang thấy ở xa hơn giành (K-GEOEX84)', () => {
  const at = (name: string, x: number, hidden: boolean) => ({ name, x, y: 0, hidden, depth: 0 });
  const rm = { points: [at('A', 0, true), at('N', 17, false)], lines: [], faces: [], circles: [], surfaces: [] } as unknown as Parameters<typeof pick>[0];
  const id = (x: number) => pick(rm, x, 0, { seen: true })?.target.id;
  assert.equal(id(0), 'A');
  assert.equal(id(7), 'A');
  assert.equal(id(10), 'N', 'gần điểm đang thấy hơn');
  assert.equal(id(HIDDEN_POINT), 'N', 'gần N hơn A');
});
