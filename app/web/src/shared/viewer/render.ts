import { makeProjector, type Projector, type ViewState } from './camera.ts';
import { dot, polygonArea, sub, triangulate, type Vec3 } from './geometry.ts';
import { allFaces, allLines, allPoints, type FaceKind, type FigureState, type LineKind } from './model.ts';
import { circleRuns } from './circles.ts';
import { circleAt, curveRuns, occludingSurfaces, silhouette, surfaceRuns } from './quadric.ts';
import type { Surface } from './solids.ts';
import { hiddenRatio, isHidden, occludersOf, segmentRuns, styleOf, type LineStyle, type Run } from './visibility.ts';

/**
 * Mô hình vẽ: chiếu mọi đối tượng lên màn hình và tính nét đứt. Thuần (không DOM) nên dùng chung cho SVG, cho chọn
 * bằng chạm và cho móc kiểm thử của E2E (sceneHook.ts).
 */
export interface P2 {
  x: number;
  y: number;
}
export interface RPoint extends P2 {
  name: string;
  pos: Vec3;
  user: boolean;
  depth: number;
  /** Bị mặt của khối che. */
  hidden: boolean;
}
export interface RLine {
  id: string;
  label: string;
  kind: LineKind;
  ends: [string, string];
  a: P2;
  b: P2;
  a3: Vec3;
  b3: Vec3;
  runs: Run[];
  style: LineStyle;
  hiddenRatio: number;
}
export interface RFace {
  id: string;
  label: string;
  kind: FaceKind;
  pts: P2[];
  tris: Array<[number, number, number]>;
  depth: number;
  /** Độ sâu từng đỉnh, để biết mặt nào gần mắt tại đúng chỗ chạm. */
  depths: number[];
  area: number;
}
export interface RTrace {
  id: string;
  plane: string;
  face: string;
  a: P2;
  b: P2;
  runs: Run[];
}
export interface RCircle {
  id: string;
  /** Cả vòng (64 điểm), dùng khi cần đa giác. */
  pts: P2[];
  /** Từng khúc liền / khuất, điểm lấy trên chính đường tròn. */
  runs: Array<{ pts: P2[]; hidden: boolean }>;
  style: LineStyle;
}
/** Thân một mặt cong trên màn: đa giác tô, đáy đang nhìn thấy, đường biên. */
export interface RSurface {
  id: string;
  surface: Surface;
  body: P2[];
  /** Chỉ cầu: đường biên là hình tròn đúng trên màn. */
  ball?: P2 & { r: number };
  caps: Array<{ id: string; pts: P2[] }>;
  outline: Array<[P2, P2]>;
}
export interface RenderModel {
  proj: Projector;
  points: RPoint[];
  lines: RLine[];
  faces: RFace[];
  traces: RTrace[];
  circles: RCircle[];
  surfaces: RSurface[];
  axes: Array<{ axis: 'x' | 'y' | 'z'; from: P2; to: P2 }>;
}

/** `plain`: cách vẽ trước công cụ đợt 1 (cờ tắt): mặt cong chỉ là nét đường tròn, không che cạnh. */
export function buildRender(s: FigureState, view: ViewState, w: number, h: number, plain = false): RenderModel {
  const proj = makeProjector(view, w, h, s.base.center, s.base.radius);
  const pr = (p: Vec3): P2 => {
    const q = proj.project(p);
    return { x: q.x, y: q.y };
  };
  const occ = occludersOf(s.base.faces.map((f) => f.poly));
  const ref = s.base.radius;
  // mặt cong chỉ che khi hình không có mặt phẳng nào (cầu ngoại tiếp không làm lập phương thành nét đứt)
  const curved = plain ? [] : occludingSurfaces(s.base.surfaces, s.base.faces.length);
  const runsOf = (a: Vec3, b: Vec3): Run[] => (curved.length ? surfaceRuns(a, b, proj.eye, curved) : segmentRuns(a, b, proj.eye, occ, ref));
  const points = allPoints(s).map((p) => {
    const q = proj.project(p.pos);
    return { name: p.name, pos: p.pos, user: p.user, x: q.x, y: q.y, depth: q.depth, hidden: isHidden(p.pos, proj.eye, occ, ref) };
  });
  const lines = allLines(s).map((l): RLine => {
    const runs = runsOf(l.a, l.b);
    return {
      id: l.id,
      label: l.label,
      kind: l.kind,
      ends: l.ends,
      a: pr(l.a),
      b: pr(l.b),
      a3: l.a,
      b3: l.b,
      runs,
      style: styleOf(runs),
      hiddenRatio: hiddenRatio(runs),
    };
  });
  const faces = allFaces(s).map((f): RFace => {
    const pts = f.poly.map(pr);
    const depths = f.poly.map((p) => proj.project(p).depth);
    const depth = depths.reduce((acc, d) => acc + d, 0) / depths.length;
    return { id: f.id, label: f.label, kind: f.kind, pts, tris: triangulate(f.poly), depth, depths, area: polygonArea(f.poly) };
  });
  const traces = s.planes.flatMap((p) =>
    p.traces.map((t) => ({ id: t.id, plane: t.plane, face: t.face, a: pr(t.a), b: pr(t.b), runs: runsOf(t.a, t.b) })),
  );
  const circles = s.base.circles.map((c): RCircle => {
    const at3 = circleAt(c.center, c.radius, c.normal);
    const sample = (from: number, to: number) => {
      const n = Math.max(1, Math.ceil((to - from) * 64));
      return Array.from({ length: n + 1 }, (_, i) => pr(at3(from + ((to - from) * i) / n)));
    };
    // đường tròn của một mặt cong luôn bị chính khối đó che nửa sau, kể cả khi hình còn có mặt phẳng
    const own = s.base.surfaces[Number(/-(\d+)$/.exec(c.id)?.[1] ?? NaN)];
    const runs = curveRuns(at3, proj.eye, curved.length ? curved : own ? [own] : []);
    return { id: c.id, pts: sample(0, 1).slice(1), runs: runs.map((r) => ({ pts: sample(r.from, r.to), hidden: r.hidden })), style: styleOf(runs) };
  });
  const surfaces = s.base.surfaces.map((surface, i) => surfaceShape(surface, `b:s:${i}`, proj, pr));
  // đường tròn, mặt cầu dựng thêm (đợt 2); mặt cầu dựng thêm không che cạnh, chỉ tự che xích đạo của nó
  const ring = (id: string, center: Vec3, radius: number, normal: Vec3, runs: Run[]): RCircle => {
    const at3 = circleAt(center, radius, normal);
    const sample = (from: number, to: number) => {
      const n = Math.max(1, Math.ceil((to - from) * 64));
      return Array.from({ length: n + 1 }, (_, i) => pr(at3(from + ((to - from) * i) / n)));
    };
    return { id, pts: sample(0, 1).slice(1), runs: runs.map((r) => ({ pts: sample(r.from, r.to), hidden: r.hidden })), style: styleOf(runs) };
  };
  const hides = curved.length ? { surfaces: curved } : { occluders: occ, scaleRef: ref };
  for (const c of s.circles) circles.push(ring(c.id, c.center, c.radius, c.normal, circleRuns(c, proj.eye, hides)));
  for (const b of s.spheres) {
    const surface: Surface = { kind: 'sphere', center: b.center, radius: b.radius };
    surfaces.push(surfaceShape(surface, b.id, proj, pr));
    circles.push(ring(b.id, b.center, b.radius, [0, 0, 1], curveRuns(circleAt(b.center, b.radius, [0, 0, 1]), proj.eye, [surface])));
  }
  // đoạn phụ của số đo góc: luôn nét đứt
  for (const m of s.measures) {
    if (m.draw.kind !== 'angle') continue;
    m.draw.aux?.forEach(([a, b], i) => traces.push({ id: `${m.id}~${i}`, plane: m.id, face: 'aux', a: pr(a), b: pr(b), runs: [{ from: 0, to: 1, hidden: true }] }));
  }
  const L = s.base.radius * 1.4;
  const o: Vec3 = [0, 0, 0];
  const axes = s.axes
    ? (['x', 'y', 'z'] as const).map((axis, i) => {
        const d: Vec3 = [i === 0 ? L : 0, i === 1 ? L : 0, i === 2 ? L : 0];
        return { axis, from: pr(o), to: pr(d) };
      })
    : [];
  return { proj, points, lines, faces, traces, circles, surfaces, axes };
}

