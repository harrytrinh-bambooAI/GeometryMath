import { formatAngle, formatDecimal, formatLength } from './format.ts';
import { measureParts } from './partMeasure.ts';
import { sectionInfo } from './sectionArea.ts';
import { formatMeasure, formatSection } from './solidMeasure.ts';
import {
  scale,
  add as plus,
  angleAt,
  centroid,
  collinear,
  dist,
  dot,
  enlarge,
  footOnLine,
  footOnPlane,
  lerp,
  cross,
  lineRelation,
  norm,
  planeFrom3,
  polygonNormal,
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
import { concealsQuantity, lockReason, revealsRight, type Probe } from './conceal.ts';
import { resolveMeasure, type GeoMeasure } from './measures.ts';
import { cutSection, type CutSection } from './cutPlane.ts';
import { cutFrameOf, cutRange, owner, type CutAt } from './stage4.ts';
import { circleArc } from './surfaceCurves.ts';
import { arcPoint, dihedralAngle, lineLineAngle, linePlaneAngle, planePlaneAngle, type AngleMark } from './angles.ts';
import { defaultName, WHY_HINT, type BuildWhy, type NameKind } from './construct.ts';
import { parallelogramAround } from './marks.ts';
import { add, baseSolid, clearSteps, emptyDoc, evaluate, refsOf, rename, setBase, setDef, type BaseDef, type Def, type Doc, type Id, type Meas, type Res, type Step, type Val, type Why } from './doc.ts';
import { planeShape } from './section.ts';
import type { Surface } from './solids.ts';
import { VIEWER_MSG, VIEWER_TEXT, type ViewerMsgCode } from './messages.ts';
import type { TriCenter, TriFootKind } from './triangle.ts';
import type { CircleKind } from './circles.ts';
import type { Rel } from './relations.ts';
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
  /** null: góc, bán kính của vật dựng thêm (không có dạng ghi theo tên đỉnh). */
  ref: MeasureRef | null;
  label: string;
  value: number;
  /** null khi đại lượng bị ẩn (BR-GEO-156): giá trị không bao giờ được định dạng ra chuỗi. */
  text: string | null;
  hidden: boolean;
  draw:
    | { kind: 'segment'; a: Vec3; b: Vec3 }
    /** `aux`: đoạn phụ vẽ nét đứt (chân đường vuông góc, đường song song phụ). */
    /** `rays`: vẽ luôn hai tia o→a, o→b để cung nằm giữa đúng hai tia. */
    | { kind: 'angle'; a: Vec3; o: Vec3; b: Vec3; aux?: Array<[Vec3, Vec3]>; rays?: boolean; along?: Vec3[] }
    /** `side`: một điểm trên vật đích, để đặt ký hiệu góc vuông ở chân. */
    | { kind: 'perp'; from: Vec3; foot: Vec3; side?: Vec3 }
    | { kind: 'none' };
  /** Câu cạnh ổ khoá khi ẩn không phải vì đây là đại lượng đề hỏi. */
  note?: string;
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
  planes: Array<{ id: string; label: string; names: string[]; poly: Vec3[]; plane: Plane; traces: Trace[] }>;
  /** Đường, đường tròn, mặt cầu dựng thêm; `step` là mã bước trong `doc`. */
  /** `seg`: hai đầu thật của đoạn (đường sinh), đo được độ dài. */
  lines: Array<{ step: Id; id: string; name: string; a: Vec3; b: Vec3; seg?: [Vec3, Vec3] }>;
  /** Thiết diện của từng mặt cắt đa diện ở khung này: khung sau giữ tên đỉnh theo đó. */
  sections: Map<Id, CutSection>;
  circles: Array<{ step: Id; id: string; label: string; center: Vec3; radius: number; normal: Vec3 }>;
  spheres: Array<{ step: Id; id: string; label: string; center: Vec3; radius: number }>;
  /** Vật đang mất nghĩa: vẫn ở trong `doc` và danh sách vật (hiện mờ kèm lí do), không vẽ. */
  broken: Array<{ id: Id; why: Why; root: Id }>;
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
  /** Phép dựng ra đúng một điểm đã có trên hình: tên điểm đó. */
  existing?: string;
  /** Mã vật phép dựng ra (mới hoặc đã có): bước sau của nút ghép dùng nó, không tự tính lại toạ độ. */
  made?: Id;
}

/** Lời từ chối (khoá hoặc lỗi) của các bước đang chạy trong `atomic`; null khi không ở trong nút ghép nào. */
let refused: Notice[] | null = null;
const refuse = (state: FigureState, notice: Notice): Outcome => {
  refused?.push(notice);
  return { state, notice };
};
/**
 * Một lần bấm nút = một thao tác: có bước nào bị từ chối thì không vẽ gì, trả lý do (ưu tiên câu khoá), kể cả khi nút đó
 * bỏ qua lời từ chối và đi tiếp. Mọi nút ghép phải chạy qua đây (L14).
 */
export const atomic = (run: (s: FigureState) => Outcome) => (s: FigureState): Outcome => {
  const outer = refused;
  const mine: Notice[] = [];
  refused = mine;
  try {
    const out = run(s);
    if (!mine.length) return out;
    return { state: s.pending.length ? { ...s, pending: [] } : s, notice: mine.find((n) => n === lockedNotice) ?? mine[0] };
  } finally {
    outer?.push(...mine);
    refused = outer;
  }
};
const msg = (code: ViewerMsgCode, kind: Notice['kind'] = 'toast'): Notice => ({ kind, code, text: VIEWER_MSG[code] });

type Core = Pick<FigureState, 'given' | 'home' | 'frame' | 'doc' | 'sealed' | 'selection' | 'pending' | 'axes' | 'lock' | 'seq'> & { sections?: Map<Id, CutSection> };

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
    lines: [],
    sections: new Map(),
    circles: [],
    spheres: [],
    broken: [],
    ids: {
      point: new Map(base.points.map((p) => [p.name, `b:${p.name}`])),
      line: new Map(base.edges.map((e) => [e.id, `b:e:${e.id}`])),
      face: new Map(base.faces.map((f) => [f.id, `b:f:${f.id}`])),
    },
  };
  const shown = new Map<Id, Target>();
  for (const kind of ['point', 'line', 'face'] as const) for (const [name, id] of s.ids[kind]) shown.set(id, { kind, id: name });
  const res = evaluate(doc, given);
  const locked = new Set<Id>();
  for (const step of doc.steps) {
    const r = res.get(step.id)!;
    // còn khoá: bước làm lộ góc vuông (dựng lúc mở, đọc nháp, kéo điểm tới) và bước dựng tiếp trên nó đều không hiện
    if (refsOf(step.def).some((x) => locked.has(owner(x))) || tellsRight(s, step.def, res)) {
      locked.add(step.id);
      s.broken.push({ id: step.id, why: 'locked', root: step.id });
      continue;
    }
    if (!r.ok) s.broken.push({ id: step.id, why: r.why, root: r.root });
    if (!r.ok || step.hiddenByUser) continue;
    const target = addDerived(s, step, r.v, shown, solid.surfaces);
    if (target) {
      s.ids[target.kind].set(target.id, step.id);
      shown.set(step.id, target);
    }
    if (step.def.t === 'cut' && r.v.kind === 'plane' && solid.faces.length) addCorners(s, step.id, r.v.plane, core.sections?.get(step.id), shown);
  }
  const sel = core.selection;
  s.selection = sel ? labelOf(s, { kind: sel.kind === 'point' ? 'point' : isLineKind(sel.kind) ? 'line' : 'face', id: sel.id }) : null;
  s.pending = core.pending.filter((t) => labelOf(s, t));
  return s;
}
/**
 * Bước này, khi lời giải còn khoá, có cho biết góc đang hỏi vuông hay không (`revealsRight`). Xét trước cả việc nó dựng
 * được hay không: câu báo lỗi cũng không được mang tin.
 */
