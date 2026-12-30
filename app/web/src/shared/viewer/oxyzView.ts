/** Hình học của màn Oxyz (TECH-HINH-3D mục 2.6): khung nhìn tự vừa, vạch trục, phần vẽ của mặt và đường vô hạn. Thuần. */
import { add, cross, dist, dot, scale, sub, unit, type Plane, type Vec3 } from './geometry.ts';
import type { Doc } from './doc.ts';
import { items } from './oxyz.ts';
export { dragPoint } from './oxyz.ts';

export interface Frame {
  center: Vec3;
  radius: number;
}
const MIN_RADIUS = 3;
/** Mặt phẳng, đường thẳng vẽ phần nằm trong 1,2 lần khung. */
export const REACH = 1.2;

/** Các quả cầu bao [tâm, bán kính] khung phải chứa; luôn có gốc toạ độ. */
function content(doc: Doc): Array<[Vec3, number]> {
  const out: Array<[Vec3, number]> = [[[0, 0, 0], 0]];
  for (const it of items(doc)) {
    const v = it.val;
    if (!v || it.hidden) continue;
    if (v.kind === 'point') out.push([v.pos, 0]);
    if (v.kind === 'vector') out.push([v.from, 0], [v.to, 0]);
    if (v.kind === 'plane') out.push([scale(v.plane.n, v.plane.d), 0]);
    if (v.kind === 'line') {
      const d = unit(sub(v.b, v.a));
      out.push([sub(v.a, scale(d, dot(v.a, d))), 0]);
    }
    if (v.kind === 'surface') {
      const s = v.surface as { center: Vec3; radius: number };
      out.push([s.center, s.radius]);
    }
  }
  return out;
}

export function frameOf(doc: Doc): Frame {
  const all = content(doc);
  const lo = [0, 1, 2].map((i) => Math.min(...all.map(([p, r]) => p[i]! - r)));
  const hi = [0, 1, 2].map((i) => Math.max(...all.map(([p, r]) => p[i]! + r)));
  const center = lo.map((x, i) => (x + hi[i]!) / 2) as unknown as Vec3;
  const radius = Math.max(MIN_RADIUS, ...all.map(([p, r]) => dist(p, center) + r));
  // chỉ có vật gần gốc: giữ tâm ở gốc cho trục đứng yên
  return all.every(([p, r]) => dist(p, [0, 0, 0]) + r <= MIN_RADIUS) ? { center: [0, 0, 0], radius: MIN_RADIUS } : { center, radius };
}

/** Giữ nguyên khung khi mọi vật còn nằm trong và không bị bé quá, để thêm vật hình không giật. */
export function nextFrame(prev: Frame, doc: Doc): Frame {
  const fits = content(doc).every(([p, r]) => dist(p, prev.center) + r <= prev.radius * (1 + 1e-9));
  const need = frameOf(doc);
  return fits && need.radius >= prev.radius * 0.3 ? prev : need;
}

/** Bước 1, 2, 5 × 10ⁿ sao cho đoạn lo…hi có nhiều nhất chừng tám khoảng. */
export function niceStep(raw: number): number {
  const base = 10 ** Math.floor(Math.log10(raw));
  return base * ([1, 2, 5, 10].find((k) => k * base >= raw * (1 - 1e-9)) ?? 10);
}
export function axisTicks(lo: number, hi: number): { step: number; values: number[] } {
  const step = niceStep((hi - lo) / 8);
  const values: number[] = [];
  for (let k = Math.ceil(lo / step); k * step <= hi; k++) if (k) values.push(Number((k * step).toPrecision(12)));
  return { step, values };
}

/** Đa giác giao của mặt phẳng với hộp quanh khung; không chạm: []. */
export function clipPlane(plane: Plane, frame: Frame): Vec3[] {
  const h = frame.radius * REACH;
  const corner = (k: number): Vec3 => [0, 1, 2].map((i) => frame.center[i]! + ((k >> i) & 1 ? h : -h)) as unknown as Vec3;
  const side = (p: Vec3) => dot(plane.n, p) - plane.d;
  const out: Vec3[] = [];
  const keep = (p: Vec3) => {
    if (!out.some((q) => dist(p, q) <= 1e-9 * frame.radius)) out.push(p);
  };
  for (let a = 0; a < 8; a++) {
    for (const bit of [1, 2, 4]) {
      if (a & bit) continue;
      const [p, q] = [corner(a), corner(a | bit)];
      const [s, t] = [side(p), side(q)];
      if (s === 0) keep(p);
      if (t === 0) keep(q);
      if (s * t < 0) keep(add(p, scale(sub(q, p), s / (s - t))));
    }
  }
  if (out.length < 3) return [];
  const mid = scale(out.reduce((m, p) => add(m, p), [0, 0, 0] as Vec3), 1 / out.length);
  const u = unit(sub(out[0]!, mid));
  const v = cross(unit(plane.n), u);
  const angle = (p: Vec3) => Math.atan2(dot(sub(p, mid), v), dot(sub(p, mid), u));
  return out.sort((a, b) => angle(a) - angle(b));
}

/** Đoạn của đường thẳng qua `at` (hướng `dir`) nằm trong hộp quanh khung. */
export function clipLine(at: Vec3, dir: Vec3, frame: Frame): [Vec3, Vec3] | null {
  const h = frame.radius * REACH;
  const d = unit(dir);
  let lo = -Infinity;
  let hi = Infinity;
  for (let i = 0; i < 3; i++) {
    const from = frame.center[i]! - h - at[i]!;
    const to = frame.center[i]! + h - at[i]!;
    if (Math.abs(d[i]!) < 1e-12) {
      if (from > 0 || to < 0) return null;
      continue;
    }
    const [a, b] = [from / d[i]!, to / d[i]!];
    lo = Math.max(lo, Math.min(a, b));
    hi = Math.min(hi, Math.max(a, b));
  }
  return lo < hi ? [add(at, scale(d, lo)), add(at, scale(d, hi))] : null;
}
