import assert from 'node:assert/strict';
import { test } from 'node:test';
import { randomSurface } from './fixtures/randomSurfaces.ts';
import { worlds } from './fixtures/randomShapes.ts';
import { add, cross, dist, distPointLine, dot, norm, scale, signedDist, sub, unit, type Vec3 } from './geometry.ts';
import { circleAt } from './quadric.ts';
import { pointOnSurface, vMax } from './surfacePoint.ts';
import { tangentPlanesFromPoint, tangentPlanesThroughLine, tangentsFromPoint, type TangentPlane } from './tangentFrom.ts';
import type { Surface } from './solids.ts';

const cone: Surface = { kind: 'cone', center: [0, 0, 0], radius: 3, axis: [0, 0, 1], apex: [0, 0, 4] };
const cyl: Surface = { kind: 'cylinder', center: [0, 0, 0], radius: 3, axis: [0, 0, 1], height: 4 };
const ball: Surface = { kind: 'sphere', center: [0, 0, 0], radius: 3 };
const must = <T>(r: { ok: true; v: T } | { ok: false; why: string }): T => {
  assert.ok(r.ok, r.ok ? '' : r.why);
  return r.v;
};
const why = (r: { ok: boolean; why?: string }) => (r.ok ? 'ok' : r.why);

test('số tính tay: R = 3, OP = 5 cho tiếp tuyến dài 4, đường tròn tiếp điểm tâm cách O 1,8 bán kính 2,4', () => {
  const t = must(tangentsFromPoint(ball, [5, 0, 0]));
  assert.ok(Math.abs(t.length - 4) < 1e-9);
  assert.ok(dist(t.circle.center, [1.8, 0, 0]) < 1e-9 && Math.abs(t.circle.radius - 2.4) < 1e-9);
  // đường x = 5, y = 0 (song song Oz): hai tiếp diện chạm tại (1,8; ±2,4; 0)
  const two = must(tangentPlanesThroughLine(ball, { a: [5, 0, 0], b: [5, 0, 1] }));
  assert.equal(two.length, 2);
  for (const p of two) assert.ok(Math.abs(p.touch[0] - 1.8) < 1e-9 && Math.abs(Math.abs(p.touch[1]) - 2.4) < 1e-9);
  const cylPlanes = must(tangentPlanesFromPoint(cyl, [5, 0, 2]));
  for (const p of cylPlanes) assert.ok(Math.abs(p.touch[0] - 1.8) < 1e-9 && Math.abs(p.touch[2] - 2) < 1e-9);
});

test('mọi đoạn tiếp tuyến từ một điểm tới cầu bằng nhau và vuông góc bán kính', () => {
  worlds(41, (w) => {
    const s = randomSurface(w, 'sphere');
    const p = add(s.center, scale(w.dir(), s.radius * (1.05 + 3 * Math.abs(w.dir()[0]))));
    const t = must(tangentsFromPoint(s, p, w.point()));
    const length = Math.sqrt((dist(p, s.center) - s.radius) * (dist(p, s.center) + s.radius));
    w.zero(t.length - length, 'độ dài');
    const on = circleAt(t.circle.center, t.circle.radius, t.circle.normal);
    for (const q of [t.touch, on(0), on(0.2), on(0.55), on(0.8)]) {
      w.zero(dist(q, s.center) - s.radius, 'trên cầu');
      w.zero(dist(p, q) - length, 'bằng nhau');
      w.zero(dot(sub(q, s.center), sub(p, q)), 'vuông góc bán kính', 2);
    }
    w.near(t.line.a, p, 'từ điểm ngoài');
    w.near(t.line.b, t.touch, 'tới tiếp điểm');
    w.near(must(tangentsFromPoint(s, p, t.touch)).touch, t.touch, 'giữ tiếp điểm');
  });
});

