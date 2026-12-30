import assert from 'node:assert/strict';
import { test } from 'node:test';
import { defaultName, WHY_HINT, type Built } from './construct.ts';
import { centroidOf, faceCenter, triFoot, triPoint } from './triangle.ts';
import { add, angleAt, cross, dist, distPointLine, dot, scale, sub, unit, type Vec3 } from './geometry.ts';
import { worlds } from './fixtures/randomShapes.ts';

const val = <T>(r: Built<T>): T => {
  assert.ok(r.ok, r.ok ? '' : r.why);
  return r.v;
};
const why = <T>(r: Built<T>) => (r.ok ? 'ok' : r.why);
const close = (p: Vec3, q: Vec3) => assert.ok(dist(p, q) <= 1e-12, `${p} khác ${q}`);

// tam giác vuông 3-4-5 ở A
const A: Vec3 = [0, 0, 0];
const B: Vec3 = [4, 0, 0];
const C: Vec3 = [0, 3, 0];
const inPlane = (w: { zero(x: number, what: string): void }, p: Vec3, [a, b, c]: Vec3[]) =>
  w.zero(dot(sub(p, a!), unit(cross(sub(b!, a!), sub(c!, a!)))), 'nằm trong mặt tam giác');

test('tính tay, tam giác 3-4-5: G, H, I, O', () => {
  close(val(triPoint(A, B, C, 'centroid')), [4 / 3, 1, 0]);
  close(val(triPoint(A, B, C, 'ortho')), A);
  close(val(triPoint(A, B, C, 'in')), [1, 1, 0]);
  close(val(triPoint(A, B, C, 'circum')), [2, 1.5, 0]);
});

test('tính tay: chân trung tuyến, đường cao, phân giác trong và ngoài từ A', () => {
  close(val(triFoot(A, B, C, 'med')), [2, 1.5, 0]);
  close(val(triFoot(A, B, C, 'alt')), [1.44, 1.92, 0]);
  close(val(triFoot(A, B, C, 'bis')), [12 / 7, 12 / 7, 0]);
  // AB = 4, AC = 3: D' = 4C − 3B = (−12; 12)
  close(val(triFoot(A, B, C, 'bisExt')), [-12, 12, 0]);
});

test('trọng tâm chia trung tuyến 2 : 1; ba trung tuyến đồng quy', () => {
  worlds(1, (w) => {
    const [a, b, c] = w.triangle();
    const g = val(triPoint(a, b, c, 'centroid'));
    for (const [p, q, r] of [[a, b, c], [b, c, a], [c, a, b]] as const) {
      const m = val(triFoot(p, q, r, 'med'));
      w.zero(dist(q, m) - dist(r, m), 'M là trung điểm');
      w.near(g, add(p, scale(sub(m, p), 2 / 3)), 'AG = 2/3 AM');
    }
  });
});

test('trực tâm: nằm trong mặt tam giác, vuông góc với cả ba cạnh', () => {
  worlds(2, (w) => {
    const [a, b, c] = w.triangle();
    const h = val(triPoint(a, b, c, 'ortho'));
    inPlane(w, h, [a, b, c]);
    for (const [p, q, r] of [[a, b, c], [b, c, a], [c, a, b]] as const) w.zero(dot(sub(h, p), unit(sub(r, q))), 'PH ⊥ QR');
  });
});

test('tâm ngoại tiếp cách đều ba đỉnh; tâm nội tiếp cách đều ba cạnh và nằm trong tam giác', () => {
  worlds(3, (w) => {
    const [a, b, c] = w.triangle();
    const o = val(triPoint(a, b, c, 'circum'));
    inPlane(w, o, [a, b, c]);
    w.zero(dist(o, a) - dist(o, b), 'OA = OB');
    w.zero(dist(o, a) - dist(o, c), 'OA = OC');
    const i = val(triPoint(a, b, c, 'in'));
    inPlane(w, i, [a, b, c]);
    const r = distPointLine(i, a, sub(b, a));
    w.zero(r - distPointLine(i, b, sub(c, b)), 'cách đều AB, BC');
    w.zero(r - distPointLine(i, c, sub(a, c)), 'cách đều AB, CA');
    const n = cross(sub(b, a), sub(c, a));
    for (const [p, q] of [[a, b], [b, c], [c, a]] as const) assert.ok(dot(cross(sub(q, p), sub(i, p)), n) > 0, 'I ở trong');
  });
});

test('chân đường cao và hai phân giác: nằm trên BC; vuông góc; chia đôi góc', () => {
  worlds(4, (w) => {
    const [a, b, c] = w.triangle();
    const u = sub(c, b);
    const h = val(triFoot(a, b, c, 'alt'));
    w.zero(distPointLine(h, b, u), 'H thuộc BC');
    w.zero(dot(sub(a, h), unit(u)), 'AH ⊥ BC');
    const d = val(triFoot(a, b, c, 'bis'));
    w.zero(distPointLine(d, b, u), 'D thuộc BC');
    w.zero(dist(b, d) + dist(d, c) - dist(b, c), 'D nằm giữa B, C');
    assert.ok(Math.abs(angleAt(b, a, d) - angleAt(d, a, c)) < 1e-7);
    const ext = triFoot(a, b, c, 'bisExt');
    // AB ≈ AC thì chân phân giác ngoài chạy ra rất xa: chỉ kiểm tính chất khi hai cạnh lệch rõ
    if (Math.abs(dist(a, b) - dist(a, c)) < 0.2 * w.s) return;
    const e = val(ext);
    w.zero(distPointLine(e, b, u), 'E thuộc BC');
    assert.ok(dist(b, e) + dist(e, c) > dist(b, c), 'E nằm ngoài đoạn BC');
    // phân giác ngoài vuông góc phân giác trong
    assert.ok(Math.abs(dot(unit(sub(e, a)), unit(sub(d, a)))) < 1e-9);
  });
});

