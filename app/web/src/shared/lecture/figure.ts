/**
 * T-261128-79 · UAT-12: dữ liệu hình tĩnh của bài giảng (máy chủ: knowledge/lecture-figures.json) -> hình học 2D để vẽ
 * SVG. Phép chiếu xiên kiểu sách giáo khoa (trục x sang phải, y vào sâu thu 1/2 nghiêng 35°, z lên). Thuần, chạy được
 * bằng node --test.
 */
export type V3 = [number, number, number];
export interface FigSeg {
  a: string;
  b: string;
  hl?: boolean;
  hl2?: boolean;
  dash?: boolean;
  label?: string;
}
export interface LectureFigureData {
  caption: string;
  legend?: string;
  flat?: boolean;
  points: Record<string, V3>;
  faces?: Array<{ pts: string[]; hl?: boolean; label?: string; labelAt?: string }>;
  segments?: FigSeg[];
  circles?: Array<{ c: V3; r: number; hl?: boolean; backDash?: boolean }>;
  sphere?: { c: string; r: number };
  rightAngles?: Array<{ at: string; a: string; b: string }>;
  angles?: Array<{ at: string; a: string; b: string; label?: string; hl?: boolean }>;
  labels?: string[];
}

export type P2 = [number, number];
const K = 0.5;
const ANG = (35 * Math.PI) / 180;

export function project(p: V3, flat = false): P2 {
  if (flat) return [p[0], -p[1]];
  return [p[0] + p[1] * K * Math.cos(ANG), -(p[2] + p[1] * K * Math.sin(ANG))];
}

const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const mul = (a: V3, k: number): V3 => [a[0] * k, a[1] * k, a[2] * k];
const len = (a: V3) => Math.hypot(a[0], a[1], a[2]);
const unit = (a: V3): V3 => {
  const l = len(a) || 1;
  return mul(a, 1 / l);
};

/** Dấu góc vuông tại `at` giữa hai hướng tới a, b (ô vuông cạnh s). */
export function rightAngle(at: V3, a: V3, b: V3, s = 0.3): V3[] {
  const u = mul(unit(sub(a, at)), s);
  const v = mul(unit(sub(b, at)), s);
  return [add(at, u), add(add(at, u), v), add(at, v)];
}

/** Cung góc tại `at` từ hướng a tới hướng b (nội suy cầu), bán kính r. */
export function arc(at: V3, a: V3, b: V3, r = 0.7, n = 16): V3[] {
  const u = unit(sub(a, at));
  const v = unit(sub(b, at));
  const dot = Math.min(1, Math.max(-1, u[0] * v[0] + u[1] * v[1] + u[2] * v[2]));
  const th = Math.acos(dot);
  const out: V3[] = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const s = Math.sin(th) || 1;
    const w1 = Math.sin((1 - t) * th) / s;
    const w2 = Math.sin(t * th) / s;
    out.push(add(at, mul(add(mul(u, w1), mul(v, w2)), r)));
  }
  return out;
}

/** Đường tròn nằm ngang (pháp tuyến z) tâm c bán kính r: điểm mẫu + cờ "phía sau" (y lớn hơn tâm). */
export function circle(c: V3, r: number, n = 48): Array<{ p: V3; back: boolean }> {
  const out: Array<{ p: V3; back: boolean }> = [];
  for (let i = 0; i <= n; i++) {
    const t = (2 * Math.PI * i) / n;
    const p: V3 = [c[0] + r * Math.cos(t), c[1] + r * Math.sin(t), c[2]];
    out.push({ p, back: Math.sin(t) > 1e-9 });
  }
  return out;
}

/** Khung bao 2D của mọi điểm (kể cả đường tròn, mặt cầu) để đặt viewBox. */
export function bounds(f: LectureFigureData): { minX: number; minY: number; maxX: number; maxY: number } {
  const pts: P2[] = Object.values(f.points).map((p) => project(p, f.flat));
  for (const c of f.circles ?? []) for (const s of circle(c.c, c.r)) pts.push(project(s.p, f.flat));
  if (f.sphere) {
    const c = project(f.points[f.sphere.c] ?? [0, 0, 0], f.flat);
    pts.push([c[0] - f.sphere.r, c[1] - f.sphere.r], [c[0] + f.sphere.r, c[1] + f.sphere.r]);
  }
  const xs = pts.map((p) => p[0]);
  const ys = pts.map((p) => p[1]);
  return { minX: Math.min(...xs), minY: Math.min(...ys), maxX: Math.max(...xs), maxY: Math.max(...ys) };
}
