/**
 * Phép dựng đợt 4 (mặt cong) và mặt cắt kéo, nghiêng được (đợt 3): kiểu, mã vật phụ thuộc, tính từ mã vật.
 * Toán: `surfacePoint.ts`, `surfaceCurves.ts`, `tangentAt.ts`, `tangentFrom.ts`, `cutPlane.ts`. Thuần: không DOM.
 */
import type { Id, Res, Val } from './doc.ts';
import { cutFrame, cutPlane, cutSection, offsetRange, type CutAnchor, type CutFrame, type CutSection, type Polyhedron } from './cutPlane.ts';
import type { Plane, Vec3 } from './geometry.ts';
import { sectionOf } from './quadric.ts';
import type { Surface } from './solids.ts';
import { generatorAt, greatCircle, parallelAt } from './surfaceCurves.ts';
import { pointOnSurface, vMax, type UV } from './surfacePoint.ts';
import { tangentLineAt, tangentPlaneAt } from './tangentAt.ts';
import { tangentPlanesFromPoint, tangentPlanesThroughLine, tangentsFromPoint } from './tangentFrom.ts';
import { frameOf, radiusAt } from './quadric.ts';
import type { OnSurface } from './surfaceWhy.ts';

/** Chỗ bám của mặt cắt, theo mã vật. `point`: không có `along` thì nằm ngang. */
export type CutAt =
  | { k: 'three'; p: [Id, Id, Id] }
  | { k: 'point'; at: Id; along?: Id }
  | { k: 'edge'; e: Id; toward: Id }
  | { k: 'face'; face: Id; through?: Id };

export type Stage4Def =
  /** `rim`: dựng bằng nút "Điểm trên đường tròn đáy", kéo chỉ đổi u. */
  | { t: 'onSurface'; s: Id; uv: [number, number]; rim?: true }
  | { t: 'generator'; s: Id; p: Id }
  | { t: 'parallel'; s: Id; p: Id }
  | { t: 'greatCircle'; s: Id; p: [Id, Id] }
  | { t: 'tangentPlane'; s: Id; at: Id }
  | { t: 'tangentLine'; s: Id; at: Id; turn: number }
  /** Tiếp điểm từ điểm ngoài cầu; `uv`: chỗ đang chọn trên đường tròn tiếp điểm. */
  | { t: 'touchFrom'; s: Id; p: Id; uv?: [number, number] }
  | { t: 'touchCircle'; s: Id; p: Id }
  /** Tiếp diện qua điểm (nón, trụ) hoặc chứa đường thẳng; `pick`: nghiệm thứ mấy. */
  | { t: 'tangentThrough'; s: Id; through: Id; pick: 0 | 1 }
  /** `offset`: cùng đơn vị với hình; `tiltU`, `tiltV`: độ. */
  | { t: 'cut'; at: CutAt; offset: number; tiltU: number; tiltV: number };

const STAGE4: ReadonlySet<string> = new Set(['onSurface', 'generator', 'parallel', 'greatCircle', 'tangentPlane', 'tangentLine', 'touchFrom', 'touchCircle', 'tangentThrough', 'cut']);
export const isStage4 = (def: { t: string }): def is Stage4Def => STAGE4.has(def.t);

/** Mã bước đứng sau một mã vật: đỉnh thiết diện là `u:3/A|S`. */
export const owner = (id: Id): Id => id.split('/')[0]!;

export const cutRefs = (at: CutAt): Id[] => {
  switch (at.k) {
    case 'three':
      return [...at.p];
    case 'point':
      return at.along === undefined ? [at.at] : [at.at, at.along];
    case 'edge':
      return [at.e, at.toward];
    case 'face':
      return at.through === undefined ? [at.face] : [at.face, at.through];
  }
};

export function stage4Refs(def: Stage4Def): Id[] {
  switch (def.t) {
    case 'onSurface':
      return [def.s];
    case 'generator':
    case 'parallel':
    case 'touchFrom':
    case 'touchCircle':
      return [def.s, def.p];
    case 'greatCircle':
      return [def.s, ...def.p];
    case 'tangentPlane':
    case 'tangentLine':
      return [def.s, def.at];
    case 'tangentThrough':
      return [def.s, def.through];
    case 'cut':
      return cutRefs(def.at);
  }
}

/** Khối đang cắt: hình gốc (đa diện hoặc mặt cong). */
export type CutBody = Polyhedron & { surfaces?: readonly Surface[] };

function anchorOf(at: CutAt, vals: readonly Val[]): CutAnchor | null {
  const points = vals.map((v) => (v.kind === 'point' ? v.pos : null));
  switch (at.k) {
    case 'three':
      return points.every((p) => p) ? { k: 'three', p: points as [Vec3, Vec3, Vec3] } : null;
    case 'point': {
      const l = vals[1];
      if (!points[0] || (at.along !== undefined && l?.kind !== 'line')) return null;
      const normal: Vec3 = l?.kind === 'line' ? [l.b[0] - l.a[0], l.b[1] - l.a[1], l.b[2] - l.a[2]] : [0, 0, 1];
      return { k: 'point', at: points[0], normal };
    }
    case 'edge': {
      const e = vals[0]!;
      return e.kind === 'line' && points[1] ? { k: 'edge', a: e.a, b: e.b, toward: points[1] } : null;
    }
    case 'face': {
      const f = vals[0]!;
      if (f.kind !== 'plane' || !f.bounded || (at.through !== undefined && !points[1])) return null;
      return { k: 'face', face: f.poly, ...(points[1] ? { through: points[1] } : {}) };
    }
  }
}

