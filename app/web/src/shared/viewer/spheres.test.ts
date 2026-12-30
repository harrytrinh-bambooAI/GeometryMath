import assert from 'node:assert/strict';
import { test } from 'node:test';
import { type Built } from './construct.ts';
import { circumSphere, inSphere, sphereAt, sphereThrough4 } from './spheres.ts';
import { add, cross, dist, dot, polygonPlane, scale, signedDist, sub, unit, type Vec3 } from './geometry.ts';
import { buildSolid, type SolidSpec } from './solids.ts';
import { worlds, type World } from './fixtures/randomShapes.ts';

const val = <T>(r: Built<T>): T => {
  assert.ok(r.ok, r.ok ? '' : r.why);
  return r.v;
};
const why = <T>(r: Built<T>) => (r.ok ? 'ok' : r.why);
const near = (x: number, y: number) => assert.ok(Math.abs(x - y) <= 1e-12, `${x} khác ${y}`);
const [A, B, C, D, S]: [Vec3, Vec3, Vec3, Vec3, Vec3] = [[0, 0, 0], [1, 0, 0], [1, 1, 0], [0, 1, 0], [0, 0, 1]];
const pyramid = [[A, B, C, D], [S, A, B], [S, B, C], [S, C, D], [S, D, A]];
const tetraFaces = (p: Vec3[]) => [[p[0]!, p[1]!, p[2]!], [p[0]!, p[1]!, p[3]!], [p[0]!, p[2]!, p[3]!], [p[1]!, p[2]!, p[3]!]];

/** Bốn điểm không gần đồng phẳng. */
function tetra(w: World): Vec3[] {
  for (;;) {
    const [a, b, c] = w.triangle();
    const d = w.point();
    const n = unit(cross(sub(b, a), sub(c, a)));
    if (Math.abs(dot(sub(d, a), n)) > 0.3 * w.s) return [a, b, c, d];
  }
}
/** Lăng trụ đứng đáy nội tiếp đường tròn bán kính R, đặt lệch và xoay ngẫu nhiên. */
function prism(w: World, angles: number[], R: number, h: number) {
  const o = w.point();
  const k = w.dir();
  const u = unit(cross(k, w.dir()));
  const v = cross(k, u);
  const base = angles.map((a) => add(o, add(scale(u, R * Math.cos(a)), scale(v, R * Math.sin(a)))));
  const top = base.map((p) => add(p, scale(k, h)));
  const faces = [base, top, ...base.map((p, i) => [p, base[(i + 1) % base.length]!, top[(i + 1) % base.length]!, top[i]!])];
  return { centre: add(o, scale(k, h / 2)), points: [...base, ...top], faces };
}

test('tính tay HKG-01: tâm (½; ½; ½), R = √3/2; r = 1/(2 + √2)', () => {
  const out = val(circumSphere([A, B, C, D, S]));
  assert.ok(dist(out.center, [0.5, 0.5, 0.5]) < 1e-12);
  near(out.radius, Math.sqrt(3) / 2);
  const inner = val(inSphere(pyramid));
  near(inner.radius, 1 / (2 + Math.SQRT2));
  assert.equal(inner.kind, 'sphere');
  near(val(sphereThrough4(S, A, B, D)).radius, Math.sqrt(3) / 2);
});

test('mặt cầu qua bốn điểm cách đều; nội tiếp tứ diện cách đều bốn mặt và nằm trong', () => {
  worlds(51, (w) => {
    const p = tetra(w);
    const out = val(sphereThrough4(p[0]!, p[1]!, p[2]!, p[3]!));
    for (const x of p) w.zero(dist(out.center, x) - out.radius, 'đỉnh trên cầu');
    const inner = val(inSphere(tetraFaces(p)));
    for (const [i, f] of tetraFaces(p).entries()) {
      const pl = polygonPlane(f)!;
      const opposite = p[3 - i]!;
      w.zero(Math.abs(signedDist(pl, inner.center)) - inner.radius, 'tiếp xúc mặt');
      assert.ok(signedDist(pl, inner.center) * signedDist(pl, opposite) > 0, 'tâm ở trong');
    }
  });
});