function tellsRight(s: FigureState, def: Def, res: ReadonlyMap<Id, Res>): boolean {
  if (s.lock !== 'locked') return false;
  if (s.base.conceal.noPerp) return perpendicular(def, res);
  if (!s.base.conceal.pairs.length) return false;
  const val = (id: Id): Val | undefined => {
    const r = res.get(id);
    return r?.ok ? r.v : undefined;
  };
  const pt = (id: Id) => {
    const v = val(id);
    return v?.kind === 'point' ? v.pos : undefined;
  };
  const tells = (probe: Probe) => revealsRight(s.base.conceal, (n) => s.base.points.find((p) => p.name === n)?.pos, s.base.faces.map((f) => f.names), probe);
  const drop = (from: Id, onto: Id) => {
    const [p, l] = [pt(from), val(onto)];
    return !!p && l?.kind === 'line' && tells({ k: 'drop', p, a: l.a, d: sub(l.b, l.a) });
  };
  const perp = (id: Id) => {
    const l = val(id);
    return l?.kind === 'line' && tells({ k: 'perp', d: sub(l.b, l.a) });
  };
  const tri = (ids: readonly Id[]) => {
    const p = ids.map(pt);
    return ids.length === 3 && p.every((x) => !!x) && tells({ k: 'tri', p: p as Vec3[] });
  };
  switch (def.t) {
    case 'foot':
      return def.along === undefined && drop(def.p, def.on);
    case 'rightAt':
      return drop(def.p, def.on);
    case 'mirror':
      return drop(def.p, def.over);
    case 'triFoot': {
      const [p, b, c] = [def.at, def.b, def.c].map(pt);
      return def.what === 'alt' && !!p && !!b && !!c && tells({ k: 'drop', p, a: b, d: sub(c, b) });
    }
    case 'triPoint':
      return def.what !== 'in' && tri(def.p);
    case 'circleOf':
      return def.what === 'circum' && tri(def.p);
    case 'lineThrough':
      return def.rel === 'perp' && perp(def.to);
    case 'planeThrough':
      return def.rel === 'perp' && def.to.some(perp);
    case 'bisector': {
      const [a, b] = [def.a, def.b].map(pt);
      return !!a && !!b && tells({ k: 'perp', d: sub(b, a) });
    }
    case 'cut':
      return def.at.k === 'point' && def.at.along !== undefined && perp(def.at.along);
    // tiếp diện, tiếp tuyến vuông góc bán kính tại điểm chạm: bán kính nằm theo cạnh đang hỏi thì lộ như đường vuông góc
    case 'tangentPlane':
    case 'tangentLine': {
      const [o, p] = [val(def.s), pt(def.at)];
      return o?.kind === 'surface' && o.surface.kind === 'sphere' && !!p && tells({ k: 'perp', d: sub(p, o.surface.center) });
    }
    case 'measure': {
      const m = def.ref;
      switch (m.kind) {
        case 'dist':
          return drop(m.x, m.y) || drop(m.y, m.x);
        case 'dihedral':
          return drop(m.p, m.edge) || drop(m.q, m.edge);
        // góc đường–mặt, hai mặt là bước làm bài chuẩn; còn lại không dựng chân vuông góc nào
        case 'angle':
        case 'len':
        case 'ang3':
        case 'rad':
        case 'size':
        case 'arc':
          return false;
        default:
          return undeclared(m);
      }
    }
    // không dựng vuông góc trên cặp đang hỏi: liên thuộc, song song, tỉ lệ
    case 'onLine':
    case 'meetLL':
    case 'seg':
    case 'by3':
    case 'extend':
    case 'centroid':
    case 'meetLP':
    case 'meetPP':
    case 'centerOf':
    case 'commonPerp': // vuông góc chung, mặt cầu: không theo một cặp cạnh (đề góc đường–đường khoá ở `perpendicular`)
    case 'sphere':
    case 'sphereOf':
    case 'onSurface': // mặt cong: đề góc đường–mặt đều là 30°, 45°, 60°; tiếp điểm kẻ từ điểm ngoài không chọn được phương
    case 'generator':
    case 'parallel':
    case 'greatCircle':
    case 'touchFrom':
    case 'touchCircle':
    case 'tangentThrough':
    case 'xyz': // Oxyz không mở được khi bài còn khoá
    case 'vec':
    case 'vecXyz':
    case 'vecOp':
    case 'line2':
    case 'lineEq':
    case 'planeEq':
    case 'planeLL':
    case 'planeLP':
    case 'meetLS':
    case 'lineCross':
    case 'circleCut':
      return false;
    default:
      return undeclared(def);
  }
}
/** Loại chưa khai thì không biên dịch được; lỡ gặp lúc chạy (nháp lạ) thì khoá. */
function undeclared(left: never): boolean {
  return left === undefined || true;
}
const TRI_POINT_PERP: Record<TriCenter, boolean> = { ortho: true, circum: true, centroid: false, in: false };
const TRI_FOOT_PERP: Record<TriFootKind, boolean> = { alt: true, med: false, bis: false, bisExt: false };
const CIRCLE_PERP: Record<CircleKind, boolean> = { circum: true, in: false };
const REL_PERP: Record<Rel, boolean> = { perp: true, par: false };
const CUT_PERP: Record<CutAt['k'], boolean> = { point: true, three: false, edge: false, face: false };
/**
 * Kết quả của phép này có cho biết hai thứ vuông góc hay không, kể cả đi thêm vài bước (đề góc đường–đường, mọi vật).
 * Khai đủ từng loại, không `default`.
 */
