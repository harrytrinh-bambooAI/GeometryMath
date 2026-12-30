import { formatAngle, formatLength } from './format.ts';
import {
  angleAt,
  centroid,
  collinear,
  dist,
  dot,
  enlarge,
  footOnLine,
  footOnPlane,
  lerp,
  lineRelation,
  planeFrom3,
  polygonPlane,
  samePlane,
  samePoint,
  signedDist,
  sub,
  unit,
  type Plane,
  type Vec3,
} from './geometry.ts';
import { buildBase, type Base, type FaceKind, type FaceObj, type LineKind, type LineObj, type PointObj } from './base.ts';
import { concealsAnything, decide, givenLengths, meaningfulSamples, type Sample } from './conceal.ts';
import { resolveMeasure } from './measures.ts';
import { add, baseSolid, clearSteps, emptyDoc, evaluate, refsOf, rename, setBase, type BaseDef, type Def, type Doc, type Id, type Meas, type Step, type Val } from './doc.ts';
import { planeShape } from './section.ts';
import type { Surface } from './solids.ts';
import { VIEWER_MSG, VIEWER_TEXT, type ViewerMsgCode } from './messages.ts';
import type { LockState, MeasureRef, ToolId, ViewerSolid } from './types.ts';

/**
 * Mô hình hình học của bộ xem (thuần, không DOM): hình gốc + đối tượng học sinh vẽ thêm + phép đo + đối tượng
 * đang chọn. Mọi thao tác là hàm thuần `(state, ...) => Outcome`; giao diện chỉ gọi và vẽ lại.
 * Quy tắc: BR-GEO-145…164, 290.
 */
export { buildBase, rankNames } from './base.ts';
export type { Base, FaceKind, FaceObj, LineKind, LineObj, PointObj } from './base.ts';

export interface Trace {
  id: string;
  plane: string;
  face: string;
  a: Vec3;
  b: Vec3;
}
export interface Measure {
  id: string;
  kind: 'length' | 'angle';
  ref: MeasureRef;
  label: string;
  value: number;
  /** null khi đại lượng bị ẩn (BR-GEO-156): giá trị không bao giờ được định dạng ra chuỗi. */
  text: string | null;
  hidden: boolean;
  draw:
    | { kind: 'segment'; a: Vec3; b: Vec3 }
    | { kind: 'angle'; a: Vec3; o: Vec3; b: Vec3 }
    | { kind: 'perp'; from: Vec3; foot: Vec3 }
    | { kind: 'none' };
}
export type Target = { kind: 'point'; id: string } | { kind: 'line'; id: string } | { kind: 'face'; id: string };
export interface Selection {
  kind: 'point' | LineKind | FaceKind | 'surface';
  id: string;
  label: string;
}

/**
 * Lớp nhìn ra ngoài của bộ xem. Phần giữ: `given`, `doc`, `lock`, `sealed`, `frame`, `selection`, `pending`, `axes`,
 * `seq`; các danh sách còn lại TÍNH RA từ `doc` (`derive`), không sửa tay.
 */
export interface FigureState {
  given: ViewerSolid;
  /** Hình của đề: nguồn của đại lượng ẩn, kể cả khi hình gốc đã đổi. */
  home: Base;
  /** Khung nhìn lấy từ hình lúc nạp; không tính lại theo từng lần dựng để hình không nhảy. */
  frame: { center: Vec3; radius: number };
  doc: Doc;
  /** Mã số đo đã bị niêm: mở khóa không gỡ (US-GEO-305-SC6). Không nằm trong `doc` nên hoàn tác không đụng tới. */
  sealed: string[];
  base: Base;
  userPoints: PointObj[];
  segments: Array<{ id: string; ends: [string, string] }>;
  planes: Array<{ id: string; label: string; names: [string, string, string]; poly: Vec3[]; traces: Trace[] }>;
  extensions: Array<{ id: string; kind: 'face' | 'edge'; target: string; label: string; poly?: Vec3[]; a?: Vec3; b?: Vec3 }>;
  measures: Measure[];
  /** Tên đang hiện (điểm, đường, mặt) → mã vật trong `doc`. */
  ids: Record<Target['kind'], Map<string, Id>>;
  selection: Selection | null;
  /** Các lần chạm đang chờ đủ (Đường, Mặt phẳng, Đo dài, Đo góc). */
  pending: Target[];
  axes: boolean;
  lock: LockState;
  seq: number;
}

export interface Notice {
  kind: 'toast' | 'inline';
  code?: ViewerMsgCode;
  text: string;
}
export interface Outcome {
  state: FigureState;
  /** Công cụ vừa tạo ra một thao tác trên hình (để ghi sự kiện, D-GEO-058); không có = không ghi. */
  op?: ToolId;
  notice?: Notice;
}
const msg = (code: ViewerMsgCode, kind: Notice['kind'] = 'toast'): Notice => ({ kind, code, text: VIEWER_MSG[code] });

