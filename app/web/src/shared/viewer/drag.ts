/**
 * Kéo điểm và đỉnh (TECH-HINH-3D mục 3). Thuần: không DOM. Một lần kéo: `startDrag` → `dragTo`… → `endDrag`
 * (một bước lịch sử, một sự kiện thao tác) hoặc `cancelDrag`. Toạ độ con trỏ là px theo khung vẽ, như `render.ts`.
 *  - Điểm tự do trên đường: chạy trên đoạn, hút vào đầu mút và các vạch quen.
 *  - Đỉnh, giữ tính chất (`vertices: 'keep'`): đổi tham số khối, điểm neo đứng yên trên màn (`pan`).
 *  - Đỉnh, kéo tự do (`'free'`): mặt và đáy vẫn phẳng, đáy vẫn lồi; lăng trụ, hộp dời cả cặp.
 * Mặc định không kéo được đỉnh: bài còn khóa chỉ kéo điểm học sinh tự đặt.
 */
import { makeProjector, rightDir, upDir, type Projector, type ViewState } from './camera.ts';
import { evaluate, setBase, setDef } from './doc.ts';
import { dragOnSurface, pointOnSurface } from './surfacePoint.ts';
import type { Surface } from './solids.ts';
import { add, cross, dist, dot, norm, polygonNormal, scale, sub, unit, type Vec3 } from './geometry.ts';
import { pointPos, refit, withDoc, type FigureState } from './model.ts';
import { buildSolid, setParam, type BuiltSolid, type SolidSpec } from './solids.ts';
import type { ToolId } from './types.ts';

export interface DragContext {
  view: ViewState;
  width: number;
  height: number;
}
export interface DragOptions {
  vertices?: 'keep' | 'free';
  /** Kéo tự do một đỉnh không bị mặt nào giữ (đỉnh S): đi theo trục đứng thay vì mặt ngang ("Lên xuống"). */
  vertical?: boolean;
}
export interface Drag {
  name: string;
  from: FigureState;
  state: FigureState;
  /** Cộng vào `view.panX`, `view.panY` để điểm neo đứng yên. */
  pan: { x: number; y: number };
  /** Hướng kéo gần trùng hướng nhìn: vật đứng yên ("Xoay hình một chút để kéo được"). */
  blocked: boolean;
  ctx: DragContext;
  grab: { x: number; y: number };
  target: Target;
}
type Target =
  | { k: 'slide'; step: string }
  | { k: 'surface'; step: string }
  | { k: 'keep'; spec: SolidSpec; params: string[]; anchor: string }
  | { k: 'free'; way: Way; partner?: string };
/** Đỉnh được đi thế nào khi kéo tự do. */
type Way = { k: 'plane'; n: Vec3 } | { k: 'line'; u: Vec3 };

/** Gần nghiêng cạnh khoảng 10°. */
const EDGE_ON = 0.17;
const END_SNAP = 8;
const MARK_SNAP = 6;
const MARKS = [0.25, 1 / 3, 0.5, 2 / 3, 0.75];

const projector = (s: FigureState, c: DragContext): Projector => makeProjector(c.view, c.width, c.height, s.base.center, s.base.radius);
const built = (spec: SolidSpec): BuiltSolid | null => {
  const r = buildSolid(spec);
  return r.ok ? r.solid : null;
};

/** Mô tả khối của hình đang hiện; đề máy chủ chỉ tính khi mô tả dựng ra đúng toạ độ đã gửi (mục 4.1). */
function specOf(s: FigureState): SolidSpec | null {
  if (s.doc.base.k === 'spec') return s.doc.base.spec;
  const model = s.doc.base.k === 'given' ? s.given.model : undefined;
  const solid = model && built(model);
  if (!solid) return null;
  const at = new Map(solid.points.map((p) => [p.name, p.pos]));
  return s.given.points.every((p) => at.has(p.name) && dist(at.get(p.name)!, p.pos) <= 1e-6) ? model : null;
}

