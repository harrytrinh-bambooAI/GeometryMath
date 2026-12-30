import assert from 'node:assert/strict';
import { test } from 'node:test';
import { type Built } from './construct.ts';
import { circleRuns, nearestOnCircle, polygonCircle, triangleCircle, type Circle } from './circles.ts';
import { add, cross, dist, distPointLine, dot, scale, sub, unit, type Vec3 } from './geometry.ts';
import { circleAt, isHiddenBySurfaces } from './quadric.ts';
import { isHidden, occludersOf } from './visibility.ts';
import { worlds, type World } from './fixtures/randomShapes.ts';

const val = <T>(r: Built<T>): T => {
  assert.ok(r.ok, r.ok ? '' : r.why);
  return r.v;
};
const why = <T>(r: Built<T>) => (r.ok ? 'ok' : r.why);
const close = (p: Vec3, q: Vec3) => assert.ok(dist(p, q) <= 1e-12, `${p} khác ${q}`);
const A: Vec3 = [0, 0, 0];
const B: Vec3 = [4, 0, 0];
const C: Vec3 = [0, 3, 0];

/** Đa giác trong một mặt phẳng ngẫu nhiên, đỉnh ở các góc `angles`, cách tâm `radius(k)`. */
function ring(w: World, angles: number[], radius: (k: number) => number) {
  const o = w.point();
  const u = w.dir();
  const v = unit(cross(u, w.dir()));
  const poly = angles.map((a, k) => add(o, add(scale(u, radius(k) * Math.cos(a)), scale(v, radius(k) * Math.sin(a)))));
  return { o, poly };
}

test('tính tay: tam giác 3-4-5 và hình vuông cạnh 2', () => {
  const circum = val(triangleCircle(A, B, C, 'circum'));
  close(circum.center, [2, 1.5, 0]);
  assert.equal(circum.radius, 2.5);
  close(circum.normal, [0, 0, 1]);
  const inner = val(triangleCircle(A, B, C, 'in'));
  close(inner.center, [1, 1, 0]);
  assert.ok(Math.abs(inner.radius - 1) < 1e-12);
  const square: Vec3[] = [[0, 0, 0], [2, 0, 0], [2, 2, 0], [0, 2, 0]];
  close(val(polygonCircle(square, 'circum')).center, [1, 1, 0]);
  assert.ok(Math.abs(val(polygonCircle(square, 'circum')).radius - Math.SQRT2) < 1e-12);
  assert.ok(Math.abs(val(polygonCircle(square, 'in')).radius - 1) < 1e-12);
});

test('tam giác: ngoại tiếp qua ba đỉnh; nội tiếp tiếp xúc ba cạnh', () => {
  worlds(31, (w) => {
    const [a, b, c] = w.triangle();
    const out = val(triangleCircle(a, b, c, 'circum'));
    for (const p of [a, b, c]) {
      w.zero(dist(out.center, p) - out.radius, 'đỉnh trên đường tròn');
      w.zero(dot(sub(p, out.center), out.normal), 'đúng mặt phẳng');
    }
    const inner = val(triangleCircle(a, b, c, 'in'));
    for (const [p, q] of [[a, b], [b, c], [c, a]] as const) w.zero(distPointLine(inner.center, p, sub(q, p)) - inner.radius, 'tiếp xúc cạnh');
    w.zero(dot(sub(a, inner.center), inner.normal), 'đúng mặt phẳng');
  });
});

test('đa giác nội tiếp được và ngoại tiếp được', () => {
  worlds(32, (w, i) => {
    const n = 4 + (i % 4);
    const angles = Array.from({ length: n }, (_, k) => (2 * Math.PI * (k + 0.5 * Math.abs(Math.sin(i + k)))) / n);
    const R = w.s;
    const { o, poly } = ring(w, angles, () => R);
    const out = val(polygonCircle(poly, 'circum'));
    w.near(out.center, o, 'tâm');
    w.zero(out.radius - R, 'bán kính');
    // đa giác có các cạnh tiếp xúc đường tròn: đỉnh là giao hai tiếp tuyến liền nhau
    const mids = angles.map((a, k) => (a + angles[(k + 1) % n]! + (k === n - 1 ? 2 * Math.PI : 0)) / 2);
    const half = angles.map((a, k) => mids[k]! - a);
    const tangential = ring(w, mids, (k) => R / Math.cos(half[k]!));
    const inner = val(polygonCircle(tangential.poly, 'in'));
    w.near(inner.center, tangential.o, 'tâm nội tiếp');
    w.zero(inner.radius - R, 'bán kính nội tiếp');
  });
});

