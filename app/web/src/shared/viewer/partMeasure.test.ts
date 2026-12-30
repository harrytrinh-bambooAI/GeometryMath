import assert from 'node:assert/strict';
import { test } from 'node:test';
import { inner, placed, randomSpec, sizeOfBody } from './fixtures/randomSolids.ts';
import { randomSurface, KINDS } from './fixtures/randomSurfaces.ts';
import { worlds } from './fixtures/randomShapes.ts';
import { add, dot, scale, unit, type Plane, type Vec3 } from './geometry.ts';
import { frameOf, turn } from './quadric.ts';
import { asFraction, measureParts, type PartsMeasure } from './partMeasure.ts';
import { measureBody } from './solidMeasure.ts';
import { buildSolid, type BuiltSolid, type SolidSpec, type Surface } from './solids.ts';

const must = <T>(r: { ok: true; v: T } | { ok: false; why: string }): T => {
  assert.ok(r.ok, r.ok ? '' : r.why);
  return r.v;
};
const why = (r: { ok: boolean; why?: string }) => (r.ok ? 'ok' : r.why);
const built = (spec: SolidSpec): BuiltSolid => {
  const r = buildSolid(spec);
  assert.ok(r.ok);
  return r.solid;
};
const near = (a: number, b: number, what = '') => assert.ok(Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(b)), `${what}: ${a} != ${b}`);
const z = (h: number): Plane => ({ n: [0, 0, 1], d: h });

test('số tính tay: chóp cắt ở giữa chiều cao chia 1 : 7; cầu, trụ, nón', () => {
  const pyramid = must(measureParts(built({ k: 'pyramid', base: { k: 'square', a: 2 }, h: 3, foot: 'center' }), z(1.5)));
  near(pyramid.parts[0].volume, 3.5);
  near(pyramid.parts[1].volume, 0.5);
  assert.equal(pyramid.ratioText, '7/1');
  near(pyramid.cutArea, 1);
  near(pyramid.parts[1].totalArea, 1 + 4 * 0.5 * 1 * Math.hypot(1.5, 0.5));

  const ball = must(measureParts(built({ k: 'sphere', r: 3 }), z(1)));
  near(ball.parts[1].volume, (Math.PI * 4 * 7) / 3, 'chỏm');
  near(ball.parts[1].lateralArea!, 2 * Math.PI * 3 * 2, 'đới');
  assert.equal(ball.ratioText, '20/7');

  const cyl = must(measureParts(built({ k: 'cylinder', r: 3, h: 4 }), { n: [1, 0, 0], d: 0 }));
  near(cyl.parts[0].volume, 18 * Math.PI);
  near(cyl.parts[0].lateralArea!, 12 * Math.PI);
  near(cyl.parts[0].totalArea, 12 * Math.PI + 9 * Math.PI + 24);
  assert.equal(cyl.ratioText, '1/1');

  const cone = must(measureParts(built({ k: 'cone', r: 3, h: 4 }), z(2)));
  near(cone.parts[1].volume, (Math.PI * 1.5 ** 2 * 2) / 3);
  near(cone.parts[1].lateralArea!, Math.PI * 1.5 * 2.5);
  near(cone.parts[0].lateralArea!, Math.PI * 3 * 5 - Math.PI * 1.5 * 2.5);
  assert.equal(cone.ratioText, '7/1');
});

test('phân số: viết gọn khi được, không thì thập phân', () => {
  assert.equal(asFraction(1 / 7), '1/7');
  assert.equal(asFraction(3), '3/1');
  assert.equal(asFraction(22 / 9), '22/9');
  assert.equal(asFraction(Math.PI), '3,14');
});

test('đa diện: tổng hai phần bằng cả khối', () => {
  let done = 0;
  worlds(81, (w, i) => {
    const body = placed(w, randomSpec(w, i));
    const r = measureParts({ ...body, surfaces: [] }, inner(w, body));
    if (!r.ok) return;
    done++;
    const whole = measureBody(body)!;
    const size = sizeOfBody(body);
    const [a, b] = r.v.parts;
    assert.ok(a.volume > 0 && b.volume > 0 && Math.abs(a.volume + b.volume - whole.volume!) <= 1e-9 * size ** 3);
    assert.ok(Math.abs(a.totalArea + b.totalArea - 2 * r.v.cutArea - whole.totalArea!) <= 1e-9 * size ** 2);
  });
  assert.ok(done > 290, `${done}`);
});

