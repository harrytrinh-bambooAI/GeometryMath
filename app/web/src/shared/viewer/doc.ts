/**
 * Tài liệu dựng hình (TECH-HINH-3D mục 2): hình gốc + danh sách phép dựng theo thứ tự tạo. Toạ độ luôn tính ra,
 * không lưu. Thuần: không DOM, không React; mọi hàm trả bản mới, không sửa bản cũ.
 *
 * Mã vật của hình gốc: `b:S` (đỉnh), `b:e:SD` (cạnh), `b:f:SAD` (mặt), `b:s:0` (mặt cong), trùng mã của `buildBase`.
 * Vật dựng thêm: `u:<n>`. Đợt 1 có các phép dựng bộ xem đang dùng; đợt sau thêm nhánh vào `Def`, `refsOf`, `evalDef`.
 */
import { add as plus, enlarge, footOnLine, footOnPlane, lerp, lineRelation, planeFrom3, polygonPlane, scale, sub, dist, type Plane, type Vec3 } from './geometry.ts';
import { buildBase } from './base.ts';
import { buildSolid, type SolidSpec, type Surface } from './solids.ts';
import { cutSection } from './cutPlane.ts';
import type { Circle, CircleKind } from './circles.ts';
import { polygonCircle, triangleCircle } from './circles.ts';
import type { Built, BuildWhy } from './construct.ts';
import { commonPerpendicular, meetLinePlane, meetPlanes } from './meets.ts';
import { lineThrough, mirror, perpBisector, perpBisectorInPlane, planeThrough, project, type LineOrPlane, type Rel } from './relations.ts';
import { circumSphere, inSphere, sphereAt } from './spheres.ts';
import type { CutWhy } from './cutWhy.ts';
import { evalOxyz, isOxyz, oxyzRefs, type OxyzDef } from './oxyzDefs.ts';
import { evalStage4, isStage4, owner, stage4Refs, type Stage4Def } from './stage4.ts';
import type { SurfaceWhy } from './surfaceWhy.ts';
import { centroidOf, faceCenter, triFoot, triPoint, type TriCenter, type TriFootKind } from './triangle.ts';
import type { ViewerSolid } from './types.ts';

export type Id = string;
export type BaseDef =
  /** Hình của đề, đúng toạ độ máy chủ gửi. */
  | { k: 'given' }
  /** Đổi tham số hoặc kiểu đáy. */
  | { k: 'spec'; spec: SolidSpec }
  /** Kéo tự do: cạnh và mặt giữ như hình của đề. */
  | { k: 'moved'; at: Record<string, Vec3> }
  /** Không gian Oxyz trống (đợt 2b): không đỉnh, không mặt, chỉ có gốc `b:origin`. */
  | { k: 'empty' };
