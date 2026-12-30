/**
 * Toán cho mặt cong (nón, trụ, cầu) trên bộ xem chiếu song song (TECH-HINH-3D mục 6). Thuần: không DOM, không React.
 * Mọi khối ở đây là khối đặc lồi: nón và trụ gồm cả đáy. `eye` là hướng đơn vị từ hình về phía mắt (`camera.eyeDir`).
 */
import { add, cross, dot, lerp, planarHull, polygonArea, samePoint, scale, sub, unit, type Plane, type Vec3 } from './geometry.ts';
import type { Surface } from './solids.ts';
import type { Run } from './visibility.ts';

/**
 * Hệ toạ độ riêng của khối: gốc ở tâm đáy (cầu: tâm cầu), z dọc trục.
 * Bán kính tại độ cao z của nón là radius·(1 − z/height).
 */
export interface Frame {
  kind: Surface['kind'];
  center: Vec3;
  u: Vec3;
  v: Vec3;
  w: Vec3;
  radius: number;
  /** Cầu: 0. */
  height: number;
  /** Nón: độ cao của đỉnh; nón cụt thì lớn hơn `height`. Khối khác: bằng `height`. */
  full: number;
}
export function frameOf(s: Surface): Frame {
  const axis = s.kind === 'cone' ? sub(s.apex!, s.center) : (s.axis ?? [0, 0, 1]);
  const w = unit(axis);
  const u = unit(Math.abs(w[1]) < 0.9 ? cross([0, 1, 0], w) : cross([0, 0, 1], w));
  const full = s.kind === 'cone' ? Math.hypot(...axis) : s.kind === 'cylinder' ? s.height! : 0;
  const height = s.kind === 'cone' && s.topRadius !== undefined ? s.height! : full;
  return { kind: s.kind, center: s.center, u, v: cross(w, u), w, radius: s.radius, height, full };
}
export const turn = (f: Frame, a: Vec3): Vec3 => [dot(a, f.u), dot(a, f.v), dot(a, f.w)];
export const toLocal = (f: Frame, p: Vec3): Vec3 => turn(f, sub(p, f.center));
export const toWorld = (f: Frame, [x, y, z]: Vec3): Vec3 => add(f.center, add(scale(f.u, x), add(scale(f.v, y), scale(f.w, z))));
export const radiusAt = (f: Frame, z: number): number => (f.kind === 'cone' ? f.radius * (1 - z / f.full) : f.radius);

/** F(o + t·d) = A·t² + B·t + C; F < 0 là phía trong mặt bậc hai (chưa xét hai đáy). */
function coefficients(f: Frame, o: Vec3, d: Vec3): [number, number, number] {
  if (f.kind === 'sphere') return [dot(d, d), 2 * dot(o, d), dot(o, o) - f.radius ** 2];
  const k = f.kind === 'cone' ? f.radius / f.full : 0;
  const r = radiusAt(f, o[2]);
  return [
    d[0] ** 2 + d[1] ** 2 - (k * d[2]) ** 2,
    2 * (o[0] * d[0] + o[1] * d[1] + k * r * d[2]),
    o[0] ** 2 + o[1] ** 2 - r * r,
  ];
}

