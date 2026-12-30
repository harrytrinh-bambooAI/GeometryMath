/**
 * Song song, vuông góc, hình chiếu (vuông góc và song song), đối xứng, trung trực (H2-02). Thuần: không DOM.
 * Đường trả về đi từ điểm đã cho (`a`); `b` là chân trên đích khi có, không thì một điểm để lấy hướng.
 */
import { dirOf, done, failed, hasNoLength, PARALLEL, relationOf, type Built, type Seg } from './construct.ts';
import { add, cross, dist, dot, footOnLine, footOnPlane, norm, scale, signedDist, sub, unit, type Plane, type Vec3 } from './geometry.ts';

export type Rel = 'par' | 'perp';
export type LineOrPlane = { line: Seg } | { plane: Plane };

const parallel = (u: Vec3, v: Vec3) => norm(cross(unit(u), unit(v))) <= PARALLEL;
const orthogonal = (u: Vec3, v: Vec3) => Math.abs(dot(unit(u), unit(v))) <= PARALLEL;
/** Điểm nằm trên mặt, sai số theo cỡ của chính toạ độ. */
const onPlane = (pl: Plane, p: Vec3, size = 0) => Math.abs(signedDist(pl, p)) <= 1e-7 * Math.max(size, norm(p), Math.abs(pl.d), 1e-9);
const onLine = (l: Seg, p: Vec3) => dist(p, footOnLine(p, l.a, dirOf(l))) <= 1e-7 * Math.max(dist(l.a, l.b), dist(p, l.a));
const planeAt = (normal: Vec3, p: Vec3): Plane => {
  const n = unit(normal);
  return { n, d: dot(n, p) };
};

/**
 * Đường qua `p`. `span`: độ dài đoạn lấy hướng khi không có chân (nơi gọi đưa cỡ hình).
 * `inPlane`: đường phải nằm trong mặt này (vuông góc với đường, hoặc song song với mặt khác).
 */
export function lineThrough(p: Vec3, rel: Rel, to: LineOrPlane, inPlane?: Plane, span = 1): Built<Seg> {
  if ('line' in to && hasNoLength(to.line)) return failed('same');
  const toward = (d: Vec3, length = span) => done<Seg>({ a: p, b: add(p, scale(unit(d), length)) });
  if ('plane' in to) {
    if (rel === 'perp') {
      const h = footOnPlane(to.plane, p);
      return onPlane(to.plane, p, span) ? toward(to.plane.n) : done({ a: p, b: h });
    }
    if (!inPlane) return failed('not-unique');
    if (!onPlane(inPlane, p, span)) return failed('outside');
    if (parallel(inPlane.n, to.plane.n)) return failed('not-unique');
    // nằm trên cả hai mặt: đường thu được là giao tuyến, không song song
    return onPlane(to.plane, p, span) ? failed('in-plane') : toward(cross(inPlane.n, to.plane.n));
  }
  const d = dirOf(to.line);
  const length = norm(d);
  if (rel === 'par') return onLine(to.line, p) ? failed('on-line') : done({ a: p, b: add(p, d) });
  if (inPlane) {
    if (!onPlane(inPlane, p, length)) return failed('outside');
    return parallel(d, inPlane.n) ? failed('not-unique') : toward(cross(inPlane.n, d), length);
  }
  return onLine(to.line, p) ? failed('not-unique') : done({ a: p, b: footOnLine(p, to.line.a, d) });
}

/**
 * Mặt phẳng qua điểm (`{ p }`) hoặc chứa đường (`{ l }`), song song hoặc vuông góc với các vật trong `to`:
 * qua điểm: ∥ mặt, ∥ hai đường, ⊥ đường, ⊥ hai mặt; chứa đường: ∥ đường khác, ∥ mặt, ⊥ mặt, ⊥ đường.
 */