/** Hạng và cơ sở trực chuẩn của một họ pháp tuyến. */
function basis(normals: readonly Vec3[]): Vec3[] {
  const out: Vec3[] = [];
  for (const n of normals) {
    const v = out.reduce((acc, b) => sub(acc, scale(b, dot(acc, b))), n);
    if (norm(v) > 1e-6) out.push(unit(v));
  }
  return out;
}

/** Kéo tự do một đỉnh: các mặt từ bốn đỉnh trở lên giữ nó (mục 3.3). Không dời được: null. */
function freeTarget(s: FigureState, name: string, vertical: boolean): Extract<Target, { k: 'free' }> | null {
  const model = s.doc.base.k === 'spec' ? s.doc.base.spec : s.given.model;
  // mặt cong và lập phương không dời riêng đỉnh; hình đã đổi bộ đỉnh thì không còn khớp cạnh, mặt của đề
  if (model?.k === 'cube' || s.base.surfaces.length) return null;
  const names = s.base.points.map((p) => p.name);
  if (s.doc.base.k === 'spec' && (names.length !== s.given.points.length || !s.given.points.every((p) => names.includes(p.name)))) return null;
  if (name.endsWith('′')) return null; // dời đáy trên ra lăng trụ xiên: đợt 3
  const partner = names.includes(`${name}′`) ? `${name}′` : undefined;
  const holds = s.base.faces.filter(
    (f) => f.names.length > 3 && (f.names.includes(name) || (partner && f.names.includes(partner))) && !(partner && f.names.includes(name) && f.names.includes(partner)),
  );
  const fixed = basis(holds.map((f) => polygonNormal(f.poly)).map(unit));
  const up: Vec3 = [0, 0, 1];
  const way: Way | null =
    fixed.length === 0
      ? vertical
        ? { k: 'line', u: up }
        : { k: 'plane', n: up }
      : fixed.length === 1
        ? { k: 'plane', n: fixed[0]! }
        : fixed.length === 2
          ? { k: 'line', u: unit(cross(fixed[0]!, fixed[1]!)) }
          : null;
  return way && { k: 'free', way, ...(partner ? { partner } : {}) };
}

function targetOf(s: FigureState, name: string, opt: DragOptions): Target | null {
  const step = s.doc.steps.find((x) => x.id === s.ids.point.get(name));
  if (step) {
    if (step.def.t === 'onSurface' || step.def.t === 'touchFrom') return { k: 'surface', step: step.id };
    return step.def.t === 'onLine' && step.def.src === 'free' ? { k: 'slide', step: step.id } : null;
  }
  if (!opt.vertices || !s.base.points.some((p) => p.name === name)) return null;
  if (opt.vertices === 'free') return freeTarget(s, name, !!opt.vertical);
  const spec = specOf(s);
  const control = spec && built(spec)?.controls[name];
  return control ? { k: 'keep', spec: spec!, params: control.params, anchor: control.anchor } : null;
}

/** Tên các điểm kéo được (lớp vẽ đặt vòng tròn quanh chúng). */
export const handles = (s: FigureState, opt: DragOptions): string[] =>
  [...s.base.points, ...s.userPoints].map((p) => p.name).filter((n) => targetOf(s, n, opt));

export function startDrag(s: FigureState, name: string, x: number, y: number, ctx: DragContext, opt: DragOptions): Drag | null {
  const target = targetOf(s, name, opt);
  if (!target) return null;
  const q = projector(s, ctx).project(pointPos(s, name)!);
  return { name, from: s, state: s, pan: { x: 0, y: 0 }, blocked: false, ctx, grab: { x: x - q.x, y: y - q.y }, target };
}

const still = (d: Drag): Drag => ({ ...d, blocked: true });
const moved = (d: Drag, state: FigureState, pan = d.pan): Drag => ({ ...d, state, pan, blocked: false });