/** Đoạn [lo, hi] của tham số t mà đường o + t·d (toạ độ riêng) nằm trong khối; khối lồi nên chỉ có một đoạn. */
function chord(f: Frame, o: Vec3, d: Vec3): [number, number] | null {
  let ta = -Infinity;
  let tb = Infinity;
  if (f.kind !== 'sphere') {
    if (Math.abs(d[2]) < 1e-12) {
      if (o[2] < -1e-9 || o[2] > f.height + 1e-9) return null;
    } else {
      const t0 = -o[2] / d[2];
      const t1 = (f.height - o[2]) / d[2];
      ta = Math.min(t0, t1);
      tb = Math.max(t0, t1);
    }
  }
  const [A, B, C] = coefficients(f, o, d);
  const cuts = [ta, tb];
  const keep = (t: number) => {
    if (t > ta && t < tb) cuts.push(t);
  };
  if (Math.abs(A) < 1e-12) {
    if (Math.abs(B) > 1e-12) keep(-C / B);
  } else {
    const disc = B * B - 4 * A * C;
    if (disc > 0) {
      const q = -(B + (B < 0 ? -1 : 1) * Math.sqrt(disc)) / 2;
      keep(q / A);
      if (q !== 0) keep(C / q);
    }
  }
  cuts.sort((x, y) => x - y);
  // đường nằm ngay trên mặt (đường sinh nhìn dọc) không tính là ở trong
  const tol = 1e-12 * f.radius ** 2;
  let lo = Infinity;
  let hi = -Infinity;
  for (let i = 0; i + 1 < cuts.length; i++) {
    const x = cuts[i]!;
    const y = cuts[i + 1]!;
    const mid = Number.isFinite(x) ? (Number.isFinite(y) ? (x + y) / 2 : x + 1) : Number.isFinite(y) ? y - 1 : 0;
    if ((A * mid + B) * mid + C < -tol) {
      lo = Math.min(lo, x);
      hi = Math.max(hi, y);
    }
  }
  return lo < hi ? [lo, hi] : null;
}

/** Mặt cong chỉ che khi hình không có mặt phẳng nào (cầu ngoại tiếp không làm lập phương thành nét đứt). */
export const occludingSurfaces = (surfaces: readonly Surface[], faceCount: number): Surface[] => (faceCount ? [] : [...surfaces]);

function hiddenIn(p: Vec3, eye: Vec3, frames: readonly Frame[]): boolean {
  return frames.some((f) => {
    const c = chord(f, toLocal(f, p), turn(f, eye));
    // tia từ p về mắt còn phải đi một đoạn thật sự trong khối; chạm sượt thì không che
    return c !== null && c[1] - Math.max(c[0], 0) > 1e-6 * Math.max(1, f.radius);
  });
}
export const isHiddenBySurfaces = (p: Vec3, eye: Vec3, surfaces: readonly Surface[]): boolean => hiddenIn(p, eye, surfaces.map(frameOf));

/**
 * Nghiệm của đa thức bậc ≤ 2 cho bởi hàm `g` (khớp từ g(0), g(½), g(1)), kèm đỉnh parabol để không sót nghiệm kép
 * bị làm tròn thành vô nghiệm. Thừa ứng viên thì vô hại: các khúc cùng trạng thái được gộp.
 */
function candidates(g: (s: number) => number, out: number[]): void {
  const g0 = g(0);
  const gm = g(0.5);
  const g1 = g(1);
  const a = 2 * g0 - 4 * gm + 2 * g1;
  const b = -3 * g0 + 4 * gm - g1;
  if (Math.abs(a) <= 1e-10 * (Math.abs(b) + Math.abs(g0))) {
    if (b !== 0) out.push(-g0 / b);
    return;
  }
  out.push(-b / (2 * a));
  const disc = b * b - 4 * a * g0;
  if (disc <= 0) return;
  const q = -(b + (b < 0 ? -1 : 1) * Math.sqrt(disc)) / 2;
  out.push(q / a);
  if (q !== 0) out.push(g0 / q);
}

/** Tham số trên đoạn [a, b] nơi trạng thái khuất sau khối `f` có thể đổi. */
function transitions(f: Frame, a: Vec3, b: Vec3, eye: Vec3, out: number[]): void {
  const o0 = toLocal(f, a);
  const o1 = toLocal(f, b);
  const d = turn(f, eye);
  const at = (s: number) => lerp(o0, o1, s);
  // đoạn đi vào / ra mặt bậc hai
  candidates((s) => coefficients(f, at(s), d)[2], out);
  // hình chiếu của đoạn cắt đường biên: biệt thức theo s bằng 0 (và B = 0 khi A = 0)
  candidates((s) => {
    const [A, B, C] = coefficients(f, at(s), d);
    return B * B - 4 * A * C;
  }, out);
  candidates((s) => coefficients(f, at(s), d)[1], out);
  if (f.kind === 'sphere') return;
  for (const z of [0, f.height]) {
    candidates((s) => at(s)[2] - z, out); // đoạn xuyên mặt phẳng đáy
    const r = radiusAt(f, z);
    if (r <= 0 || Math.abs(d[2]) < 1e-12) continue;
    // hình chiếu của đoạn cắt mép đáy
    candidates((s) => {
      const p = at(s);
      const t = (z - p[2]) / d[2];
      return (p[0] + t * d[0]) ** 2 + (p[1] + t * d[1]) ** 2 - r * r;
    }, out);
  }
}

