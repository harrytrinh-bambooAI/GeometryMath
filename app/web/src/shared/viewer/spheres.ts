/** Mặt cầu dựng thêm (H2-06): qua bốn điểm, ngoại tiếp, nội tiếp, tâm + bán kính / điểm / mặt tiếp xúc. Thuần. */
import { done, failed, solveRows, type Built } from './construct.ts';
import { add, centroid, dist, dot, footOnPlane, polygonPlane, scale, signedDist, sub, type Plane, type Vec3 } from './geometry.ts';

/** Cùng dạng `Surface` của `solids.ts`; `touch`: tiếp điểm khi dựng theo mặt tiếp xúc. */
export interface Sphere {
  kind: 'sphere';
  center: Vec3;
  radius: number;
  touch?: Vec3;
}
const sphere = (center: Vec3, radius: number): Sphere => ({ kind: 'sphere', center, radius });

export const sphereThrough4 = (a: Vec3, b: Vec3, c: Vec3, d: Vec3): Built<Sphere> => circumSphere([a, b, c, d]);

/** Mặt cầu qua mọi đỉnh (chóp, lăng trụ, hộp): `flat` khi các đỉnh đồng phẳng, `not-cyclic` khi không cách đều. */
export function circumSphere(points: readonly Vec3[]): Built<Sphere> {
  if (points.length < 4) return failed('flat');
  const o = centroid(points);
  const size = Math.max(...points.map((p) => dist(p, o)));
  if (size === 0) return failed('same');
  const q = points.map((p) => scale(sub(p, o), 1 / size));
  const q0 = q[0]!;
  const x = solveRows(q.slice(1).map((p) => [...scale(sub(p, q0), 2), dot(p, p) - dot(q0, q0)]), 3);
  if (!x) return failed('flat');
  const c = x as unknown as Vec3;
  const r = dist(c, q0);
  return q.every((p) => Math.abs(dist(c, p) - r) <= 1e-7 * r) ? done(sphere(add(o, scale(c, size)), r * size)) : failed('not-cyclic');
}

/** Mặt cầu chạm mọi mặt của khối đa diện lồi; mỗi mặt là danh sách đỉnh đi vòng. */
export function inSphere(faces: ReadonlyArray<readonly Vec3[]>): Built<Sphere> {
  if (faces.length < 4) return failed('flat');
  const points = faces.flat();
  const o = centroid(points);
  const size = Math.max(...points.map((p) => dist(p, o)));
  const rows: number[][] = [];
  for (const f of faces) {
    const pl = polygonPlane(f);
    if (!pl) return failed('flat');
    const side = signedDist(pl, o);
    if (Math.abs(side) <= 1e-9 * size) return failed('flat');
    const inward = side > 0 ? pl.n : scale(pl.n, -1);
    const depth = (p: Vec3) => dot(inward, sub(p, f[0]!)) / size;
    if (points.some((p) => depth(p) < -1e-7)) return failed('no-insphere'); // khối lõm
    // inward·x − r = inward·(đỉnh của mặt)
    rows.push([...inward, -1, -depth(o)]);
  }
  const x = solveRows(rows, 4);
  const fits = x && x[3]! > 1e-9 && rows.every((row) => Math.abs(row[0]! * x[0]! + row[1]! * x[1]! + row[2]! * x[2]! - x[3]! - row[4]!) <= 1e-7);
  return fits ? done(sphere(add(o, scale([x[0]!, x[1]!, x[2]!], size)), x[3]! * size)) : failed('no-insphere');
}

export function sphereAt(c: Vec3, by: { r: number } | { through: Vec3 } | { tangent: Plane }): Built<Sphere> {
  if ('r' in by) return by.r > 0 && Number.isFinite(by.r) ? done(sphere(c, by.r)) : failed('no-radius');
  if ('through' in by) {
    const r = dist(c, by.through);
    return r <= 1e-12 * Math.max(1, ...c.map(Math.abs)) ? failed('same') : done(sphere(c, r));
  }
  const r = Math.abs(signedDist(by.tangent, c));
  if (r <= 1e-7 * Math.max(...c.map(Math.abs), Math.abs(by.tangent.d), 1e-9)) return failed('in-plane');
  return done({ ...sphere(c, r), touch: footOnPlane(by.tangent, c) });
}