function surfaceShape(surface: Surface, id: string, proj: Projector, pr: (p: Vec3) => P2): RSurface {
  const sil = silhouette(surface, proj.eye);
  const outline = sil.lines.map(([a, b]): [P2, P2] => [pr(a), pr(b)]);
  const ring = (center: Vec3, normal: Vec3) => {
    const at3 = circleAt(center, surface.radius, normal);
    return Array.from({ length: 64 }, (_, i) => pr(at3(i / 64)));
  };
  if (sil.circle) {
    const c = pr(surface.center);
    const body = ring(sil.circle.center, sil.circle.normal);
    return { id, surface, body, ball: { ...c, r: surface.radius * proj.pxPerUnit }, caps: [], outline };
  }
  const axis: Vec3 = surface.kind === 'cone' ? sub(surface.apex!, surface.center) : (surface.axis ?? [0, 0, 1]);
  const facing = dot(proj.eye, axis) / Math.hypot(...axis);
  const base = ring(surface.center, axis);
  const caps = facing < -1e-6 ? [{ id: `${id}:base`, pts: base }] : [];
  let far: P2[];
  if (surface.kind === 'cone') far = [pr(surface.apex!)];
  else {
    const k = surface.height! / Math.hypot(...axis);
    far = ring([surface.center[0] + axis[0] * k, surface.center[1] + axis[1] * k, surface.center[2] + axis[2] * k], axis);
    if (facing > 1e-6) caps.push({ id: `${id}:top`, pts: far });
  }
  return { id, surface, body: hull2D([...base, ...far]), caps, outline };
}

/** Bao lồi 2D (chuỗi đơn điệu): đường viền phần tô của thân nón, trụ. */
function hull2D(ps: P2[]): P2[] {
  const sorted = [...ps].sort((a, b) => a.x - b.x || a.y - b.y);
  const turn = (o: P2, a: P2, b: P2) => (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x);
  const half = (list: P2[]) => {
    const out: P2[] = [];
    for (const p of list) {
      while (out.length > 1 && turn(out[out.length - 2]!, out[out.length - 1]!, p) <= 0) out.pop();
      out.push(p);
    }
    out.pop();
    return out;
  };
  return [...half(sorted), ...half(sorted.reverse())];
}

/** Điểm trên đoạn [a,b] (2D) gần (x,y) nhất: tham số t và khoảng cách. */
export function nearestOnSegment(a: P2, b: P2, x: number, y: number): { t: number; d: number } {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const l2 = dx * dx + dy * dy || 1e-12;
  const t = Math.max(0, Math.min(1, ((x - a.x) * dx + (y - a.y) * dy) / l2));
  return { t, d: Math.hypot(a.x + t * dx - x, a.y + t * dy - y) };
}
export function inPoly(pts: P2[], x: number, y: number): boolean {
  let inside = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const a = pts[i]!;
    const b = pts[j]!;
    if (a.y > y !== b.y > y && x < ((b.x - a.x) * (y - a.y)) / (b.y - a.y) + a.x) inside = !inside;
  }
  return inside;
}