export type Def =
  /** Điểm trên đường, tham số `u` tính trên phần đang vẽ; chỉ `free` kéo được. */
  | { t: 'onLine'; line: Id; u: number; src: 'mid' | 'ratio' | 'free' }
  | { t: 'meetLL'; l1: Id; l2: Id; within: 'segment' | 'line' }
  | { t: 'seg'; a: Id; b: Id }
  | { t: 'by3'; p: [Id, Id, Id] }
  /** Kéo dài đường (thêm `k` lần độ dài mỗi phía) hoặc mở rộng mặt (phóng `k` lần quanh trọng tâm). */
  | { t: 'extend'; of: Id; k: number }
  // ------ đợt 2 (TECH mục 2.5, 2.7): điểm
  | { t: 'triPoint'; p: [Id, Id, Id]; what: TriCenter }
  | { t: 'centroid'; of: Id[] }
  | { t: 'triFoot'; at: Id; b: Id; c: Id; what: TriFootKind }
  /** Hình chiếu lên đường hoặc mặt; có `along`: chiếu song song theo đường đó. */
  | { t: 'foot'; p: Id; on: Id; along?: Id }
  | { t: 'mirror'; p: Id; over: Id }
  /** Chân đường vuông góc từ `p` xuống `on` trùng điểm `at` đã có: không thêm điểm, chỉ nhớ để vẽ ô vuông. */
  | { t: 'rightAt'; p: Id; at: Id; on: Id }
  | { t: 'meetLP'; l: Id; p: Id }
  | { t: 'commonPerp'; l1: Id; l2: Id; end: 0 | 1 }
  /** Tâm của mặt, đường tròn hoặc mặt cầu. */
  | { t: 'centerOf'; of: Id }
  // ------ đường, mặt, đường tròn, cầu
  | { t: 'lineThrough'; p: Id; rel: Rel; to: Id; inPlane?: Id }
  /** Có `plane`: đường trung trực trong mặt đó; không: mặt phẳng trung trực. */
  | { t: 'bisector'; a: Id; b: Id; plane?: Id }
  | { t: 'meetPP'; p1: Id; p2: Id }
  | { t: 'planeThrough'; p?: Id; l?: Id; rel: Rel; to: Id[] }
  | { t: 'circleOf'; p: Id[]; what: CircleKind }
  | { t: 'sphere'; c: Id; by: { r: number } | { through: Id } | { tangent: Id } }
  /** Ngoại tiếp: `of` là các điểm. Nội tiếp: `of` là các mặt của khối. */
  | { t: 'sphereOf'; of: Id[]; what: 'in' | 'circum' }
  | Stage4Def
  | OxyzDef
  /** Số đo giữ mã vật (không phải tên, không giữ giá trị). */
  | { t: 'measure'; ref: Meas };
/** Đại lượng được đo, theo mã vật. Đợt sau thêm nhánh (TECH mục 2.5) và thêm dòng ở `measRefs`. */
export type Meas =
  | { kind: 'len'; a: Id; b: Id }
  /** Khoảng cách giữa hai vật bất kỳ: điểm, đường, mặt. */
  | { kind: 'dist'; x: Id; y: Id }
  | { kind: 'ang3'; a: Id; o: Id; b: Id }
  /** Đường–đường, đường–mặt, mặt–mặt: 0…90°. */
  | { kind: 'angle'; x: Id; y: Id }
  /** Nhị diện [P, d, Q]: 0…180°. */
  | { kind: 'dihedral'; p: Id; edge: Id; q: Id }
  /** Bán kính đường tròn hoặc mặt cầu. */
  | { kind: 'rad'; of: Id }
  /** Độ dài một đoạn dựng thêm (đường sinh). */
  | { kind: 'size'; of: Id }
  /** Độ dài cung ngắn AB của đường tròn `on`. */
  | { kind: 'arc'; on: Id; a: Id; b: Id };
export interface Step {
  id: Id;
  name?: string;
  hiddenByUser?: boolean;
  /** Các vật sinh ra từ một thao tác: xoá một vật là xoá cả nhóm. */
  group?: number;
  def: Def;
}
export interface Doc {
  base: BaseDef;
  steps: Step[];
  nextId: number;
}

export type Val =
  | { kind: 'point'; pos: Vec3 }
  /** Qua a, b. `segment`: chỉ đoạn a–b; `line`: đường thẳng, a–b là phần đang vẽ. */
  | { kind: 'line'; a: Vec3; b: Vec3; ext: 'segment' | 'line' }
  /** `bounded`: `poly` là đa giác phải vẽ. Không: `poly` là các điểm phải nằm trong miếng vẽ, miếng do `section.ts` tính. */
  | { kind: 'plane'; plane: Plane; poly: Vec3[]; bounded: boolean }
  | { kind: 'surface'; surface: Surface }
  | { kind: 'circle'; circle: Circle }
  | { kind: 'measure'; ref: Meas }
  | { kind: 'vector'; from: Vec3; to: Vec3 };
export type Why = BuildWhy | SurfaceWhy | CutWhy | 'base-gone' | 'parent';
/** `root` là vật gây ra lỗi: chính nó, hoặc vật đứng trước mà nó phụ thuộc. */
export type Res = { ok: true; v: Val } | { ok: false; why: Why; root: Id };

export const emptyDoc = (): Doc => ({ base: { k: 'given' }, steps: [], nextId: 1 });
const isBase = (id: Id) => id.startsWith('b:');

