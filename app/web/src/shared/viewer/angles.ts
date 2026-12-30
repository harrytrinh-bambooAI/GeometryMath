/**
 * Bốn loại góc và dữ liệu để vẽ cung (H2-05). Thuần: không DOM.
 * Đường–đường, đường–mặt, mặt–mặt: 0…90°. Nhị diện [P, d, Q]: 0…180°.
 */
import { dirOf, done, failed, hasNoLength, relationOf, type Built, type Seg } from './construct.ts';
import { add, cross, dist, distPointLine, dot, footOnLine, footOnPlane, norm, scale, sub, unit, type Plane, type Vec3 } from './geometry.ts';
import { meetLinePlane, meetPlanes } from './meets.ts';

export interface AngleMark {
  deg: number;
  vertex: Vec3;
  /** Hai tia đơn vị từ đỉnh; cung đi từ u sang v, quét đúng `deg` ≤ 180° quanh `axis`. */
  u: Vec3;
  v: Vec3;
  axis: Vec3;
  /** Đoạn vuông góc cần vẽ kèm: từ điểm tới chân. */
  feet: Array<{ from: Vec3; foot: Vec3 }>;
  /** Hai đường chéo nhau: đường qua đỉnh song song với đường thứ hai (vẽ nét phụ). */
  helper?: Seg;
}

/** Hướng đơn vị bất kỳ vuông góc với u. */
const across = (u: Vec3): Vec3 => unit(cross(u, Math.abs(u[0]) < 0.9 ? [1, 0, 0] : [0, 1, 0]));

/** `fallback`: trục khi hai tia thẳng hàng (0° hoặc 180°). */
function mark(vertex: Vec3, u: Vec3, v: Vec3, feet: AngleMark['feet'] = [], fallback = across(u)): AngleMark {
  const n = cross(u, v);
  const sine = norm(n);
  return { deg: (Math.atan2(sine, dot(u, v)) * 180) / Math.PI, vertex, u, v, axis: sine > 1e-9 ? unit(n) : fallback, feet };
}

/** Điểm trên cung bán kính `r`, t = 0 ở tia u, t = 1 ở tia v. */
export function arcPoint(m: AngleMark, t: number, r: number): Vec3 {
  const a = (t * m.deg * Math.PI) / 180;
  return add(m.vertex, add(scale(m.u, r * Math.cos(a)), scale(cross(m.axis, m.u), r * Math.sin(a))));
}

/** Hướng của đường, về phía đầu mút xa đỉnh hơn (tia vẽ đè lên phần đường có thật). */
const rayAlong = (l: Seg, from: Vec3): Vec3 => unit(sub(dist(l.a, from) > dist(l.b, from) ? l.a : l.b, from));
const acute = (u: Vec3, v: Vec3): Vec3 => (dot(u, v) < 0 ? scale(v, -1) : v);

/** `at`: đỉnh chọn trên đường thứ nhất khi hai đường chéo nhau (mặc định đầu `a`). */
export function lineLineAngle(l: Seg, m: Seg, at?: Vec3): Built<AngleMark> {
  if (hasNoLength(l) || hasNoLength(m)) return failed('same');
  const r = relationOf(l, m);
  if (r.kind === 'parallel' || r.kind === 'same') return failed(r.kind);
  if (r.kind === 'intersect') {
    const u = rayAlong(l, r.point);
    return done(mark(r.point, u, acute(u, rayAlong(m, r.point))));
  }
  const vertex = at ?? l.a;
  if (distPointLine(vertex, l.a, dirOf(l)) > 1e-7 * dist(l.a, l.b)) return failed('outside');
  const u = rayAlong(l, vertex);
  const v = acute(u, unit(dirOf(m)));
  return done({ ...mark(vertex, u, v), helper: { a: vertex, b: add(vertex, scale(v, dist(m.a, m.b))) } });
}

/** Góc giữa đường và hình chiếu của nó trên mặt: đỉnh là giao điểm, kèm chân đường vuông góc từ một đầu đường. */
export function linePlaneAngle(l: Seg, pl: Plane): Built<AngleMark> {
  const x = meetLinePlane(l, pl);
  if (!x.ok) return x;
  const vertex = x.v;
  const from = dist(l.a, vertex) > dist(l.b, vertex) ? l.a : l.b;
  const foot = footOnPlane(pl, from);
  const u = unit(sub(from, vertex));
  // đường vuông góc mặt: hình chiếu là một điểm, lấy tia bất kỳ trong mặt
  const flat = dist(foot, vertex) <= 1e-9 * dist(from, vertex) ? across(pl.n) : unit(sub(foot, vertex));
  return done(mark(vertex, u, flat, [{ from, foot }]));
}

/** Góc phẳng tại một điểm của giao tuyến: điểm gần `at` nhất, hai tia mở về phía `at`. */
export function planePlaneAngle(p: Plane, q: Plane, at: Vec3 = [0, 0, 0]): Built<AngleMark> {
  const edge = meetPlanes(p, q, at);
  if (!edge.ok) return edge;
  const vertex = scale(add(edge.v.a, edge.v.b), 0.5);
  const e = unit(dirOf(edge.v));
  const first = unit(cross(p.n, e));
  const u = dot(first, sub(at, vertex)) < 0 ? scale(first, -1) : first;
  return done(mark(vertex, u, acute(u, unit(cross(q.n, e)))));
}

/** Góc nhị diện [P, d, Q]: đỉnh là chân của P trên cạnh d; `feet[1]` là chân của Q trên cạnh. */
export function dihedralAngle(p: Vec3, edge: Seg, q: Vec3): Built<AngleMark> {
  if (hasNoLength(edge)) return failed('same');
  const d = dirOf(edge);
  const h = footOnLine(p, edge.a, d);
  const k = footOnLine(q, edge.a, d);
  const tol = 1e-7 * Math.max(dist(edge.a, edge.b), dist(p, edge.a), dist(q, edge.a));
  if (dist(p, h) <= tol || dist(q, k) <= tol) return failed('on-line');
  return done(mark(h, unit(sub(p, h)), unit(sub(q, k)), [{ from: p, foot: h }, { from: q, foot: k }], unit(d)));
}
