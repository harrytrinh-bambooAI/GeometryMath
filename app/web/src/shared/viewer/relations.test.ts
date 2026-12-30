import assert from 'node:assert/strict';
import { test } from 'node:test';
import { type Built } from './construct.ts';
import { lineThrough, mirror, perpBisector, perpBisectorInPlane, planeThrough, project } from './relations.ts';
import { add, cross, dist, distPointLine, dot, norm, planeFrom3, scale, signedDist, sub, unit, type Plane, type Vec3 } from './geometry.ts';
import { worlds, type World } from './fixtures/randomShapes.ts';

const val = <T>(r: Built<T>): T => {
  assert.ok(r.ok, r.ok ? '' : r.why);
  return r.v;
};
const why = <T>(r: Built<T>) => (r.ok ? 'ok' : r.why);
const close = (p: Vec3, q: Vec3) => assert.ok(dist(p, q) <= 1e-12, `${p} khác ${q}`);
const dirOf = (l: { a: Vec3; b: Vec3 }) => unit(sub(l.b, l.a));
const inPlaneThrough = (w: World, p: Vec3, pl: Plane) => w.zero(signedDist(pl, p), 'điểm nằm trên mặt');
/** Hai hướng cùng phương. */
const along = (w: World, u: Vec3, v: Vec3, what: string) => w.zero(norm(cross(unit(u), unit(v))), what, 0);
const orthogonal = (w: World, u: Vec3, v: Vec3, what: string) => w.zero(dot(unit(u), unit(v)), what, 0);
/** Góc giữa đường và mặt / đường và đường đủ rộng để bài toán còn ổn định. */
const skewEnough = (u: Vec3, v: Vec3) => norm(cross(unit(u), unit(v))) > 0.2;
const steep = (d: Vec3, n: Vec3) => Math.abs(dot(unit(d), n)) > 0.2;

const Oxy: Plane = { n: [0, 0, 1], d: 0 };
const Ox = { a: [0, 0, 0] as Vec3, b: [1, 0, 0] as Vec3 };
const M: Vec3 = [2, 3, 4];

test('tính tay: hình chiếu, chiếu song song, đối xứng của M(2; 3; 4)', () => {
  close(val(project(M, { plane: Oxy })), [2, 3, 0]);
  close(val(project(M, { line: Ox })), [2, 0, 0]);
  // phương (1; 0; 2) đưa M xuống z = 0 sau 2 bước
  close(val(project(M, { plane: Oxy }, { a: [0, 0, 0], b: [1, 0, 2] })), [0, 3, 0]);
  close(val(project([2, 3, 0], { line: Ox }, { a: [0, 0, 0], b: [1, 1, 0] })), [-1, 0, 0]);
  close(val(mirror(M, { point: [1, 1, 1] })), [0, -1, -2]);
  close(val(mirror(M, { line: Ox })), [2, -3, -4]);
  close(val(mirror(M, { plane: Oxy })), [2, 3, -4]);
});

test('tính tay: đường và mặt qua M, mặt trung trực, đường trung trực', () => {
  const perp = val(lineThrough(M, 'perp', { plane: Oxy }));
  close(perp.a, M);
  close(perp.b, [2, 3, 0]);
  close(val(lineThrough(M, 'perp', { line: Ox })).b, [2, 0, 0]);
  close(val(lineThrough(M, 'par', { line: Ox })).b, [3, 3, 4]);
  assert.deepEqual(val(planeThrough({ p: M }, 'par', [{ plane: Oxy }])), { n: [0, 0, 1], d: 4 });
  assert.deepEqual(val(planeThrough({ p: M }, 'perp', [{ line: Ox }])), { n: [1, 0, 0], d: 2 });
  assert.deepEqual(val(perpBisector([0, 0, 0], [0, 0, 6])), { n: [0, 0, 1], d: 3 });
  const bis = val(perpBisectorInPlane([0, 0, 0], [4, 0, 0], Oxy));
  close(bis.a, [2, 0, 0]);
  along({ zero: (x: number) => assert.ok(Math.abs(x) < 1e-12) } as World, dirOf(bis), [0, 1, 0], 'trung trực theo Oy');
});

test('hình chiếu vuông góc: nằm trên đích, đoạn chiếu vuông góc với đích, gần hơn mọi điểm khác', () => {
  worlds(11, (w) => {
    const p = w.point();
    const pl = w.plane();
    const h = val(project(p, { plane: pl }));
    inPlaneThrough(w, h, pl);
    w.zero(norm(cross(sub(p, h), pl.n)), 'PH theo pháp tuyến');
    const l = w.line();
    const k = val(project(p, { line: l }));
    w.zero(distPointLine(k, l.a, sub(l.b, l.a)), 'K thuộc d');
    w.zero(dot(sub(p, k), dirOf(l)), 'PK ⊥ d');
    assert.ok(dist(p, k) <= dist(p, l.a) * (1 + 1e-9));
  });
});

