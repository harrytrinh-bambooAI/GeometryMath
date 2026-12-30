import assert from 'node:assert/strict';
import { test } from 'node:test';
import { inner, placed, sizeOfBody } from './fixtures/randomSolids.ts';
import { worlds, type World } from './fixtures/randomShapes.ts';
import { add, dist, dot, polygonArea, scale, signedDist, type Vec3 } from './geometry.ts';
import { measureParts } from './partMeasure.ts';
import { sectionOf } from './quadric.ts';
import { sectionInfo } from './sectionArea.ts';
import { measureBody } from './solidMeasure.ts';
import { buildSolid, setParam, type BuiltSolid, type NGon, type SolidSpec, type Surface } from './solids.ts';
import { splitSurface } from './split.ts';
import { generatorAt } from './surfaceCurves.ts';
import { pointOnSurface, uvOf, vMax } from './surfacePoint.ts';
import { tangentPlaneAt } from './tangentAt.ts';

const built = (spec: SolidSpec): BuiltSolid => {
  const r = buildSolid(spec);
  assert.ok(r.ok, r.ok ? '' : r.message);
  return r.solid;
};
const near = (a: number, b: number, tol = 1e-9) => assert.ok(Math.abs(a - b) <= tol * Math.max(1, Math.abs(b)), `${a} != ${b}`);
const rnd = (w: World) => Math.abs(w.dir()[0]);

test('số tính tay: chóp cụt vuông 4 và 2 cao 3; nón cụt 3, 1, cao 4', () => {
  const p = built({ k: 'pyramidFrustum', base: { k: 'square', a: 4 }, h: 3, ratio: 0.5, foot: 'center' });
  near(measureBody(p)!.volume!, 28);
  near(measureBody(p)!.baseArea!, 16);
  near(measureBody(p)!.lateralArea!, 4 * 3 * Math.hypot(3, 1));
  assert.deepEqual(p.points.find((q) => q.name === 'C′')!.pos, [3, 3, 3]);
  const c = measureBody(built({ k: 'coneFrustum', r: 3, r2: 1, h: 4 }))!;
  near(c.volume!, (Math.PI * 4 * 13) / 3);
  near(c.lateralArea!, Math.PI * 4 * Math.hypot(2, 4));
  near(c.totalArea!, c.lateralArea! + 10 * Math.PI);
});

test('khối cụt khớp công thức sách: V = h/3·(B + √(BB′) + B′); đổi tham số; kích thước vô lí bị từ chối', () => {
  worlds(91, (w, i) => {
    const h = w.s * (0.3 + rnd(w));
    const k = 0.1 + 0.8 * rnd(w);
    const spec: SolidSpec = {
      k: 'pyramidFrustum',
      base: { k: 'ngon', n: (3 + (i % 6)) as NGon, a: w.s * (0.4 + rnd(w)) },
      h,
      ratio: k,
      foot: [w.dir()[1] * w.s, w.dir()[2] * w.s],
    };
    const body = placed(w, spec);
    const size = sizeOfBody(body);
    const B = polygonArea(body.faces[0]!.map((n) => body.points.find((p) => p.name === n)!.pos));
    const want = (h / 3) * (B + B * k + B * k * k);
    assert.ok(Math.abs(measureBody(body)!.volume! - want) <= 1e-9 * size ** 3);
    const parts = measureParts({ ...body, surfaces: [] }, inner(w, body));
    if (parts.ok) assert.ok(Math.abs(parts.v.parts[0].volume + parts.v.parts[1].volume - want) <= 1e-9 * size ** 3);

    const [r, r2] = [w.s * (0.5 + rnd(w)), w.s * (0.05 + 0.4 * rnd(w))];
    const c = measureBody(built({ k: 'coneFrustum', r, r2, h }))!;
    w.zero(c.volume! - ((Math.PI * h) / 3) * (r * r + r * r2 + r2 * r2), 'nón cụt', 3);
    w.zero(c.lateralArea! - Math.PI * (r + r2) * Math.hypot(r - r2, h), 'xung quanh', 2);
  });
  assert.equal(buildSolid({ k: 'coneFrustum', r: 2, r2: 2, h: 1 }).ok, false);
  assert.equal(buildSolid({ k: 'pyramidFrustum', base: { k: 'square', a: 1 }, h: 1, ratio: 1, foot: 'center' }).ok, false);
  const s = setParam({ k: 'pyramidFrustum', base: { k: 'square', a: 2 }, h: 1, ratio: 0.5, foot: 'center' }, 'a', 6);
  assert.deepEqual(s, { k: 'pyramidFrustum', base: { k: 'square', a: 6 }, h: 1, ratio: 0.5, foot: 'center' });
  assert.deepEqual(setParam({ k: 'coneFrustum', r: 3, r2: 1, h: 4 }, 'r2', 2), { k: 'coneFrustum', r: 3, r2: 2, h: 4 });
});