export function refsOf(def: Def): Id[] {
  if (isStage4(def)) return stage4Refs(def);
  if (isOxyz(def)) return oxyzRefs(def);
  switch (def.t) {
    case 'onLine':
      return [def.line];
    case 'meetLL':
      return [def.l1, def.l2];
    case 'seg':
      return [def.a, def.b];
    case 'by3':
      return [...def.p];
    case 'extend':
      return [def.of];
    case 'measure':
      return measRefs(def.ref);
    case 'triPoint':
      return [...def.p];
    case 'centroid':
      return [...def.of];
    case 'triFoot':
      return [def.at, def.b, def.c];
    case 'foot':
      return def.along === undefined ? [def.p, def.on] : [def.p, def.on, def.along];
    case 'mirror':
      return [def.p, def.over];
    case 'rightAt':
      return [def.p, def.at, def.on];
    case 'meetLP':
      return [def.l, def.p];
    case 'commonPerp':
      return [def.l1, def.l2];
    case 'centerOf':
      return [def.of];
    case 'lineThrough':
      return def.inPlane === undefined ? [def.p, def.to] : [def.p, def.to, def.inPlane];
    case 'bisector':
      return def.plane === undefined ? [def.a, def.b] : [def.a, def.b, def.plane];
    case 'meetPP':
      return [def.p1, def.p2];
    case 'planeThrough':
      return [...(def.p === undefined ? [] : [def.p]), ...(def.l === undefined ? [] : [def.l]), ...def.to];
    case 'circleOf':
      return [...def.p];
    case 'sphere':
      return 'r' in def.by ? [def.c] : [def.c, 'through' in def.by ? def.by.through : def.by.tangent];
    case 'sphereOf':
      return [...def.of];
  }
}

function measRefs(m: Meas): Id[] {
  switch (m.kind) {
    case 'len':
      return [m.a, m.b];
    case 'dist':
      return [m.x, m.y];
    case 'ang3':
      return [m.a, m.o, m.b];
    case 'angle':
      return [m.x, m.y];
    case 'dihedral':
      return [m.p, m.edge, m.q];
    case 'rad':
    case 'size':
      return [m.of];
    case 'arc':
      return [m.on, m.a, m.b];
  }
}

// ------------------------------------------------------------------ sửa tài liệu
function assertRefs(def: Def, before: readonly Step[]) {
  const missing = refsOf(def).find((r) => !isBase(r) && !before.some((s) => s.id === owner(r)));
  if (missing) throw new Error(`phép dựng trỏ tới vật chưa có: ${missing}`);
}
export function add(doc: Doc, def: Def, name?: string, group?: number): { doc: Doc; id: Id } {
  assertRefs(def, doc.steps);
  const id = `u:${doc.nextId}`;
  const step: Step = { id, def, ...(name === undefined ? {} : { name }), ...(group === undefined ? {} : { group }) };
  return { doc: { ...doc, steps: [...doc.steps, step], nextId: doc.nextId + 1 }, id };
}
function patch(doc: Doc, id: Id, f: (s: Step, i: number) => Step): Doc {
  const i = doc.steps.findIndex((s) => s.id === id);
  return i < 0 ? doc : { ...doc, steps: doc.steps.map((s, j) => (j === i ? f(s, i) : s)) };
}
export const rename = (doc: Doc, id: Id, name: string): Doc => patch(doc, id, (s) => ({ ...s, name }));
export const setHidden = (doc: Doc, id: Id, hiddenByUser: boolean): Doc => patch(doc, id, (s) => ({ ...s, hiddenByUser }));
/** Đổi cách dựng (ví dụ kéo điểm trên đường đổi `u`). Chỉ được trỏ tới vật đứng trước. */
export const setDef = (doc: Doc, id: Id, def: Def): Doc =>
  patch(doc, id, (s, i) => {
    assertRefs(def, doc.steps.slice(0, i));
    return { ...s, def };
  });
