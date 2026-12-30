import assert from 'node:assert/strict';
import { test } from 'node:test';
import { type Built } from './construct.ts';
import { arcPoint, dihedralAngle, lineLineAngle, linePlaneAngle, planePlaneAngle, type AngleMark } from './angles.ts';
import { add, angleAt, cross, dist, distPointLine, dot, norm, planeFrom3, scale, signedDist, sub, unit, type Plane, type Vec3 } from './geometry.ts';
import { worlds, type World } from './fixtures/randomShapes.ts';

const val = <T>(r: Built<T>): T => {
  assert.ok(r.ok, r.ok ? '' : r.why);
  return r.v;
};
const why = <T>(r: Built<T>) => (r.ok ? 'ok' : r.why);
const near = (x: number, y: number) => assert.ok(Math.abs(x - y) <= 1e-9, `${x} khác ${y}`);
const dirOf = (l: { a: Vec3; b: Vec3 }) => unit(sub(l.b, l.a));
const apart = (u: Vec3, v: Vec3) => norm(cross(unit(u), unit(v))) > 0.2;
const Oxy: Plane = { n: [0, 0, 1], d: 0 };
const Ox = { a: [0, 0, 0] as Vec3, b: [1, 0, 0] as Vec3 };

/** Cung đi đúng từ tia u tới tia v, quét đúng `deg` ≤ 180°. */
function drawn(w: World, m: AngleMark) {
  w.zero(norm(m.u) - 1, 'u đơn vị', 0);
  w.zero(norm(m.v) - 1, 'v đơn vị', 0);
  assert.ok(m.deg >= 0 && m.deg <= 180 + 1e-9);
  const r = 0.3 * w.s;
  w.near(arcPoint(m, 0, r), add(m.vertex, scale(m.u, r)), 'đầu cung');
  w.near(arcPoint(m, 1, r), add(m.vertex, scale(m.v, r)), 'cuối cung');
  const half = arcPoint(m, 0.5, r);
  w.zero(dist(half, m.vertex) - r, 'giữa cung cách đỉnh r');
  assert.ok(Math.abs(angleAt(arcPoint(m, 0, r), m.vertex, half) - m.deg / 2) < 1e-6);
  assert.ok(Math.abs(angleAt(half, m.vertex, arcPoint(m, 1, r)) - m.deg / 2) < 1e-6);
}
const degrees = (u: Vec3, v: Vec3) => (Math.atan2(norm(cross(u, v)), dot(u, v)) * 180) / Math.PI;

test('tính tay: lập phương cạnh 1 và chóp HKG-01', () => {
  const [A, B, C, D, S]: Vec3[] = [[0, 0, 0], [1, 0, 0], [1, 1, 0], [0, 1, 0], [0, 0, 1]];
  // hai đường chéo mặt chéo nhau AB′ và BC′: 60°
  near(val(lineLineAngle({ a: A!, b: [1, 0, 1] }, { a: B!, b: [1, 1, 1] })).deg, 60);
  // đường chéo AC′ với đáy: arctan(1/√2)
  near(val(linePlaneAngle({ a: A!, b: [1, 1, 1] }, Oxy)).deg, (Math.atan(1 / Math.SQRT2) * 180) / Math.PI);
  // HKG-01: (SBC) và đáy 45°; (SBC), (SCD) 60°; nhị diện [B, SC, D] 120°; [S, BC, A] 45°
  const sbc = planeFrom3(S!, B!, C!)!;
  near(val(planePlaneAngle(sbc, Oxy)).deg, 45);
  near(val(planePlaneAngle(sbc, planeFrom3(S!, C!, D!)!)).deg, 60);
  near(val(dihedralAngle(B!, { a: S!, b: C! }, D!)).deg, 120);
  near(val(dihedralAngle(S!, { a: B!, b: C! }, A!)).deg, 45);
});

test('góc hai đường thẳng: 0…90°, đỉnh trên đường thứ nhất, hai tia theo hai phương', () => {
  worlds(41, (w, i) => {
    const l = w.line();
    // nửa cắt nhau, nửa chéo nhau
    const m = i % 2 ? w.line() : { a: l.a, b: add(l.a, scale(w.dir(), w.s)) };
    if (!apart(dirOf(l), dirOf(m))) return;
    const g = val(lineLineAngle(l, m));
    drawn(w, g);
    assert.ok(g.deg <= 90 + 1e-9);
    w.zero(distPointLine(g.vertex, l.a, sub(l.b, l.a)), 'đỉnh thuộc d');
    w.zero(norm(cross(g.u, dirOf(l))), 'tia u theo d', 0);
    w.zero(norm(cross(g.v, dirOf(m))), 'tia v theo d′', 0);
    near(g.deg, Math.min(degrees(dirOf(l), dirOf(m)), 180 - degrees(dirOf(l), dirOf(m))));
  });
});