test('lăng trụ đáy nội tiếp được có cầu ngoại tiếp ở giữa trục; hình hộp chữ nhật bán kính nửa đường chéo', () => {
  worlds(52, (w, i) => {
    const n = 3 + (i % 5);
    const angles = Array.from({ length: n }, (_, k) => (2 * Math.PI * (k + 0.4 * Math.abs(Math.sin(i + k)))) / n);
    const h = w.s * (0.5 + (i % 7) / 7);
    const solid = prism(w, angles, w.s, h);
    const out = val(circumSphere(solid.points));
    w.near(out.center, solid.centre, 'tâm giữa trục');
    w.zero(out.radius - Math.hypot(w.s, h / 2), 'bán kính');
  });
});

test('lăng trụ đều cao bằng đường kính đường tròn nội tiếp đáy có cầu nội tiếp', () => {
  worlds(53, (w, i) => {
    const n = 3 + (i % 5);
    const angles = Array.from({ length: n }, (_, k) => (2 * Math.PI * k) / n);
    const r = w.s * Math.cos(Math.PI / n);
    const solid = prism(w, angles, w.s, 2 * r);
    const inner = val(inSphere(solid.faces));
    w.near(inner.center, solid.centre, 'tâm');
    w.zero(inner.radius - r, 'bán kính');
  });
});

test('khối của bộ xem: chóp đều và lập phương', () => {
  const faces = (spec: SolidSpec) => {
    const r = buildSolid(spec);
    assert.ok(r.ok);
    const at = new Map(r.solid.points.map((p) => [p.name, p.pos]));
    return { pts: [...new Set(r.solid.faces.flat())].map((n) => at.get(n)!), faces: r.solid.faces.map((f) => f.map((n) => at.get(n)!)) };
  };
  const cube = faces({ k: 'cube', a: 2 } as SolidSpec);
  near(val(circumSphere(cube.pts)).radius, Math.sqrt(3));
  near(val(inSphere(cube.faces)).radius, 1);
});

test('tâm + bán kính, tâm + một điểm, tâm + tiếp xúc mặt', () => {
  assert.deepEqual(val(sphereAt(A, { r: 2 })), { kind: 'sphere', center: A, radius: 2 });
  near(val(sphereAt(A, { through: [1, 2, 2] })).radius, 3);
  const t = val(sphereAt([1, 1, 5], { tangent: { n: [0, 0, 1], d: 2 } }));
  near(t.radius, 3);
  assert.deepEqual(t.touch, [1, 1, 2]);
  worlds(54, (w) => {
    const c = w.point();
    const pl = w.plane();
    if (Math.abs(signedDist(pl, c)) < 0.05 * w.s) return;
    const s = val(sphereAt(c, { tangent: pl }));
    w.zero(signedDist(pl, s.touch!), 'tiếp điểm trên mặt');
    w.zero(dist(s.touch!, c) - s.radius, 'tiếp điểm trên cầu');
    w.zero(Math.abs(signedDist(pl, c)) - s.radius, 'bán kính bằng khoảng cách');
    const p = w.point();
    w.zero(val(sphereAt(c, { through: p })).radius - dist(c, p), 'đi qua điểm');
  });
});

test('suy biến và khối không có cầu: có lí do', () => {
  assert.equal(why(sphereThrough4(A, B, C, D)), 'flat');
  assert.equal(why(sphereThrough4(A, B, [2, 0, 0], S)), 'flat');
  assert.equal(why(circumSphere([A, B, C])), 'flat');
  // chóp đáy không nội tiếp được: không có cầu ngoại tiếp
  assert.equal(why(circumSphere([A, B, [3, 2, 0], D, S])), 'not-cyclic');
  // lăng trụ tam giác đều quá cao: không có cầu nội tiếp
  const tall = [[A, B, [0.5, Math.sqrt(3) / 2, 0] as Vec3]];
  const base = tall[0]!;
  const top = base.map((p) => add(p, [0, 0, 5]));
  const faces = [base, top, ...base.map((p, i) => [p, base[(i + 1) % 3]!, top[(i + 1) % 3]!, top[i]!])];
  assert.equal(why(inSphere(faces)), 'no-insphere');
  assert.equal(why(inSphere([[A, B, C, D]])), 'flat');
  assert.equal(why(sphereAt(A, { r: 0 })), 'no-radius');
  assert.equal(why(sphereAt(A, { r: -1 })), 'no-radius');
  assert.equal(why(sphereAt(A, { through: A })), 'same');
  assert.equal(why(sphereAt(A, { tangent: { n: [0, 0, 1], d: 0 } })), 'in-plane');
});
