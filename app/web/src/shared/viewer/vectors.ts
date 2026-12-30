/** Vectơ và phép toán (H2b-04). Thuần; phép tính gốc lấy ở `geometry.ts`. */
import { done, failed, PARALLEL, type Built } from './construct.ts';
import { add, angleAt, cross, dist, dot, norm, scale, sub, type Vec3 } from './geometry.ts';

export interface Vector {
  from: Vec3;
  to: Vec3;
}
export const vectorOf = (v: Vector): Vec3 => sub(v.to, v.from);
export const dotValue = (u: Vector, v: Vector): number => dot(vectorOf(u), vectorOf(v));
export const vectorLength = (u: Vector): number => dist(u.from, u.to);
const isZero = (u: Vector) => vectorLength(u) <= 1e-12 * Math.max(1, norm(u.from));
const at = (from: Vec3, v: Vec3): Vector => ({ from, to: add(from, v) });

/** ku·u + kv·v, đặt ở gốc của u (kv = 0: tích của vectơ với một số). */
export const combine = (u: Vector, v: Vector, ku: number, kv: number): Vector => at(u.from, add(scale(vectorOf(u), ku), scale(vectorOf(v), kv)));

export type VectorRelation = 'zero' | 'same-direction' | 'opposite' | 'orthogonal' | 'none';
export function relateVectors(u: Vector, v: Vector): VectorRelation {
  if (isZero(u) || isZero(v)) return 'zero';
  const size = vectorLength(u) * vectorLength(v);
  if (norm(cross(vectorOf(u), vectorOf(v))) <= PARALLEL * size) return dotValue(u, v) > 0 ? 'same-direction' : 'opposite';
  return Math.abs(dotValue(u, v)) <= PARALLEL * size ? 'orthogonal' : 'none';
}

/** Tích có hướng [u, v], đặt ở gốc của u. Hai vectơ cùng phương cho vectơ không: trả lí do. */
export function crossVector(u: Vector, v: Vector): Built<Vector> {
  const r = relateVectors(u, v);
  if (r === 'zero') return failed('same');
  return r === 'same-direction' || r === 'opposite' ? failed('parallel') : done(at(u.from, cross(vectorOf(u), vectorOf(v))));
}

/** Góc giữa hai vectơ, 0…180°. */
export function vectorAngle(u: Vector, v: Vector): Built<number> {
  if (isZero(u) || isZero(v)) return failed('same');
  return done(angleAt(vectorOf(u), [0, 0, 0], vectorOf(v)));
}
