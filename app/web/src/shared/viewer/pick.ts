import { add, dot, scale, sub, type Vec3 } from './geometry.ts';
import type { Target } from './model.ts';
import { hitSurface } from './quadric.ts';
import { inPoly, nearestOnSegment, type RenderModel } from './render.ts';

/**
 * Chạm trúng đối tượng nào (BR-GEO-146): điểm, đường, mặt phẳng dựng thêm (dù nằm trong hay sau khối), mặt của khối,
 * mặt mở rộng, mặt cong.
 * Bán kính chạm theo px màn hình, đủ cho ngón tay (vùng chạm 44 điểm, D-GEO-117).
 */
export interface PickOptions {
  points?: boolean;
  lines?: boolean;
  faces?: boolean;
  /** false: bỏ qua mặt phẳng dựng thêm (công cụ Mở rộng chỉ nhắm mặt của khối). */
  planes?: boolean;
  /** Thân và đáy của nón, trụ, cầu (chỉ công cụ Chọn). */
  surfaces?: boolean;
}
export const POINT_RADIUS = 18;
export const LINE_RADIUS = 11;

export interface Hit {
  target: Target;
  /** Tham số dọc đường (0…1) tại chỗ chạm, khi trúng đường. */
  t?: number;
}

export function pick(rm: RenderModel, x: number, y: number, opt: PickOptions = { points: true, lines: true, faces: true }): Hit | null {
  if (opt.points !== false) {
    let best: { name: string; d: number; depth: number } | null = null;
    for (const p of rm.points) {
      const d = Math.hypot(p.x - x, p.y - y);
      if (d > POINT_RADIUS) continue;
      if (!best || d < best.d - 0.5 || (Math.abs(d - best.d) <= 0.5 && p.depth > best.depth)) best = { name: p.name, d, depth: p.depth };
    }
    if (best) return { target: { kind: 'point', id: best.name } };
  }
  if (opt.lines !== false) {
    let best: { id: string; d: number; t: number; rank: number } | null = null;
    for (const l of rm.lines) {
      const { t, d } = nearestOnSegment(l.a, l.b, x, y);
      if (d > LINE_RADIUS) continue;
      const rank = l.kind === 'extended' ? 1 : 0;
      if (!best || d < best.d - 1 || (Math.abs(d - best.d) <= 1 && rank < best.rank)) best = { id: l.id, d, t, rank };
    }
    if (best) return { target: { kind: 'line', id: best.id }, t: best.t };
  }
  // đường tròn, xích đạo của mặt cầu dựng thêm (đợt 2): mảnh nên đứng trước mặt, sau điểm và đường
  if (opt.surfaces) {
    let best: { id: string; d: number } | null = null;
    for (const c of rm.circles) {
      if (!/^(c|sph):/.test(c.id)) continue;
      for (const r of c.runs) {
        for (let i = 1; i < r.pts.length; i++) {
          const { d } = nearestOnSegment(r.pts[i - 1]!, r.pts[i]!, x, y);
          if (d <= LINE_RADIUS && (!best || d < best.d)) best = { id: c.id, d };
        }
      }
    }
    if (best) return { target: { kind: 'face', id: best.id } };
  }
  if (opt.faces !== false) {
    // Mặt vẽ trong suốt nên nhiều mặt chồng nhau trên màn: chọn mặt mà chỗ chạm gần "giữa mặt" nhất
    // (khoảng cách tới trọng tâm hình chiếu, chia cho cỡ mặt), rồi mặt gần mắt hơn.
    let best: { id: string; score: number; depth: number; rank: number } | null = null;
    for (const f of rm.faces) {
      if ((f.kind === 'plane' && opt.planes === false) || !inPoly(f.pts, x, y)) continue;
      // mặt phẳng học sinh tự dựng đứng trước: các mặt của khối phủ kín nó trên màn nên xếp sau thì không bao giờ chạm được
      const rank = f.kind === 'plane' ? 0 : f.kind === 'face' ? 1 : 2;
      const [cx, cy] = areaCentroid(f.pts, f.tris);
      const size = Math.sqrt(Math.max(area2(f.pts), 1));
      const score = Math.hypot(x - cx, y - cy) / size;
      if (!best || rank < best.rank || (rank === best.rank && (score < best.score - 0.02 || (Math.abs(score - best.score) <= 0.02 && f.depth > best.depth)))) {
        best = { id: f.id, score, depth: f.depth, rank };
      }
    }
    if (best) return { target: { kind: 'face', id: best.id } };
  }
  if (opt.surfaces) {
    const id = pickSurface(rm, x, y);
    if (id) return { target: { kind: 'face', id } };
  }
  return null;
}