function checkPlanes(w: { s: number; zero(x: number, what: string, power?: number): void }, s: Surface, planes: TangentPlane[], through: Vec3[]) {
  for (const t of planes) {
    for (const p of through) w.zero(signedDist(t.plane, p), 'chứa vật đã cho');
    w.zero(signedDist(t.plane, t.touch), 'qua tiếp điểm');
    for (let i = 0; i <= 24; i++) {
      for (let j = 0; j <= 8; j++) {
        const gap = signedDist(t.plane, pointOnSurface(s, [i / 24, (j / 8) * vMax(s)]));
        assert.ok(gap <= 1e-9 * w.s, `khối vượt tiếp diện ${gap}`);
      }
    }
    if (s.kind === 'sphere') w.zero(dist(t.touch, s.center) - s.radius, 'chạm cầu');
    else {
      w.zero(signedDist(t.plane, t.along!.a), 'chứa đường sinh');
      w.zero(signedDist(t.plane, t.along!.b), 'chứa đường sinh');
      w.zero(distPointLine(t.touch, t.along!.a, sub(t.along!.b, t.along!.a)), 'tiếp điểm trên đường sinh');
    }
  }
}

test('hai tiếp diện của cầu chứa một đường ngoài cầu', () => {
  worlds(42, (w) => {
    const s = randomSurface(w, 'sphere');
    const out = w.dir();
    const a = add(s.center, scale(out, s.radius * (1.05 + 2 * Math.abs(w.dir()[0]))));
    const b = add(a, scale(unit(cross(out, w.dir())), w.s));
    const planes = must(tangentPlanesThroughLine(s, { a, b }));
    assert.equal(planes.length, 2);
    checkPlanes(w, s, planes, [a, b]);
    // đường tiếp xúc cầu: đúng một mặt
    const t = add(s.center, scale(out, s.radius));
    const one = must(tangentPlanesThroughLine(s, { a: t, b: add(t, sub(b, a)) }));
    assert.equal(one.length, 1);
    checkPlanes(w, s, one, [t]);
  });
});

test('tiếp diện nón, trụ từ một điểm ngoài và chứa đường thẳng', () => {
  for (const kind of ['cone', 'cylinder'] as const) {
    let pairs = 0;
    worlds(43, (w) => {
      const s = randomSurface(w, kind);
      const p = add(s.center, scale(w.dir(), 3 * (s.radius + s.h)));
      const r = tangentPlanesFromPoint(s, p);
      if (r.ok) {
        pairs++;
        const q = kind === 'cone' ? s.apex! : add(p, s.axisDir);
        checkPlanes(w, s, r.v, [p, q]);
        // đường qua P và đỉnh (hoặc song song trục) cho lại đúng các mặt đó
        const again = must(tangentPlanesThroughLine(s, { a: p, b: q }));
        assert.equal(again.length, r.v.length);
      } else assert.equal(r.why, 'inside');
      // đường nằm trong tiếp diện, không qua đỉnh và không song song trục: đúng một mặt
      const on = pointOnSurface(s, [Math.abs(w.dir()[0]), 1.3]);
      const n = must(tangentPlanesFromPoint(s, add(on, scale(unit(cross(s.axisDir, sub(on, s.center))), w.s))));
      const near = n.reduce((x, y) => (Math.abs(signedDist(x.plane, on)) < Math.abs(signedDist(y.plane, on)) ? x : y));
      const dir = unit(cross(near.plane.n, add(s.axisDir, scale(w.dir(), 0.4))));
      const a = add(on, scale(unit(cross(near.plane.n, dir)), 0.2 * w.s));
      if (kind === 'cylinder' && Math.abs(dot(dir, s.axisDir)) > 0.999) return;
      if (kind === 'cone' && distPointLine(s.apex!, a, dir) < 1e-3 * w.s) return;
      const one = must(tangentPlanesThroughLine(s, { a, b: add(a, scale(dir, w.s)) }));
      assert.equal(one.length, 1);
      checkPlanes(w, s, one, [a]);
    });
    assert.ok(pairs > 150, `${kind}: chỉ ${pairs} hình có điểm ngoài`);
  }
});

