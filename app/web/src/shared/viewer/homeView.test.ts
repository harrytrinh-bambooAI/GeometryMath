import assert from 'node:assert/strict';
import { test } from 'node:test';
import { DEFAULT_VIEW, rightDir, upDir, type ViewState } from './camera.ts';
import { dot, sub } from './geometry.ts';
import { homeView } from './homeView.ts';
import { initialState } from './model.ts';
import { BASE_SHAPES, SOLID_CARDS } from './panel.ts';
import { nearestOnSegment } from './render.ts';
import { buildSolid, specOfTemplate, type BaseShape, type SolidSpec } from './solids.ts';

const BASES: BaseShape[] = [
  { k: 'triEq', a: 2 },
  { k: 'triRight', ab: 3, ac: 4 },
  { k: 'triSides', ab: 3, bc: 4, ca: 4 },
  { k: 'square', a: 2 },
  { k: 'rect', a: 3, b: 2 },
  { k: 'rhombus', a: 2, deg: 60 },
  { k: 'para', a: 3, b: 2, deg: 60 },
  { k: 'trapezoid', a: 3, b: 1.5, h: 1.5, dx: 0.5 },
  { k: 'quad', pts: [[0, 0], [3, 0], [2.5, 2], [0.5, 1.5]] },
  { k: 'ngon', n: 5, a: 2 },
  { k: 'ngon', n: 6, a: 2 },
];
const TEMPLATES: Array<[string, Record<string, number>]> = [
  ['pyramid', { a: 2, h: 2 }],
  ['pyramid_square_sa', { a: 1, sa: 1 }],
  ['prism', { a: 2, h: 3 }],
  ['prism_tri_right', { ab: 3, ac: 4, h: 5 }],
  ['prism_tri_sides', { ab: 3, bc: 4, ca: 4, h: 4 }],
  ['box', { a: 2, b: 2, c: 2 }],
  ['box', { a: 3, b: 4, c: 5 }],
  ['cube', { a: 2 }],
];
const SPECS: Array<[string, SolidSpec]> = [
  ...SOLID_CARDS.filter((c) => ['pyramid', 'tetra', 'prism', 'box'].includes(c.code)).map((c): [string, SolidSpec] => [`thẻ ${c.name}`, c.spec]),
  ...BASE_SHAPES.map((b): [string, SolidSpec] => [`thẻ chóp ${b.name}`, { k: 'pyramid', base: b.base, h: 2, foot: 'center' }]),
  ...BASE_SHAPES.map((b): [string, SolidSpec] => [`thẻ lăng trụ ${b.name}`, { k: 'prism', base: b.base, h: 2, shift: [0, 0] }]),
  ...TEMPLATES.map(([t, p]): [string, SolidSpec] => [`mẫu ${t} ${JSON.stringify(p)}`, specOfTemplate(t, p)!]),
  ...BASES.map((base): [string, SolidSpec] => [`chóp ${JSON.stringify(base)}`, { k: 'pyramid', base, h: 2.5, foot: 'center' }]),
  ...BASES.map((base): [string, SolidSpec] => [`lăng trụ ${JSON.stringify(base)}`, { k: 'prism', base, h: 3, shift: [0, 0] }]),
];

/** Khoảng cách nhỏ nhất trên màn, theo phần của bán kính bao: đỉnh-đỉnh và đỉnh-cạnh không chứa nó. */
function gaps(spec: SolidSpec, view: ViewState): { vv: number; ve: number } {
  const r = buildSolid(spec);
  assert.ok(r.ok);
  const { base } = initialState(r.solid, 'locked');
  const x = rightDir(view);
  const y = upDir(view);
  const at = new Map(base.points.map((p) => [p.name, { x: dot(sub(p.pos, base.center), x) / base.radius, y: dot(sub(p.pos, base.center), y) / base.radius }]));
  let vv = Infinity;
  let ve = Infinity;
  for (const [n, p] of at) {
    for (const [m, q] of at) if (n < m) vv = Math.min(vv, Math.hypot(p.x - q.x, p.y - q.y));
    for (const [a, b] of r.solid.edges) if (a !== n && b !== n) ve = Math.min(ve, nearestOnSegment(at.get(a!)!, at.get(b!)!, p.x, p.y).d);
  }
  return { vv, ve };
}

test('góc mở đầu: không hai đỉnh chồng nhau, không đỉnh nằm đè cạnh, mọi mẫu và kiểu đáy', () => {
  const bad = SPECS.flatMap(([name, spec]) => {
    const r = buildSolid(spec);
    assert.ok(r.ok, name);
    const g = gaps(spec, homeView(initialState(r.solid, 'locked')));
    return g.vv >= 0.14 && g.ve >= 0.08 ? [] : [`${name}: đỉnh-đỉnh ${g.vv.toFixed(3)}, đỉnh-cạnh ${g.ve.toFixed(3)}`];
  });
  assert.deepEqual(bad, []);
});

test('hình không bị chồng thì giữ nguyên góc mở đầu cũ', () => {
  const r = buildSolid(specOfTemplate('prism_tri_right', { ab: 3, ac: 4, h: 5 })!);
  assert.ok(r.ok);
  const v = homeView(initialState(r.solid, 'locked'));
  assert.deepEqual([v.yaw, v.pitch], [DEFAULT_VIEW.yaw, DEFAULT_VIEW.pitch]);
});