test('chiếu song song: ảnh nằm trên đích và đoạn nối cùng phương chiếu', () => {
  let lines = 0;
  worlds(12, (w) => {
    const [a, b, c] = w.triangle();
    const pl = planeFrom3(a, b, c)!;
    const p = w.point();
    const d = w.line();
    if (steep(dirOf(d), pl.n)) {
      const q = val(project(p, { plane: pl }, d));
      inPlaneThrough(w, q, pl);
      w.zero(norm(cross(sub(q, p), dirOf(d))), 'PQ ∥ phương chiếu');
    }
    // chiếu lên đường BC theo phương AB, điểm lấy trong mặt (ABC)
    const inside = add(a, add(scale(sub(b, a), 0.3), scale(sub(c, a), 0.4)));
    const k = val(project(inside, { line: { a: b, b: c } }, { a, b }));
    w.zero(distPointLine(k, b, sub(c, b)), 'K thuộc BC');
    w.zero(norm(cross(sub(k, inside), unit(sub(b, a)))), 'song song AB');
    lines++;
  });
  assert.ok(lines >= 200);
});

test('đối xứng qua điểm, đường, mặt: hai lần về chỗ cũ, trung điểm nằm trên tâm đối xứng', () => {
  worlds(13, (w) => {
    const p = w.point();
    const q = w.point();
    const l = w.line();
    const pl = w.plane();
    for (const over of [{ point: q }, { line: l }, { plane: pl }]) {
      const image = val(mirror(p, over));
      w.near(val(mirror(image, over)), p, 'đối xứng hai lần');
    }
    w.near(scale(add(p, val(mirror(p, { point: q }))), 0.5), q, 'Q là trung điểm');
    const inLine = val(mirror(p, { line: l }));
    w.zero(distPointLine(scale(add(p, inLine), 0.5), l.a, sub(l.b, l.a)), 'trung điểm thuộc d');
    w.zero(dot(sub(inLine, p), dirOf(l)), 'PP′ ⊥ d');
    const inPl = val(mirror(p, { plane: pl }));
    inPlaneThrough(w, scale(add(p, inPl), 0.5), pl);
    w.zero(norm(cross(sub(inPl, p), pl.n)), 'PP′ ⊥ mặt');
  });
});

test('đường qua một điểm: song song đường, vuông góc mặt, vuông góc đường', () => {
  worlds(14, (w) => {
    const p = w.point();
    const l = w.line();
    const pl = w.plane();
    const par = val(lineThrough(p, 'par', { line: l }));
    w.near(par.a, p, 'qua P');
    along(w, dirOf(par), dirOf(l), 'song song d');
    const n = val(lineThrough(p, 'perp', { plane: pl }));
    w.near(n.a, p, 'qua P');
    along(w, dirOf(n), pl.n, 'vuông góc mặt');
    const h = val(lineThrough(p, 'perp', { line: l }));
    w.near(h.a, p, 'qua P');
    w.zero(distPointLine(h.b, l.a, sub(l.b, l.a)), 'cắt d');
    orthogonal(w, dirOf(h), dirOf(l), 'vuông góc d');
  });
});

test('đường qua một điểm, nằm trong một mặt: vuông góc đường, song song mặt khác', () => {
  worlds(15, (w) => {
    const [a, b, c] = w.triangle();
    const base = planeFrom3(a, b, c)!;
    const l = w.line();
    if (skewEnough(dirOf(l), base.n)) {
      const r = val(lineThrough(a, 'perp', { line: l }, base));
      w.near(r.a, a, 'qua A');
      inPlaneThrough(w, r.b, base);
      orthogonal(w, dirOf(r), dirOf(l), 'vuông góc d');
    }
    const other = w.plane();
    if (!skewEnough(other.n, base.n) || Math.abs(signedDist(other, a)) < 0.01 * w.s) return;
    const r = val(lineThrough(a, 'par', { plane: other }, base));
    inPlaneThrough(w, r.b, base);
    orthogonal(w, dirOf(r), other.n, 'song song mặt');
  });
});

test('mặt qua một điểm: song song mặt, vuông góc đường, song song hai đường, vuông góc hai mặt', () => {
  worlds(16, (w) => {
    const p = w.point();
    const [l, m] = [w.line(), w.line()];
    const [q, r] = [w.plane(), w.plane()];
    const par = val(planeThrough({ p }, 'par', [{ plane: q }]));
    inPlaneThrough(w, p, par);
    along(w, par.n, q.n, 'cùng pháp tuyến');
    const perp = val(planeThrough({ p }, 'perp', [{ line: l }]));
    inPlaneThrough(w, p, perp);
    along(w, perp.n, dirOf(l), 'vuông góc d');
    if (skewEnough(dirOf(l), dirOf(m))) {
      const two = val(planeThrough({ p }, 'par', [{ line: l }, { line: m }]));
      inPlaneThrough(w, p, two);
      orthogonal(w, two.n, dirOf(l), 'song song d');
      orthogonal(w, two.n, dirOf(m), 'song song m');
    }
    if (skewEnough(q.n, r.n)) {
      const both = val(planeThrough({ p }, 'perp', [{ plane: q }, { plane: r }]));
      inPlaneThrough(w, p, both);
      orthogonal(w, both.n, q.n, 'vuông góc (Q)');
      orthogonal(w, both.n, r.n, 'vuông góc (R)');
    }
  });
});