/** Xoá một vật cùng nhóm của nó và mọi vật phụ thuộc. Vật của hình gốc không xoá được. */
export function remove(doc: Doc, id: Id): { doc: Doc; removed: Id[] } {
  const gone = new Set<Id>();
  const groups = new Set<number>();
  // một vật cùng nhóm có thể đứng trước vật vừa xoá, nên lặp đến khi không thêm gì
  for (let size = -1; size !== gone.size; ) {
    size = gone.size;
    for (const s of doc.steps) {
      if (s.id !== id && !(s.group !== undefined && groups.has(s.group)) && !refsOf(s.def).some((r) => gone.has(owner(r)))) continue;
      gone.add(s.id);
      if (s.group !== undefined) groups.add(s.group);
    }
  }
  if (!gone.size) return { doc, removed: [] };
  return { doc: { ...doc, steps: doc.steps.filter((s) => !gone.has(s.id)) }, removed: doc.steps.filter((s) => gone.has(s.id)).map((s) => s.id) };
}
/** "Xoá hết": giữ hình gốc và bộ đếm mã. */
export const clearSteps = (doc: Doc): Doc => (doc.steps.length ? { ...doc, steps: [] } : doc);
/** Đổi hình gốc. Khối không dựng được (kích thước hỏng, mâu thuẫn): null. */
export function setBase(doc: Doc, base: BaseDef): Doc | null {
  if (base.k === 'spec' && !buildSolid(base.spec).ok) return null;
  return { ...doc, base };
}

// ------------------------------------------------------------------ tính lại
/** Hình gốc đang hiện. Đơn vị, đại lượng ẩn và thẻ ràng buộc luôn theo đề, không theo hình đã đổi. */
export function baseSolid(base: BaseDef, given: ViewerSolid): ViewerSolid & { surfaces?: Surface[] } {
  if (base.k === 'given') return given;
  if (base.k === 'empty') return { ...given, points: [], edges: [], faces: [], circles: [], surfaces: [] };
  if (base.k === 'moved') return { ...given, points: given.points.map((p) => ({ name: p.name, pos: base.at[p.name] ?? p.pos })) };
  const r = buildSolid(base.spec);
  if (!r.ok) throw new Error(r.message);
  const { unit, unitSuffix, hiddenMeasures, chips } = given;
  return { ...r.solid, unit, unitSuffix, hiddenMeasures, chips };
}

type Got<K extends Val['kind']> = Extract<Val, { kind: K }>;
type Fail = Extract<Res, { ok: false }>;
const EPS = 1e-9;

export function evaluate(doc: Doc, given: ViewerSolid): Map<Id, Res> {
  const solid = baseSolid(doc.base, given);
  const base = buildBase({ ...solid, hiddenMeasures: [] });
  const out = new Map<Id, Res>();
  const set = (id: Id, v: Val) => out.set(id, { ok: true, v });
  for (const p of base.points) set(`b:${p.name}`, { kind: 'point', pos: p.pos });
  for (const e of base.edges) set(`b:e:${e.id}`, { kind: 'line', a: e.a, b: e.b, ext: 'segment' });
  for (const f of base.faces) {
    const plane = polygonPlane(f.poly);
    if (plane) set(`b:f:${f.id}`, { kind: 'plane', plane, poly: f.poly, bounded: true });
  }
  (solid.surfaces ?? []).forEach((surface, i) => set(`b:s:${i}`, { kind: 'surface', surface }));
  if (doc.base.k === 'empty') set('b:origin', { kind: 'point', pos: [0, 0, 0] });
  // nền Oxyz trống không có hình nào để lấy cỡ: đoạn lấy hướng dài 10, đủ chữ số khi điểm ở xa
  const size = doc.base.k === 'empty' ? { center: [0, 0, 0] as Vec3, radius: 10 } : { center: base.center, radius: base.radius };
  for (const s of doc.steps) {
    if (isOxyz(s.def)) {
      const got = inputs(s.id, s.def, out);
      const r = Array.isArray(got) ? evalOxyz(s.def, got) : got;
      out.set(s.id, r.ok || 'root' in r ? (r as Res) : { ok: false, why: r.why, root: s.id });
      continue;
    }
    // phép nhận nhiều điểm: hai điểm trùng chỗ là suy biến (lặp một điểm trong trọng tâm là chọn được tỉ lệ tuỳ ý)
    if (s.def.t !== 'measure' && repeated(refsOf(s.def).map((id) => out.get(id)))) {
      out.set(s.id, { ok: false, why: 'same', root: s.id });
      continue;
    }
    if (!isStage4(s.def)) {
      out.set(s.id, evalDef(s.id, s.def, out, size));
      continue;
    }
    const got = inputs(s.id, s.def, out);
    const r = Array.isArray(got) ? evalStage4(s.def, got, solid, size.radius, s.id) : got;
    out.set(s.id, r);
    // đỉnh mới của thiết diện (trên cạnh bị cắt) là điểm, mã theo cạnh nên không đổi khi kéo
    if (s.def.t === 'cut' && r.ok && r.v.kind === 'plane' && solid.faces.length) {
      const section = cutSection(solid, r.v.plane);
      if (section.ok) for (const v of section.v.vertices) for (const key of [v.key, ...(v.also ?? [])]) if (key.includes('|')) set(`${s.id}/${key}`, { kind: 'point', pos: v.pos });
    }
  }
  return out;
}

