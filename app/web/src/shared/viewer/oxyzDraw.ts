/**
 * Nét vẽ của màn Oxyz theo quy ước sách giáo khoa (phần thấy liền, phần khuất đứt), mảng mặt phẳng, đường tròn giao,
 * chỗ đặt nhãn. Thuần. Mặt phẳng là mảng trong mờ nhưng vẫn tính là che; mặt cầu che phần ở trong và ở sau.
 */
import { add, cross, dot, lerp, scale, sub, unit, type Plane, type Vec3 } from './geometry.ts';
import { isHidden, transitionParams, type Occluder, type Run } from './visibility.ts';
import { REACH, type Frame } from './oxyzView.ts';

export interface Ball {
  center: Vec3;
  radius: number;
}
export interface Occlusion {
  planes: Occluder[];
  balls: Ball[];
}
/** Sát mặt cầu trong khoảng này coi là nằm TRÊN mặt cầu (dây cung của đường tròn hơi lọt vào trong). */
const SKIN = 0.005;

/** `p` bị quả cầu che: nằm trên mặt cầu thì ở nửa sau; còn lại là tia từ `p` về phía mắt đi xuyên quả cầu. */
function behindBall(p: Vec3, eye: Vec3, b: Ball): boolean {
  const q = sub(p, b.center);
  const along = dot(q, eye);
  if (Math.abs(Math.hypot(...q) - b.radius) <= SKIN * b.radius) return along < -1e-9 * b.radius;
  const disc = along * along - (dot(q, q) - b.radius * b.radius);
  return disc > 0 && -along + Math.sqrt(disc) > 1e-9 * b.radius;
}
/** Chỗ trạng thái khuất vì quả cầu có thể đổi: mặt cầu, viền nhìn thấy, mặt phẳng qua tâm vuông góc hướng nhìn. */
function ballParams(a: Vec3, b: Vec3, eye: Vec3, ball: Ball): number[] {
  const q = sub(a, ball.center);
  const d = sub(b, a);
  const r = ball.radius;
  const roots = (u: Vec3, v: Vec3): number[] => {
    const [A, B, C] = [dot(v, v), 2 * dot(u, v), dot(u, u) - r * r];
    const disc = B * B - 4 * A * C;
    return A > 1e-12 && disc > 0 ? [(-B - Math.sqrt(disc)) / (2 * A), (-B + Math.sqrt(disc)) / (2 * A)] : [];
  };
  const flat = (w: Vec3) => sub(w, scale(eye, dot(w, eye)));
  const depth = dot(d, eye);
  return [...roots(q, d), ...roots(flat(q), flat(d)), ...(Math.abs(depth) > 1e-12 ? [-dot(q, eye) / depth] : [])];
}

export function visibleRuns(a: Vec3, b: Vec3, eye: Vec3, o: Occlusion): Run[] {
  const e = unit(eye);
  const ts = [...transitionParams(a, b, e, o.planes), ...o.balls.flatMap((ball) => ballParams(a, b, e, ball))]
    .filter((t) => t >= 0 && t <= 1)
    .sort((x, y) => x - y);
  const runs: Run[] = [];
  for (let i = 0; i + 1 < ts.length; i++) {
    const [from, to] = [ts[i]!, ts[i + 1]!];
    if (to - from < 1e-9) continue;
    const p = lerp(a, b, (from + to) / 2);
    const hidden = isHidden(p, e, o.planes) || o.balls.some((ball) => behindBall(p, e, ball));
    const last = runs[runs.length - 1];
    if (last && last.hidden === hidden) last.to = to;
    else runs.push({ from, to, hidden });
  }
  return runs;
}

type Screen = (p: Vec3) => { x: number; y: number };
/** Đường gấp khúc thành hai `d` của svg: nét thấy và nét khuất; khúc liền nhau nối tiếp để nét đứt đều. */
export function strokes(points: readonly Vec3[], eye: Vec3, o: Occlusion, screen: Screen): { solid: string; dashed: string } {
  const out = { solid: '', dashed: '' };
  const ends: Record<'solid' | 'dashed', string> = { solid: '', dashed: '' };
  const at = (p: Vec3) => {
    const s = screen(p);
    return `${Math.round(s.x * 10) / 10} ${Math.round(s.y * 10) / 10}`;
  };
  for (let i = 0; i + 1 < points.length; i++) {
    for (const r of visibleRuns(points[i]!, points[i + 1]!, eye, o)) {
      const key = r.hidden ? 'dashed' : 'solid';
      const [from, to] = [at(lerp(points[i]!, points[i + 1]!, r.from)), at(lerp(points[i]!, points[i + 1]!, r.to))];
      out[key] += ends[key] === from ? `L${to}` : `M${from}L${to}`;
      ends[key] = to;
    }
  }
  return out;
}