test('suy biến trả mã', () => {
  assert.equal(why(tangentsFromPoint(ball, [1, 0, 0])), 'inside');
  assert.equal(why(tangentsFromPoint(ball, [0, 0, 0])), 'inside');
  assert.equal(why(tangentsFromPoint(ball, [3, 0, 0])), 'on-surface');
  assert.equal(why(tangentsFromPoint(cone, [9, 0, 0])), 'sphere-only');
  assert.equal(why(tangentPlanesFromPoint(cone, [0, 0, 4])), 'apex');
  assert.equal(why(tangentPlanesFromPoint(cyl, [1, 0, 9])), 'inside');
  assert.equal(why(tangentPlanesFromPoint(cone, [0.1, 0, 1])), 'inside');
  assert.equal(why(tangentPlanesFromPoint(cyl, [3, 0, 1])), 'on-surface');
  assert.equal(why(tangentPlanesFromPoint(ball, [9, 0, 0])), 'not-unique');
  assert.equal(why(tangentPlanesThroughLine(ball, { a: [0, 0, 1], b: [1, 0, 1] })), 'cuts');
  assert.equal(why(tangentPlanesThroughLine(cyl, { a: [1, 0, 0], b: [1, 0, 1] })), 'cuts');
  assert.equal(why(tangentPlanesThroughLine(cyl, { a: [5, 0, 0], b: [5, 1, 0] })), 'impossible');
  assert.equal(why(tangentPlanesThroughLine(cyl, { a: [1, 0, 0], b: [1, 1, 0] })), 'cuts');
  assert.equal(why(tangentPlanesThroughLine(cone, { a: [0, 0, 4], b: [0, 0, 0] })), 'cuts');
  assert.equal(why(tangentPlanesThroughLine(cone, { a: [0, 1, 4], b: [1, 1, 4] })), 'impossible');
  assert.equal(why(tangentPlanesThroughLine(cone, { a: [1, 0, 1], b: [1, 1, 1] })), 'cuts');
  assert.equal(why(tangentPlanesThroughLine(ball, { a: [9, 0, 0], b: [9, 0, 0] })), 'same');
  // đường sinh: đúng một tiếp diện
  assert.equal(must(tangentPlanesThroughLine(cone, { a: [0, 0, 4], b: [3, 0, 0] })).length, 1);
});

test('kéo điểm ngoài và đường 500 bước: tiếp điểm không nhảy giữa hai nghiệm', () => {
  const path = (i: number): Vec3 => {
    const t = (2 * Math.PI * i) / 500;
    return [(7 + Math.sin(3 * t)) * Math.cos(t), (7 + Math.sin(3 * t)) * Math.sin(t), 2.5 * Math.sin(2 * t)];
  };
  let near: Vec3 | undefined;
  for (let i = 0; i <= 500; i++) {
    const { touch } = must(tangentsFromPoint(ball, path(i), near));
    if (near) assert.ok(dist(touch, near) < 0.3, `cầu bước ${i}: ${dist(touch, near)}`);
    near = touch;
  }
  for (const s of [cyl, cone]) {
    let last: TangentPlane[] | undefined;
    for (let i = 0; i <= 500; i++) {
      const planes = must(tangentPlanesFromPoint(s, path(i)));
      assert.equal(planes.length, 2);
      if (last) planes.forEach((p, k) => assert.ok(dist(p.plane.n, last![k]!.plane.n) < 0.1, `${s.kind} bước ${i} mặt ${k}`));
      last = planes;
    }
  }
  let lines: TangentPlane[] | undefined;
  for (let i = 0; i <= 500; i++) {
    const a = path(i);
    const planes = must(tangentPlanesThroughLine(ball, { a, b: add(a, unit(cross(a, [0.3, 0.2, 1]))) }));
    if (lines) planes.forEach((p, k) => assert.ok(dist(p.touch, lines![k]!.touch) < 0.3, `đường bước ${i} mặt ${k}`));
    lines = planes;
  }
  assert.ok(norm(lines![0]!.plane.n) > 0.99);
});
