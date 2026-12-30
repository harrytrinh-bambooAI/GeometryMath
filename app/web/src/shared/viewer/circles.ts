/**
 * Đường tròn nội / ngoại tiếp tam giác và đa giác (H2-04): tâm, bán kính, pháp tuyến; khúc thấy / khuất để vẽ; điểm gần
 * nhất để chạm. Thuần: không DOM.
 */
import { done, failed, solveRows, type Built } from './construct.ts';
import { add, centroid, cross, dist, distPointLine, dot, norm, polygonNormal, scale, sub, unit, type Vec3 } from './geometry.ts';
import { circleAt, isHiddenBySurfaces } from './quadric.ts';
import type { Surface } from './solids.ts';
import { triPoint } from './triangle.ts';
import { isHidden, type Occluder, type Run } from './visibility.ts';

export interface Circle {
  center: Vec3;
  radius: number;
  normal: Vec3;
}
export type CircleKind = 'in' | 'circum';

export function triangleCircle(a: Vec3, b: Vec3, c: Vec3, what: CircleKind): Built<Circle> {
  const o = triPoint(a, b, c, what);
  if (!o.ok) return o;
  const radius = what === 'circum' ? dist(o.v, a) : distPointLine(o.v, a, sub(b, a));
  return done({ center: o.v, radius, normal: unit(cross(sub(b, a), sub(c, a))) });
}

/** `poly`: đỉnh theo thứ tự đi vòng. Ngoại tiếp: mọi đỉnh cách đều tâm; nội tiếp: đa giác lồi, tâm cách đều mọi cạnh. */
export function polygonCircle(poly: readonly Vec3[], what: CircleKind): Built<Circle> {
  if (poly.length < 3) return failed('collinear');
  const o = centroid(poly);
  const size = Math.max(...poly.map((p) => dist(p, o)));
  const newell = polygonNormal(poly);
  if (norm(newell) <= 1e-9 * size * size) return failed('collinear');
  const n = unit(newell);
  if (poly.some((p) => Math.abs(dot(sub(p, o), n)) > 1e-7 * size)) return failed('not-coplanar');
  // toạ độ phẳng quanh trọng tâm, quy về cỡ 1
  const u = unit(sub(poly[0]!, o));
  const v = cross(n, u);
  const q = poly.map((p): [number, number] => [dot(sub(p, o), u) / size, dot(sub(p, o), v) / size]);
  const circle = (x: number, y: number, r: number) => done({ center: add(o, add(scale(u, x * size), scale(v, y * size))), radius: r * size, normal: n });
  const [x0, y0] = q[0]!;
  if (what === 'circum') {
    const c = solveRows(q.slice(1).map(([x, y]) => [2 * (x - x0), 2 * (y - y0), x * x + y * y - x0 * x0 - y0 * y0]), 2);
    if (!c) return failed('collinear');
    const r = Math.hypot(x0 - c[0]!, y0 - c[1]!);
    return q.every(([x, y]) => Math.abs(Math.hypot(x - c[0]!, y - c[1]!) - r) <= 1e-7 * r) ? circle(c[0]!, c[1]!, r) : failed('not-cyclic');
  }
  // mỗi cạnh: pháp tuyến hướng vào (a, b); tâm cách cạnh đúng r ⇔ a·x + b·y − r = a·xi + b·yi
  const rows: number[][] = [];
  for (let i = 0; i < q.length; i++) {
    const [ax, ay] = q[i]!;
    const [bx, by] = q[(i + 1) % q.length]!;
    const length = Math.hypot(bx - ax, by - ay);
    if (length <= 1e-7) return failed('same');
    const [a, b] = [(ay - by) / length, (bx - ax) / length];
    if (q.some(([x, y]) => a * (x - ax) + b * (y - ay) < -1e-7)) return failed('no-incircle'); // đa giác lõm
    rows.push([a, b, -1, a * ax + b * ay]);
  }
  const s = solveRows(rows, 3);
  const fits = s && s[2]! > 0 && rows.every(([a, b, , rhs]) => Math.abs(a! * s[0]! + b! * s[1]! - s[2]! - rhs!) <= 1e-7);
  return fits ? circle(s[0]!, s[1]!, s[2]!) : failed('no-incircle');
}