function pushRun(runs: Run[], from: number, to: number, hidden: boolean): void {
  const last = runs[runs.length - 1];
  if (last && last.hidden === hidden) last.to = to;
  else runs.push({ from, to, hidden });
}

/** Khúc thấy / khuất của đoạn [a, b] (tham số 0…1), điểm chuyển tính bằng nghiệm bậc hai. Cùng dạng `segmentRuns`. */
export function surfaceRuns(a: Vec3, b: Vec3, eye: Vec3, surfaces: readonly Surface[]): Run[] {
  const frames = surfaces.map(frameOf);
  const all: number[] = [];
  for (const f of frames) transitions(f, a, b, eye, all);
  const ts = [0, ...all.filter((t) => t > 1e-9 && t < 1 - 1e-9).sort((x, y) => x - y), 1];
  const runs: Run[] = [];
  let from = 0;
  for (let i = 1; i < ts.length; i++) {
    const to = ts[i]!;
    if (to - from <= 1e-9) continue;
    pushRun(runs, from, to, hiddenIn(lerp(a, b, (from + to) / 2), eye, frames));
    from = to;
  }
  return runs;
}

/** Điểm trên đường tròn theo tham số 0…1. */
export function circleAt(center: Vec3, radius: number, normal: Vec3): (t: number) => Vec3 {
  const n = unit(normal);
  const u = unit(Math.abs(n[0]) < 0.9 ? cross(n, [1, 0, 0]) : cross(n, [0, 1, 0]));
  const v = cross(n, u);
  return (t) => {
    const a = 2 * Math.PI * t;
    return add(center, add(scale(u, radius * Math.cos(a)), scale(v, radius * Math.sin(a))));
  };
}

/**
 * Khúc thấy / khuất của đường cong `at(t)`, t trong 0…1: xét theo `segments` khúc trên chính đường cong (không phải
 * trên dây cung), điểm chuyển tìm bằng chia đôi. Khúc khuất ngắn hơn một bước chia có thể bị bỏ sót.
 */
export function curveRuns(at: (t: number) => Vec3, eye: Vec3, surfaces: readonly Surface[], segments = 64): Run[] {
  const frames = surfaces.map(frameOf);
  const hidden = (t: number) => hiddenIn(at(t), eye, frames);
  const runs: Run[] = [];
  let from = 0;
  let state = hidden(0);
  for (let i = 1; i <= segments; i++) {
    const t = i / segments;
    const next = hidden(t);
    if (next === state) continue;
    let lo = (i - 1) / segments;
    let hi = t;
    for (let k = 0; k < 24; k++) {
      const m = (lo + hi) / 2;
      if (hidden(m) === state) lo = m;
      else hi = m;
    }
    pushRun(runs, from, hi, state);
    from = hi;
    state = next;
  }
  if (from < 1) pushRun(runs, from, 1, state);
  return runs;
}

/**
 * Đường biên nhìn thấy của mặt cong (đường tròn đáy của nón, trụ đã có trong `solid.circles`).
 * Cầu: đường tròn bán kính R vuông góc hướng nhìn. Nón, trụ: hai đường sinh [điểm đáy, điểm trên], hoặc không có
 * (nhìn gần dọc trục).
 */
