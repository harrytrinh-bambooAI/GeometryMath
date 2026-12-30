/**
 * Tài liệu dựng hình (TECH-HINH-3D mục 2): hình gốc + danh sách phép dựng theo thứ tự tạo. Toạ độ luôn tính ra,
 * không lưu. Thuần: không DOM, không React; mọi hàm trả bản mới, không sửa bản cũ.
 *
 * Mã vật của hình gốc: `b:S` (đỉnh), `b:e:SD` (cạnh), `b:f:SAD` (mặt), `b:s:0` (mặt cong), trùng mã của `buildBase`.
 * Vật dựng thêm: `u:<n>`. Đợt 1 có các phép dựng bộ xem đang dùng; đợt sau thêm nhánh vào `Def`, `refsOf`, `evalDef`.
 */
import { add as plus, enlarge, lerp, lineRelation, planeFrom3, polygonPlane, scale, sub, dist, type Plane, type Vec3 } from './geometry.ts';
import { buildBase } from './base.ts';
import { buildSolid, type SolidSpec, type Surface } from './solids.ts';
import type { ViewerSolid } from './types.ts';

export type Id = string;
export type BaseDef =
  /** Hình của đề, đúng toạ độ máy chủ gửi. */
  | { k: 'given' }
  /** Đổi tham số hoặc kiểu đáy. */
  | { k: 'spec'; spec: SolidSpec }
  /** Kéo tự do: cạnh và mặt giữ như hình của đề. */
  | { k: 'moved'; at: Record<string, Vec3> };
export type Def =
  /** Điểm trên đường, tham số `u` tính trên phần đang vẽ; chỉ `free` kéo được. */
  | { t: 'onLine'; line: Id; u: number; src: 'mid' | 'ratio' | 'free' }
  | { t: 'meetLL'; l1: Id; l2: Id; within: 'segment' | 'line' }
  | { t: 'seg'; a: Id; b: Id }
  | { t: 'by3'; p: [Id, Id, Id] }
  /** Kéo dài đường (thêm `k` lần độ dài mỗi phía) hoặc mở rộng mặt (phóng `k` lần quanh trọng tâm). */
  | { t: 'extend'; of: Id; k: number }
  /** Số đo giữ mã vật (không phải tên, không giữ giá trị). */
  | { t: 'measure'; ref: Meas };
/** Đại lượng được đo, theo mã vật. Đợt sau thêm nhánh (TECH mục 2.5) và thêm dòng ở `measRefs`. */
export type Meas =
  | { kind: 'len'; a: Id; b: Id }
  /** Khoảng cách giữa hai vật bất kỳ: điểm, đường, mặt. */
  | { kind: 'dist'; x: Id; y: Id }
  | { kind: 'ang3'; a: Id; o: Id; b: Id };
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
  | { kind: 'measure'; ref: Meas };
export type Why = 'parallel' | 'skew' | 'same' | 'collinear' | 'outside' | 'base-gone' | 'parent';
/** `root` là vật gây ra lỗi: chính nó, hoặc vật đứng trước mà nó phụ thuộc. */
export type Res = { ok: true; v: Val } | { ok: false; why: Why; root: Id };

export const emptyDoc = (): Doc => ({ base: { k: 'given' }, steps: [], nextId: 1 });
const isBase = (id: Id) => id.startsWith('b:');

export function refsOf(def: Def): Id[] {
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
  }
}

// ------------------------------------------------------------------ sửa tài liệu
function assertRefs(def: Def, before: readonly Step[]) {
  const missing = refsOf(def).find((r) => !isBase(r) && !before.some((s) => s.id === r));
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
      if (s.id !== id && !(s.group !== undefined && groups.has(s.group)) && !refsOf(s.def).some((r) => gone.has(r))) continue;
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
  for (const s of doc.steps) out.set(s.id, evalDef(s.id, s.def, out));
  return out;
}

function evalDef(self: Id, def: Def, done: ReadonlyMap<Id, Res>): Res {
  const vals: Val[] = [];
  for (const ref of refsOf(def)) {
    const r = done.get(ref);
    if (!r) return { ok: false, why: isBase(ref) ? 'base-gone' : 'parent', root: self };
    if (!r.ok) return { ok: false, why: 'parent', root: r.root };
    vals.push(r.v);
  }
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
  }
}