/** Tham số 0…1 nơi đường tròn đi qua mặt phẳng n·x = d (nghiệm đúng của a·cos + b·sin = k). */
function crossings(at: (t: number) => Vec3, center: Vec3, n: Vec3, d: number): number[] {
  const a = dot(n, sub(at(0), center));
  const b = dot(n, sub(at(0.25), center));
  const k = d - dot(n, center);
  const h = Math.hypot(a, b);
  if (h === 0 || Math.abs(k) > h) return [];
  const mid = Math.atan2(b, a);
  const half = Math.acos(k / h);
  return [mid - half, mid + half].map((angle) => (((angle / (2 * Math.PI)) % 1) + 1) % 1);
}

/**
 * Khúc thấy / khuất của đường tròn (tham số 0…1 của `circleAt`): sau mặt đa giác hoặc mặt cong. Với mặt đa giác, chỗ
 * đường tròn đi ngang mép hoặc xuyên mặt là nghiệm đúng, nên khúc khuất ngắn cũng không sót. Với mặt cong xét theo
 * `segments` khúc (khúc ngắn hơn một bước chia có thể bị bỏ sót, như `curveRuns`).
 * `surfaces`: chỉ đưa mặt cong được phép che (`occludingSurfaces`).
 */
export function circleRuns(
  circle: Circle,
  eye: Vec3,
  by: { occluders?: readonly Occluder[]; surfaces?: readonly Surface[]; scaleRef?: number },
  segments = 128,
): Run[] {
  const at = circleAt(circle.center, circle.radius, circle.normal);
  const hidden = (t: number) => {
    const p = at(t);
    return isHidden(p, eye, by.occluders ?? [], by.scaleRef) || isHiddenBySurfaces(p, eye, by.surfaces ?? []);
  };
  const cuts = Array.from({ length: segments + 1 }, (_, i) => i / segments);
  for (const o of by.occluders ?? []) {
    cuts.push(...crossings(at, circle.center, o.plane.n, o.plane.d));
    o.poly.forEach((a, i) => {
      const n = cross(sub(o.poly[(i + 1) % o.poly.length]!, a), eye);
      cuts.push(...crossings(at, circle.center, n, dot(n, a)));
    });
  }
  cuts.sort((a, b) => a - b);
  const runs: Run[] = [];
  let from = 0;
  let last = cuts[1]! / 2;
  let state = hidden(last);
  for (let i = 1; i + 1 < cuts.length; i++) {
    if (cuts[i + 1]! - cuts[i]! <= 1e-9) continue;
    const t = (cuts[i]! + cuts[i + 1]!) / 2;
    if (hidden(t) !== state) {
      let lo = last;
      let hi = t;
      for (let k = 0; k < 40; k++) {
        const mid = (lo + hi) / 2;
        if (hidden(mid) === state) lo = mid;
        else hi = mid;
      }
      runs.push({ from, to: hi, hidden: state });
      from = hi;
      state = !state;
    }
    last = t;
  }
  runs.push({ from, to: 1, hidden: state });
  return runs;
}

/** Điểm của đường tròn gần điểm chạm (x, y) nhất trên màn; `screen` là phép chiếu đang dùng, `distance` theo màn. */
export function nearestOnCircle(circle: Circle, screen: (p: Vec3) => readonly [number, number], x: number, y: number) {
  const at = circleAt(circle.center, circle.radius, circle.normal);
  const gap = (t: number) => {
    const [px, py] = screen(at(t));
    return Math.hypot(px - x, py - y);
  };
  const N = 256;
  const samples = Array.from({ length: N }, (_, i) => gap(i / N));
  const PHI = (Math.sqrt(5) - 1) / 2;
  let t = 0;
  let distance = samples[0]!;
  for (let i = 0; i < N; i++) {
    // mỗi đáy trũng của mẫu: thu hẹp bằng tỉ lệ vàng (đường tròn nhìn xiên có thể có hai đáy)
    if (samples[i]! > samples[(i + N - 1) % N]! || samples[i]! > samples[(i + 1) % N]!) continue;
    let lo = (i - 1) / N;
    let hi = (i + 1) / N;
    for (let k = 0; k < 60; k++) {
      const a = hi - PHI * (hi - lo);
      const b = lo + PHI * (hi - lo);
      if (gap(a) < gap(b)) hi = b;
      else lo = a;
    }
    const mid = (lo + hi) / 2;
    if (gap(mid) <= distance) [t, distance] = [(mid + 1) % 1, gap(mid)];
  }
  const point = at(t);
  const [px, py] = screen(point);
  return { t, point, distance: Math.hypot(px - x, py - y) };
}