export function silhouette(s: Surface, eye: Vec3): { lines: Array<[Vec3, Vec3]>; circle: { center: Vec3; radius: number; normal: Vec3 } | null } {
  if (s.kind === 'sphere') return { lines: [], circle: { center: s.center, radius: s.radius, normal: unit(eye) } };
  const f = frameOf(s);
  const [x, y, z] = turn(f, unit(eye));
  // pháp tuyến tại đường sinh θ tỉ lệ (h·cos θ, h·sin θ, r) với nón và (cos θ, sin θ, 0) với trụ; biên khi n·eye = 0
  const flat = Math.hypot(x, y);
  const c = s.kind === 'cone' ? (-f.radius * z) / (f.full * flat) : 0;
  if (flat < 1e-9 || Math.abs(c) >= 1 - 1e-12) return { lines: [], circle: null };
  const psi = Math.atan2(y, x);
  const lines = [-1, 1].map((side): [Vec3, Vec3] => {
    const a = psi + side * Math.acos(c);
    const cos = Math.cos(a);
    const sin = Math.sin(a);
    const top = radiusAt(f, f.height);
    return [toWorld(f, [f.radius * cos, f.radius * sin, 0]), toWorld(f, [top * cos, top * sin, f.height])];
  });
  return { lines, circle: null };
}

/**
 * Chỗ tia chạm mặt khối, lấy giao gần mắt nhất trên đường `p + t·eye` (chiếu song song nên `p` là điểm bất kỳ trên
 * tia, t có thể âm). `part`: thân, đáy dưới hay đáy trên.
 */
export function hitSurface(p: Vec3, eye: Vec3, s: Surface): { t: number; point: Vec3; part: 'lateral' | 'base' | 'top' } | null {
  const f = frameOf(s);
  const o = toLocal(f, p);
  const d = turn(f, eye);
  const c = chord(f, o, d);
  if (!c) return null;
  const t = c[1];
  const z = o[2] + t * d[2];
  const flat = f.kind !== 'sphere';
  const capped = f.kind === 'cylinder' || f.height < f.full;
  const part = flat && Math.abs(z) < 1e-9 ? 'base' : capped && Math.abs(z - f.height) < 1e-9 ? 'top' : 'lateral';
  return { t, point: add(p, scale(eye, t)), part };
}

export type Section =
  | { kind: 'none' }
  /** Tiếp xúc: một điểm, hoặc hai đầu đường sinh tiếp xúc. */
  | { kind: 'tangent'; points: Vec3[] }
  | {
      /** `polygon`: tam giác, hình chữ nhật (mặt phẳng qua đỉnh nón hoặc song song trục trụ). */
      kind: 'circle' | 'ellipse' | 'parabola' | 'hyperbola' | 'polygon';
      /** Đường viền khép kín, theo thứ tự vòng quanh pháp tuyến. */
      points: Vec3[];
      area: number;
      /** Mặt phẳng cắt qua đáy: viền có dây cung đáy, diện tích tính theo đa giác. */
      truncated: boolean;
      center?: Vec3;
      radius?: number;
    };

/** Số đường sinh (hoặc số điểm của đường tròn) khi dựng viền thiết diện. */
const SAMPLES = 96;

function circleSection(center: Vec3, radius: number, normal: Vec3): Section {
  const at = circleAt(center, radius, normal);
  const points = Array.from({ length: SAMPLES }, (_, i) => at(i / SAMPLES));
  return { kind: 'circle', points, area: Math.PI * radius * radius, truncated: false, center, radius };
}
function touching(points: Vec3[]): Section {
  return { kind: 'tangent', points };
}