test('mặt chứa một đường: song song đường khác, vuông góc mặt, song song mặt', () => {
  worlds(17, (w) => {
    const [l, m] = [w.line(), w.line()];
    const q = w.plane();
    const contains = (pl: Plane) => {
      inPlaneThrough(w, l.a, pl);
      inPlaneThrough(w, l.b, pl);
    };
    if (skewEnough(dirOf(l), dirOf(m))) {
      const par = val(planeThrough({ l }, 'par', [{ line: m }]));
      contains(par);
      orthogonal(w, par.n, dirOf(m), 'song song m');
    }
    if (skewEnough(dirOf(l), q.n)) {
      const perp = val(planeThrough({ l }, 'perp', [{ plane: q }]));
      contains(perp);
      orthogonal(w, perp.n, q.n, 'vuông góc (Q)');
    }
    // đường nằm trong mặt song song với (Q)
    const u = unit(cross(q.n, dirOf(l)));
    const flatLine = { a: l.a, b: add(l.a, scale(u, w.s)) };
    if (Math.abs(signedDist(q, l.a)) < 0.01 * w.s) return;
    const same = val(planeThrough({ l: flatLine }, 'par', [{ plane: q }]));
    inPlaneThrough(w, flatLine.a, same);
    inPlaneThrough(w, flatLine.b, same);
    along(w, same.n, q.n, 'song song (Q)');
  });
});

test('mặt trung trực cách đều hai đầu đoạn; đường trung trực nằm trong mặt, vuông góc đoạn', () => {
  worlds(18, (w) => {
    const [a, b, c] = w.triangle();
    const bis = val(perpBisector(a, b));
    w.zero(Math.abs(signedDist(bis, a)) - Math.abs(signedDist(bis, b)), 'cách đều');
    inPlaneThrough(w, scale(add(a, b), 0.5), bis);
    along(w, bis.n, sub(b, a), 'vuông góc AB');
    const face = planeFrom3(a, b, c)!;
    const line = val(perpBisectorInPlane(a, b, face));
    w.near(line.a, scale(add(a, b), 0.5), 'qua trung điểm');
    for (const x of [line.a, line.b]) {
      inPlaneThrough(w, x, face);
      w.zero(dist(x, a) - dist(x, b), 'cách đều A, B');
    }
  });
});

test('suy biến có lí do, không NaN', () => {
  const up = { a: M, b: [2, 3, 5] as Vec3 };
  const dot0 = { a: M, b: M };
  assert.equal(why(lineThrough([5, 0, 0], 'par', { line: Ox })), 'on-line');
  assert.equal(why(lineThrough([5, 0, 0], 'perp', { line: Ox })), 'not-unique');
  assert.equal(why(lineThrough(M, 'par', { plane: Oxy })), 'not-unique');
  assert.equal(why(lineThrough(M, 'perp', { line: Ox }, Oxy)), 'outside');
  assert.equal(why(lineThrough([0, 0, 0], 'perp', { line: { a: M, b: [2, 3, 9] } }, Oxy)), 'not-unique');
  assert.equal(why(lineThrough(M, 'par', { line: dot0 })), 'same');
  assert.equal(why(planeThrough({ p: [1, 1, 0] }, 'par', [{ plane: Oxy }])), 'same');
  assert.equal(why(planeThrough({ p: M }, 'par', [{ line: Ox }])), 'not-unique');
  assert.equal(why(planeThrough({ p: M }, 'par', [{ line: Ox }, { line: { a: M, b: [9, 3, 4] } }])), 'not-unique');
  assert.equal(why(planeThrough({ p: M }, 'perp', [{ plane: Oxy }])), 'not-unique');
  assert.equal(why(planeThrough({ l: Ox }, 'par', [{ line: { a: M, b: [9, 3, 4] } }])), 'not-unique');
  assert.equal(why(planeThrough({ l: Ox }, 'par', [{ line: { a: [0, 0, 0], b: [0, 1, 0] } }])), 'in-plane');
  assert.equal(why(planeThrough({ l: up }, 'perp', [{ plane: Oxy }])), 'not-unique');
  assert.equal(why(planeThrough({ l: up }, 'par', [{ plane: Oxy }])), 'impossible');
  assert.equal(why(planeThrough({ l: Ox }, 'par', [{ plane: Oxy }])), 'same');
  assert.equal(why(project(M, { plane: Oxy }, Ox)), 'parallel');
  assert.equal(why(project(M, { line: Ox }, Ox)), 'parallel');
  assert.equal(why(project(M, { line: Ox }, { a: M, b: [2, 4, 4] })), 'skew');
  assert.equal(why(project(M, { line: dot0 })), 'same');
  assert.equal(why(mirror(M, { line: dot0 })), 'same');
  assert.equal(why(perpBisector(M, M)), 'same');
  assert.equal(why(perpBisectorInPlane(M, M, Oxy)), 'same');
  assert.equal(why(perpBisectorInPlane([0, 0, 0], M, Oxy)), 'outside');
});