/** Con trỏ ở (x, y): tính từ trạng thái lúc bắt đầu nên đường đi của ngón tay không tích sai số. */
export function dragTo(d: Drag, x: number, y: number): Drag {
  const to = { x: x - d.grab.x, y: y - d.grab.y };
  switch (d.target.k) {
    case 'slide':
      return slide(d, d.target, to);
    case 'surface':
      return onSurface(d, d.target, to);
    case 'keep':
      return keep(d, d.target, to);
    case 'free':
      return free(d, d.target, to);
  }
}

function slide(d: Drag, t: Extract<Target, { k: 'slide' }>, to: { x: number; y: number }): Drag {
  const step = d.from.doc.steps.find((x) => x.id === t.step)!;
  if (step.def.t !== 'onLine') return d;
  const line = [...d.from.ids.line].find(([, id]) => id === (step.def as { line: string }).line)?.[0];
  const ends = line && lineEnds(d.from, line);
  if (!ends) return d;
  const proj = projector(d.from, d.ctx);
  const a = proj.project(ends[0]);
  const b = proj.project(ends[1]);
  const len = Math.hypot(b.x - a.x, b.y - a.y);
  if (len < EDGE_ON * proj.pxPerUnit * dist(ends[0], ends[1])) return still(d);
  let u = ((to.x - a.x) * (b.x - a.x) + (to.y - a.y) * (b.y - a.y)) / len ** 2;
  u = Math.min(1, Math.max(0, u));
  if (u * len < END_SNAP) u = 0;
  else if ((1 - u) * len < END_SNAP) u = 1;
  else u = MARKS.find((m) => Math.abs(u - m) * len < MARK_SNAP) ?? u;
  return moved(d, withDoc(d.from, setDef(d.from.doc, t.step, { ...step.def, u })));
}

/** Điểm trên mặt cong (và tiếp điểm) trượt theo tia nhìn; bắt đầu ở mặt sau thì ở lại mặt sau. */
function onSurface(d: Drag, t: Extract<Target, { k: 'surface' }>, to: { x: number; y: number }): Drag {
  const def = d.from.doc.steps.find((x) => x.id === t.step)!.def;
  if (def.t !== 'onSurface' && def.t !== 'touchFrom') return d;
  const r = evaluate(d.from.doc, d.from.given).get(def.s);
  if (!r?.ok || r.v.kind !== 'surface') return d;
  const { project, eye, pxPerUnit } = projector(d.from, d.ctx);
  const o = r.v.surface.center;
  const c = project(o);
  if (def.t === 'onSurface' && def.rim) return moved(d, withDoc(d.from, setDef(d.from.doc, t.step, { ...def, uv: [nearestOnRim(r.v.surface, def.uv[1], project, to), def.uv[1]] })));
  // chiếu song song: ba vectơ đơn vị cho ma trận chiếu, chuyển vị của nó đưa điểm chạm về không gian
  const at = ([[1, 0, 0], [0, 1, 0], [0, 0, 1]] as Vec3[]).map((e) => {
    const q = project(add(o, e));
    return ((q.x - c.x) * (to.x - c.x) + (q.y - c.y) * (to.y - c.y)) / pxPerUnit ** 2;
  }) as [number, number, number];
  // tính từ vị trí ở khung trước để không nhảy sang mặt bên kia
  const prev = pointPos(d.state, d.name);
  const { uv } = dragOnSurface(r.v.surface, add(o, at), eye, prev);
  return moved(d, withDoc(d.from, setDef(d.from.doc, t.step, { ...def, uv })));
}

/** u của chỗ trên đường tròn (v cố định) mà hình chiếu gần con trỏ nhất. */
function nearestOnRim(s: Surface, v: number, project: (p: Vec3) => { x: number; y: number }, to: { x: number; y: number }): number {
  const gap = (u: number) => {
    const q = project(pointOnSurface(s, [u, v]));
    return Math.hypot(q.x - to.x, q.y - to.y);
  };
  let best = 0;
  for (let i = 1; i < 720; i++) if (gap(i / 720) < gap(best)) best = i / 720;
  return best;
}