/** Trong các vật đưa vào có hai điểm cùng một chỗ. */
function repeated(inputs: ReadonlyArray<Res | undefined>): boolean {
  const points = inputs.flatMap((r) => (r?.ok && r.v.kind === 'point' ? [r.v.pos] : []));
  return points.some((p, i) => points.some((q, j) => j > i && dist(p, q) <= EPS));
}

/** Cỡ và tâm hình gốc: độ dài đoạn lấy hướng, chỗ đặt đoạn giao tuyến. */
type Size = { center: Vec3; radius: number };

/** Mặt phẳng dựng thêm (vô hạn): `poly` là các điểm phải nằm trong miếng vẽ. */
const openPlane = (plane: Plane, poly: Vec3[]): Val => ({ kind: 'plane', plane, poly, bounded: false });

/** Giá trị của các vật đứng trước mà phép dựng cần, hoặc lí do không tính được. */
function inputs(self: Id, def: Def, done: ReadonlyMap<Id, Res>): Val[] | Extract<Res, { ok: false }> {
  const vals: Val[] = [];
  for (const ref of refsOf(def)) {
    const r = done.get(ref);
    // đỉnh thiết diện vắng mặt: mặt cắt đã trượt sang cạnh khác
    if (!r) return { ok: false, why: isBase(ref) ? 'base-gone' : 'parent', root: self };
    if (!r.ok) return { ok: false, why: 'parent', root: r.root };
    vals.push(r.v);
  }
  return vals;
}

