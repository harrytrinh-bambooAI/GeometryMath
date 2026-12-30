/**
 * Tiếp tuyến, tiếp diện từ một điểm ngoài và mặt phẳng tiếp xúc chứa một đường thẳng (H4-04). Thuần: không DOM.
 *
 * Hai nghiệm không đổi chỗ khi kéo: tiếp điểm trên cầu lấy điểm của đường tròn tiếp điểm gần gợi ý `near` (vị trí trước);
 * hai tiếp diện luôn xếp theo cùng một phía (dấu của tích có hướng), nên phần tử 0 vẫn là mặt cũ.
 */
import type { Circle } from './circles.ts';
import { dirOf, hasNoLength, type Seg } from './construct.ts';
import { add, cross, dist, distPointLine, dot, footOnLine, norm, scale, sub, unit, type Plane, type Vec3 } from './geometry.ts';
import { circleAt, frameOf } from './quadric.ts';
import type { Surface } from './solids.ts';
import { ON } from './surfaceCurves.ts';
import { sizeOf } from './surfacePoint.ts';
import { got, no, type OnSurface, type SurfaceWhy } from './surfaceWhy.ts';

export interface TangentPlane {
  plane: Plane;
  /** Cầu: tiếp điểm. Nón, trụ: một điểm trên đường sinh tiếp xúc (nối từ điểm ngoài tới đó là tiếp tuyến). */
  touch: Vec3;
  /** Nón, trụ: đường sinh tiếp xúc. */
  along?: Seg;
}

export interface FromPoint {
  /** Đường tròn tiếp điểm. */
  circle: Circle;
  /** Tiếp điểm đang chọn trên đường tròn đó. */
  touch: Vec3;
  /** Độ dài đoạn tiếp tuyến, mọi tiếp điểm như nhau. */
  length: number;
  line: Seg;
}

export function tangentsFromPoint(s: Surface, p: Vec3, near?: Vec3): OnSurface<FromPoint> {
  if (s.kind !== 'sphere') return no('sphere-only');
  const R = s.radius;
  const d = dist(p, s.center);
  if (Math.abs(d - R) <= ON * R) return no('on-surface');
  if (d < R) return no('inside');
  const axis = scale(sub(p, s.center), 1 / d);
  const center = add(s.center, scale(axis, (R * R) / d));
  const length = Math.sqrt((d - R) * (d + R));
  const circle: Circle = { center, radius: (R * length) / d, normal: axis };
  const hint = sub(near ?? add(s.center, [0, 0, R]), center);
  const inPlane = sub(hint, scale(axis, dot(hint, axis)));
  const touch = norm(inPlane) > ON * R ? add(center, scale(unit(inPlane), circle.radius)) : circleAt(center, circle.radius, axis)(0);
  return got({ circle, touch, length, line: { a: p, b: touch } });
}

/**
 * Các pháp tuyến đơn vị n ⊥ `dir` (đơn vị) thoả n·m = k, với m ⊥ dir: không có (|m| < k), một, hoặc hai theo phía
 * −1, +1 của dir × m. `tol` cùng đơn vị với m.
 */
function normals(dir: Vec3, m: Vec3, k: number, tol: number, none: SurfaceWhy): OnSurface<Vec3[]> {
  const size = norm(m);
  if (size < k - tol) return no(none);
  const a = scale(m, 1 / size);
  if (size <= k + tol) return got([a]);
  const cos = k / size;
  const sin = Math.sqrt((size - k) * (size + k)) / size;
  const b = unit(cross(dir, a));
  return got([-1, 1].map((side) => add(scale(a, cos), scale(b, side * sin))));
}

const planeAt = (n: Vec3, p: Vec3): Plane => ({ n, d: dot(n, p) });
const clamp = (x: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, x));

