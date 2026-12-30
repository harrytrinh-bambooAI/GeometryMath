/** Đường sinh, đường tròn song song đáy, đường tròn lớn và độ dài cung trên nón, trụ, cầu (H4-02). Thuần: không DOM. */
import type { Circle } from './circles.ts';
import type { Seg } from './construct.ts';
import { add, cross, dist, dot, norm, scale, sub, unit, type Vec3 } from './geometry.ts';
import { frameOf, radiusAt, toLocal, toWorld } from './quadric.ts';
import type { Surface } from './solids.ts';
import { partAt, pointOnSurface, sizeOf, uvOf } from './surfacePoint.ts';
import { got, no, type OnSurface } from './surfaceWhy.ts';

/** Sai số tương đối để coi là "nằm trên mặt" (như `TOL` của hình). */
export const ON = 1e-7;
export const isOnSurface = (s: Surface, p: Vec3): boolean => dist(p, pointOnSurface(s, uvOf(s, p))) <= ON * sizeOf(frameOf(s));

/** Điểm thuộc mặt xung quanh của nón, trụ (kể cả vành), không phải đỉnh: trả u của đường sinh qua nó. */
export function lateralAt(s: Surface, p: Vec3): OnSurface<number> {
  if (!isOnSurface(s, p)) return no('off-surface');
  const uv = uvOf(s, p);
  const part = partAt(s, uv);
  if (part === 'apex' || (s.kind === 'cone' && dist(p, s.apex!) <= ON * sizeOf(frameOf(s)))) return no('apex');
  // điểm sát vành trong sai số vẫn thuộc mặt xung quanh
  const f = frameOf(s);
  const [x, y, z] = toLocal(f, p);
  const limit = radiusAt(f, z);
  return Math.abs(Math.hypot(x, y) - limit) <= ON * sizeOf(f) ? got(uv[0]) : no('on-base');
}

export function generatorAt(s: Surface, p: Vec3): OnSurface<Seg> {
  if (s.kind === 'sphere') return no('no-generator');
  const u = lateralAt(s, p);
  if (!u.ok) return u;
  // nón nhọn đi từ đỉnh xuống vành; trụ, nón cụt từ vành dưới lên vành trên
  const [from, to] = s.kind === 'cone' && s.topRadius === undefined ? [2, 1] : [1, 2];
  return got({ a: pointOnSurface(s, [u.v, from]), b: pointOnSurface(s, [u.v, to]) });
}

/** Đường tròn qua `p`, nằm trong mặt vuông góc với trục (cầu: trục đứng, tức vĩ tuyến). */
export function parallelAt(s: Surface, p: Vec3): OnSurface<Circle> {
  if (!isOnSurface(s, p)) return no('off-surface');
  const f = frameOf(s);
  const [x, y, z] = toLocal(f, p);
  const radius = Math.hypot(x, y);
  if (radius <= ON * sizeOf(f)) return no('one-point');
  return got({ center: toWorld(f, [0, 0, z]), radius, normal: f.w });
}

/** Góc ở tâm của cung ngắn từ `a` tới `b` (radian) và hai hướng vuông góc dựng cung. */
function sweep(center: Vec3, a: Vec3, b: Vec3, normal?: Vec3) {
  const u = unit(sub(a, center));
  const v = unit(sub(b, center));
  const c = cross(u, v);
  const angle = Math.atan2(norm(c), dot(u, v));
  const axis = normal ?? unit(c);
  // đi từ u về phía v
  const side = unit(cross(axis, u));
  const towards = dot(side, v) < 0 ? scale(side, -1) : side;
  return { u, side: towards, angle };
}

export interface Arc {
  /** Độ, 0…180. */
  angle: number;
  length: number;
  /** Điểm của cung, t từ 0 (a) tới 1 (b). */
  at: (t: number) => Vec3;
}
const arcOf = (center: Vec3, radius: number, { u, side, angle }: ReturnType<typeof sweep>): Arc => ({
  angle: (angle * 180) / Math.PI,
  length: radius * angle,
  at: (t) => add(center, add(scale(u, radius * Math.cos(angle * t)), scale(side, radius * Math.sin(angle * t)))),
});

/** Cung ngắn giữa hai điểm của một đường tròn; hai điểm đối nhau thì đi theo chiều dương quanh pháp tuyến. */
export function circleArc(circle: Circle, a: Vec3, b: Vec3): OnSurface<Arc> {
  const tol = ON * circle.radius;
  const off = (p: Vec3) => Math.abs(dist(p, circle.center) - circle.radius) > tol || Math.abs(dot(sub(p, circle.center), circle.normal)) > tol;
  if (off(a) || off(b)) return no('off-surface');
  if (dist(a, b) <= tol) return no('same');
  return got(arcOf(circle.center, circle.radius, sweep(circle.center, a, b, circle.normal)));
}

function greatPoints(s: Surface, a: Vec3, b: Vec3): OnSurface<null> {
  if (s.kind !== 'sphere') return no('sphere-only');
  if (!isOnSurface(s, a) || !isOnSurface(s, b)) return no('off-surface');
  if (dist(a, b) <= ON * s.radius) return no('same');
  return norm(cross(unit(sub(a, s.center)), unit(sub(b, s.center)))) <= ON ? no('not-unique') : got(null);
}

export function greatCircle(s: Surface, a: Vec3, b: Vec3): OnSurface<Circle> {
  const ok = greatPoints(s, a, b);
  if (!ok.ok) return ok;
  return got({ center: s.center, radius: s.radius, normal: unit(cross(unit(sub(a, s.center)), unit(sub(b, s.center)))) });
}

/** Cung ngắn của đường tròn lớn qua hai điểm trên cầu (khoảng cách ngắn nhất trên mặt cầu). */
export function greatArc(s: Surface, a: Vec3, b: Vec3): OnSurface<Arc> {
  const ok = greatPoints(s, a, b);
  return ok.ok ? got(arcOf(s.center, s.radius, sweep(s.center, a, b))) : ok;
}