const circle = (center: Vec3, normal: Vec3, radius: number): Vec3[] => {
  const n = unit(normal);
  const u = unit(cross(n, Math.abs(n[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0]));
  const v = cross(n, u);
  return Array.from({ length: 65 }, (_, i) => {
    const t = (i * Math.PI) / 32;
    return add(center, add(scale(u, radius * Math.cos(t)), scale(v, radius * Math.sin(t))));
  });
};
/** Đường tròn viền của mặt cầu khi nhìn theo `eye`. */
export const silhouette = (center: Vec3, radius: number, eye: Vec3): Vec3[] => circle(center, eye, radius);
/** Đường tròn giao của mặt phẳng (n đơn vị) với mặt cầu; không cắt hoặc chỉ tiếp xúc: []. */
export function cutCircle(plane: Plane, center: Vec3, radius: number): Vec3[] {
  const h = dot(plane.n, center) - plane.d;
  const left = radius * radius - h * h;
  return left > 1e-9 * radius * radius ? circle(sub(center, scale(plane.n, h)), plane.n, Math.sqrt(left)) : [];
}

/** Mảng hình bình hành (vuông) của mặt phẳng, nằm gọn trong quả cầu khung nên không bị cắt ở mép. */
export function planePatch(plane: Plane, frame: Frame): Vec3[] {
  const n = unit(plane.n);
  const h = dot(plane.n, frame.center) - plane.d;
  const reach = REACH * frame.radius;
  if (Math.abs(h) >= reach) return [];
  const mid = sub(frame.center, scale(n, h));
  const u = Math.abs(n[2]) > 0.999 ? ([1, 0, 0] as Vec3) : unit(cross([0, 0, 1], n));
  const v = cross(n, u);
  const side = Math.sqrt((reach * reach - h * h) / 2) * 0.95;
  return [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => add(mid, add(scale(u, i! * side), scale(v, j! * side))));
}

/** Đoạn của đường thẳng nằm trong quả cầu khung (bán kính `REACH` lần khung). */
export function clipToSphere(at: Vec3, dir: Vec3, frame: Frame): [Vec3, Vec3] | null {
  const d = unit(dir);
  const q = sub(at, frame.center);
  const along = dot(q, d);
  const disc = along * along - (dot(q, q) - (REACH * frame.radius) ** 2);
  if (disc <= 0) return null;
  const s = Math.sqrt(disc);
  return [add(at, scale(d, -along - s)), add(at, scale(d, -along + s))];
}

export const dragStep = (pxPerUnit: number) => (pxPerUnit >= 50 ? 0.1 : 0.5);

// ------------------------------------------------------------------ nhãn
export interface LabelAsk {
  key: string;
  /** Điểm được gắn nhãn (px). */
  x: number;
  y: number;
  /** Bề rộng chữ ước lượng. */
  w: number;
}
export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}
const LINE = 16;
const ASCENT = 13;
/**
 * Chỗ đặt từng nhãn (toạ độ chữ: mép trái, đường chân): thử quanh điểm theo vòng rộng dần, giữ trong khung, không đè
 * nhãn trước và vùng `avoid` (nút trên khung, chấm điểm). Nhãn đứng trước trong danh sách được ưu tiên.
 */
export function placeLabels(asks: readonly LabelAsk[], size: { w: number; h: number }, avoid: readonly Box[]): Map<string, { x: number; y: number; w: number }> {
  const taken: Box[] = [...avoid];
  const out = new Map<string, { x: number; y: number; w: number }>();
  const overlap = (b: Box) => taken.reduce((sum, o) => sum + Math.max(0, Math.min(b.x + b.w, o.x + o.w) - Math.max(b.x, o.x)) * Math.max(0, Math.min(b.y + b.h, o.y + o.h) - Math.max(b.y, o.y)), 0);
  const clamp = (x: number, lo: number, hi: number) => Math.min(Math.max(x, lo), Math.max(lo, hi));
  for (const a of asks) {
    let best: Box | null = null;
    let cost = Infinity;
    for (let ring = 0; ring < 6 && cost > 0; ring++) {
      const g = 7 + ring * 14;
      const spots: Array<[number, number]> = [[g, -g - LINE + 4], [-g - a.w, -g - LINE + 4], [g, g - 4], [-g - a.w, g - 4], [-a.w / 2, -g - LINE], [-a.w / 2, g], [g + 2, -LINE / 2], [-g - 2 - a.w, -LINE / 2]];
      for (const [dx, dy] of spots) {
        const box = { x: clamp(a.x + dx, 3, size.w - a.w - 3), y: clamp(a.y + dy, 3, size.h - LINE - 3), w: a.w, h: LINE };
        const c = overlap(box);
        if (c < cost) [best, cost] = [box, c];
        if (!c) break;
      }
    }
    taken.push(best!);
    out.set(a.key, { x: best!.x, y: best!.y + ASCENT, w: a.w });
  }
  return out;
}