/** Hai đầu đoạn mà điểm chạy trên đó, theo tên đường đang hiện. */
function lineEnds(s: FigureState, line: string): [Vec3, Vec3] | null {
  const edge = s.base.edges.find((e) => e.id === line) ?? s.lines.find((l) => l.id === line);
  if (edge) return [edge.a, edge.b];
  const seg = s.segments.find((g) => `seg:${g.id}` === line);
  return seg ? [pointPos(s, seg.ends[0])!, pointPos(s, seg.ends[1])!] : null;
}

/** Tìm tham số để đỉnh chiếu gần con trỏ nhất (bình phương tối thiểu trên màn, tối đa 5 vòng). */
function keep(d: Drag, t: Extract<Target, { k: 'keep' }>, to: { x: number; y: number }): Drag {
  const proj = projector(d.from, d.ctx);
  const start = built(t.spec)!;
  const at = (solid: BuiltSolid, name: string) => proj.project(solid.points.find((p) => p.name === name)!.pos);
  const anchor0 = at(start, t.anchor);
  const residual = (spec: SolidSpec): [number, number] | null => {
    const solid = built(spec);
    if (!solid) return null;
    const v = at(solid, d.name);
    const a = at(solid, t.anchor);
    return [v.x - a.x + anchor0.x - to.x, v.y - a.y + anchor0.y - to.y];
  };
  const valueOf = (spec: SolidSpec, key: string) => built(spec)!.params.find((p) => p.key === key)!.value;

  let spec = t.spec;
  if (spec.k === 'sphere') {
    const o = at(start, 'O');
    spec = setParam(spec, 'r', Math.hypot(to.x - o.x, to.y - o.y) / proj.pxPerUnit);
  } else {
    for (let i = 0; i < 5; i++) {
      const r = residual(spec)!;
      // đạo hàm số theo từng tham số; tham số gần như không làm đỉnh chạy trên màn thì bỏ qua
      const columns = t.params.flatMap((key) => {
        const v = valueOf(spec, key);
        const h = 1e-6 * Math.max(1, Math.abs(v));
        const moved = residual(setParam(spec, key, v + h)) ?? r;
        const back = residual(setParam(spec, key, v - h)) ?? r;
        const span = moved === r || back === r ? h : 2 * h;
        const col: [number, number] = [(moved[0] - back[0]) / span, (moved[1] - back[1]) / span];
        return Math.hypot(...col) * Math.max(1, Math.abs(v)) > EDGE_ON * proj.pxPerUnit ? [{ key, v, col }] : [];
      });
      if (!columns.length) return i ? moved(d, d.state) : still(d);
      const steps = leastSquares(columns.map((c) => c.col), r);
      spec = columns.reduce<SolidSpec>((acc, c, j) => setParam(acc, c.key, c.v + steps[j]!), spec);
      if (Math.hypot(...steps) < 1e-9) break;
    }
  }
  const doc = setBase(d.from.doc, { k: 'spec', spec });
  const solid = built(spec);
  if (!doc || !solid) return d;
  const a = at(solid, t.anchor);
  return moved(d, withDoc(d.from, doc), { x: anchor0.x - a.x, y: anchor0.y - a.y });
}

/** Bước Gauss-Newton cho một hoặc nhiều tham số (ít khi quá ba); cộng một chút vào đường chéo cho hệ suy biến. */
function leastSquares(cols: Array<[number, number]>, r: [number, number]): number[] {
  const n = cols.length;
  const dot2 = (a: [number, number], b: [number, number]) => a[0] * b[0] + a[1] * b[1];
  const m = cols.map((ci, i) => [...cols.map((cj, j) => dot2(ci, cj) + (i === j ? 1e-6 * dot2(ci, ci) : 0)), -dot2(ci, r)]);
  for (let c = 0; c < n; c++) {
    for (let row = 0; row < n; row++) {
      if (row === c || !m[c]![c]) continue;
      const k = m[row]![c]! / m[c]![c]!;
      for (let j = c; j <= n; j++) m[row]![j]! -= k * m[c]![j]!;
    }
  }
  return m.map((row, i) => (row[i] ? row[n]! / row[i]! : 0));
}

