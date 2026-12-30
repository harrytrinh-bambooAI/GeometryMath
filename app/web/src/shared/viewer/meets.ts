/** Giao đường–mặt, giao tuyến hai mặt, đoạn vuông góc chung (H2-03). Thuần: không DOM. */
import { dirOf, done, failed, hasNoLength, PARALLEL, relationOf, type Built, type Seg } from './construct.ts';
import { add, cross, dot, norm, samePlane, scale, signedDist, sub, unit, type Plane, type Vec3 } from './geometry.ts';

/** `within: 'segment'`: giao nằm ngoài đoạn a–b thì coi như không có (như `meetLL` của `doc.ts`). */
export function meetLinePlane(l: Seg, pl: Plane, within: 'segment' | 'line' = 'line'): Built<Vec3> {
  if (hasNoLength(l)) return failed('same');
  const d = dirOf(l);
  const rate = dot(pl.n, d);
  const gap = signedDist(pl, l.a);
  if (Math.abs(rate) <= PARALLEL * norm(d)) return failed(Math.abs(gap) <= 1e-7 * norm(d) ? 'in-plane' : 'parallel');
  const t = -gap / rate;
  if (within === 'segment' && (t < -1e-9 || t > 1 + 1e-9)) return failed('outside');
  return done(add(l.a, scale(d, t)));
}

/**
 * Giao tuyến của hai mặt phẳng: đoạn dài `span`, giữa đoạn là điểm trên giao tuyến gần `near` nhất
 * (nơi gọi đưa tâm và cỡ hình để đoạn vẽ nằm cạnh hình).
 */
export function meetPlanes(p: Plane, q: Plane, near: Vec3 = [0, 0, 0], span = 1): Built<Seg> {
  const u = cross(p.n, q.n);
  if (norm(u) <= PARALLEL) return failed(samePlane(p, q, 1e-7 * Math.max(span, Math.abs(p.d))) ? 'same' : 'parallel');
  const dir = unit(u);
  // chuyển gốc về `near` để hình nằm xa gốc toạ độ không mất chữ số
  const dp = -signedDist(p, near);
  const dq = -signedDist(q, near);
  const onBoth = add(near, scale(cross(sub(scale(q.n, dp), scale(p.n, dq)), u), 1 / dot(u, u)));
  const mid = add(onBoth, scale(dir, dot(sub(near, onBoth), dir)));
  return done({ a: add(mid, scale(dir, -span / 2)), b: add(mid, scale(dir, span / 2)) });
}

/** Đoạn vuông góc chung của hai đường chéo nhau: `a` trên đường thứ nhất, `b` trên đường thứ hai. */
export function commonPerpendicular(l: Seg, m: Seg): Built<Seg> {
  if (hasNoLength(l) || hasNoLength(m)) return failed('same');
  const r = relationOf(l, m);
  if (r.kind !== 'skew') return failed(r.kind);
  const [u, v] = [dirOf(l), dirOf(m)];
  const n = cross(u, v);
  const w = sub(m.a, l.a);
  const k = 1 / dot(n, n);
  return done({ a: add(l.a, scale(u, dot(cross(w, v), n) * k)), b: add(m.a, scale(v, dot(cross(w, u), n) * k)) });
}