function perpendicular(def: Def, res: ReadonlyMap<Id, Res>): boolean {
  const kind = (id: Id) => {
    const r = res.get(id);
    return r?.ok ? r.v.kind : undefined;
  };
  switch (def.t) {
    case 'foot':
      return def.along === undefined; // chiếu song song thì không
    case 'mirror':
      return kind(def.over) !== 'point'; // đối xứng qua điểm thì không
    case 'rightAt':
    case 'bisector':
    case 'commonPerp':
      return true;
    case 'triFoot':
      return TRI_FOOT_PERP[def.what];
    case 'triPoint':
      return TRI_POINT_PERP[def.what];
    case 'circleOf':
      return CIRCLE_PERP[def.what];
    case 'sphereOf':
      return def.what === 'circum'; // nội tiếp: chỉ theo khoảng cách tới các mặt, tiếp diện của nó đã khoá
    case 'sphere':
      // bán kính số, qua một điểm: chỉ là độ dài
      return 'tangent' in def.by ? true : 'r' in def.by || 'through' in def.by ? false : undeclared(def.by);
    case 'lineThrough':
    case 'planeThrough':
      return REL_PERP[def.rel];
    case 'cut':
      // qua ba điểm, song song mặt, qua cạnh, ngang đáy: không vuông góc với đường nào em chọn
      return CUT_PERP[def.at.k] && 'along' in def.at && def.at.along !== undefined;
    // vuông góc bán kính; giao điểm, câu "đó là C", câu báo lỗi đều nói ra (L13)
    case 'tangentPlane':
    case 'tangentLine':
    case 'touchFrom':
    case 'touchCircle':
    case 'tangentThrough':
      return true;
    // dựng được hay không = điểm có nằm trên mặt cầu không; cầu đường kính AC chứa S đúng khi góc đề hỏi vuông
    case 'parallel':
    case 'greatCircle':
      return true;
    // Oxyz: tích có hướng, đường cắt hai đường, giao với mặt cầu cũng nói ra vuông góc hay điểm nằm trên cầu
    case 'vecOp':
      return def.op === 'cross';
    case 'lineCross':
    case 'meetLS':
    case 'circleCut':
      return true;
    case 'measure': {
      const m = def.ref;
      switch (m.kind) {
        case 'dihedral':
          return true;
        case 'dist':
          return !(kind(m.x) === 'point' && kind(m.y) === 'point');
        // số bị ẩn nhưng hình vẫn vẽ chân hình chiếu, ô vuông, hai tia vuông góc cạnh: góc có mặt phẳng phải khoá
        case 'angle':
          return kind(m.x) === 'plane' || kind(m.y) === 'plane';
        case 'len': // độ dài, góc ba điểm, bán kính, đường sinh, cung: không dựng thêm gì
        case 'ang3':
        case 'rad':
        case 'size':
        case 'arc':
          return false;
        default:
          return undeclared(m);
      }
    }
    case 'onLine': // liên thuộc, song song, tỉ lệ: không đụng tới góc
    case 'meetLL':
    case 'seg':
    case 'by3':
    case 'extend':
    case 'centroid':
    case 'meetLP':
    case 'meetPP':
    case 'centerOf': // tâm của mặt đối xứng, hoặc của vật đã dựng được
    case 'onSurface': // điểm tại tham số cho trước
    case 'generator': // chỉ nón, trụ
    case 'xyz': // toạ độ, phương trình em tự gõ, đường và mặt qua vật đã có
    case 'vec':
    case 'vecXyz':
    case 'line2':
    case 'lineEq':
    case 'planeEq':
    case 'planeLL':
    case 'planeLP':
      return false;
    default:
      return undeclared(def);
  }
}
const lockedNotice: Notice = { kind: 'toast', code: '24', text: WHY_HINT.locked };

const isLineKind = (k: Selection['kind']): k is LineKind => k === 'edge' || k === 'segment' || k === 'extended';

/**
 * Đỉnh mới của thiết diện thành điểm chạm được, đo được; giữ tên theo khung trước, không trùng tên đã dùng. Đỉnh rơi
 * đúng điểm đã có thì là điểm đó, không thêm điểm chồng lên (K-GEOEX76).
 */
function addCorners(s: FigureState, step: Id, plane: Plane, prev: CutSection | undefined, shown: Map<Id, Target>) {
  const first = s.base.points[0]!.pos;
  const real = [...s.base.points, ...s.userPoints].map((p) => ({ name: p.name, pos: p.pos }));
  const have = new Set(real.map((p) => p.name));
  // tên của bước dựng sau chỉ để giữ chỗ: đặt ở `first`, điểm thật đứng trước nên không bị nhận nhầm
  const later = s.doc.steps.flatMap((x) => (x.name && !have.has(x.name) && nameGroup(x.def) === 'point' ? [x.name] : []));
  const points = [...real, ...later.map((name) => ({ name, pos: first }))];
  const section = cutSection({ points, faces: s.base.faces.map((f) => f.names) }, plane, prev);
  if (!section.ok) return;
  s.sections.set(step, section.v);
  for (const v of section.v.vertices) {
    if (v.key.includes('|') && !have.has(v.name)) {
      s.userPoints.push({ name: v.name, pos: v.pos, user: true, origin: 'intersection' });
      s.ids.point.set(v.name, `${step}/${v.key}`);
    }
    for (const key of [v.key, ...(v.also ?? [])]) if (key.includes('|')) shown.set(`${step}/${key}`, { kind: 'point', id: v.name });
  }
}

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
      s.planes.push({ id, label: `Mặt phẳng ${id}`, names, poly: shape.poly, plane: v.plane, traces });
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
      // mặt phẳng dựng thêm (không qua ba điểm đã chọn) mở rộng thành hình bình hành quanh thiết diện
      const built = s.planes.find((p) => p.id === f.id && !p.names.length);
      const poly = built ? parallelogramAround(built.poly, built.plane.n) : enlarge(f.poly, def.k);
      s.extensions.push({ id, kind: 'face', target: f.id, label: `Mặt phẳng (${shortFace(f)})`, poly });
      return { kind: 'face', id };
    }
    case 'measure': {
      const m = measureOf(s, def.ref, shown);
      if (!m) return null;
      const id = step.name ?? step.id;
      const why = s.lock === 'locked' && concealed(s, m);
      const hidden = s.sealed.includes(id) || !!why;
      // ẩn không phải vì "đây là đại lượng đề hỏi" thì nói còn đo được gì
      const c = s.base.conceal;
      const note = hidden && why !== 'asked' && s.lock === 'locked' ? { note: VIEWER_TEXT.lockedKind(c.angle, c.length) } : {};
      const text = hidden
        ? null
        : m.kind === 'angle'
          ? formatAngle(m.value)
          : `${formatLength(m.value, s.base.unit)}${s.base.unitSuffix && !s.base.unit ? ` ${s.base.unitSuffix}` : ''}`;
      s.measures.push({ id, kind: m.kind, ref: m.ref, label: m.label, draw: m.draw, value: hidden ? NaN : m.value, text, hidden, ...note });
      return null;
    }
    default:
      return addBuilt(s, step, v, surfaces);
  }
}

/** Tên của vật đợt 2 khi bước chưa đặt tên (mã bước là duy nhất). */
const stepName = (step: Step) => step.name ?? step.id.replace(':', '');

function addBuilt(s: FigureState, step: Step, v: Val, surfaces?: readonly Surface[]): Target | null {
  const name = stepName(step);
  if (v.kind === 'point') {
    s.userPoints.push({ name, pos: v.pos, user: true, origin: 'intersection' });
    return { kind: 'point', id: name };
  }
  if (v.kind === 'line') {
    // đường thẳng: vẽ dài hơn hai điểm lấy hướng một chút mỗi phía
    const d = scale(sub(v.b, v.a), v.ext === 'line' ? 0.25 : 0);
    const id = `ln:${name}`;
    s.lines.push({ step: step.id, id, name, a: sub(v.a, d), b: plus(v.b, d), ...(v.ext === 'segment' ? { seg: [v.a, v.b] as [Vec3, Vec3] } : {}) });
    return { kind: 'line', id };
  }
  if (v.kind === 'plane') {
    const id = `(${name})`;
    const shape = drawnPlane(s, v.plane, v.poly, surfaces);
    const traces = shape.traces.map((t) => ({ id: `${id}∩${t.on}`, plane: id, face: t.on, a: t.a, b: t.b }));
    s.planes.push({ id, label: `Mặt phẳng ${id}`, names: [], poly: shape.poly, plane: v.plane, traces });
    return { kind: 'face', id };
  }
  // đường tròn, mặt cầu chưa chạm chọn được như điểm, đường, mặt
  if (v.kind === 'circle') s.circles.push({ step: step.id, id: `c:${name}`, label: `Đường tròn (${name})`, ...v.circle });
  if (v.kind === 'surface') s.spheres.push({ step: step.id, id: `sph:${name}`, label: `Mặt cầu (${name})`, center: v.surface.center, radius: v.surface.radius });
  return null;
}