const asSolid = (s: Surface) => ({ points: [], edges: [], faces: [], surfaces: [s] });

/** Diện tích mặt xung quanh phần n·x ≤ d, cộng từng đường sinh (chỉ nón, trụ). */
function strips(s: Surface & { h: number }, pl: Plane, steps: number): number {
  const f = frameOf(s);
  const n = turn(f, pl.n);
  const d = pl.d - dot(pl.n, s.center);
  const cone = s.kind === 'cone';
  const slant = cone ? Math.hypot(s.radius, s.h) : s.h;
  let sum = 0;
  for (let i = 0; i < steps; i++) {
    const a = (2 * Math.PI * (i + 0.5)) / steps;
    const s0 = n[0] * s.radius * Math.cos(a) + n[1] * s.radius * Math.sin(a) - d;
    const s1 = (cone ? 0 : s0 + d) + n[2] * s.h - d;
    // đoạn [t0, t1] của đường sinh (0 ở đáy) nằm phía dưới
    let [t0, t1] = [0, 1];
    if (s0 > 0 && s1 > 0) t1 = 0;
    else if (s0 > 0) t0 = s0 / (s0 - s1);
    else if (s1 > 0) t1 = s0 / (s0 - s1);
    const share = cone ? t1 - t0 - (t1 * t1 - t0 * t0) / 2 : t1 - t0;
    sum += ((2 * Math.PI * s.radius) / steps) * slant * share;
  }
  return sum;
}

test('mặt cong: tổng hai phần bằng cả khối; mặt xung quanh khớp cộng từng đường sinh', () => {
  for (const kind of KINDS) {
    let done = 0;
    worlds(82, (w, i) => {
      const s = randomSurface(w, kind);
      let n: Vec3 = w.dir();
      if (i % 7 === 0) n = s.axisDir;
      if (i % 7 === 1) n = unit(add(s.axisDir, scale(w.dir(), 1e-7)));
      const p = add(s.center, add(scale(s.axisDir, kind === 'sphere' ? 0 : s.h * (0.1 + 0.6 * Math.abs(w.dir()[0]))), scale(w.dir(), 0.3 * s.radius)));
      const pl = { n, d: dot(n, p) };
      const r = measureParts(asSolid(s), pl);
      if (!r.ok) return;
      done++;
      const whole = measureBody(asSolid(s))!;
      const size = s.radius + s.h;
      const v: PartsMeasure = r.v;
      const [a, b] = v.parts;
      assert.ok(a.volume >= 0 && b.volume >= 0);
      assert.ok(Math.abs(a.volume + b.volume - whole.volume!) <= 1e-9 * size ** 3, `${kind} ${i}: ${a.volume + b.volume} != ${whole.volume}`);
      assert.ok(Math.abs(a.totalArea + b.totalArea - 2 * v.cutArea - whole.totalArea!) <= 1e-7 * size ** 2, `${kind} ${i} diện tích`);
      if (kind !== 'sphere' && i % 5 === 0) {
        assert.ok(Math.abs(a.lateralArea! - strips(s, pl, 20000)) <= 1e-5 * size ** 2, `${kind} ${i}: ${a.lateralArea} != ${strips(s, pl, 20000)}`);
      }
    });
    assert.ok(done > 250, `${kind}: ${done}`);
  }
});

test('chạm hoặc không cắt trả mã', () => {
  assert.equal(why(measureParts(built({ k: 'sphere', r: 3 }), z(3))), 'one-point');
  assert.equal(why(measureParts(built({ k: 'sphere', r: 3 }), z(5))), 'no-section');
  assert.equal(why(measureParts(built({ k: 'cylinder', r: 3, h: 4 }), z(4))), 'on-face');
  assert.equal(why(measureParts(built({ k: 'cylinder', r: 3, h: 4 }), { n: [1, 0, 0], d: 3 })), 'touch-line');
});