function free(d: Drag, t: Extract<Target, { k: 'free' }>, to: { x: number; y: number }): Drag {
  const proj = projector(d.from, d.ctx);
  const p = pointPos(d.from, d.name)!;
  const q = proj.project(p);
  const [dx, dy] = [to.x - q.x, to.y - q.y];
  const right = rightDir(d.ctx.view);
  const up = upDir(d.ctx.view);
  const s = proj.pxPerUnit;
  let shift: Vec3;
  if (t.way.k === 'line') {
    const u = t.way.u;
    const [vx, vy] = [dot(u, right) * s, -dot(u, up) * s];
    if (Math.hypot(vx, vy) < EDGE_ON * s) return still(d);
    shift = scale(u, (dx * vx + dy * vy) / (vx * vx + vy * vy));
  } else {
    const n = t.way.n;
    // độ dời trong mặt phẳng màn hình, rồi trượt theo hướng nhìn cho tới mặt phải đi
    const flat = sub(scale(right, dx / s), scale(up, dy / s));
    const facing = dot(n, proj.eye);
    if (Math.abs(facing) >= EDGE_ON) shift = sub(flat, scale(proj.eye, dot(n, flat) / facing));
    else {
      const along = unit(sub(right, scale(n, dot(right, n))));
      if (Math.abs(dot(right, along)) < EDGE_ON) return still(d);
      shift = scale(along, dx / (s * dot(right, along)));
    }
  }
  const at = Object.fromEntries(d.from.base.points.map((pt) => [pt.name, pt.pos]));
  at[d.name] = add(p, shift);
  if (t.partner) at[t.partner] = add(at[t.partner]!, shift);
  const changed = new Set([d.name, t.partner]);
  // đỉnh dừng ở vị trí hợp lệ cuối
  if (!d.from.base.faces.every((f) => !f.names.some((n) => changed.has(n)) || sound(f.names.map((n) => at[n]!)))) return { ...d, blocked: false };
  return moved(d, withDoc(d.from, setBase(d.from.doc, { k: 'moved', at })!));
}

/** Mặt còn là đa giác lồi và không quá dẹt. */
function sound(poly: Vec3[]): boolean {
  const n = polygonNormal(poly);
  const size2 = Math.max(...poly.map((p) => dist(p, poly[0]!) ** 2));
  if (norm(n) / 2 <= 1e-3 * size2) return false;
  return poly.every((p, i) => {
    const next = poly[(i + 1) % poly.length]!;
    return dot(cross(sub(next, p), sub(poly[(i + 2) % poly.length]!, next)), n) > 0;
  });
}

export const cancelDrag = (d: Drag): FigureState => d.from;

/** Thả tay. Không đổi gì thì không ghi. Hình ra khỏi khung thì lấy lại khung nhìn. */
export function endDrag(d: Drag): { state: FigureState; op?: ToolId; pan: { x: number; y: number } } {
  if (JSON.stringify(d.state.doc) === JSON.stringify(d.from.doc)) return { state: d.from, pan: { x: 0, y: 0 } };
  const view = { ...d.ctx.view, panX: d.ctx.view.panX + d.pan.x, panY: d.ctx.view.panY + d.pan.y };
  const proj = projector(d.state, { ...d.ctx, view });
  const inside = d.state.base.points.every((p) => {
    const q = proj.project(p.pos);
    return q.x >= 0 && q.x <= d.ctx.width && q.y >= 0 && q.y <= d.ctx.height;
  });
  return { state: inside ? d.state : refit(d.state), op: 'drag', pan: inside ? d.pan : { x: -d.ctx.view.panX, y: -d.ctx.view.panY } };
}