type Core = Pick<FigureState, 'given' | 'home' | 'frame' | 'doc' | 'sealed' | 'selection' | 'pending' | 'axes' | 'lock' | 'seq'>;

export function initialState(solid: ViewerSolid, lock: LockState = 'locked'): FigureState {
  const home = buildBase(solid);
  const frame = { center: home.center, radius: home.radius };
  return derive({ given: solid, home, frame, doc: emptyDoc(), sealed: [], selection: null, pending: [], axes: false, lock, seq: 0 });
}

/** Dựng lại mọi danh sách từ `doc`. Vật đang mất nghĩa (`ok: false`) hoặc bị ẩn thì không có trong danh sách. */
function derive(core: Core): FigureState {
  const { given, home, frame, doc } = core;
  const solid = baseSolid(doc.base, given);
  const base: Base =
    doc.base.k === 'given' ? home : { ...buildBase(solid), ...frame, conceal: home.conceal };
  const s: FigureState = {
    ...core,
    base,
    userPoints: [],
    segments: [],
    planes: [],
    extensions: [],
    measures: [],
    ids: {
      point: new Map(base.points.map((p) => [p.name, `b:${p.name}`])),
      line: new Map(base.edges.map((e) => [e.id, `b:e:${e.id}`])),
      face: new Map(base.faces.map((f) => [f.id, `b:f:${f.id}`])),
    },
  };
  const shown = new Map<Id, Target>();
  for (const kind of ['point', 'line', 'face'] as const) for (const [name, id] of s.ids[kind]) shown.set(id, { kind, id: name });
  const res = evaluate(doc, given);
  for (const step of doc.steps) {
    const r = res.get(step.id)!;
    if (!r.ok || step.hiddenByUser) continue;
    const target = addDerived(s, step, r.v, shown, solid.surfaces);
    if (target) {
      s.ids[target.kind].set(target.id, step.id);
      shown.set(step.id, target);
    }
  }
  const sel = core.selection;
  s.selection = sel ? labelOf(s, { kind: sel.kind === 'point' ? 'point' : isLineKind(sel.kind) ? 'line' : 'face', id: sel.id }) : null;
  s.pending = core.pending.filter((t) => labelOf(s, t));
  return s;
}
const isLineKind = (k: Selection['kind']): k is LineKind => k === 'edge' || k === 'segment' || k === 'extended';

/** Thêm một bước vào danh sách tương ứng; trả tên gọi của vật (số đo không chạm được nên không có). */
function addDerived(s: FigureState, step: Step, v: Val, shown: ReadonlyMap<Id, Target>, surfaces?: readonly Surface[]): Target | null {
  const def = step.def;
  const nameOf = (id: Id) => shown.get(id)?.id;
  switch (def.t) {
    case 'onLine':
    case 'meetLL': {
      if (v.kind !== 'point') return null;
      const name = step.name ?? nextName(s);
      const on = def.t === 'onLine' ? lineById(s, nameOf(def.line) ?? '') : undefined;
      const origin = def.t === 'onLine' ? def.src : 'intersection';
      s.userPoints.push({ name, pos: v.pos, user: true, origin, ...(on ? { on: on.ends.join('') } : {}) });
      return { kind: 'point', id: name };
    }
    case 'seg': {
      const a = nameOf(def.a);
      const b = nameOf(def.b);
      if (!a || !b) return null;
      const ends = sortNames(s, [a, b]) as [string, string];
      s.segments.push({ id: ends.join(''), ends });
      return { kind: 'line', id: `seg:${ends.join('')}` };
    }
    case 'by3': {
      const through = def.p.map(nameOf);
      if (v.kind !== 'plane' || through.some((n) => !n)) return null;
      const names = sortNames(s, through as string[]) as [string, string, string];
      const id = `(${names.join('')})`;
      const shape = planeShape(v.plane, v.poly, { ...s.base, surfaces });
      const traces = shape.traces.map((t) => ({ id: `${id}∩${t.on}`, plane: id, face: t.on, a: t.a, b: t.b }));
      s.planes.push({ id, label: `Mặt phẳng ${id}`, names, poly: shape.poly, traces });
      return { kind: 'face', id };
    }
    case 'extend': {
      const source = shown.get(def.of);
      if (source?.kind === 'line' && v.kind === 'line') {
        const l = lineById(s, source.id)!;
        const name = l.ends.join('');
        s.extensions.push({ id: `ext:${name}`, kind: 'edge', target: l.id, label: `Đường thẳng ${name}`, a: v.a, b: v.b });
        return { kind: 'line', id: `ext:${name}` };
      }
      if (source?.kind !== 'face') return null;
      // phóng miếng đang vẽ, không phóng các điểm đã chọn của mặt phẳng
      const f = faceById(s, source.id)!;
      const id = `ext:(${shortFace(f)})`;
      s.extensions.push({ id, kind: 'face', target: f.id, label: `Mặt phẳng (${shortFace(f)})`, poly: enlarge(f.poly, def.k) });
      return { kind: 'face', id };
    }
    case 'measure': {
      const m = measureOf(s, def.ref, shown);
      if (!m) return null;
      const id = step.name ?? step.id;
      const hidden = s.sealed.includes(id) || (s.lock === 'locked' && concealed(s, def.ref, m.kind));
      const text = hidden
        ? null
        : m.kind === 'angle'
          ? formatAngle(m.value)
          : `${formatLength(m.value, s.base.unit)}${s.base.unitSuffix && !s.base.unit ? ` ${s.base.unitSuffix}` : ''}`;
      s.measures.push({ id, ...m, value: hidden ? NaN : m.value, text, hidden });
      return null;
    }
  }
}