/**
 * Mọi vật cùng loại đang chồng dưới chỗ chạm (UX mục 3 luật 4, "Chọn vật phía sau"): `first` (vật `pick` đã chọn) đứng
 * đầu, còn lại từ gần mắt tới xa. Mặt phẳng dựng thêm, mặt của khối, mặt mở rộng và mặt cong tính chung một loại.
 */
export function stackAt(rm: RenderModel, x: number, y: number, first: Target): Target[] {
  let found: Array<{ id: string; depth: number }>;
  if (first.kind === 'point') {
    found = rm.points.filter((p) => Math.hypot(p.x - x, p.y - y) <= POINT_RADIUS).map((p) => ({ id: p.name, depth: p.depth }));
  } else if (first.kind === 'line') {
    const { eye } = rm.proj;
    found = rm.lines.flatMap((l) => {
      const { t, d } = nearestOnSegment(l.a, l.b, x, y);
      return d > LINE_RADIUS ? [] : [{ id: l.id, depth: dot(add(l.a3, scale(sub(l.b3, l.a3), t)), eye) }];
    });
  } else {
    found = [...rm.faces.filter((f) => inPoly(f.pts, x, y)), ...surfaceHits(rm, x, y).map((h) => ({ id: h.id, depth: h.near }))];
  }
  const rest = found.filter((f) => f.id !== first.id).sort((a, b) => b.depth - a.depth);
  return [first, ...rest.map((f) => ({ kind: first.kind, id: f.id }))];
}

/** Tia qua điểm chạm: lấy chỗ chạm gần mắt nhất trong các mặt cong; đáy có mã riêng. */
function pickSurface(rm: RenderModel, x: number, y: number): string | null {
  const [best] = surfaceHits(rm, x, y).sort((a, b) => b.near - a.near);
  return best?.id ?? null;
}

function surfaceHits(rm: RenderModel, x: number, y: number): Array<{ id: string; near: number }> {
  const { project, eye, pxPerUnit } = rm.proj;
  const out: Array<{ id: string; near: number }> = [];
  for (const s of rm.surfaces) {
    const o = s.surface.center;
    const c = project(o);
    // chiếu song song: ba vectơ đơn vị cho ma trận chiếu, chuyển vị của nó (chia s²) đưa điểm chạm về không gian
    const axes: Vec3[] = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
    const at = axes.map((e) => {
      const q = project(add(o, e));
      return ((q.x - c.x) * (x - c.x) + (q.y - c.y) * (y - c.y)) / pxPerUnit ** 2;
    }) as [number, number, number];
    const hit = hitSurface(add(o, at), eye, s.surface);
    if (!hit) continue;
    out.push({ id: hit.part === 'lateral' ? s.id : `${s.id}:${hit.part}`, near: dot(hit.point, eye) });
  }
  return out;
}

/**
 * Trọng tâm diện tích của mặt trên màn (theo các tam giác tô). Với tam giác và hình bình hành trùng trọng tâm đỉnh;
 * với mặt lõm (BR-GEO-164, đáy chữ L) trọng tâm đỉnh có thể rơi vào đỉnh lõm, trọng tâm diện tích thì nằm trong mặt.
 */
function areaCentroid(pts: Array<{ x: number; y: number }>, tris: Array<[number, number, number]> | undefined): [number, number] {
  let a = 0;
  let sx = 0;
  let sy = 0;
  for (const [i, j, k] of tris ?? []) {
    const p = pts[i]!;
    const q = pts[j]!;
    const r = pts[k]!;
    const w = Math.abs((q.x - p.x) * (r.y - p.y) - (r.x - p.x) * (q.y - p.y)) / 2;
    a += w;
    sx += (w * (p.x + q.x + r.x)) / 3;
    sy += (w * (p.y + q.y + r.y)) / 3;
  }
  if (a > 1e-9) return [sx / a, sy / a];
  return [pts.reduce((s, p) => s + p.x, 0) / pts.length, pts.reduce((s, p) => s + p.y, 0) / pts.length];
}

function area2(pts: Array<{ x: number; y: number }>): number {
  let a = 0;
  for (let i = 0; i < pts.length; i++) {
    const p = pts[i]!;
    const q = pts[(i + 1) % pts.length]!;
    a += p.x * q.y - q.x * p.y;
  }
  return Math.abs(a) / 2;
}