export function planeThrough(through: { p: Vec3 } | { l: Seg }, rel: Rel, to: readonly LineOrPlane[]): Built<Plane> {
  const lines = to.flatMap((t) => ('line' in t ? [t.line] : []));
  const planes = to.flatMap((t) => ('plane' in t ? [t.plane] : []));
  if (lines.some(hasNoLength) || ('l' in through && hasNoLength(through.l))) return failed('same');
  const [m, m2] = lines;
  const [q, q2] = planes;
  const crossed = (u: Vec3, v: Vec3, p: Vec3): Built<Plane> => (parallel(u, v) ? failed('not-unique') : done(planeAt(cross(unit(u), unit(v)), p)));
  if ('p' in through) {
    const p = through.p;
    if (rel === 'par') {
      if (to.length === 1 && q) return onPlane(q, p) ? failed('same') : done(planeAt(q.n, p));
      return m && m2 ? crossed(dirOf(m), dirOf(m2), p) : failed('not-unique');
    }
    if (to.length === 1 && m) return done(planeAt(dirOf(m), p));
    return q && q2 ? crossed(q.n, q2.n, p) : failed('not-unique');
  }
  const l = through.l;
  const d = dirOf(l);
  if (to.length !== 1) return failed('not-unique');
  if (m) {
    if (rel === 'perp') return orthogonal(d, dirOf(m)) ? done(planeAt(dirOf(m), l.a)) : failed('impossible');
    // hai đường cắt nhau: mặt chứa cả hai, không song song
    return relationOf(l, m).kind === 'intersect' ? failed('in-plane') : crossed(d, dirOf(m), l.a);
  }
  if (rel === 'perp') return crossed(d, q!.n, l.a);
  if (!orthogonal(d, q!.n)) return failed('impossible');
  return onPlane(q!, l.a, norm(d)) ? failed('same') : done(planeAt(q!.n, l.a));
}

/** Hình chiếu của `p` lên đường hoặc mặt: vuông góc, hoặc song song theo phương `along`. */
export function project(p: Vec3, on: LineOrPlane, along?: Seg): Built<Vec3> {
  if (('line' in on && hasNoLength(on.line)) || (along && hasNoLength(along))) return failed('same');
  if (!along) return done('plane' in on ? footOnPlane(on.plane, p) : footOnLine(p, on.line.a, dirOf(on.line)));
  const d = dirOf(along);
  if ('plane' in on) {
    if (orthogonal(d, on.plane.n)) return failed('parallel');
    return done(sub(p, scale(d, signedDist(on.plane, p) / dot(on.plane.n, d))));
  }
  const r = relationOf({ a: p, b: add(p, d) }, on.line);
  if (r.kind === 'intersect') return done(r.point);
  return failed(r.kind === 'skew' ? 'skew' : 'parallel');
}

/** Ảnh đối xứng của `p` qua điểm, đường hoặc mặt. */
export function mirror(p: Vec3, over: { point: Vec3 } | LineOrPlane): Built<Vec3> {
  if ('line' in over && hasNoLength(over.line)) return failed('same');
  const foot = 'point' in over ? over.point : 'plane' in over ? footOnPlane(over.plane, p) : footOnLine(p, over.line.a, dirOf(over.line));
  return done(sub(scale(foot, 2), p));
}

/** Mặt phẳng trung trực của đoạn AB. */
export function perpBisector(a: Vec3, b: Vec3): Built<Plane> {
  if (hasNoLength({ a, b })) return failed('same');
  return done(planeAt(sub(b, a), scale(add(a, b), 0.5)));
}

/** Đường trung trực của đoạn AB trong mặt `pl` (A, B phải thuộc mặt đó): từ trung điểm, dài bằng AB. */
export function perpBisectorInPlane(a: Vec3, b: Vec3, pl: Plane): Built<Seg> {
  if (hasNoLength({ a, b })) return failed('same');
  const length = dist(a, b);
  if (!onPlane(pl, a, length) || !onPlane(pl, b, length)) return failed('outside');
  const mid = scale(add(a, b), 0.5);
  return done({ a: mid, b: add(mid, scale(unit(cross(pl.n, sub(b, a))), length)) });
}