/** Hai đề vào cùng nội dung (màn dựng lại đối tượng `solid`) thì giữ phần đã vẽ. */
export const sameSolid = (a: ViewerSolid, b: ViewerSolid): boolean => a === b || JSON.stringify(a) === JSON.stringify(b);

/** Đổi tài liệu (hoàn tác, xoá, kéo): mọi danh sách tính lại, niêm và khung nhìn giữ nguyên. */
export const withDoc = (s: FigureState, doc: Doc): FigureState => (doc === s.doc ? s : derive({ ...s, doc }));

/** Lấy lại khung nhìn theo hình đang hiện (sau khi kéo ra ngoài khung). */
export function refit(s: FigureState): FigureState {
  const { center, radius } = buildBase(baseSolid(s.doc.base, s.given));
  return derive({ ...s, frame: { center, radius } });
}

/**
 * Đổi hình gốc. Đỉnh mới trùng tên điểm học sinh đã đặt thì điểm của học sinh thêm số (O → O1) và báo một câu.
 * Khối không dựng được: giữ nguyên.
 */
export function setFigureBase(s: FigureState, def: BaseDef): Outcome {
  let doc = setBase(s.doc, def);
  if (!doc) return { state: s };
  const taken = new Set(baseSolid(def, s.given).points.map((p) => p.name));
  const used = new Set([...taken, ...doc.steps.map((x) => x.name)]);
  const renamed: string[] = [];
  for (const { id, name } of doc.steps) {
    if (!name || !taken.has(name)) continue;
    let k = 1;
    while (used.has(`${name}${k}`)) k++;
    used.add(`${name}${k}`);
    doc = rename(doc, id, `${name}${k}`);
    renamed.push(`${name} thành ${name}${k}`);
  }
  const state = derive({ ...s, doc, seq: s.seq + 1 });
  return renamed.length ? { state, notice: { kind: 'toast', text: VIEWER_TEXT.renamed(renamed.join(', ')) } } : { state };
}

// ------------------------------------------------------------------ tra cứu
export const allPoints = (s: FigureState): PointObj[] => [...s.base.points, ...s.userPoints];
export function pointPos(s: FigureState, name: string): Vec3 | undefined {
  return allPoints(s).find((p) => p.name === name)?.pos;
}
function nameRank(s: FigureState, n: string): number {
  const r = s.base.rank.get(n);
  if (r !== undefined) return r;
  const i = s.userPoints.findIndex((p) => p.name === n);
  return 1000 + (i < 0 ? 999 : i);
}
const sortNames = (s: FigureState, ns: string[]) => [...ns].sort((x, y) => nameRank(s, x) - nameRank(s, y));

/** Mọi đường: cạnh hình, đoạn vẽ thêm, đường kéo dài. */
export function allLines(s: FigureState): LineObj[] {
  const segs: LineObj[] = s.segments.map((g) => ({
    id: `seg:${g.id}`,
    label: `Đoạn ${g.id}`,
    kind: 'segment',
    ends: g.ends,
    a: pointPos(s, g.ends[0])!,
    b: pointPos(s, g.ends[1])!,
  }));
  const ext: LineObj[] = s.extensions
    .filter((e) => e.kind === 'edge')
    .map((e) => {
      const src = findLine(s, e.target, [...s.base.edges, ...segs]);
      return { id: e.id, label: e.label, kind: 'extended', ends: src?.ends ?? ['', ''], a: e.a!, b: e.b! };
    });
  return [...s.base.edges, ...segs, ...ext];
}
function findLine(_s: FigureState, id: string, lines: LineObj[]) {
  return lines.find((l) => l.id === id);
}
/** Mọi mặt chạm được: mặt hình, mặt phẳng dựng thêm, mặt mở rộng. */
export function allFaces(s: FigureState): FaceObj[] {
  return [
    ...s.base.faces,
    ...s.planes.map((p): FaceObj => ({ id: p.id, label: p.label, kind: 'plane', names: p.names, poly: p.poly })),
    ...s.extensions
      .filter((e) => e.kind === 'face')
      .map((e): FaceObj => ({ id: e.id, label: e.label, kind: 'extended', names: [], poly: e.poly! })),
  ];
}
const lineById = (s: FigureState, id: string) => allLines(s).find((l) => l.id === id);
const faceById = (s: FigureState, id: string) => allFaces(s).find((f) => f.id === id);
function planeOfFace(f: FaceObj): Plane | null {
  return polygonPlane(f.poly);
}
const shortFace = (f: FaceObj) => (f.kind === 'face' ? f.id : f.id.replace(/^ext:/, '').replace(/[()]/g, ''));