test('cung thấy / khuất: phủ kín 0…1, đúng trạng thái ở mọi điểm xa chỗ chuyển', () => {
  let mixed = 0;
  worlds(33, (w) => {
    const circle: Circle = { center: w.point(), radius: w.s, normal: w.dir() };
    const eye = w.dir();
    const [a, b, c] = w.triangle();
    const occluders = occludersOf([[a, b, c]]);
    const surfaces = [{ kind: 'sphere' as const, center: w.point(), radius: 0.7 * w.s }];
    const runs = circleRuns(circle, eye, { occluders, surfaces, scaleRef: w.s });
    assert.equal(runs[0]!.from, 0);
    assert.equal(runs.at(-1)!.to, 1);
    runs.slice(1).forEach((r, k) => {
      assert.equal(r.from, runs[k]!.to);
      assert.notEqual(r.hidden, runs[k]!.hidden);
    });
    const at = circleAt(circle.center, circle.radius, circle.normal);
    for (let k = 0; k < 64; k++) {
      const t = (k + 0.37) / 64;
      const run = runs.find((r) => t >= r.from && t <= r.to)!;
      if (Math.min(t - run.from, run.to - t) < 1 / 64) continue;
      const p = at(t);
      assert.equal(run.hidden, isHidden(p, eye, occluders, w.s) || isHiddenBySurfaces(p, eye, surfaces));
    }
    if (runs.length > 1) mixed++;
  });
  assert.ok(mixed > 20, `chỉ ${mixed} hình có cả hai trạng thái`);
});

test('đường tròn sau một mặt: nửa khuất đúng một nửa', () => {
  // nhìn từ trên xuống; mặt z = 1 che nửa x > 0
  const roof: Vec3[] = [[0, -5, 1], [5, -5, 1], [5, 5, 1], [0, 5, 1]];
  const runs = circleRuns({ center: A, radius: 1, normal: [0, 0, 1] }, [0, 0, 1], { occluders: occludersOf([roof]) });
  const hidden = runs.filter((r) => r.hidden).reduce((s, r) => s + r.to - r.from, 0);
  assert.ok(Math.abs(hidden - 0.5) < 1e-3, `${hidden}`);
});

test('chạm: điểm gần nhất trên đường tròn đã chiếu xuống màn', () => {
  worlds(34, (w) => {
    const circle: Circle = { center: w.point(), radius: w.s, normal: w.dir() };
    const [u, v] = [w.dir(), w.dir()];
    const screen = (p: Vec3): [number, number] => [dot(p, u), dot(p, v)];
    const [x, y] = screen(w.point());
    const hit = nearestOnCircle(circle, screen, x, y);
    const at = circleAt(circle.center, circle.radius, circle.normal);
    w.near(hit.point, at(hit.t), 'điểm trả về nằm trên đường tròn');
    const gap = (p: Vec3) => Math.hypot(screen(p)[0] - x, screen(p)[1] - y);
    w.zero(gap(hit.point) - hit.distance, 'khoảng cách khớp điểm');
    for (let k = 0; k < 2000; k++) assert.ok(hit.distance <= gap(at(k / 2000)) + 1e-9 * w.s);
  });
  // nhìn thẳng: chạm (3; 0) vào đường tròn bán kính 1 ra (1; 0), cách 2
  const hit = nearestOnCircle({ center: A, radius: 1, normal: [0, 0, 1] }, (p) => [p[0], p[1]], 3, 0);
  assert.ok(Math.abs(hit.distance - 2) < 1e-12 && dist(hit.point, [1, 0, 0]) < 1e-6);
});

test('suy biến: thẳng hàng, không đồng phẳng, không nội / ngoại tiếp được', () => {
  assert.equal(why(triangleCircle(A, B, [8, 0, 0], 'in')), 'collinear');
  assert.equal(why(triangleCircle(A, A, C, 'circum')), 'same');
  assert.equal(why(polygonCircle([A, B], 'circum')), 'collinear');
  assert.equal(why(polygonCircle([A, B, [8, 0, 0], [9, 0, 0]], 'circum')), 'collinear');
  assert.equal(why(polygonCircle([A, B, [4, 4, 0], [0, 4, 1]], 'circum')), 'not-coplanar');
  assert.equal(why(polygonCircle([A, B, [3, 2, 0], [0, 3, 0]], 'circum')), 'not-cyclic');
  // hình chữ nhật 4×2 có đường tròn ngoại tiếp, không có đường tròn nội tiếp
  const rect: Vec3[] = [[0, 0, 0], [4, 0, 0], [4, 2, 0], [0, 2, 0]];
  assert.equal(why(polygonCircle(rect, 'circum')), 'ok');
  assert.equal(why(polygonCircle(rect, 'in')), 'no-incircle');
});