test('lăng trụ xiên, chóp xiên: thể tích chỉ phụ thuộc đáy và chiều cao', () => {
  worlds(92, (w) => {
    const [a, h] = [w.s * (0.4 + rnd(w)), w.s * (0.3 + rnd(w))];
    const shift: [number, number] = [w.dir()[1] * w.s, w.dir()[2] * w.s];
    const prism = measureBody(built({ k: 'prism', base: { k: 'square', a }, h, shift }))!;
    w.zero(prism.volume! - a * a * h, 'lăng trụ xiên', 3);
    w.zero(measureBody(built({ k: 'pyramid', base: { k: 'square', a }, h, foot: shift }))!.volume! - (a * a * h) / 3, 'chóp xiên', 3);
  });
});

/** Nón cụt đặt nghiêng bất kì. */
function frustum(w: World): Surface & { topRadius: number; h: number; axisDir: Vec3 } {
  const radius = w.s * (0.4 + rnd(w));
  const topRadius = radius * (0.1 + 0.8 * rnd(w));
  const h = w.s * (0.4 + rnd(w));
  const center = w.point();
  const axisDir = w.dir();
  const apex = add(center, scale(axisDir, (h * radius) / (radius - topRadius)));
  return { kind: 'cone', center, radius, axis: axisDir, apex, height: h, topRadius, h, axisDir };
}

test('nón cụt: điểm, đường sinh, tiếp diện, thiết diện, tách đều dừng ở đáy trên', () => {
  worlds(93, (w) => {
    const s = frustum(w);
    const size = s.radius + s.h;
    assert.equal(vMax(s), 3);
    const along = (q: Vec3) => dot([q[0] - s.center[0], q[1] - s.center[1], q[2] - s.center[2]], s.axisDir);
    const p = pointOnSurface(s, [rnd(w), 1 + 0.9 * rnd(w)]);
    w.near(pointOnSurface(s, uvOf(s, p)), p, 'đọc lại');
    const g = generatorAt(s, p);
    assert.ok(g.ok);
    w.zero(dist(g.v.a, g.v.b) - Math.hypot(s.radius - s.topRadius, s.h), 'đường sinh cụt');
    const t = tangentPlaneAt(s, p);
    assert.ok(t.ok);
    for (let i = 0; i <= 24; i++) {
      for (let j = 0; j <= 12; j++) assert.ok(signedDist(t.v.plane, pointOnSurface(s, [i / 24, j / 4])) <= 1e-9 * size);
    }
    const n = w.dir();
    const q = add(s.center, add(scale(s.axisDir, s.h * (0.2 + 0.6 * rnd(w))), scale(w.dir(), 0.2 * s.topRadius)));
    const pl = { n, d: dot(n, q) };
    const section = sectionOf(pl, s);
    assert.ok(section.kind !== 'none' && section.kind !== 'tangent');
    for (const x of section.points) assert.ok(along(x) >= -1e-8 * size && along(x) <= s.h + 1e-8 * size);
    const split = splitSurface(s, pl);
    assert.ok(split.ok);
    const parts = measureParts({ points: [], faces: [], surfaces: [s] }, pl);
    assert.ok(parts.ok);
    const whole = (Math.PI * s.h * (s.radius ** 2 + s.radius * s.topRadius + s.topRadius ** 2)) / 3;
    assert.ok(Math.abs(parts.v.parts[0].volume + parts.v.parts[1].volume - whole) <= 1e-9 * size ** 3);
  });
});

test('thiết diện nón cụt: số tính tay', () => {
  const s = built({ k: 'coneFrustum', r: 3, r2: 1, h: 4 }).surfaces[0]!;
  const axis = sectionInfo({ n: [1, 0, 0], d: 0 }, s);
  assert.ok(axis.ok);
  assert.equal(axis.v.kind, 'trapezoid');
  near(axis.v.area, 16);
  const mid = sectionInfo({ n: [0, 0, 1], d: 2 }, s);
  assert.ok(mid.ok);
  near(mid.v.area, 4 * Math.PI);
});