function labelOf(s: FigureState, t: Target): Selection | null {
  if (t.kind === 'point') return allPoints(s).some((p) => p.name === t.id) ? { kind: 'point', id: t.id, label: `Điểm ${t.id}` } : null;
  if (t.kind === 'line') {
    const l = lineById(s, t.id);
    return l ? { kind: l.kind, id: l.id, label: l.label } : null;
  }
  const f = faceById(s, t.id);
  if (f) return { kind: f.kind, id: f.id, label: f.label };
  const label = surfaceLabel(s.base.surfaces, t.id);
  return label ? { kind: 'surface', id: t.id, label } : null;
}
/** Tên của thân (`b:s:0`) hoặc đáy (`b:s:0:base`, `b:s:0:top`) của một khối tròn xoay; mã khác: null. */
function surfaceLabel(surfaces: Base['surfaces'], id: string): string | null {
  const [, n, part] = /^b:s:(\d+)(?::(base|top))?$/.exec(id) ?? [];
  const kind = surfaces[Number(n)]?.kind;
  if (kind === 'sphere') return part ? null : 'Mặt cầu';
  if (kind === 'cone') return part === 'top' ? null : part ? 'Đáy hình nón' : 'Mặt xung quanh hình nón';
  if (kind === 'cylinder') return part === 'base' ? 'Đáy dưới hình trụ' : part ? 'Đáy trên hình trụ' : 'Mặt xung quanh hình trụ';
  return null;
}

/** Chữ cái in hoa kế tiếp chưa dùng, bắt đầu từ M (BR-GEO-153, D-GEO-118). */
export function nextName(s: FigureState): string {
  const used = new Set([...allPoints(s).map((p) => p.name), ...s.doc.steps.map((x) => x.name)]);
  const order = 'MNOPQRSTUVWXYZABCDEFGHIJKL'.split('');
  for (let k = 0; ; k++) {
    for (const c of order) {
      const n = k === 0 ? c : `${c}${k}`;
      if (!used.has(n)) return n;
    }
  }
}
function existingAt(s: FigureState, p: Vec3): PointObj | undefined {
  const tol = 1e-6 * Math.max(1, s.base.radius);
  return allPoints(s).find((q) => samePoint(q.pos, p, tol));
}

// ------------------------------------------------------------------ thao tác
const bump = (s: FigureState): FigureState => ({ ...s, seq: s.seq + 1 });
/** Thêm một phép dựng rồi tính lại; chưa tăng `seq`. */
function build(s: FigureState, def: Def, name?: string): { state: FigureState; id: Id } {
  const r = add(s.doc, def, name);
  return { state: derive({ ...s, doc: r.doc, pending: [] }), id: r.id };
}

/** "Chọn" (BR-GEO-145…147): chạm trúng thì chọn và tính một thao tác; chạm ra ngoài thì bỏ chọn, không tính. */
export function select(s: FigureState, t: Target | null): Outcome {
  if (!t) return { state: { ...s, selection: null } };
  const sel = labelOf(s, t);
  if (!sel) return { state: { ...s, selection: null } };
  return { state: bump({ ...s, selection: sel }), op: 'select' };
}

export function toggleAxes(s: FigureState): FigureState {
  return { ...s, axes: !s.axes };
}
export const clearPending = (s: FigureState): FigureState => ({ ...s, pending: [] });

/** "Xóa hết" (BR-GEO-290): bỏ mọi đối tượng vẽ thêm; hình gốc giữ nguyên. Góc nhìn nằm ngoài mô hình nên không đổi. */
export function clearAll(s: FigureState): FigureState {
  return derive({ ...s, doc: clearSteps(s.doc), sealed: [], selection: null, pending: [], seq: s.seq + 1 });
}

export function setLock(s: FigureState, lock: LockState): FigureState {
  if (s.lock === lock) return s;
  // mở khóa: số đo đã niêm chỉ hiện ở LẦN ĐO KẾ TIẾP (US-GEO-305-SC6).
  // khóa lại (soát E3 #8): số đo đã hiện mà trùng đại lượng ẩn bị niêm ngay, giá trị không còn trong trạng thái.
  const next = derive({ ...s, lock });
  return { ...next, sealed: [...new Set([...s.sealed, ...next.measures.filter((m) => m.hidden).map((m) => m.id)])] };
}

