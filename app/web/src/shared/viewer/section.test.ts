import assert from 'node:assert/strict';
import { test } from 'node:test';
import { buildBase } from './base.ts';
import { dist, planeFrom3, polygonArea, signedDist, type Vec3 } from './geometry.ts';
import { planeShape } from './section.ts';
import { buildSolid, type SolidSpec } from './solids.ts';

function shape(spec: SolidSpec, ...names: string[]) {
  const r = buildSolid(spec);
  assert.ok(r.ok);
  const base = { ...buildBase(r.solid), surfaces: r.solid.surfaces };
  const through = names.map((n) => base.points.find((p) => p.name === n)!.pos);
  const [a, b, c] = through as [Vec3, Vec3, Vec3];
  return planeShape(planeFrom3(a, b, c)!, through, base);
}
const close = (a: number, b: number, tol = 1e-9) => assert.ok(Math.abs(a - b) <= tol, `${a} khác ${b}`);

test('nón r = 3, h = 4: mặt (SOM) là thiết diện qua trục, diện tích 12', () => {
  const s = shape({ k: 'cone', r: 3, h: 4 }, 'S', 'O', 'M');
  close(polygonArea(s.poly), 12);
  assert.deepEqual(s.traces, []);
});

test("trụ r = 3, h = 4: mặt (OMM') là hình chữ nhật, diện tích 24", () => {
  close(polygonArea(shape({ k: 'cylinder', r: 3, h: 4 }, 'O', 'M', 'M′').poly), 24);
});

test('lăng trụ: thiết diện qua ba đỉnh có giao tuyến trên các mặt', () => {
  const s = shape({ k: 'prism', base: { k: 'square', a: 1 }, h: 1, shift: [0, 0] }, 'A', 'C', 'B′');
  close(polygonArea(s.poly), Math.sqrt(3) / 2);
  assert.deepEqual(s.traces.map((t) => t.on).sort(), ['ABB′A′', 'ABCD', 'BCC′B′']);
});

test('lập phương ngoại tiếp cầu: vẽ cả đa giác của hộp lẫn đường tròn lớn của cầu', () => {
  const s = shape({ k: 'sphereCube', a: 2 }, 'A', 'C', 'C′');
  close(polygonArea(s.poly), 4 * Math.SQRT2);
  const curve = s.traces.filter((t) => t.on.startsWith('b:s:0'));
  assert.ok(curve.length > 30);
  assert.equal(new Set(s.traces.map((t) => t.on)).size, s.traces.length);
  for (const t of curve) close(dist(t.a, [1, 1, 1]), Math.sqrt(3), 1e-9);
});

test('mặt phẳng chỉ chạm hoặc không cắt mặt cong: miếng chữ nhật chứa ba điểm', () => {
  const r = buildSolid({ k: 'sphere', r: 1 });
  assert.ok(r.ok);
  const base = { ...buildBase(r.solid), surfaces: r.solid.surfaces };
  for (const z of [1, 5]) {
    const through: Vec3[] = [[0, 0, z], [1, 0, z], [0, 2, z]];
    const plane = planeFrom3(through[0]!, through[1]!, through[2]!)!;
    const s = planeShape(plane, through, base);
    assert.equal(s.poly.length, 4);
    assert.ok(polygonArea(s.poly) >= 2);
    for (const p of s.poly) close(signedDist(plane, p), 0);
    assert.deepEqual(s.traces, []);
  }
});
