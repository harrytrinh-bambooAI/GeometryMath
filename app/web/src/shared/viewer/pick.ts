import { add, dot, scale, sub, type Vec3 } from './geometry.ts';
import type { Target } from './model.ts';
import { hitSurface } from './quadric.ts';
import { inPoly, nearestOnSegment, type RenderModel, type RFace } from './render.ts';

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
  /**
   * Theo thứ đang thấy (công cụ đợt 1): điểm, cạnh khuất chỉ thắng mặt đang thấy khi chạm thật sát, và trong các mặt
   * chồng nhau thì chọn mặt gần mắt nhất ngay tại chỗ chạm.
   */
  seen?: boolean;
}
export const POINT_RADIUS = 18;
export const LINE_RADIUS = 11;
export const HIDDEN_POINT = 9;
export const HIDDEN_LINE = 5;

export interface Hit {
  target: Target;
  /** Tham số dọc đường (0…1) tại chỗ chạm, khi trúng đường. */
  t?: number;
}

type Reach = 'seen' | 'hidden' | 'all';

function pointAt(rm: RenderModel, x: number, y: number, reach: Reach, radius: number): Hit | null {
  let best: { name: string; d: number; depth: number } | null = null;
  for (const p of rm.points) {
    const d = Math.hypot(p.x - x, p.y - y);
    if (d > radius || (reach !== 'all' && p.hidden !== (reach === 'hidden'))) continue;
    if (!best || d < best.d - 0.5 || (Math.abs(d - best.d) <= 0.5 && p.depth > best.depth)) best = { name: p.name, d, depth: p.depth };
  }
  return best && { target: { kind: 'point', id: best.name } };
}

function lineAt(rm: RenderModel, x: number, y: number, reach: Reach, radius: number): Hit | null {
  let best: { id: string; d: number; t: number; rank: number } | null = null;
  for (const l of rm.lines) {
    const { t, d } = nearestOnSegment(l.a, l.b, x, y);
    if (d > radius) continue;
    if (reach !== 'all' && l.runs.some((r) => r.hidden && t >= r.from && t <= r.to) !== (reach === 'hidden')) continue;
    const rank = l.kind === 'extended' ? 1 : 0;
    if (!best || d < best.d - 1 || (Math.abs(d - best.d) <= 1 && rank < best.rank)) best = { id: l.id, d, t, rank };
  }
  return best && { target: { kind: 'line', id: best.id }, t: best.t };
}

/** Điểm khuất được đặt tay đúng vào: thua nét đang thấy chỉ khi nét đó gần chỗ chạm hơn hẳn (điểm đứng trước đường). */
function buried(rm: RenderModel, x: number, y: number, lines: boolean): Hit | null {
  const hit = pointAt(rm, x, y, 'hidden', HIDDEN_POINT);
  if (!hit || !lines) return hit;
  const p = rm.points.find((q) => q.name === hit.target.id)!;
  return lineAt(rm, x, y, 'seen', Math.hypot(p.x - x, p.y - y) - 1) ? null : hit;
}

/** Đặt tay đúng điểm khuất mà điểm đang thấy ở xa hơn (vẫn trong vùng chạm) thì ý là điểm khuất. */
function seenOrBuried(rm: RenderModel, x: number, y: number, lines: boolean): Hit | null {
  const seen = pointAt(rm, x, y, 'seen', POINT_RADIUS);
  const under = buried(rm, x, y, lines);
  if (!seen || !under) return seen ?? under;
  const far = (h: Hit) => {
    const p = rm.points.find((q) => q.name === h.target.id)!;
    return Math.hypot(p.x - x, p.y - y);
  };
  return far(under) < far(seen) - 1 ? under : seen;
}

/** Độ sâu của mặt tại đúng chỗ (x, y): nội suy trong tam giác chứa nó (chiếu song song nên tuyến tính trên màn). */
function depthAt(f: RFace, x: number, y: number): number {
  for (const [i, j, k] of f.tris) {
    const [a, b, c] = [f.pts[i]!, f.pts[j]!, f.pts[k]!];
    const den = (b.x - a.x) * (c.y - a.y) - (c.x - a.x) * (b.y - a.y);
    if (Math.abs(den) < 1e-9) continue;
    const u = ((x - a.x) * (c.y - a.y) - (c.x - a.x) * (y - a.y)) / den;
    const v = ((b.x - a.x) * (y - a.y) - (x - a.x) * (b.y - a.y)) / den;
    if (u < -1e-6 || v < -1e-6 || u + v > 1 + 1e-6) continue;
    return f.depths[i]! * (1 - u - v) + f.depths[j]! * u + f.depths[k]! * v;
  }
  return f.depth;
}

export function pick(rm: RenderModel, x: number, y: number, opt: PickOptions = { points: true, lines: true, faces: true }): Hit | null {
  const points = opt.points !== false;
  const lines = opt.lines !== false;
  if (opt.seen) {
    // vật đang thấy trước; vật khuất chỉ khi đặt tay đúng nó mà không có nét thấy nào sát ngay đó
    const hit =
      (points ? seenOrBuried(rm, x, y, lines) : null) ??
      (lines ? (lineAt(rm, x, y, 'seen', LINE_RADIUS) ?? lineAt(rm, x, y, 'hidden', HIDDEN_LINE)) : null);
    if (hit) return hit;
  } else {
    const hit = (points ? pointAt(rm, x, y, 'all', POINT_RADIUS) : null) ?? (lines ? lineAt(rm, x, y, 'all', LINE_RADIUS) : null);
    if (hit) return hit;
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
      const score = opt.seen ? 0 : Math.hypot(x - cx, y - cy) / size;
      const depth = opt.seen ? depthAt(f, x, y) : f.depth;
      if (!best || rank < best.rank || (rank === best.rank && (score < best.score - 0.02 || (Math.abs(score - best.score) <= 0.02 && depth > best.depth)))) {
        best = { id: f.id, score, depth, rank };
      }
    }
    if (best) return { target: { kind: 'face', id: best.id } };
  }
  if (opt.surfaces) {
    const id = pickSurface(rm, x, y);
    if (id) return { target: { kind: 'face', id } };
  }
  // không có gì đang thấy ở đó: vật khuất nhận cả vùng chạm bình thường
  if (opt.seen) return (points ? pointAt(rm, x, y, 'hidden', POINT_RADIUS) : null) ?? (lines ? lineAt(rm, x, y, 'hidden', LINE_RADIUS) : null);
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
    found = [...rm.faces.filter((f) => inPoly(f.pts, x, y)).map((f) => ({ id: f.id, depth: depthAt(f, x, y) })), ...surfaceHits(rm, x, y).map((h) => ({ id: h.id, depth: h.near }))];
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