/** Thiết diện của mặt phẳng `plane` (n đơn vị) với khối đặc. */
export function sectionOf(plane: Plane, s: Surface): Section {
  const f = frameOf(s);
  const n = turn(f, plane.n);
  const d = plane.d - dot(plane.n, s.center);
  const tol = 1e-9 * Math.max(1, f.radius, f.height);

  if (s.kind === 'sphere') {
    const gap = f.radius - Math.abs(d);
    if (gap < -tol) return { kind: 'none' };
    const center = add(s.center, scale(plane.n, d));
    return gap <= tol ? touching([center]) : circleSection(center, Math.sqrt(f.radius ** 2 - d * d), plane.n);
  }

  const flat = Math.hypot(n[0], n[1]);
  if (flat < 1e-12) {
    const z = d / n[2];
    if (z < -tol || z > f.height + tol) return { kind: 'none' };
    const center = toWorld(f, [0, 0, z]);
    const r = radiusAt(f, z);
    return r <= tol ? touching([center]) : circleSection(center, r, plane.n);
  }

  const pts: Vec3[] = [];
  const side = (p: Vec3) => dot(n, p) - d;
  // giao với các đường sinh; bắt đầu từ phương vị của pháp tuyến để lấy đúng điểm cao / thấp nhất và đường tiếp xúc
  const start = Math.atan2(n[1], n[0]);
  const top = radiusAt(f, f.height);
  for (let i = 0; i < SAMPLES; i++) {
    const a = start + (2 * Math.PI * i) / SAMPLES;
    const p: Vec3 = [f.radius * Math.cos(a), f.radius * Math.sin(a), 0];
    const q: Vec3 = [top * Math.cos(a), top * Math.sin(a), f.height];
    const sp = side(p);
    const sq = side(q);
    const pOn = Math.abs(sp) <= tol;
    const qOn = Math.abs(sq) <= tol;
    if (pOn) pts.push(p);
    if (qOn) pts.push(q);
    if (!pOn && !qOn && sp * sq < 0) pts.push(lerp(p, q, sp / (sp - sq)));
  }
  // dây cung trên hai đáy
  let truncated = false;
  for (const z of [0, f.height]) {
    const r = radiusAt(f, z);
    if (r <= 0) continue;
    const c = (d - n[2] * z) / flat; // khoảng cách có dấu từ tâm đáy tới giao tuyến
    const gap = r - Math.abs(c);
    if (gap < -tol) continue;
    const half = gap <= tol ? 0 : Math.sqrt(r * r - c * c);
    truncated ||= half > 0;
    const [ex, ey] = [n[0] / flat, n[1] / flat];
    for (const k of half ? [-half, half] : [0]) pts.push([c * ex - k * ey, c * ey + k * ex, z]);
  }

  const world = pts.map((p) => toWorld(f, p));
  const hull = planarHull(world, plane.n);
  if (!hull.length) return { kind: 'none' };
  const area = hull.length < 3 ? 0 : polygonArea(hull);
  if (area <= tol * Math.max(f.radius, f.height)) return touching(extremes(hull));

  const out = (kind: 'ellipse' | 'parabola' | 'hyperbola' | 'polygon', exact = area): Section => ({ kind, points: hull, area: exact, truncated });
  if (s.kind === 'cylinder') {
    if (Math.abs(n[2]) < 1e-12) return out('polygon');
    return out('ellipse', truncated ? area : (Math.PI * f.radius ** 2) / Math.abs(n[2]));
  }
  if (Math.abs(n[2] * f.full - d) <= tol) return out('polygon'); // qua đỉnh
  if (Math.abs(n[2]) < 1e-12) return out('hyperbola');
  const k = f.radius / f.full;
  const m = flat / Math.abs(n[2]);
  if (Math.abs(k * m - 1) < 1e-9) return out('parabola');
  if (k * m > 1) return out('hyperbola');
  if (truncated) return out('ellipse');
  const H = f.full - d / n[2]; // đỉnh nón cao hơn giao điểm của mặt phẳng với trục
  return out('ellipse', (Math.PI * (k * H) ** 2 * Math.hypot(1, m)) / (1 - (k * m) ** 2) ** 1.5);
}

/** Thiết diện suy biến: giữ một điểm, hoặc hai đầu xa nhau nhất của đoạn tiếp xúc. */
function extremes(ps: readonly Vec3[]): Vec3[] {
  const a = ps[0]!;
  const far = (from: Vec3) => ps.reduce((best, p) => (Math.hypot(...sub(p, from)) > Math.hypot(...sub(best, from)) ? p : best), from);
  const b = far(a);
  const c = far(b);
  return samePoint(b, c) ? [b] : [b, c];
}
