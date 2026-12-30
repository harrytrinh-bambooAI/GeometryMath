/** Tiếp diện và tiếp tuyến tại một điểm của nón, trụ, cầu (H4-03). Thuần: không DOM. */
import type { Seg } from './construct.ts';
import { add, cross, dot, norm, scale, sub, unit, type Plane, type Vec3 } from './geometry.ts';
import { frameOf, toLocal, toWorld } from './quadric.ts';
import type { Surface } from './solids.ts';
import { generatorAt, isOnSurface, lateralAt, ON } from './surfaceCurves.ts';
import { sizeOf } from './surfacePoint.ts';
import { got, no, type OnSurface } from './surfaceWhy.ts';

export interface TangentAt {
  plane: Plane;
  touch: Vec3;
  /** Nón, trụ: đường sinh mà tiếp diện chạm dọc theo. */
  along?: Seg;
}

/** Pháp tuyến đơn vị hướng ra ngoài tại `t`. */
function normalAt(s: Surface, t: Vec3): OnSurface<Vec3> {
  if (s.kind === 'sphere') return isOnSurface(s, t) ? got(unit(sub(t, s.center))) : no('off-surface');
  const u = lateralAt(s, t);
  if (!u.ok) return u;
  const f = frameOf(s);
  const angle = 2 * Math.PI * u.v;
  const [c, sn] = [Math.cos(angle), Math.sin(angle)];
  const local: Vec3 = s.kind === 'cone' ? unit([f.height * c, f.height * sn, f.radius]) : [c, sn, 0];
  return got(sub(toWorld(f, local), f.center));
}

export function tangentPlaneAt(s: Surface, t: Vec3): OnSurface<TangentAt> {
  const n = normalAt(s, t);
  if (!n.ok) return n;
  const plane: Plane = { n: n.v, d: dot(n.v, t) };
  if (s.kind === 'sphere') return got({ plane, touch: t });
  const g = generatorAt(s, t);
  return g.ok ? got({ plane, touch: t, along: g.v }) : g;
}

/**
 * Hai hướng của tiếp diện: `e1` theo đường tròn song song đáy, `e2` đi lên theo kinh tuyến hoặc đường sinh.
 * Ở cực cầu lấy phương vị 0.
 */
function tangentBasis(s: Surface, t: Vec3): OnSurface<{ n: Vec3; e1: Vec3; e2: Vec3 }> {
  const n = normalAt(s, t);
  if (!n.ok) return n;
  const f = frameOf(s);
  const [x, y] = toLocal(f, t);
  const rho = Math.hypot(x, y);
  const radial: Vec3 = rho <= ON * sizeOf(f) ? [1, 0, 0] : [x / rho, y / rho, 0];
  const e1 = sub(toWorld(f, [-radial[1], radial[0], 0]), f.center);
  return got({ n: n.v, e1, e2: unit(cross(n.v, e1)) });
}

/** Tiếp tuyến tại `t`, xoay `turnDeg` độ trong tiếp diện kể từ hướng song song đáy. Đoạn từ tiếp điểm, dài `span`. */
export function tangentLineAt(s: Surface, t: Vec3, turnDeg: number, span: number): OnSurface<Seg> {
  const basis = tangentBasis(s, t);
  if (!basis.ok) return basis;
  const { e1, e2 } = basis.v;
  const a = (turnDeg * Math.PI) / 180;
  return got({ a: t, b: add(t, scale(add(scale(e1, Math.cos(a)), scale(e2, Math.sin(a))), span)) });
}

/** Góc xoay để tiếp tuyến tại `t` hướng về `q` (lấy hình chiếu của q lên tiếp diện), dùng khi kéo đầu đường. */
export function turnToward(s: Surface, t: Vec3, q: Vec3): OnSurface<number> {
  const basis = tangentBasis(s, t);
  if (!basis.ok) return basis;
  const { e1, e2 } = basis.v;
  const v = sub(q, t);
  const [x, y] = [dot(v, e1), dot(v, e2)];
  if (Math.hypot(x, y) <= ON * norm(v) || norm(v) === 0) return no('not-unique');
  return got((Math.atan2(y, x) * 180) / Math.PI);
}
