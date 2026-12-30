/**
 * Điểm, đường đặc biệt của tam giác; trọng tâm; tâm mặt (H2-01). Đường = đoạn nối đỉnh với chân trả về ở đây
 * (`triFoot`), phân giác ngoài là đường thẳng qua đỉnh và chân.
 */
import { done, failed, type Built } from './construct.ts';
import { add, centroid, collinear, cross, dist, dot, footOnLine, scale, sub, type Vec3 } from './geometry.ts';

export type TriCenter = 'centroid' | 'ortho' | 'in' | 'circum';
export type TriFootKind = 'med' | 'alt' | 'bis' | 'bisExt';

/** null: ba điểm lập được tam giác. */
function flat(a: Vec3, b: Vec3, c: Vec3): 'same' | 'collinear' | null {
  const size = Math.max(dist(a, b), dist(b, c), dist(c, a));
  if (Math.min(dist(a, b), dist(b, c), dist(c, a)) <= 1e-7 * size) return 'same';
  return collinear(a, b, c) ? 'collinear' : null;
}

function circumcenter(a: Vec3, b: Vec3, c: Vec3): Vec3 {
  const u = sub(b, a);
  const v = sub(c, a);
  const n = cross(u, v);
  return add(a, scale(add(scale(cross(v, n), dot(u, u)), scale(cross(n, u), dot(v, v))), 1 / (2 * dot(n, n))));
}

export function triPoint(a: Vec3, b: Vec3, c: Vec3, what: TriCenter): Built<Vec3> {
  const bad = flat(a, b, c);
  if (bad) return failed(bad);
  switch (what) {
    case 'centroid':
      return done(centroid([a, b, c]));
    case 'circum':
      return done(circumcenter(a, b, c));
    case 'ortho':
      // đường thẳng Euler: OH = OA + OB + OC
      return done(sub(add(add(a, b), c), scale(circumcenter(a, b, c), 2)));
    case 'in': {
      const [wa, wb, wc] = [dist(b, c), dist(c, a), dist(a, b)];
      return done(scale(add(add(scale(a, wa), scale(b, wb)), scale(c, wc)), 1 / (wa + wb + wc)));
    }
  }
}

/** Chân trên đường BC của trung tuyến, đường cao, phân giác trong hoặc ngoài kẻ từ `at`. */
export function triFoot(at: Vec3, b: Vec3, c: Vec3, what: TriFootKind): Built<Vec3> {
  const bad = flat(at, b, c);
  if (bad) return failed(bad);
  const [ab, ac] = [dist(at, b), dist(at, c)];
  switch (what) {
    case 'med':
      return done(centroid([b, c]));
    case 'alt':
      return done(footOnLine(at, b, sub(c, b)));
    case 'bis':
      return done(scale(add(scale(b, ac), scale(c, ab)), 1 / (ab + ac)));
    case 'bisExt':
      // AB = AC: phân giác ngoài song song BC, không có chân
      if (Math.abs(ab - ac) <= 1e-9 * Math.max(ab, ac)) return failed('parallel');
      return done(scale(sub(scale(c, ab), scale(b, ac)), 1 / (ab - ac)));
  }
}

/** Trọng tâm của hệ điểm (tứ diện: bốn đỉnh). */
export function centroidOf(ps: readonly Vec3[]): Built<Vec3> {
  return ps.length < 2 ? failed('same') : done(centroid(ps));
}

/** Tâm của một mặt: hình bình hành (giao hai đường chéo), đa giác đối xứng tâm hoặc đa giác đều. */
export function faceCenter(poly: readonly Vec3[]): Built<Vec3> {
  if (poly.length < 3) return failed('collinear');
  const o = centroid(poly);
  const size = Math.max(...poly.map((p) => dist(p, o)));
  if (poly.every((p) => collinear(poly[0]!, poly[1]!, p))) return failed('collinear');
  const tol = 1e-7 * size;
  const symmetric = poly.every((p) => poly.some((q) => dist(add(p, q), scale(o, 2)) <= tol));
  const sides = poly.map((p, i) => dist(p, poly[(i + 1) % poly.length]!));
  const regular = poly.every((p) => Math.abs(dist(p, o) - size) <= tol) && sides.every((s) => Math.abs(s - sides[0]!) <= tol);
  return symmetric || regular ? done(o) : failed('no-center');
}