export type PointMode = { kind: 'mid' } | { kind: 'ratio'; m: number; n: number; from: string } | { kind: 'free'; t: number };

/** "Điểm" (BR-GEO-152): trung điểm, chia tỉ lệ m : n tính từ đầu mút `from`, điểm tự do tại tham số t. */
export function addPointOn(s: FigureState, lineId: string, mode: PointMode): Outcome {
  const l = lineById(s, lineId);
  if (!l || l.kind === 'extended') return { state: s };
  let u: number;
  if (mode.kind === 'mid') u = 0.5;
  else if (mode.kind === 'ratio') {
    if (!(Number.isFinite(mode.m) && Number.isFinite(mode.n) && mode.m > 0 && mode.n > 0)) {
      return { state: s, notice: msg('19', 'inline') };
    }
    const k = mode.m / (mode.m + mode.n);
    u = mode.from === l.ends[1] ? 1 - k : k;
  } else u = Math.min(1, Math.max(0, mode.t));
  if (existingAt(s, lerp(l.a, l.b, u))) return { state: s, notice: msg('26') };
  const next = build(s, { t: 'onLine', line: s.ids.line.get(l.id)!, u, src: mode.kind }, nextName(s));
  return { state: bump(next.state), op: 'point' };
}

/** Tham số t (0…1) của hình chiếu một điểm 3D lên đoạn của đường `lineId`. */
export function lineParam(s: FigureState, lineId: string, p: Vec3): number {
  const l = lineById(s, lineId);
  if (!l) return 0.5;
  const d = sub(l.b, l.a);
  return dot(sub(p, l.a), d) / dot(d, d);
}

function addSegment(s: FigureState, a: string, b: string): Outcome {
  if (a === b) return { state: { ...s, pending: [] } };
  const ends = sortNames(s, [a, b]) as [string, string];
  const id = ends.join('');
  if (s.segments.some((g) => g.id === id)) return { state: { ...s, pending: [] } };
  const made = build(s, { t: 'seg', a: s.ids.point.get(ends[0])!, b: s.ids.point.get(ends[1])! });
  let next = made.state;
  // BR-GEO-149: đoạn mới cắt đoạn vẽ thêm khác (cùng mặt phẳng) thì giao điểm thành điểm có tên
  const pa = pointPos(next, ends[0])!;
  const pb = pointPos(next, ends[1])!;
  for (const g of s.segments) {
    const qa = pointPos(next, g.ends[0])!;
    const qb = pointPos(next, g.ends[1])!;
    const r = lineRelation(pa, sub(pb, pa), qa, sub(qb, qa));
    if (r.kind !== 'intersect') continue;
    const inside = (t: number) => t > 1e-9 && t < 1 - 1e-9;
    if (!inside(r.t1) || !inside(r.t2) || existingAt(next, r.point)) continue;
    next = build(next, { t: 'meetLL', l1: made.id, l2: next.ids.line.get(`seg:${g.id}`)!, within: 'segment' }, nextName(next)).state;
  }
  return { state: bump(next), op: 'line' };
}

function intersectLines(s: FigureState, id1: string, id2: string): Outcome {
  const l1 = lineById(s, id1);
  const l2 = lineById(s, id2);
  const cleared = { ...s, pending: [] };
  if (!l1 || !l2 || id1 === id2) return { state: cleared };
  const r = lineRelation(l1.a, sub(l1.b, l1.a), l2.a, sub(l2.b, l2.a));
  if (r.kind === 'skew') return { state: cleared, notice: msg('23') };
  if (r.kind === 'parallel') return { state: cleared, notice: { kind: 'toast', text: VIEWER_TEXT.parallel } };
  if (r.kind === 'same') return { state: cleared };
  if (existingAt(s, r.point)) return { state: cleared, notice: msg('26') };
  const def: Def = { t: 'meetLL', l1: s.ids.line.get(id1)!, l2: s.ids.line.get(id2)!, within: 'line' };
  return { state: bump(build(s, def, nextName(s)).state), op: 'line' };
}

/** "Đường" (BR-GEO-148, 149, 163): hai điểm → đoạn; hai đường → giao điểm, hoặc MSG-GEO-23 nếu chéo nhau. */
export function lineTap(s: FigureState, t: Target | null): Outcome {
  if (!t || t.kind === 'face') return { state: { ...s, pending: [] } };
  const first = s.pending[0];
  if (!first || first.kind !== t.kind) return { state: { ...s, pending: [t] } };
  if (first.kind === 'point') return addSegment(s, first.id, t.id);
  return intersectLines(s, first.id, t.id);
}