test('góc đường–mặt: tia thứ hai là hình chiếu, chân đường vuông góc trên mặt', () => {
  worlds(42, (w) => {
    const l = w.line();
    const pl = w.plane();
    const s = Math.abs(dot(dirOf(l), pl.n));
    if (s < 0.2 || s > 0.98) return;
    const g = val(linePlaneAngle(l, pl));
    drawn(w, g);
    w.zero(signedDist(pl, g.vertex), 'đỉnh là giao điểm');
    w.zero(distPointLine(g.vertex, l.a, sub(l.b, l.a)), 'đỉnh thuộc d');
    const { from, foot } = g.feet[0]!;
    w.zero(distPointLine(from, l.a, sub(l.b, l.a)), 'P thuộc d');
    w.zero(signedDist(pl, foot), 'H thuộc mặt');
    w.zero(norm(cross(sub(from, foot), pl.n)), 'PH ⊥ mặt');
    w.zero(dot(g.v, pl.n), 'tia hình chiếu nằm trong mặt', 0);
    near(g.deg, (Math.asin(s) * 180) / Math.PI);
  });
});

test('góc hai mặt: hai tia nằm trong hai mặt, cùng vuông góc giao tuyến', () => {
  worlds(43, (w) => {
    const [p, q] = [w.plane(), w.plane()];
    if (!apart(p.n, q.n)) return;
    const g = val(planePlaneAngle(p, q, w.point()));
    drawn(w, g);
    assert.ok(g.deg <= 90 + 1e-9);
    w.zero(signedDist(p, g.vertex), 'đỉnh thuộc (P)');
    w.zero(signedDist(q, g.vertex), 'đỉnh thuộc (Q)');
    w.zero(dot(g.u, p.n), 'u trong (P)', 0);
    w.zero(dot(g.v, q.n), 'v trong (Q)', 0);
    const edge = unit(cross(p.n, q.n));
    w.zero(dot(g.u, edge), 'u ⊥ giao tuyến', 0);
    w.zero(dot(g.v, edge), 'v ⊥ giao tuyến', 0);
    near(g.deg, Math.min(degrees(p.n, q.n), 180 - degrees(p.n, q.n)));
  });
});

test('góc nhị diện [P, d, Q]: 0…180°, đỉnh là chân của P trên cạnh, kèm hai chân', () => {
  let obtuse = 0;
  worlds(44, (w) => {
    const edge = w.line();
    const [p, q] = [w.point(), w.point()];
    const d = sub(edge.b, edge.a);
    if (distPointLine(p, edge.a, d) < 0.1 * w.s || distPointLine(q, edge.a, d) < 0.1 * w.s) return;
    const g = val(dihedralAngle(p, edge, q));
    drawn(w, g);
    w.zero(distPointLine(g.vertex, edge.a, d), 'đỉnh thuộc d');
    w.zero(dot(g.u, unit(d)), 'u ⊥ d', 0);
    w.zero(dot(g.v, unit(d)), 'v ⊥ d', 0);
    w.near(add(g.vertex, scale(g.u, dist(p, g.vertex))), p, 'tia u đi qua P');
    const [first, second] = g.feet;
    w.near(first!.foot, g.vertex, 'chân của P là đỉnh');
    w.zero(dot(sub(second!.from, second!.foot), unit(d)), 'QK ⊥ d');
    w.zero(distPointLine(second!.foot, edge.a, d), 'K thuộc d');
    // cùng góc với góc giữa hai nửa mặt phẳng, đối xứng theo P, Q
    near(g.deg, val(dihedralAngle(q, edge, p)).deg);
    if (g.deg > 90) obtuse++;
  });
  assert.ok(obtuse > 20);
});

test('vuông góc và thẳng hàng vẫn vẽ được', () => {
  const up = val(linePlaneAngle({ a: [1, 1, 0], b: [1, 1, 2] }, Oxy));
  near(up.deg, 90);
  near(dot(up.u, up.v), 0);
  near(dot(up.v, Oxy.n), 0);
  const flat = val(dihedralAngle([0, 1, 0], Ox, [0, -1, 0]));
  near(flat.deg, 180);
  assert.ok(dist(arcPoint(flat, 0.5, 1), [0, 0, 1]) < 1e-9 || dist(arcPoint(flat, 0.5, 1), [0, 0, -1]) < 1e-9);
  near(val(dihedralAngle([0, 1, 0], Ox, [5, 2, 0])).deg, 0);
});

test('suy biến có lí do', () => {
  const dot0 = { a: Ox.a, b: Ox.a };
  assert.equal(why(lineLineAngle(Ox, { a: [0, 1, 0], b: [2, 1, 0] })), 'parallel');
  assert.equal(why(lineLineAngle(Ox, { a: [2, 0, 0], b: [3, 0, 0] })), 'same');
  assert.equal(why(lineLineAngle(Ox, dot0)), 'same');
  assert.equal(why(lineLineAngle(Ox, { a: [0, 1, 1], b: [0, 2, 1] }, [5, 5, 5])), 'outside');
  assert.equal(why(linePlaneAngle(Ox, Oxy)), 'in-plane');
  assert.equal(why(linePlaneAngle({ a: [0, 0, 1], b: [1, 0, 1] }, Oxy)), 'parallel');
  assert.equal(why(planePlaneAngle(Oxy, { n: [0, 0, 1], d: 2 })), 'parallel');
  assert.equal(why(planePlaneAngle(Oxy, { n: [0, 0, -1], d: 0 })), 'same');
  assert.equal(why(dihedralAngle([3, 0, 0], Ox, [0, 1, 0])), 'on-line');
  assert.equal(why(dihedralAngle([0, 1, 0], dot0, [0, 0, 1])), 'same');
});