function evalDef(self: Id, def: Exclude<Def, Stage4Def | OxyzDef>, done: ReadonlyMap<Id, Res>, size: Size): Res {
  const vals = inputs(self, def, done);
  if (!Array.isArray(vals)) return vals;
  const fail = (why: Why): Fail => ({ ok: false, why, root: self });
  const ok = (v: Val): Res => ({ ok: true, v });
  const as = <K extends Val['kind']>(i: number, kind: K) => (vals[i]!.kind === kind ? (vals[i] as Got<K>) : null);
  switch (def.t) {
    case 'onLine': {
      const l = as(0, 'line');
      return l ? ok({ kind: 'point', pos: lerp(l.a, l.b, def.u) }) : fail('parent');
    }
    case 'meetLL': {
      const l1 = as(0, 'line');
      const l2 = as(1, 'line');
      if (!l1 || !l2) return fail('parent');
      // đường suy biến (hai đầu trùng nhau) không có hướng
      if (dist(l1.a, l1.b) <= EPS || dist(l2.a, l2.b) <= EPS) return fail('same');
      const r = lineRelation(l1.a, sub(l1.b, l1.a), l2.a, sub(l2.b, l2.a));
      if (r.kind !== 'intersect') return fail(r.kind);
      const inside = (t: number) => t >= -EPS && t <= 1 + EPS;
      if (def.within === 'segment' && !(inside(r.t1) && inside(r.t2))) return fail('outside');
      return ok({ kind: 'point', pos: r.point });
    }
    case 'seg': {
      const a = as(0, 'point');
      const b = as(1, 'point');
      if (!a || !b) return fail('parent');
      return dist(a.pos, b.pos) <= EPS ? fail('same') : ok({ kind: 'line', a: a.pos, b: b.pos, ext: 'segment' });
    }
    case 'by3': {
      const ps = [as(0, 'point'), as(1, 'point'), as(2, 'point')];
      if (ps.some((p) => !p)) return fail('parent');
      const [a, b, c] = ps.map((p) => p!.pos) as [Vec3, Vec3, Vec3];
      const plane = planeFrom3(a, b, c);
      return plane ? ok({ kind: 'plane', plane, poly: [a, b, c], bounded: false }) : fail('collinear');
    }
    case 'extend': {
      const v = vals[0]!;
      if (v.kind === 'line') {
        const d = scale(sub(v.b, v.a), def.k);
        return ok({ kind: 'line', a: sub(v.a, d), b: plus(v.b, d), ext: 'line' });
      }
      if (v.kind !== 'plane') return fail('parent');
      // mặt chưa có miếng vẽ: giữ các điểm, lớp vẽ tính miếng rồi mới phóng
      return ok(v.bounded ? { ...v, poly: enlarge(v.poly, def.k) } : v);
    }
    case 'measure':
      return ok({ kind: 'measure', ref: def.ref });
    case 'rightAt': {
      const p = as(0, 'point');
      const at = as(1, 'point');
      const on = vals[2]!;
      if (!p || !at || (on.kind !== 'line' && on.kind !== 'plane')) return fail('parent');
      const foot = on.kind === 'line' ? footOnLine(p.pos, on.a, sub(on.b, on.a)) : footOnPlane(on.plane, p.pos);
      // hình đổi làm chân rời khỏi điểm đó, hoặc đoạn suy biến: ô vuông không còn
      const tol = 1e-6 * Math.max(1, dist(p.pos, at.pos));
      return dist(foot, at.pos) <= tol && dist(p.pos, at.pos) > tol ? ok({ kind: 'line', a: at.pos, b: p.pos, ext: 'segment' }) : fail('same');
    }
    default:
      return evalStage2(def, vals, size, self);
  }
}

type Stage2 = Exclude<Def, Stage4Def | OxyzDef | { t: 'onLine' | 'meetLL' | 'seg' | 'by3' | 'extend' | 'measure' | 'rightAt' }>;