/** Hai đầu thanh kéo: đa diện theo các đỉnh của mặt, mặt cong theo hình cầu bao quanh khối. */
export function cutRange(f: CutFrame, def: { offset: number; tiltU: number; tiltV: number }, body: CutBody): [number, number] {
  const move = { offset: def.offset, tiltU: def.tiltU, tiltV: def.tiltV };
  const corners = new Set(body.faces.flat());
  if (corners.size) return offsetRange(f, move, body.points.filter((p) => corners.has(p.name)).map((p) => p.pos));
  // hai mặt phẳng tiếp xúc khối theo pháp tuyến đang có: chiếu các đường tròn đáy (cầu: tâm ± bán kính) lên pháp tuyến
  const s = body.surfaces![0]!;
  const fr = frameOf(s);
  const at = (p: Vec3) => offsetRange(f, move, [p])[0];
  const mid = at(s.center);
  const tilt = at([f.pivot[0] + fr.w[0], f.pivot[1] + fr.w[1], f.pivot[2] + fr.w[2]]);
  if (fr.kind === 'sphere') return [mid - fr.radius, mid + fr.radius];
  const side = Math.sqrt(Math.max(0, 1 - tilt * tilt));
  const ends = [0, fr.height].flatMap((z) => {
    const c = mid + tilt * z;
    const r = radiusAt(fr, z) * side;
    return [c - r, c + r];
  });
  return [Math.min(...ends), Math.max(...ends)];
}

export const cutFrameOf = (at: CutAt, vals: readonly Val[]) => {
  const anchor = anchorOf(at, vals);
  return anchor && cutFrame(anchor);
};

export interface CutValue {
  plane: Plane;
  through: Vec3[];
  /** Thiết diện của đa diện; mặt cong: null. */
  section: CutSection | null;
}

export function evalStage4(def: Stage4Def, vals: readonly Val[], body: CutBody, span: number, self: Id): Res {
  const wrong: Res = { ok: false, why: 'parent', root: self };
  const ok = (v: Val): Res => ({ ok: true, v });
  const fail = (why: Extract<Res, { ok: false }>['why']): Res => ({ ok: false, why, root: self });
  const wrap = <T>(b: OnSurface<T>, f: (v: T) => Val): Res => (b.ok ? ok(f(b.v)) : fail(b.why));
  const plane = (pl: Plane, poly: Vec3[]): Val => ({ kind: 'plane', plane: pl, poly, bounded: false });
  if (def.t === 'cut') {
    const frame = cutFrameOf(def.at, vals);
    if (!frame) return wrong;
    if (!frame.ok) return fail(frame.why);
    const pl = cutPlane(frame.v, def);
    if (body.faces.length) {
      const section = cutSection(body, pl);
      return section.ok ? ok(plane(pl, section.v.vertices.map((v) => v.pos))) : fail(section.why);
    }
    const cut = sectionOf(pl, body.surfaces![0]!);
    if (cut.kind === 'none') return fail('no-section');
    if (cut.kind === 'tangent') return fail(cut.points.length > 1 ? 'touch-line' : 'one-point');
    return ok(plane(pl, cut.points));
  }
  const first = vals[0]!;
  if (first.kind !== 'surface') return wrong;
  const s = first.surface;
  const at = (i: number) => {
    const v = vals[i];
    return v?.kind === 'point' ? v.pos : null;
  };
  const point = (pos: Vec3): Val => ({ kind: 'point', pos });
  const round = (circle: Extract<Val, { kind: 'circle' }>['circle']): Val => ({ kind: 'circle', circle });
  if (def.t === 'onSurface') return ok(point(pointOnSurface(s, def.uv)));
  if (def.t === 'tangentThrough') {
    const v = vals[1]!;
    const found = v.kind === 'point' ? tangentPlanesFromPoint(s, v.pos) : v.kind === 'line' ? tangentPlanesThroughLine(s, v) : null;
    if (!found) return wrong;
    if (!found.ok) return fail(found.why);
    const t = found.v[def.pick];
    return t ? ok(plane(t.plane, t.along ? [t.along.a, t.along.b] : [t.touch])) : fail('impossible');
  }
  const p = at(1);
  if (!p) return wrong;
  switch (def.t) {
    case 'generator':
      return wrap(generatorAt(s, p), (g) => ({ kind: 'line', a: g.a, b: g.b, ext: 'segment' }));
    case 'parallel':
      return wrap(parallelAt(s, p), round);
    case 'greatCircle': {
      const q = at(2);
      return q ? wrap(greatCircle(s, p, q), round) : wrong;
    }
    case 'tangentPlane':
      return wrap(tangentPlaneAt(s, p), (t) => plane(t.plane, t.along ? [t.along.a, t.along.b] : [t.touch]));
    case 'tangentLine':
      return wrap(tangentLineAt(s, p, def.turn, span), (l) => ({ kind: 'line', a: l.a, b: l.b, ext: 'line' }));
    case 'touchFrom':
      return wrap(tangentsFromPoint(s, p, def.uv && pointOnSurface(s, def.uv)), (t) => point(t.touch));
    case 'touchCircle':
      return wrap(tangentsFromPoint(s, p), (t) => round(t.circle));
  }
}

/** Tham số trượt của một phép dựng (0…1 mỗi chiều): vị trí mà học sinh kéo được liên tục. */
export const uvAt = (s: Surface, [u, v]: readonly number[]): UV => [u!, v! * vMax(s)];