/** Tiếp diện của trụ, nón ứng với pháp tuyến ngoài `n`; `ref` chọn điểm chạm trên đường sinh (cùng độ cao với ref). */
function touching(s: Surface, n: Vec3, ref: Vec3): TangentPlane {
  const f = frameOf(s);
  const radial = unit(sub(n, scale(f.w, dot(n, f.w))));
  const a = add(s.center, scale(radial, f.radius));
  // đầu trên của đường sinh: đỉnh, vành trên của nón cụt, hoặc vành trên của trụ
  const rise = f.height / f.full;
  const top = s.kind === 'cone' ? add(a, scale(sub(s.apex!, a), rise)) : add(a, scale(f.w, f.height));
  // nón không lấy sát đỉnh: ở đó mọi tiếp diện chạm cùng một điểm
  const t = clamp(dot(sub(ref, s.center), f.w) / f.height, 0, s.kind === 'cone' && rise === 1 ? 0.9 : 1);
  const touch = add(a, scale(sub(top, a), t));
  return { plane: planeAt(n, touch), touch, along: s.kind === 'cone' ? { a: top, b: a } : { a, b: top } };
}

export function tangentPlanesThroughLine(s: Surface, line: Seg): OnSurface<TangentPlane[]> {
  if (hasNoLength(line)) return no('same');
  const f = frameOf(s);
  const tol = ON * sizeOf(f);
  const dir = unit(dirOf(line));

  if (s.kind === 'sphere') {
    const w = sub(footOnLine(s.center, line.a, dir), s.center);
    const ns = normals(dir, w, f.radius, tol, 'cuts');
    if (!ns.ok) return ns;
    return got(ns.v.map((n) => {
      const touch = add(s.center, scale(n, f.radius));
      return { plane: planeAt(n, touch), touch };
    }));
  }

  if (s.kind === 'cylinder') {
    const across = cross(dir, f.w);
    if (norm(across) <= 1e-9) {
      // đường song song trục: như tiếp tuyến của đường tròn từ một điểm
      const rel = sub(line.a, s.center);
      const m = sub(rel, scale(f.w, dot(rel, f.w)));
      const ns = normals(f.w, m, f.radius, tol, 'cuts');
      return ns.ok ? got(ns.v.map((n) => touching(s, n, line.a))) : ns;
    }
    let n = unit(across);
    let k = dot(n, sub(line.a, s.center));
    if (k < 0) [n, k] = [scale(n, -1), -k];
    if (Math.abs(k - f.radius) <= tol) return got([touching(s, n, line.a)]);
    return no(k < f.radius ? 'cuts' : 'impossible');
  }

  // nón: mọi tiếp diện qua đỉnh, pháp tuyến ngoài hợp với trục góc có cos = r / đường sinh
  const apex = s.apex!;
  const cos = f.radius / Math.hypot(f.radius, f.full);
  const rel = sub(line.a, apex);
  if (distPointLine(apex, line.a, dir) > tol) {
    let n = unit(cross(rel, dir));
    let k = dot(n, f.w);
    if (k < 0) [n, k] = [scale(n, -1), -k];
    if (Math.abs(k - cos) <= ON) return got([touching(s, n, line.a)]);
    return no(k < cos ? 'cuts' : 'impossible');
  }
  const ns = normals(dir, sub(f.w, scale(dir, dot(f.w, dir))), cos, ON, 'cuts');
  // đường qua đỉnh: điểm chọn chiều cao tiếp điểm là tâm đáy, để tiếp điểm không đổi khi đảo hai đầu đoạn
  return ns.ok ? got(ns.v.map((n) => touching(s, n, s.center))) : ns;
}

/** Nón, trụ: hai tiếp diện qua một điểm ngoài (đều chứa đường qua điểm đó và đỉnh, hoặc song song trục). */
export function tangentPlanesFromPoint(s: Surface, p: Vec3): OnSurface<TangentPlane[]> {
  // cầu có vô số tiếp diện qua một điểm
  if (s.kind === 'sphere') return no('not-unique');
  const f = frameOf(s);
  const tol = ON * sizeOf(f);
  if (s.kind === 'cone' && dist(p, s.apex!) <= tol) return no('apex');
  const line: Seg = s.kind === 'cone' ? { a: s.apex!, b: p } : { a: p, b: add(p, scale(f.w, f.height)) };
  const r = tangentPlanesThroughLine(s, line);
  if (!r.ok) return r.why === 'cuts' ? no('inside') : r;
  if (r.v.length === 1) return no('on-surface');
  return got(r.v.map((t) => touching(s, t.plane.n, p)));
}