/** "Mặt phẳng" (BR-GEO-150): ba điểm không thẳng hàng; vẽ thiết diện và giao tuyến với các mặt của hình. */
export function planeTap(s: FigureState, t: Target | null): Outcome {
  if (!t || t.kind !== 'point') return { state: { ...s, pending: [] } };
  if (s.pending.some((p) => p.id === t.id)) return { state: s };
  const pend = [...s.pending, t];
  if (pend.length < 3) return { state: { ...s, pending: pend } };
  const ns = pend.map((p) => p.id) as [string, string, string];
  const [a, b, c] = ns.map((n) => pointPos(s, n)!) as [Vec3, Vec3, Vec3];
  if (collinear(a, b, c)) return { state: { ...s, pending: [] }, notice: msg('25') };
  const pl = planeFrom3(a, b, c)!;
  if (s.planes.some((p) => samePlane(planeFrom3(...(p.names.map((n) => pointPos(s, n)!) as [Vec3, Vec3, Vec3]))!, pl))) {
    return { state: { ...s, pending: [] } };
  }
  const next = build(s, { t: 'by3', p: ns.map((n) => s.ids.point.get(n)!) as [Id, Id, Id] });
  return { state: bump(next.state), op: 'plane' };
}

/** "Mở rộng" (BR-GEO-151): mặt → mặt phẳng chứa nó vượt ra ngoài mép; cạnh → đường thẳng kéo dài hai phía. */
export function extendTap(s: FigureState, t: Target | null): Outcome {
  if (!t || t.kind === 'point') return { state: s };
  if (t.kind === 'line') {
    const l = lineById(s, t.id);
    if (!l || l.kind === 'extended') return { state: s };
    if (s.extensions.some((e) => e.id === `ext:${l.ends.join('')}`)) return { state: s };
    const k = Math.max(0.75, (0.9 * s.base.radius) / Math.max(dist(l.a, l.b), 1e-9));
    return { state: bump(build(s, { t: 'extend', of: s.ids.line.get(l.id)!, k }).state), op: 'extend' };
  }
  const f = faceById(s, t.id);
  if (!f || f.kind !== 'face') return { state: s };
  if (s.extensions.some((e) => e.id === `ext:(${f.id})`)) return { state: s };
  return { state: bump(build(s, { t: 'extend', of: s.ids.face.get(f.id)!, k: 2 }).state), op: 'extend' };
}

// ------------------------------------------------------------------ đo (BR-GEO-16, 155…158)
/** Số đo trên hình `shape` (mặc định hình của đề), với vài điểm trên đường ở tham số `at`; vật không tồn tại ở đó: null. */
function probe(s: FigureState, meas: Meas, at: ReadonlyMap<Id, number>, shape: BaseDef = { k: 'given' }): Sample | null {
  const need = new Set(refsOf({ t: 'measure', ref: meas }));
  for (const x of [...s.doc.steps].reverse()) if (need.has(x.id)) for (const r of refsOf(x.def)) need.add(r);
  const steps = s.doc.steps
    .filter((x) => need.has(x.id))
    .map((x) => {
      const u = at.get(x.id);
      return { ...x, hiddenByUser: false, def: u === undefined || x.def.t !== 'onLine' ? x.def : { ...x.def, u } };
    });
  const made = derive({ ...s, doc: { ...s.doc, base: shape, steps }, lock: 'open', sealed: [], selection: null, pending: [] });
  const shown = new Map<Id, Target>();
  for (const kind of ['point', 'line', 'face'] as const) for (const [name, id] of made.ids[kind]) shown.set(id, { kind, id: name });
  const m = measureOf(made, meas, shown);
  return m && { cls: m.kind, value: m.value, geo: resolveMeasure(m.ref, (n) => pointPos(made, n)) };
}

const decisions = new WeakMap<Base, Map<string, boolean>>();
/**
 * Số đo có lộ đại lượng đề hỏi không (`conceal.ts`). Xét trên hình của đề và theo cách dựng: điểm chạy và điểm chia tỉ
 * lệ (mọi tỉ lệ) đều là điểm trượt; số đo có điểm chạy thì KHÔNG xét vị trí đang đứng, nên kéo điểm không làm ổ khóa
 * bật, tắt (ổ khóa bật đúng lúc là chỉ ra đáp số). Trung điểm và giao điểm là điểm cố định. Đang khám phá hình đã đổi
 * thì xét thêm trên hình đang hiện: ra đúng giá trị đề hỏi ở đó cũng ẩn.
 */