/** Phép dựng đợt 2: phần toán nằm ở `triangle.ts`, `relations.ts`, `meets.ts`, `circles.ts`, `spheres.ts`. */
function evalStage2(def: Stage2, vals: Val[], size: Size, self: Id): Res {
  const wrong: Res = { ok: false, why: 'parent', root: self };
  const of = <K extends Val['kind']>(v: Val | undefined, kind: K) => (v?.kind === kind ? (v as Got<K>) : null);
  const points = (vs: Val[]) => (vs.every((v) => v.kind === 'point') ? vs.map((v) => (v as Got<'point'>).pos) : null);
  const target = (v: Val): LineOrPlane | null => (v.kind === 'line' ? { line: v } : v.kind === 'plane' ? { plane: v.plane } : null);
  const wrap = <T>(b: Built<T>, f: (v: T) => Val): Res => (b.ok ? { ok: true, v: f(b.v) } : { ok: false, why: b.why, root: self });
  const point = (pos: Vec3): Val => ({ kind: 'point', pos });
  const line = (s: { a: Vec3; b: Vec3 }): Val => ({ kind: 'line', a: s.a, b: s.b, ext: 'line' });
  const ball = (s: Surface): Val => ({ kind: 'surface', surface: s });
  const round = (circle: Circle): Val => ({ kind: 'circle', circle });
  switch (def.t) {
    case 'triPoint': {
      const p = points(vals);
      return p ? wrap(triPoint(p[0]!, p[1]!, p[2]!, def.what), point) : wrong;
    }
    case 'centroid': {
      const p = points(vals);
      return p ? wrap(centroidOf(p), point) : wrong;
    }
    case 'triFoot': {
      const p = points(vals);
      return p ? wrap(triFoot(p[0]!, p[1]!, p[2]!, def.what), point) : wrong;
    }
    case 'foot': {
      const p = of(vals[0], 'point');
      const on = target(vals[1]!);
      const along = of(vals[2], 'line');
      return p && on && (def.along === undefined || along) ? wrap(project(p.pos, on, along ?? undefined), point) : wrong;
    }
    case 'mirror': {
      const p = of(vals[0], 'point');
      const v = vals[1]!;
      const over = v.kind === 'point' ? { point: v.pos } : target(v);
      return p && over ? wrap(mirror(p.pos, over), point) : wrong;
    }
    case 'meetLP': {
      const l = of(vals[0], 'line');
      const p = of(vals[1], 'plane');
      return l && p ? wrap(meetLinePlane(l, p.plane), point) : wrong;
    }
    case 'commonPerp': {
      const l = of(vals[0], 'line');
      const m = of(vals[1], 'line');
      return l && m ? wrap(commonPerpendicular(l, m), (s) => point(def.end ? s.b : s.a)) : wrong;
    }
    case 'centerOf': {
      const v = vals[0]!;
      if (v.kind === 'plane') return wrap(faceCenter(v.poly), point);
      if (v.kind === 'circle') return { ok: true, v: point(v.circle.center) };
      return v.kind === 'surface' ? { ok: true, v: point(v.surface.center) } : wrong;
    }
    case 'lineThrough': {
      const p = of(vals[0], 'point');
      const to = target(vals[1]!);
      const inPlane = of(vals[2], 'plane');
      if (!p || !to || (def.inPlane !== undefined && !inPlane)) return wrong;
      return wrap(lineThrough(p.pos, def.rel, to, inPlane?.plane, size.radius), line);
    }
    case 'bisector': {
      const a = of(vals[0], 'point');
      const b = of(vals[1], 'point');
      if (!a || !b) return wrong;
      if (def.plane === undefined) return wrap(perpBisector(a.pos, b.pos), (pl) => openPlane(pl, [a.pos, b.pos]));
      const pl = of(vals[2], 'plane');
      return pl ? wrap(perpBisectorInPlane(a.pos, b.pos, pl.plane), line) : wrong;
    }
    case 'meetPP': {
      const p = of(vals[0], 'plane');
      const q = of(vals[1], 'plane');
      return p && q ? wrap(meetPlanes(p.plane, q.plane, size.center, 2 * size.radius), line) : wrong;
    }
    case 'planeThrough': {
      const p = def.p === undefined ? null : of(vals[0], 'point');
      const l = def.l === undefined ? null : of(vals[def.p === undefined ? 0 : 1], 'line');
      const to = vals.slice((def.p === undefined ? 0 : 1) + (def.l === undefined ? 0 : 1)).map(target);
      const through = p ? { p: p.pos } : l ? { l } : null;
      if (!through || to.some((t) => !t)) return wrong;
      return wrap(planeThrough(through, def.rel, to as LineOrPlane[]), (pl) => openPlane(pl, p ? [p.pos] : [l!.a, l!.b]));
    }
    case 'circleOf': {
      const p = points(vals);
      if (!p) return wrong;
      return wrap(p.length === 3 ? triangleCircle(p[0]!, p[1]!, p[2]!, def.what) : polygonCircle(p, def.what), round);
    }
    case 'sphere': {
      const c = of(vals[0], 'point');
      const through = of(vals[1], 'point');
      const tangent = of(vals[1], 'plane');
      const by = 'r' in def.by ? def.by : 'through' in def.by ? through && { through: through.pos } : tangent && { tangent: tangent.plane };
      return c && by ? wrap(sphereAt(c.pos, by), ball) : wrong;
    }
    case 'sphereOf': {
      if (def.what === 'circum') {
        const p = points(vals);
        return p ? wrap(circumSphere(p), ball) : wrong;
      }
      const faces = vals.map((v) => (v.kind === 'plane' && v.bounded ? v.poly : null));
      return faces.every((f) => f) ? wrap(inSphere(faces as Vec3[][]), ball) : wrong;
    }
  }
}
