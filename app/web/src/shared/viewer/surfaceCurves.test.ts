import assert from 'node:assert/strict';
import { test } from 'node:test';
import { randomSurface } from './fixtures/randomSurfaces.ts';
import { worlds } from './fixtures/randomShapes.ts';
import { add, cross, dist, dot, norm, scale, sub, unit, type Vec3 } from './geometry.ts';
import { circleAt } from './quadric.ts';
import { pointOnSurface } from './surfacePoint.ts';
import { circleArc, generatorAt, greatArc, greatCircle, parallelAt } from './surfaceCurves.ts';
import type { Surface } from './solids.ts';

const cone: Surface = { kind: 'cone', center: [0, 0, 0], radius: 3, axis: [0, 0, 1], apex: [0, 0, 4] };
const cyl: Surface = { kind: 'cylinder', center: [0, 0, 0], radius: 3, axis: [0, 0, 1], height: 4 };
const ball: Surface = { kind: 'sphere', center: [0, 0, 0], radius: 3 };
const must = <T>(r: { ok: true; v: T } | { ok: false; why: string }): T => {
  assert.ok(r.ok, r.ok ? '' : r.why);
  return r.v;
};
const why = (r: { ok: boolean; why?: string }) => (r.ok ? 'ok' : r.why);

test('số tính tay: đường sinh, đường tròn song song đáy, cung trên đường tròn lớn', () => {
  const g = must(generatorAt(cone, [1.5, 0, 2]));
  assert.ok(Math.abs(dist(g.a, g.b) - 5) < 1e-9);
  const c = must(parallelAt(cone, [1.5, 0, 2]));
  assert.ok(Math.abs(c.radius - 1.5) < 1e-9 && dist(c.center, [0, 0, 2]) < 1e-9);
  const arc = must(greatArc(ball, [3, 0, 0], [0, 3, 0]));
  assert.ok(Math.abs(arc.length - 1.5 * Math.PI) < 1e-9 && Math.abs(arc.angle - 90) < 1e-9);
  // cung vĩ tuyến 60°: r = R/2, hai điểm cách nhau 180° kinh độ
  const lat = must(parallelAt(ball, [1.5, 0, 1.5 * Math.sqrt(3)]));
  assert.ok(Math.abs(lat.radius - 1.5) < 1e-9);
  const half = must(circleArc(lat, [1.5, 0, 1.5 * Math.sqrt(3)], [-1.5, 0, 1.5 * Math.sqrt(3)]));
  assert.ok(Math.abs(half.length - 1.5 * Math.PI) < 1e-9);
});

test('đường sinh qua điểm, nằm trọn trên mặt', () => {
  for (const kind of ['cone', 'cylinder'] as const) {
    worlds(21, (w) => {
      const s = randomSurface(w, kind);
      const p = pointOnSurface(s, [Math.abs(w.dir()[0]), 1.05 + 0.9 * Math.abs(w.dir()[1])]);
      const g = must(generatorAt(s, p));
      const d = sub(g.b, g.a);
      w.zero(norm(cross(sub(p, g.a), unit(d))), 'điểm trên đường sinh');
      w.zero(dist(g.a, g.b) - (kind === 'cone' ? Math.hypot(s.radius, s.h) : s.h), 'dài đường sinh');
    });
  }
});

test('đường tròn song song đáy qua điểm; đường tròn lớn qua hai điểm; cung ngắn', () => {
  for (const kind of ['cone', 'cylinder', 'sphere'] as const) {
    worlds(22, (w) => {
      const s = randomSurface(w, kind);
      const [lo, span] = kind === 'sphere' ? [0.05, 0.9] : [1.05, 0.9];
      const p = pointOnSurface(s, [Math.abs(w.dir()[0]), lo + span * Math.abs(w.dir()[1])]);
      const c = must(parallelAt(s, p));
      w.zero(dist(p, c.center) - c.radius, 'đường tròn qua điểm');
      w.zero(dot(sub(p, c.center), c.normal), 'trong mặt của đường tròn');
    });
  }
  worlds(23, (w) => {
    const s = randomSurface(w, 'sphere');
    const a = add(s.center, scale(w.dir(), s.radius));
    const b = add(s.center, scale(w.dir(), s.radius));
    if (norm(cross(sub(a, s.center), sub(b, s.center))) < 1e-3 * s.radius ** 2) return;
    const c = must(greatCircle(s, a, b));
    w.near(c.center, s.center, 'tâm');
    w.zero(c.radius - s.radius, 'bán kính');
    w.zero(dot(sub(a, s.center), c.normal), 'qua A');
    w.zero(dot(sub(b, s.center), c.normal), 'qua B');
    const arc = must(greatArc(s, a, b));
    w.near(arc.at(0), a, 'đầu cung');
    w.near(arc.at(1), b, 'cuối cung');
    // độ dài cung khớp tổng dây cung, và không quá nửa đường tròn
    let sum = 0;
    for (let i = 0; i < 2000; i++) sum += dist(arc.at(i / 2000), arc.at((i + 1) / 2000));
    assert.ok(Math.abs(sum - arc.length) <= 1e-6 * s.radius);
    assert.ok(arc.length <= Math.PI * s.radius * (1 + 1e-12));
    const on = circleAt(c.center, c.radius, c.normal);
    assert.ok(Math.abs(must(circleArc(c, on(0.1), on(0.35))).length - (Math.PI / 2) * c.radius) <= 1e-9 * w.s);
  });
});

test('suy biến trả mã, không NaN', () => {
  assert.equal(why(generatorAt(ball, [3, 0, 0])), 'no-generator');
  assert.equal(why(generatorAt(cone, [0, 0, 4])), 'apex');
  assert.equal(why(generatorAt(cone, [1, 0, 0])), 'on-base');
  assert.equal(why(generatorAt(cyl, [1, 0, 0])), 'on-base');
  assert.equal(why(generatorAt(cyl, [9, 0, 0])), 'off-surface');
  assert.equal(why(parallelAt(cone, [0, 0, 4])), 'one-point');
  assert.equal(why(parallelAt(ball, [0, 0, 3])), 'one-point');
  assert.equal(why(greatCircle(ball, [3, 0, 0], [-3, 0, 0])), 'not-unique');
  assert.equal(why(greatCircle(ball, [3, 0, 0], [3, 0, 0])), 'same');
  assert.equal(why(greatCircle(ball, [1, 0, 0], [0, 3, 0])), 'off-surface');
  assert.equal(why(greatCircle(cyl, [3, 0, 0], [0, 3, 0])), 'sphere-only');
});

test('kéo một đầu cung 500 bước: cung đổi liên tục', () => {
  const a: Vec3 = [3, 0, 0];
  let last = 0;
  for (let i = 1; i <= 500; i++) {
    const t = (i / 500) * 3;
    const arc = must(greatArc(ball, a, [3 * Math.cos(t), 3 * Math.sin(t) * 0.6, 3 * Math.sin(t) * 0.8]));
    assert.ok(Math.abs(arc.length - last) < 0.05);
    last = arc.length;
  }
});