function concealed(s: FigureState, meas: Meas, cls: Measure['kind']): boolean {
  const c = s.base.conceal;
  if (c.all || !concealsAnything(c)) return c.all;
  // các điểm trên đường mà số đo phụ thuộc, trực tiếp hay gián tiếp
  const used = new Set(refsOf({ t: 'measure', ref: meas }));
  for (const x of [...s.doc.steps].reverse()) if (used.has(x.id)) for (const r of refsOf(x.def)) used.add(r);
  const sliding: Array<{ id: Id; free: boolean }> = [];
  for (const x of s.doc.steps) {
    if (!used.has(x.id) || x.def.t !== 'onLine') continue;
    if (x.def.src !== 'mid') sliding.push({ id: x.id, free: x.def.src === 'free' });
  }
  // đang kéo thì mỗi khung hình tính lại: nhớ quyết định theo cách dựng (vị trí điểm tự do không tham gia)
  const shape = s.doc.base;
  const key = JSON.stringify([
    shape,
    meas,
    s.doc.steps.filter((x) => used.has(x.id)).map((x) => [x.id, x.def.t === 'onLine' && x.def.src === 'free' ? { ...x.def, u: 0 } : x.def]),
  ]);
  const known = decisions.get(s.home) ?? decisions.set(s.home, new Map()).get(s.home)!;
  const cached = known.get(key);
  if (cached !== undefined) return cached;
  const samples = function* (on: BaseDef) {
    if (!sliding.some((p) => p.free)) yield probe(s, meas, new Map(), on);
    if (!sliding.length) return;
    const at = (u: number[]) => probe(s, meas, new Map(sliding.map((p, i) => [p.id, u[i]!])), on);
    yield* meaningfulSamples(sliding.length, at);
  };
  const given = givenLengths(s.given.chips ?? [], (n) => s.home.points.find((p) => p.name === n)?.pos);
  // trên hình đã đổi chỉ so giá trị: "cùng vật" là chuyện của hình đề, đã xét ở lượt đầu
  const hidden =
    decide(c, cls, samples({ k: 'given' }), s.base.unit, given) ||
    (shape.k !== 'given' && decide({ ...c, geo: [] }, cls, samples(shape), s.base.unit, given));
  known.set(key, hidden);
  return hidden;
}

function finishMeasure(s: FigureState, ref: Meas): Outcome {
  const id = `m${s.seq + 1}`;
  const made = build(s, { t: 'measure', ref }, id).state;
  const m = made.measures.find((x) => x.id === id)!;
  const state = bump({ ...made, sealed: m.hidden ? [...made.sealed, id] : made.sealed });
  const why: Notice = s.base.conceal.all ? { kind: 'toast', code: '24', text: VIEWER_TEXT.unknownAsked } : msg('24');
  return { state, op: ref.kind === 'ang3' ? 'angle' : 'length', notice: m.hidden ? why : undefined };
}

function lineEndsRef(s: FigureState, l: LineObj): [string, string] {
  return sortNames(s, l.ends) as [string, string];
}
function faceRefNames(f: FaceObj): string[] {
  return f.kind === 'face' ? f.names : f.kind === 'plane' ? f.names : shortFace(f).split(/(?=[A-Z])/);
}

type Measured = Pick<Measure, 'kind' | 'ref' | 'label' | 'value' | 'draw'>;

/** Tính một số đo từ mã vật. Vật không còn hiện hoặc góc suy biến: null. */
function measureOf(s: FigureState, meas: Meas, shown: ReadonlyMap<Id, Target>): Measured | null {
  if (meas.kind === 'ang3') {
    const [a, o, b] = [meas.a, meas.o, meas.b].map((id) => shown.get(id)?.id);
    if (!a || !o || !b) return null;
    const pa = pointPos(s, a)!;
    const po = pointPos(s, o)!;
    const pb = pointPos(s, b)!;
    if (samePoint(pa, po) || samePoint(pb, po)) return null;
    const draw = { kind: 'angle' as const, a: pa, o: po, b: pb };
    return { kind: 'angle', ref: { kind: 'ang', a, o, b }, label: `góc ${a}${o}${b}`, value: angleAt(pa, po, pb), draw };
  }
  const [x, y] = (meas.kind === 'len' ? [meas.a, meas.b] : [meas.x, meas.y]).map((id) => shown.get(id));
  if (!x || !y) return null;
  return lengthOf(s, x, y);
}