/** Miếng vẽ của mặt phẳng; không cắt hình (miếng suy biến) thì vẽ một ô vuông nằm cạnh tâm hình. */
function drawnPlane(s: FigureState, plane: Plane, through: Vec3[], surfaces?: readonly Surface[]) {
  const size = s.base.radius;
  const mid = footOnPlane(plane, s.base.center);
  const u = unit(cross(plane.n, Math.abs(plane.n[0]) < 0.9 ? [1, 0, 0] : [0, 1, 0]));
  const w = cross(plane.n, u);
  // đa diện: miếng vẽ đúng bằng thiết diện; điểm lấy hướng nằm ngoài khối không được kéo miếng loè ra
  const keep = s.base.faces.length ? [] : through.length > 1 ? through : [...through, plus(through[0] ?? mid, scale(u, size))];
  const shape = planeShape(plane, keep, { ...s.base, surfaces });
  if (shape.poly.length >= 3 && norm(polygonNormal(shape.poly)) > 1e-3 * size * size) return shape;
  const corner = (i: number, j: number) => plus(mid, plus(scale(u, (i * size) / 2), scale(w, (j * size) / 2)));
  return { traces: shape.traces, poly: [corner(-1, -1), corner(1, -1), corner(1, 1), corner(-1, 1)] };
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
  for (const { id, name, def: made } of doc.steps) {
    if (!name || !taken.has(name) || nameGroup(made) !== 'point') continue;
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
  const built: LineObj[] = s.lines.map((l) => ({ id: l.id, label: `Đường thẳng ${l.name}`, kind: 'extended', ends: ['', ''], a: l.a, b: l.b }));
  return [...s.base.edges, ...segs, ...ext, ...built];
}
function findLine(_s: FigureState, id: string, lines: LineObj[]) {
  return lines.find((l) => l.id === id);
}
/** Mọi mặt chạm được: mặt hình, mặt phẳng dựng thêm, mặt mở rộng. */
export function allFaces(s: FigureState): FaceObj[] {
  return [
    ...s.base.faces,
    ...s.planes.map((p): FaceObj => ({ id: p.id, label: p.label, kind: 'plane', names: p.names, poly: p.poly, plane: p.plane })),
    ...s.extensions
      .filter((e) => e.kind === 'face')
      .map((e): FaceObj => ({ id: e.id, label: e.label, kind: 'extended', names: [], poly: e.poly! })),
  ];
}
const lineById = (s: FigureState, id: string) => allLines(s).find((l) => l.id === id);
const faceById = (s: FigureState, id: string) => allFaces(s).find((f) => f.id === id);
function planeOfFace(f: FaceObj): Plane | null {
  return f.plane ?? polygonPlane(f.poly);
}
/** Tên để ghi số đo: tên đường dựng thêm, không thì hai đầu mút. */
const lineName = (s: FigureState, l: LineObj) => s.lines.find((x) => x.id === l.id)?.name ?? lineEndsRef(s, l).join('');
const shortFace = (f: FaceObj) => (f.kind === 'face' ? f.id : f.id.replace(/^ext:/, '').replace(/[()]/g, ''));

function labelOf(s: FigureState, t: Target): Selection | null {
  if (t.kind === 'point') return allPoints(s).some((p) => p.name === t.id) ? { kind: 'point', id: t.id, label: `Điểm ${t.id}` } : null;
  if (t.kind === 'line') {
    const l = lineById(s, t.id);
    return l ? { kind: l.kind, id: l.id, label: l.label } : null;
  }
  const f = faceById(s, t.id);
  if (f) return { kind: f.kind, id: f.id, label: f.label };
  const label = s.spheres.find((x) => x.id === t.id)?.label ?? surfaceLabel(s.base.surfaces, t.id);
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
  const used = new Set([...allPoints(s).map((p) => p.name), ...s.doc.steps.filter((x) => nameGroup(x.def) === 'point').map((x) => x.name)]);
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

/**
 * PO-89: đang khoá mà không biết đề hỏi gì thì phép dựng rơi trúng điểm có sẵn không được nói "đó là P" và không hút
 * vào điểm đó (em dò được tỉ số). Đặt điểm mới đúng chỗ, y như khi trượt. Áp cho mọi phép ra điểm.
 */
const mute = (s: FigureState): boolean => s.lock === 'locked' && s.base.conceal.all;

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
  if (next.doc.base.k !== 'given') return next;
  return { ...next, sealed: [...new Set([...s.sealed, ...next.measures.filter((m) => m.hidden).map((m) => m.id)])] };
}

/** Tỉ số tính từ đầu đoạn mà dưới mức này thì điểm coi như trùng đầu mút. */
export const AT_END = 0.005;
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
  // sát đầu mút (không phân biệt được trên hình): dùng lại đỉnh, không đặt điểm đè lên
  const end = mode.kind === 'ratio' && (u <= AT_END ? l.a : u >= 1 - AT_END ? l.b : null);
  const there = existingAt(s, end || lerp(l.a, l.b, u));
  // đang giữ kín: chỉ nhận ra điểm do chính lần đặt trước (trúng hay trượt đều trả lời như nhau)
  if (!end && mute(s) && s.doc.steps.some((x) => x.def.t === 'onLine' && x.def.line === s.ids.line.get(l.id) && Math.abs(x.def.u - u) < 1e-9)) {
    return { state: s, notice: msg('26') };
  }
  if (there && (end || !mute(s))) return { state: s, notice: { kind: 'toast', code: '26', text: `Điểm này đã có trên hình, đó là ${there.name}.` } };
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
  if (s.planes.some((p) => samePlane(p.plane, pl))) {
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
  // mặt của khối, hoặc mặt phẳng dựng thêm (mặt qua ba điểm đã chọn thì không)
  if (!f || (f.kind !== 'face' && !s.planes.some((p) => p.id === f.id && !p.names.length))) return { state: s };
  if (s.extensions.some((e) => e.id === `ext:(${f.id})`)) return { state: s };
  return { state: bump(build(s, { t: 'extend', of: s.ids.face.get(f.id)!, k: 2 }).state), op: 'extend' };
}

// ------------------------------------------------------------------ đo (BR-GEO-16, 155…158)
/** Số đo ẩn hay hiện khi lời giải còn khoá (`conceal.ts`). */
function concealed(s: FigureState, m: Measured): false | 'asked' | 'kind' {
  const named = (pos: (n: string) => Vec3 | undefined) => (m.ref ? resolveMeasure(m.ref, pos) : null);
  const geo = named((n) => pointPos(s, n)) ?? m.geo;
  const onGiven = s.doc.base.k === 'given';
  // đổi hình thì vật máy chủ ghi ẩn vẫn nhận ra theo tên đỉnh trên hình của đề
  const home = onGiven ? null : named((n) => s.home.points.find((p) => p.name === n)?.pos);
  const why = (g: GeoMeasure | null, h: GeoMeasure | null) =>
    lockReason(s.base.conceal, m.kind, g, h, { now: s.base.surfaces, home: s.home.surfaces }, onGiven);
  const own = why(geo, home);
  if (own || m.kind !== 'length' || m.ref || m.draw.kind !== 'segment' || geo) return own;
  // bán kính: đoạn từ tâm ra một điểm có tên trên đường tròn, mặt cầu là chính đại lượng đó
  const o = m.draw.a;
  const onIt = allPoints(s).filter((q) => Math.abs(dist(q.pos, o) - m.value) < 1e-6 * Math.max(1, s.base.radius));
  return onIt.some((q) => why({ kind: 'len', a: o, b: q.pos }, null) === 'asked') && 'asked';
}

function finishMeasure(s: FigureState, ref: Meas): Outcome {
  if (tellsRight(s, { t: 'measure', ref }, evaluate(s.doc, s.given))) return refuse({ ...s, pending: [] }, lockedNotice);
  const id = `m${s.seq + 1}`;
  const made = build(s, { t: 'measure', ref }, id).state;
  const m = made.measures.find((x) => x.id === id)!;
  // chỉ niêm số đo ẩn trên hình của đề: đo trong Khám phá thì về hình đề xét lại
  const state = bump({ ...made, sealed: m.hidden && made.doc.base.k === 'given' ? [...made.sealed, id] : made.sealed });
  const why: Notice = s.base.conceal.all ? { kind: 'toast', code: '24', text: VIEWER_TEXT.unknownAsked } : msg('24');
  const said: Notice = m.note ? { kind: 'toast', code: '24', text: m.note } : why;
  return { state, op: m.kind === 'angle' ? 'angle' : 'length', notice: m.hidden ? said : undefined };
}

function lineEndsRef(s: FigureState, l: LineObj): [string, string] {
  return sortNames(s, l.ends) as [string, string];
}
function faceRefNames(f: FaceObj): string[] {
  return f.kind === 'face' ? f.names : f.kind === 'plane' ? f.names : shortFace(f).split(/(?=[A-Z])/);
}

/** `geo`: dạng hình học để so với đại lượng ẩn khi số đo không ghi được theo tên đỉnh. */
type Measured = Pick<Measure, 'kind' | 'ref' | 'label' | 'value' | 'draw'> & { geo: GeoMeasure | null };

/** Tính một số đo từ mã vật. Vật không còn hiện hoặc góc suy biến: null. */
function measureOf(s: FigureState, meas: Meas, shown: ReadonlyMap<Id, Target>): Measured | null {
  if (meas.kind === 'ang3') {
    const [a, o, b] = [meas.a, meas.o, meas.b].map((id) => shown.get(id)?.id);
    if (!a || !o || !b) return null;
    const pa = pointPos(s, a)!;
    const po = pointPos(s, o)!;
    const pb = pointPos(s, b)!;
    if (samePoint(pa, po) || samePoint(pb, po)) return null;
    const draw = { kind: 'angle' as const, a: pa, o: po, b: pb, rays: true };
    return { kind: 'angle', ref: { kind: 'ang', a, o, b }, label: `góc ${a}${o}${b}`, value: angleAt(pa, po, pb), draw, geo: null };
  }
  if (meas.kind === 'angle') {
    const [x, y] = [shown.get(meas.x), shown.get(meas.y)];
    return x && y ? angleBetween(s, x, y) : null;
  }
  if (meas.kind === 'dihedral') {
    const [p, edge, q] = [meas.p, meas.edge, meas.q].map((id) => shown.get(id));
    if (p?.kind !== 'point' || edge?.kind !== 'line' || q?.kind !== 'point') return null;
    const l = lineById(s, edge.id)!;
    const m = dihedralAngle(pointPos(s, p.id)!, l, pointPos(s, q.id)!);
    return m.ok ? dihedral(s, m.v, l, `góc [${p.id}, ${lineName(s, l)}, ${q.id}]`) : null;
  }
  if (meas.kind === 'size') {
    const l = s.lines.find((x) => x.step === meas.of);
    if (!l?.seg) return null;
    const [a, b] = l.seg;
    return { kind: 'length', ref: null, label: `độ dài ${l.name}`, value: dist(a, b), draw: { kind: 'segment', a, b }, geo: { kind: 'len', a, b } };
  }
  if (meas.kind === 'arc') {
    const c = s.circles.find((x) => x.step === meas.on);
    const [a, b] = [meas.a, meas.b].map((id) => shown.get(id));
    if (!c || a?.kind !== 'point' || b?.kind !== 'point') return null;
    const arc = circleArc(c, pointPos(s, a.id)!, pointPos(s, b.id)!);
    if (!arc.ok) return null;
    const points = Array.from({ length: 17 }, (_, i) => arc.v.at(i / 16));
    const aux = points.slice(1).map((p, i): [Vec3, Vec3] => [points[i]!, p]);
    // `along`: chính đoạn cung, tô xanh trên đường tròn
    const draw = { kind: 'angle' as const, a: points[0]!, o: c.center, b: points[16]!, along: points, aux };
    return { kind: 'length', ref: null, label: `cung ${a.id}${b.id}`, value: arc.v.length, draw, geo: null };
  }
  if (meas.kind === 'rad') {
    const round = s.circles.find((c) => c.step === meas.of);
    const ball = s.spheres.find((c) => c.step === meas.of);
    const of = round ?? ball;
    if (!of) return null;
    const out = round ? unit(cross(round.normal, Math.abs(round.normal[0]) < 0.9 ? [1, 0, 0] : [0, 1, 0])) : ([1, 0, 0] as Vec3);
    const draw = { kind: 'segment' as const, a: of.center, b: plus(of.center, scale(out, of.radius)) };
    return { kind: 'length', ref: null, label: `R ${of.label.slice(of.label.indexOf('('))}`, value: of.radius, draw, geo: null };
  }
  const [x, y] = (meas.kind === 'len' ? [meas.a, meas.b] : [meas.x, meas.y]).map((id) => shown.get(id));
  if (!x || !y) return null;
  return lengthOf(s, x, y);
}

/** Hai tia của cung góc: `len` là độ dài vẽ của từng tia. */
function angleMeasure(s: FigureState, m: AngleMark, label: string, len: [number, number], aux: Array<[Vec3, Vec3]> = []): Measured {
  const [p, q] = len.map((l) => (l > 1e-6 * s.base.radius ? l : s.base.radius / 2)) as [number, number];
  const draw = { kind: 'angle' as const, a: arcPoint(m, 0, p), o: m.vertex, b: arcPoint(m, 1, q), aux, rays: true };
  return { kind: 'angle', ref: null, label, value: m.deg, draw, geo: null };
}

/**
 * Góc hai mặt có cạnh chung: gốc là trung điểm cạnh đó, mỗi tia vuông góc cạnh và đi vào mặt của nó, dài tới mép mặt.
 */
function onSharedEdge(m: AngleMark, f: FaceObj, g: FaceObj): { mark: AngleMark; len: [number, number] } | null {
  const [a, b] = f.names.filter((n) => g.names.includes(n)).map((n) => f.poly[f.names.indexOf(n)]!);
  if (!a || !b || f.names.filter((n) => g.names.includes(n)).length !== 2) return null;
  const vertex = scale(plus(a, b), 0.5);
  const e = unit(sub(b, a));
  const into = (h: FaceObj) => {
    const d = sub(centroid(h.poly), vertex);
    return unit(sub(d, scale(e, dot(d, e))));
  };
  const u = into(f);
  let v = into(g);
  if (dot(u, v) < 0) v = scale(v, -1);
  const axis = norm(cross(u, v)) > 1e-9 ? unit(cross(u, v)) : m.axis;
  const reach = (h: FaceObj, dir: Vec3) => Math.max(0, ...h.poly.map((p) => dot(sub(p, vertex), dir)));
  return { mark: { ...m, vertex, u, v, axis }, len: [reach(f, u), reach(g, v)] };
}

/** Góc đường–đường, đường–mặt, mặt–mặt. Song song, trùng nhau: không có số đo. */
function angleBetween(s: FigureState, x: Target, y: Target): Measured | null {
  if (x.kind === 'face' && y.kind === 'line') return angleBetween(s, y, x);
  if (x.kind === 'point' || y.kind === 'point') return null;
  const named = (t: Target) => (t.kind === 'line' ? lineName(s, lineById(s, t.id)!) : `(${shortFace(faceById(s, t.id)!)})`);
  const plane = (t: Target) => planeOfFace(faceById(s, t.id)!)!;
  const label = `góc (${named(x)}, ${named(y)})`;
  const half = s.base.radius / 2;
  if (x.kind === 'face') {
    const m = planePlaneAngle(plane(x), plane(y), s.base.center);
    if (!m.ok) return null;
    const on = onSharedEdge(m.v, faceById(s, x.id)!, faceById(s, y.id)!);
    return angleMeasure(s, on?.mark ?? m.v, label, on?.len ?? [half, half]);
  }
  if (y.kind === 'face') {
    const m = linePlaneAngle(lineById(s, x.id)!, plane(y));
    if (!m.ok) return null;
    const { from, foot } = m.v.feet[0]!;
    return angleMeasure(s, m.v, label, [dist(from, m.v.vertex), dist(foot, m.v.vertex)], [[from, foot]]);
  }
  const m = lineLineAngle(lineById(s, x.id)!, lineById(s, y.id)!);
  return m.ok ? angleMeasure(s, m.v, label, [half, half], m.v.helper ? [[m.v.helper.a, m.v.helper.b]] : []) : null;
}

/**
 * Nhị diện [P, d, Q]: hai tia cùng một gốc trên cạnh (chân gần giữa cạnh hơn), dài bằng đoạn vuông góc từ P, Q.
 */
function dihedral(s: FigureState, m: AngleMark, edge: LineObj, label: string): Measured {
  const middle = scale(plus(edge.a, edge.b), 0.5);
  const [first, second] = m.feet as [AngleMark['feet'][number], AngleMark['feet'][number]];
  const vertex = dist(second.foot, middle) < dist(first.foot, middle) ? second.foot : first.foot;
  return angleMeasure(s, { ...m, vertex }, label, [dist(first.from, first.foot), dist(second.from, second.foot)]);
}

/** Điểm–điểm, điểm–mặt, điểm–đường, đường–đường, mặt–mặt, đường–mặt. `x`, `y` đã xếp theo thứ tự của `lengthTap`. */
function lengthOf(s: FigureState, x: Target, y: Target): Measured {
  const length = (ref: MeasureRef, label: string, value: number, draw: Measure['draw'], geo: GeoMeasure): Measured => ({ kind: 'length', ref, label, value, draw, geo });
  const asLine = (l: LineObj) => ({ p: l.a, d: unit(sub(l.b, l.a)) });
  if (x.kind === 'point' && y.kind === 'point') {
    const a = pointPos(s, x.id)!;
    const b = pointPos(s, y.id)!;
    return length({ kind: 'len', a: x.id, b: y.id }, `${x.id}${y.id}`, dist(a, b), { kind: 'segment', a, b }, { kind: 'len', a, b });
  }
  if (x.kind === 'point' && y.kind === 'face') {
    const p = pointPos(s, x.id)!;
    const f = faceById(s, y.id)!;
    const pl = planeOfFace(f)!;
    const foot = footOnPlane(pl, p);
    const ref: MeasureRef = { kind: 'dpp', p: x.id, plane: faceRefNames(f) };
    return length(ref, `d(${x.id}, (${shortFace(f)}))`, Math.abs(signedDist(pl, p)), { kind: 'perp', from: p, foot, side: dist(centroid(f.poly), foot) > 1e-6 ? centroid(f.poly) : f.poly[0]! }, { kind: 'dpp', p, plane: pl });
  }
  if (x.kind === 'point' && y.kind === 'line') {
    const p = pointPos(s, x.id)!;
    const l = lineById(s, y.id)!;
    const foot = footOnLine(p, l.a, sub(l.b, l.a));
    const le = lineEndsRef(s, l);
    return length({ kind: 'dpl', p: x.id, line: le }, `d(${x.id}, ${lineName(s, l)})`, dist(p, foot), { kind: 'perp', from: p, foot, side: dist(l.a, foot) > dist(l.b, foot) ? l.a : l.b }, { kind: 'dpl', p, line: asLine(l) });
  }
  if (x.kind === 'line' && y.kind === 'line') {
    const l1 = lineById(s, x.id)!;
    const l2 = lineById(s, y.id)!;
    const r = lineRelation(l1.a, sub(l1.b, l1.a), l2.a, sub(l2.b, l2.a));
    const v = r.kind === 'skew' || r.kind === 'parallel' ? r.distance : 0;
    const e1 = lineEndsRef(s, l1);
    const e2 = lineEndsRef(s, l2);
    return length({ kind: 'dll', l1: e1, l2: e2 }, `d(${lineName(s, l1)}, ${lineName(s, l2)})`, v, { kind: 'none' }, { kind: 'dll', l1: asLine(l1), l2: asLine(l2) });
  }
  if (x.kind === 'face' && y.kind === 'face') {
    const f1 = faceById(s, x.id)!;
    const f2 = faceById(s, y.id)!;
    const p1 = planeOfFace(f1)!;
    const p2 = planeOfFace(f2)!;
    const parallel = Math.abs(Math.abs(dot(p1.n, p2.n)) - 1) < 1e-9;
    const v = parallel ? Math.abs(signedDist(p2, centroid(f1.poly))) : 0;
    const ref: MeasureRef = { kind: 'dff', f1: faceRefNames(f1), f2: faceRefNames(f2) };
    return length(ref, `d((${shortFace(f1)}), (${shortFace(f2)}))`, v, { kind: 'none' }, { kind: 'dff', f1: p1, f2: p2 });
  }
  // đường – mặt: khoảng cách khi song song, 0 khi cắt
  const l = lineById(s, x.id)!;
  const f = faceById(s, y.id)!;
  const pl = planeOfFace(f)!;
  const par = Math.abs(dot(unit(sub(l.b, l.a)), pl.n)) < 1e-9;
  const v = par ? Math.abs(signedDist(pl, l.a)) : 0;
  const le = lineEndsRef(s, l);
  return length({ kind: 'dpp', p: le[0], plane: faceRefNames(f) }, `d(${lineName(s, l)}, (${shortFace(f)}))`, v, { kind: 'none' }, { kind: 'dpp', p: pointPos(s, le[0]) ?? l.a, plane: pl });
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

// ------------------------------------------------------------------ phép dựng đợt 2 (H2-09)
type NameGroup = 'point' | 'line' | 'plane' | 'circle' | 'sphere' | 'other';
/** Vật cùng nhóm thì không được trùng tên. */
function nameGroup(def: Def): NameGroup {
  switch (def.t) {
    case 'onLine':
    case 'meetLL':
    case 'triPoint':
    case 'centroid':
    case 'triFoot':
    case 'foot':
    case 'mirror':
    case 'meetLP':
    case 'commonPerp':
    case 'centerOf':
    case 'onSurface':
    case 'touchFrom':
      return 'point';
    case 'generator':
    case 'tangentLine':
      return 'line';
    case 'parallel':
    case 'greatCircle':
    case 'touchCircle':
      return 'circle';
    case 'tangentPlane':
    case 'tangentThrough':
    case 'cut':
      return 'plane';
    case 'lineThrough':
    case 'meetPP':
      return 'line';
    case 'bisector':
      return def.plane === undefined ? 'plane' : 'line';
    case 'planeThrough':
      return 'plane';
    case 'circleOf':
      return 'circle';
    case 'sphere':
    case 'sphereOf':
      return 'sphere';
    default:
      return 'other';
  }
}
const takenNames = (s: FigureState, group: NameGroup, except?: Id) =>
  new Set([
    ...(group === 'point' ? [...s.base.points, ...s.userPoints.filter((p) => s.ids.point.get(p.name)?.includes('/'))].map((p) => p.name) : []),
    ...s.doc.steps.flatMap((x) => (x.id !== except && x.name && nameGroup(x.def) === group ? [x.name] : [])),
  ]);
const NAMES: Record<'line' | 'plane' | 'circle' | 'sphere', string[]> = { line: ['d'], plane: ['P', 'Q', 'R'], circle: ['C'], sphere: ['S'] };

function newName(s: FigureState, def: Def): string {
  const group = nameGroup(def) as Exclude<NameGroup, 'other'>;
  const used = takenNames(s, group);
  if (group !== 'point') {
    const free = NAMES[group].find((n) => !used.has(n));
    if (free) return free;
    for (let k = 1; ; k++) if (!used.has(`${NAMES[group][0]}${k}`)) return `${NAMES[group][0]}${k}`;
  }
  const source = (id: Id) => s.doc.steps.find((x) => x.id === id)?.name ?? id.replace('b:', '');
  switch (def.t) {
    case 'triPoint':
      return defaultName(({ centroid: 'centroid', ortho: 'orthocenter', in: 'incenter', circum: 'circumcenter' } as const)[def.what], used);
    case 'centroid':
      return defaultName('centroid', used);
    case 'triFoot':
      return defaultName(({ alt: 'altFoot', med: 'medianFoot', bis: 'bisectorFoot', bisExt: 'extBisectorFoot' } as const)[def.what], used);
    case 'mirror':
      return defaultName('mirror', used, source(def.p).replace('′', ''));
    case 'foot':
      return def.along === undefined ? defaultName('projection', used) : defaultName('parallelImage', used, source(def.p).replace('′', ''));
    case 'onSurface':
      return nextName(s);
    case 'touchFrom':
      return defaultName('perpFoot', used);
    default: {
      const kind: NameKind = def.t === 'commonPerp' ? 'perpFoot' : def.t === 'centerOf' ? 'circumcenter' : 'meet';
      return defaultName(kind, used);
    }
  }
}

export interface BuildOptions {
  /** Kẻ thêm đoạn từ điểm này tới điểm vừa dựng (đường cao, trung tuyến, hình chiếu); cùng nhóm. */
  join?: Id;
  /** Đường tròn, mặt cầu: thêm luôn điểm tâm; cùng nhóm. */
  center?: boolean;
}

/**
 * Một thao tác dựng của đợt 2. Không dựng được lúc này: giữ nguyên và báo một câu. Điểm trùng điểm đã có thì dùng điểm
 * đó. `commonPerp` dựng luôn hai chân và đoạn nối. Vật vừa dựng là các bước mới của `doc`.
 */
export function addBuild(s: FigureState, def: Def, opt: BuildOptions = {}): Outcome {
  let cur = s;
  let existing: string | undefined;
  const group = s.doc.nextId;
  const fail = (why: Why): Outcome => refuse(s, why === 'locked' ? lockedNotice : { kind: 'toast', text: WHY_HINT[why as BuildWhy] ?? WHY_HINT.impossible });
  let hidden = false; // bước phụ (dấu vuông, tâm) bị khoá
  /** Thêm một bước; trả mã vật (vật đã có nếu trùng) hoặc lí do không dựng được. */
  const step = (d: Def): { id: Id } | { why: Why } => {
    const same = cur.doc.steps.find((x) => JSON.stringify(x.def) === JSON.stringify(d));
    // bước đã có trong nháp mà đang bị khoá, hỏng: không coi là "đã có trên hình"
    if (same) {
      const off = cur.broken.find((b) => b.id === same.id);
      if (off) hidden ||= off.why === 'locked';
      return off ? { why: off.why } : { id: same.id };
    }
    if (refsOf(d).some((r) => !r.startsWith('b:') && !cur.doc.steps.some((x) => x.id === owner(r)))) return { why: 'base-gone' };
    const made = add(cur.doc, d, d.t === 'seg' || d.t === 'rightAt' ? undefined : newName(cur, d), group);
    const res = evaluate(made.doc, cur.given);
    if (tellsRight(cur, d, res)) {
      hidden = true;
      return { why: 'locked' };
    }
    const r = res.get(made.id)!;
    if (!r.ok) return { why: r.why };
    if (r.v.kind === 'point' && !mute(cur)) {
      const at = existingAt(cur, r.v.pos);
      if (at) {
        existing = at.name;
        return { id: cur.ids.point.get(at.name)! };
      }
    }
    cur = derive({ ...cur, doc: made.doc, pending: [] });
    return { id: made.id };
  };
  const join = (a: Id, b: Id) => {
    const [x, y] = [a, b].map((id) => [...cur.ids.point].find(([, v]) => v === id)?.[0]);
    if (x && y && x !== y && !allLines(cur).some((l) => l.kind !== 'extended' && l.ends.includes(x) && l.ends.includes(y))) step({ t: 'seg', a, b });
  };
  let made: Id | undefined; // vật chính, kể cả khi nó trùng vật đã có
  if (def.t === 'commonPerp') {
    const one = step({ ...def, end: 0 });
    if ('why' in one) return fail(one.why);
    const two = step({ ...def, end: 1 });
    if ('why' in two) return fail(two.why);
    made = one.id;
    join(one.id, two.id);
  } else {
    const one = step(def);
    if ('why' in one) return fail(one.why);
    made = one.id;
    if (opt.join !== undefined) join(opt.join, one.id);
    if (opt.center) step({ t: 'centerOf', of: one.id });
    // tiếp tuyến thì phải thấy được: đoạn tới tiếp điểm, bán kính tại đó và dấu vuông góc
    if (def.t === 'touchFrom') {
      join(def.p, one.id);
      const reused = existing;
      const o = step({ t: 'centerOf', of: def.s });
      existing = reused; // tâm là điểm sẵn có, không phải điều cần báo
      if ('id' in o) {
        join(o.id, one.id);
        const ends = [o.id, one.id].map((id) => [...cur.ids.point].find(([, v]) => v === id)?.[0]);
        const radius = allLines(cur).find((l) => l.kind !== 'extended' && ends.every((n) => n !== undefined && l.ends.includes(n)));
        const on = radius && cur.ids.line.get(radius.id);
        if (on !== undefined) step({ t: 'rightAt', p: def.p, at: one.id, on });
      }
    }
    if (def.t === 'foot' && def.along === undefined && existing !== undefined) step({ t: 'rightAt', p: def.p, at: one.id, on: def.on });
  }
  if (hidden) return fail('locked');
  const added = cur.doc.steps.slice(s.doc.steps.length);
  if (!added.length) {
    if (existing === undefined) return { state: s, made, notice: msg('26') };
    return { state: s, made, existing, notice: { kind: 'toast', code: '26', text: `Điểm này đã có trên hình, đó là ${existing}.` } };
  }
  const told: Notice | undefined = def.t === 'touchFrom' ? { kind: 'toast', text: VIEWER_TEXT.oneTangent } : undefined;
  const notice: Notice | undefined = existing === undefined ? told : { kind: 'toast', code: '26', text: `Điểm này đã có trên hình, đó là ${existing}.` };
  // một bước thì không cần nhóm
  if (added.length === 1) {
    const alone = { ...added[0]! };
    delete alone.group;
    cur = { ...cur, doc: { ...cur.doc, steps: [...s.doc.steps, alone] } };
  }
  const kind = nameGroup(added[0]!.def);
  const op = kind === 'point' ? 'point' : kind === 'line' || kind === 'other' ? 'line' : 'plane';
  // chân trùng điểm sẵn có: vẫn nói đó là điểm nào và chọn điểm đó
  return { state: bump(cur), made, op, ...(existing !== undefined && def.t === 'foot' ? { existing, notice } : told ? { notice } : {}) };
}

/** Đo theo mã vật (góc, nhị diện, bán kính và mọi số đo khác). Không đo được lúc này: giữ nguyên. */
export function addMeasure(s: FigureState, ref: Meas): Outcome {
  const not = () => refuse(s, { kind: 'toast', text: 'Chưa đo được: hai vật này đang trùng nhau hoặc suy biến.' });
  if (refsOf({ t: 'measure', ref }).some((r) => !r.startsWith('b:') && !s.doc.steps.some((x) => x.id === owner(r)))) return not();
  const shown = new Map<Id, Target>();
  for (const kind of ['point', 'line', 'face'] as const) for (const [name, id] of s.ids[kind]) shown.set(id, { kind, id: name });
  return measureOf(s, ref, shown) ? finishMeasure(s, ref) : not();
}

export interface CutMoveInput {
  offset?: number;
  tiltU?: number;
  tiltV?: number;
}
/** Kéo, nghiêng mặt cắt `id`. Ra ngoài khối thì mặt cắt mờ đi (`broken`) và hiện lại khi kéo về. */
export function setCut(s: FigureState, id: Id, move: CutMoveInput): FigureState {
  const def = s.doc.steps.find((x) => x.id === id)?.def;
  return def?.t === 'cut' ? withDoc(s, setDef(s.doc, id, { ...def, ...move })) : s;
}

/**
 * Số của thanh kéo mặt cắt. Khi khoá: độ dời chỉ ghi phần trăm; góc nghiêng trùng góc đề hỏi, diện tích, thể tích,
 * tỉ số là đại lượng đề hỏi thì null (không định dạng ra chuỗi). Thể tích ẩn thì hai phần vẫn có phần trăm.
 */
export interface CutInfo {
  offset: number;
  /** Hai đầu thanh kéo, cùng đơn vị với hình: chỉ để đặt thanh, không ghi ra DOM. */
  range: [number, number];
  percent: number;
  offsetText: string | null;
  tiltText: [string | null, string | null];
  areaText: string | null;
  /** Thiết diện mặt cong: "elip", "một phần parabol"…; đa diện: tên đỉnh theo vòng. */
  name: string;
  parts: Array<{ volumeText: string | null; totalText: string | null; percentText: string | null }>;
  /** Phần nằm trên mặt cắt (chỉ số trong `parts`); null: mặt cắt đứng, không phân trên dưới. */
  upper: 0 | 1 | null;
  ratioText: string | null;
}
/** Tên đỉnh theo vòng, bắt đầu từ chữ nhỏ nhất: nghiêng mặt cắt thì tên không đổi thứ tự. */
function fromSmallest(names: string[]): string {
  const k = names.reduce((best, n, i) => (n < names[best]! ? i : best), 0);
  return [...names.slice(k), ...names.slice(0, k)].join('');
}

export function cutInfo(s: FigureState, id: Id): CutInfo | null {
  const step = s.doc.steps.find((x) => x.id === id);
  if (step?.def.t !== 'cut' || s.broken.some((b) => b.id === id && b.why === 'locked')) return null;
  const def = step.def;
  const res = evaluate(s.doc, s.given);
  const vals = refsOf(def).map((r) => res.get(r));
  const own = res.get(id);
  if (!own?.ok || own.v.kind !== 'plane' || !vals.every((r) => r?.ok)) return null;
  const frame = cutFrameOf(def.at, vals.map((r) => (r as { v: Val }).v));
  if (!frame?.ok) return null;
  const body = baseSolid(s.doc.base, s.given);
  const range = cutRange(frame.v, def, body);
  const locked = s.lock === 'locked';
  const c = s.base.conceal;
  const percent = Math.round((100 * (def.offset - range[0])) / (range[1] - range[0] || 1));
  // đề hỏi góc thì giấu mọi độ nghiêng khác 0: giấu riêng số trùng đáp số là mách đáp số
  const tilt = (deg: number) => {
    const asked = locked && (c.all || (deg !== 0 && c.angle));
    return asked ? null : `${deg < 0 ? '−' : ''}${formatAngle(Math.abs(deg))}`;
  };
  const write = (v: number, dim: 2 | 3) => formatMeasure(v, dim, s.base.unit, s.base.unitSuffix);
  const hide = (q: 'volume' | 'lateral' | 'total' | 'radius') => locked && concealsQuantity(c, q);
  const measured = measureParts({ points: s.base.points.map((p) => ({ name: p.name, pos: p.pos })), faces: s.base.faces.map((f) => f.names), surfaces: body.surfaces }, own.v.plane);
  const section = s.sections.get(id);
  const curved = !s.base.faces.length && body.surfaces?.[0] ? sectionInfo(own.v.plane, body.surfaces[0]) : null;
  const area = measured.ok ? measured.v.cutArea : (section?.area ?? (curved?.ok ? curved.v.area : null));
  const whole = measured.ok ? measured.v.parts[0].volume + measured.v.parts[1].volume : 0;
  return {
    offset: def.offset,
    range,
    percent,
    offsetText: locked ? null : formatLength(def.offset, s.base.unit),
    tiltText: [tilt(def.tiltU), tilt(def.tiltV)],
    areaText: area === null || (locked && (c.all || c.area || c.radius || c.length || c.volume)) ? null : formatSection(area, !!curved?.ok && ['hình tròn', 'elip'].includes(curved.v.name), s.base.unit, s.base.unitSuffix),
    name: section ? fromSmallest(section.vertices.map((v) => v.name)) : curved?.ok ? curved.v.name : '',
    parts: measured.ok
      ? measured.v.parts.map((p) => ({
          volumeText: hide('volume') ? null : write(p.volume, 3),
          totalText: hide('total') || hide('lateral') || hide('volume') || (locked && c.length) ? null : write(p.totalArea, 2),
          percentText: locked && c.all ? null : `${formatDecimal((100 * p.volume) / whole, 1)}%`,
        }))
      : [],
    upper: Math.abs(own.v.plane.n[2]) < 1e-9 ? null : own.v.plane.n[2] > 0 ? 1 : 0,
    ratioText: !measured.ok || (locked && c.all) ? null : measured.v.ratioText,
  };
}

/** Đổi tên vật dựng thêm. Tên sai dạng hoặc đã dùng: null. Đường ghi chữ thường, vật khác chữ hoa. */
export function renameObject(s: FigureState, id: Id, name: string): FigureState | null {
  const step = s.doc.steps.find((x) => x.id === id);
  const group = step && nameGroup(step.def);
  if (!group || group === 'other') return null;
  const form = group === 'line' ? /^[a-z]\d?′?$/ : /^[A-Z]\d?′?$/;
  if (!form.test(name) || takenNames(s, group, id).has(name)) return null;
  return withDoc(s, rename(s.doc, id, name));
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