test('suy biến: thẳng hàng, trùng điểm, phân giác ngoài của tam giác cân', () => {
  const on: Vec3 = [8, 0, 0];
  for (const what of ['centroid', 'ortho', 'in', 'circum'] as const) {
    assert.equal(why(triPoint(A, B, on, what)), 'collinear');
    assert.equal(why(triPoint(A, A, C, what)), 'same');
  }
  for (const what of ['med', 'alt', 'bis', 'bisExt'] as const) {
    assert.equal(why(triFoot(A, B, on, what)), 'collinear');
    assert.equal(why(triFoot(A, B, B, what)), 'same');
  }
  assert.equal(why(triFoot([0, 2, 0], [-1, 0, 0], [1, 0, 0], 'bisExt')), 'parallel');
});

test('trọng tâm tứ diện: chia đoạn nối đỉnh với trọng tâm mặt đối 3 : 1', () => {
  close(val(centroidOf([A, B, C, [0, 0, 4]])), [1, 0.75, 1]);
  worlds(5, (w) => {
    const p = [w.point(), w.point(), w.point(), w.point()] as const;
    const g = val(centroidOf(p));
    for (let i = 0; i < 4; i++) {
      const face = val(centroidOf(p.filter((_, j) => j !== i)));
      w.near(g, add(p[i]!, scale(sub(face, p[i]!), 3 / 4)), 'AG = 3/4 AG_A');
    }
  });
  assert.equal(why(centroidOf([A])), 'same');
});

test('tâm mặt: hình bình hành và đa giác đều có tâm; hình thang, tam giác thường thì không', () => {
  close(val(faceCenter([[0, 0, 0], [4, 0, 0], [5, 2, 0], [1, 2, 0]])), [2.5, 1, 0]);
  close(val(faceCenter([[0, 0, 0], [2, 0, 0], [1, Math.sqrt(3), 0]])), [1, Math.sqrt(3) / 3, 0]);
  assert.equal(why(faceCenter([A, B, C])), 'no-center');
  assert.equal(why(faceCenter([[0, 0, 0], [4, 0, 0], [3, 2, 0], [1, 2, 0]])), 'no-center');
  assert.equal(why(faceCenter([A, B, [8, 0, 0]])), 'collinear');
  worlds(6, (w, i) => {
    const o = w.point();
    const u = w.dir();
    const v = unit(cross(u, w.dir()));
    const n = 3 + (i % 6);
    const regular = Array.from({ length: n }, (_, k) =>
      add(o, add(scale(u, w.s * Math.cos((2 * Math.PI * k) / n)), scale(v, w.s * Math.sin((2 * Math.PI * k) / n)))),
    );
    w.near(val(faceCenter(regular)), o, `đa giác đều ${n} cạnh`);
    const [a, b, c] = w.triangle();
    const d = add(a, sub(c, b));
    const m = val(faceCenter([a, b, c, d]));
    w.near(m, scale(add(a, c), 0.5), 'giao hai đường chéo');
    w.near(m, scale(add(b, d), 0.5), 'giao hai đường chéo');
  });
});

test('tên mặc định theo sách, không trùng tên đã có', () => {
  const used = ['S', 'A', 'B', 'C', 'D'];
  assert.equal(defaultName('altFoot', used), 'H');
  assert.equal(defaultName('centroid', used), 'G');
  assert.equal(defaultName('orthocenter', used), 'H');
  assert.equal(defaultName('incenter', used), 'I');
  assert.equal(defaultName('circumcenter', used), 'O');
  assert.equal(defaultName('faceCenter', used), 'O');
  assert.equal(defaultName('medianFoot', used), 'M');
  assert.equal(defaultName('bisectorFoot', used), 'E');
  assert.equal(defaultName('altFoot', [...used, 'H']), 'K');
  assert.equal(defaultName('centroid', [...used, 'G']), 'G1');
  assert.equal(defaultName('mirror', used, 'A'), 'A′');
  // lăng trụ đã có A′ (kể cả viết bằng dấu nháy thường)
  assert.equal(defaultName('mirror', [...used, "A'"], 'A'), 'A1');
  const many = [...used];
  for (let k = 0; k < 80; k++) {
    const n = defaultName('altFoot', many);
    assert.ok(!many.includes(n), n);
    many.push(n);
  }
});

test('mỗi mã lí do có một câu cho học sinh, không dùng từ nội bộ', () => {
  for (const [code, text] of Object.entries(WHY_HINT)) assert.ok(text.length > 10 && !/NaN|null|undefined/.test(text), code);
});
