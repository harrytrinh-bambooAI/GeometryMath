import assert from 'node:assert/strict';
import { test } from 'node:test';
import { type Built } from './construct.ts';
import { commonPerpendicular, meetLinePlane, meetPlanes } from './meets.ts';
import { add, cross, dist, distPointLine, dot, lineLineDistance, norm, scale, signedDist, sub, unit, type Plane, type Vec3 } from './geometry.ts';
import { worlds } from './fixtures/randomShapes.ts';

const val = <T>(r: Built<T>): T => {
  assert.ok(r.ok, r.ok ? '' : r.why);
  return r.v;
};
const why = <T>(r: Built<T>) => (r.ok ? 'ok' : r.why);
const close = (p: Vec3, q: Vec3) => assert.ok(dist(p, q) <= 1e-12, `${p} khác ${q}`);
const Oxy: Plane = { n: [0, 0, 1], d: 0 };
const Ox = { a: [0, 0, 0] as Vec3, b: [1, 0, 0] as Vec3 };

test('tính tay: giao đường–mặt, giao tuyến, đoạn vuông góc chung', () => {
  // (1; 1; 2) + t(1; 2; −1) chạm z = 0 tại t = 2
  close(val(meetLinePlane({ a: [1, 1, 2], b: [2, 3, 1] }, Oxy)), [3, 5, 0]);
  // z = 0 ∩ x = 2: đường x = 2 song song Oy; điểm gần (0; 5; 7) nhất là (2; 5; 0)
  const l = val(meetPlanes(Oxy, { n: [1, 0, 0], d: 2 }, [0, 5, 7], 3));
  close(l.a, [2, 3.5, 0]);
  close(l.b, [2, 6.5, 0]);
  // Ox và đường x = 1, z = 3
  const s = val(commonPerpendicular(Ox, { a: [1, 4, 3], b: [1, 5, 3] }));
  close(s.a, [1, 0, 0]);
  close(s.b, [1, 0, 3]);
  // lập phương cạnh 1: AB′ và BC′ cách nhau 1/√3
  const cube = val(commonPerpendicular({ a: [0, 0, 0], b: [1, 0, 1] }, { a: [1, 0, 0], b: [1, 1, 1] }));
  assert.ok(Math.abs(dist(cube.a, cube.b) - 1 / Math.sqrt(3)) < 1e-12);
});

test('giao đường–mặt: nằm trên cả đường lẫn mặt', () => {
  let n = 0;
  worlds(21, (w) => {
    const l = w.line();
    const pl = w.plane();
    const d = unit(sub(l.b, l.a));
    if (Math.abs(dot(d, pl.n)) < 0.2) return;
    const x = val(meetLinePlane(l, pl));
    w.zero(signedDist(pl, x), 'thuộc mặt');
    w.zero(distPointLine(x, l.a, d), 'thuộc đường');
    n++;
  });
  assert.ok(n >= 200);
});

test('giao đường–mặt chỉ trên đoạn: ngoài đoạn thì mất', () => {
  const l = { a: [0, 0, 1] as Vec3, b: [0, 0, 2] as Vec3 };
  assert.equal(why(meetLinePlane(l, Oxy, 'segment')), 'outside');
  close(val(meetLinePlane(l, Oxy)), [0, 0, 0]);
  close(val(meetLinePlane({ a: [0, 0, -1], b: [0, 0, 1] }, Oxy, 'segment')), [0, 0, 0]);
});

test('giao tuyến: hai đầu nằm trên cả hai mặt, đoạn vẽ đặt cạnh điểm đã cho', () => {
  let n = 0;
  worlds(22, (w) => {
    const [p, q] = [w.plane(), w.plane()];
    if (norm(cross(p.n, q.n)) < 0.2) return;
    const near = w.point();
    const l = val(meetPlanes(p, q, near, w.s));
    for (const x of [l.a, l.b]) {
      w.zero(signedDist(p, x), 'thuộc (P)');
      w.zero(signedDist(q, x), 'thuộc (Q)');
    }
    w.zero(dist(l.a, l.b) - w.s, 'dài đúng span');
    w.zero(dot(sub(near, scale(add(l.a, l.b), 0.5)), unit(sub(l.b, l.a))), 'giữa đoạn là chỗ gần near nhất');
    n++;
  });
  assert.ok(n >= 200);
});

test('đoạn vuông góc chung: hai chân trên hai đường, vuông góc cả hai, là đoạn ngắn nhất', () => {
  let n = 0;
  worlds(23, (w) => {
    const [l, m] = [w.line(), w.line()];
    const [u, v] = [unit(sub(l.b, l.a)), unit(sub(m.b, m.a))];
    if (norm(cross(u, v)) < 0.2 || lineLineDistance(l.a, u, m.a, v) < 0.01 * w.s) return;
    const s = val(commonPerpendicular(l, m));
    w.zero(distPointLine(s.a, l.a, u), 'M thuộc d');
    w.zero(distPointLine(s.b, m.a, v), 'N thuộc d′');
    w.zero(dot(sub(s.b, s.a), u), 'MN ⊥ d');
    w.zero(dot(sub(s.b, s.a), v), 'MN ⊥ d′');
    w.zero(dist(s.a, s.b) - lineLineDistance(l.a, u, m.a, v), 'bằng khoảng cách hai đường');
    assert.ok(dist(s.a, s.b) <= dist(l.a, m.a) * (1 + 1e-9));
    n++;
  });
  assert.ok(n >= 200);
});

test('suy biến có lí do, không NaN', () => {
  const dot0 = { a: Ox.a, b: Ox.a };
  assert.equal(why(meetLinePlane({ a: [0, 0, 1], b: [1, 0, 1] }, Oxy)), 'parallel');
  assert.equal(why(meetLinePlane(Ox, Oxy)), 'in-plane');
  assert.equal(why(meetLinePlane(dot0, Oxy)), 'same');
  assert.equal(why(meetPlanes(Oxy, { n: [0, 0, 1], d: 1 })), 'parallel');
  assert.equal(why(meetPlanes(Oxy, { n: [0, 0, -1], d: 0 })), 'same');
  assert.equal(why(commonPerpendicular(Ox, { a: [0, 1, 0], b: [2, 1, 0] })), 'parallel');
  assert.equal(why(commonPerpendicular(Ox, { a: [3, 0, 0], b: [5, 0, 0] })), 'same');
  assert.equal(why(commonPerpendicular(Ox, { a: [0, -1, 0], b: [0, 1, 0] })), 'intersect');
  assert.equal(why(commonPerpendicular(Ox, dot0)), 'same');
});