/** Điểm–điểm, điểm–mặt, điểm–đường, đường–đường, mặt–mặt, đường–mặt. `x`, `y` đã xếp theo thứ tự của `lengthTap`. */
function lengthOf(s: FigureState, x: Target, y: Target): Measured {
  const length = (ref: MeasureRef, label: string, value: number, draw: Measure['draw']): Measured => ({ kind: 'length', ref, label, value, draw });
  if (x.kind === 'point' && y.kind === 'point') {
    const a = pointPos(s, x.id)!;
    const b = pointPos(s, y.id)!;
    return length({ kind: 'len', a: x.id, b: y.id }, `${x.id}${y.id}`, dist(a, b), { kind: 'segment', a, b });
  }
  if (x.kind === 'point' && y.kind === 'face') {
    const p = pointPos(s, x.id)!;
    const f = faceById(s, y.id)!;
    const pl = planeOfFace(f)!;
    const foot = footOnPlane(pl, p);
    const ref: MeasureRef = { kind: 'dpp', p: x.id, plane: faceRefNames(f) };
    return length(ref, `d(${x.id}, (${shortFace(f)}))`, Math.abs(signedDist(pl, p)), { kind: 'perp', from: p, foot });
  }
  if (x.kind === 'point' && y.kind === 'line') {
    const p = pointPos(s, x.id)!;
    const l = lineById(s, y.id)!;
    const foot = footOnLine(p, l.a, sub(l.b, l.a));
    const le = lineEndsRef(s, l);
    return length({ kind: 'dpl', p: x.id, line: le }, `d(${x.id}, ${le.join('')})`, dist(p, foot), { kind: 'perp', from: p, foot });
  }
  if (x.kind === 'line' && y.kind === 'line') {
    const l1 = lineById(s, x.id)!;
    const l2 = lineById(s, y.id)!;
    const r = lineRelation(l1.a, sub(l1.b, l1.a), l2.a, sub(l2.b, l2.a));
    const v = r.kind === 'skew' || r.kind === 'parallel' ? r.distance : 0;
    const e1 = lineEndsRef(s, l1);
    const e2 = lineEndsRef(s, l2);
    return length({ kind: 'dll', l1: e1, l2: e2 }, `d(${e1.join('')}, ${e2.join('')})`, v, { kind: 'none' });
  }
  if (x.kind === 'face' && y.kind === 'face') {
    const f1 = faceById(s, x.id)!;
    const f2 = faceById(s, y.id)!;
    const p1 = planeOfFace(f1)!;
    const p2 = planeOfFace(f2)!;
    const parallel = Math.abs(Math.abs(dot(p1.n, p2.n)) - 1) < 1e-9;
    const v = parallel ? Math.abs(signedDist(p2, centroid(f1.poly))) : 0;
    const ref: MeasureRef = { kind: 'dff', f1: faceRefNames(f1), f2: faceRefNames(f2) };
    return length(ref, `d((${shortFace(f1)}), (${shortFace(f2)}))`, v, { kind: 'none' });
  }
  // đường – mặt: khoảng cách khi song song, 0 khi cắt
  const l = lineById(s, x.id)!;
  const f = faceById(s, y.id)!;
  const pl = planeOfFace(f)!;
  const par = Math.abs(dot(unit(sub(l.b, l.a)), pl.n)) < 1e-9;
  const v = par ? Math.abs(signedDist(pl, l.a)) : 0;
  const le = lineEndsRef(s, l);
  return length({ kind: 'dpp', p: le[0], plane: faceRefNames(f) }, `d(${le.join('')}, (${shortFace(f)}))`, v, { kind: 'none' });
}

/** "Đo dài": hai lần chạm. */
export function lengthTap(s: FigureState, t: Target | null): Outcome {
  if (!t) return { state: { ...s, pending: [] } };
  const first = s.pending[0];
  if (!first) return { state: { ...s, pending: [t] } };
  if (first.kind === t.kind && first.id === t.id) return { state: s };
  const [x, y] = first.kind === 'point' || (first.kind === 'line' && t.kind === 'face') ? [first, t] : [t, first];
  const id = (target: Target) => s.ids[target.kind].get(target.id)!;
  return finishMeasure(s, x.kind === 'point' && y.kind === 'point' ? { kind: 'len', a: id(x), b: id(y) } : { kind: 'dist', x: id(x), y: id(y) });
}

/** "Đo góc": ba điểm, điểm giữa là đỉnh góc. */
export function angleTap(s: FigureState, t: Target | null): Outcome {
  if (!t || t.kind !== 'point') return { state: { ...s, pending: [] }, notice: t ? { kind: 'toast', text: VIEWER_TEXT.angleNeedsPoints } : undefined };
  const last = s.pending[s.pending.length - 1];
  if (last && last.id === t.id) return { state: s };
  const pend = [...s.pending, t];
  if (pend.length < 3) return { state: { ...s, pending: pend } };
  const [a, o, b] = pend.map((p) => p.id) as [string, string, string];
  const po = pointPos(s, o)!;
  if (samePoint(pointPos(s, a)!, po) || samePoint(pointPos(s, b)!, po)) return { state: { ...s, pending: [] } };
  return finishMeasure(s, { kind: 'ang3', a: s.ids.point.get(a)!, o: s.ids.point.get(o)!, b: s.ids.point.get(b)! });
}

/** Một lần chạm theo công cụ đang bật. */
export function applyTap(s: FigureState, tool: ToolId, t: Target | null): Outcome {
  switch (tool) {
    case 'select':
      return select(s, t);
    case 'line':
      return lineTap(s, t);
    case 'plane':
      return planeTap(s, t);
    case 'extend':
      return extendTap(s, t);
    case 'length':
      return lengthTap(s, t);
    case 'angle':
      return angleTap(s, t);
    default:
      return { state: s };
  }
}
