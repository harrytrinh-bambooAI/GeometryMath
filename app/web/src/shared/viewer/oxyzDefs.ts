/**
 * Phép dựng theo toạ độ (đợt 2b; TECH-HINH-3D mục 2.5): điểm, vectơ, đường, mặt nhập bằng số. Thuần. Mặt cầu dùng
 * phép `sphere` đã có (tâm là một điểm).
 */
import { add, cross, dot, footOnLine, norm, scale, signedDist, sub, unit, type Plane, type Vec3 } from './geometry.ts';
import { dirOf, relationOf, type Seg } from './construct.ts';
import { combine, crossVector } from './vectors.ts';
import type { Id, Val, Why } from './doc.ts';

export type OxyzDef =
  | { t: 'xyz'; at: Vec3 }
  | { t: 'vec'; a: Id; b: Id }
  /** Vectơ theo toạ độ, đặt tại `from` (không có: tại gốc). */
  | { t: 'vecXyz'; from?: Id; v: Vec3 }
  | { t: 'vecOp'; u: Id; v: Id; op: { ku: number; kv: number } | 'cross' }
  /** Đường thẳng qua hai điểm. */
  | { t: 'line2'; a: Id; b: Id }
  | { t: 'lineEq'; at: Vec3; dir: Vec3 }
  | { t: 'planeEq'; abcd: [number, number, number, number] }
  /** Mặt phẳng chứa hai đường cắt nhau hoặc song song. */
  | { t: 'planeLL'; l1: Id; l2: Id }
  /** Mặt phẳng chứa điểm và đường. */
  | { t: 'planeLP'; l: Id; p: Id }
  /** Giao điểm thứ `end` của đường và mặt cầu; tiếp xúc: chỉ `end` 0. */
  | { t: 'meetLS'; l: Id; s: Id; end: 0 | 1 }
  /** Đường qua điểm, cắt cả hai đường. */
  | { t: 'lineCross'; p: Id; l1: Id; l2: Id }
  /** Đường tròn giao của mặt phẳng (hoặc mặt cầu) `x` với mặt cầu `s`. */
  | { t: 'circleCut'; x: Id; s: Id };

const OXYZ: ReadonlySet<string> = new Set<OxyzDef['t']>(['xyz', 'vec', 'vecXyz', 'vecOp', 'line2', 'lineEq', 'planeEq', 'planeLL', 'planeLP', 'meetLS', 'lineCross', 'circleCut']);
export const isOxyz = (def: { t: string }): def is OxyzDef => OXYZ.has(def.t);

export function oxyzRefs(def: OxyzDef): Id[] {
  switch (def.t) {
    case 'vec':
    case 'line2':
      return [def.a, def.b];
    case 'vecXyz':
      return def.from === undefined ? [] : [def.from];
    case 'vecOp':
      return [def.u, def.v];
    case 'planeLL':
      return [def.l1, def.l2];
    case 'planeLP':
      return [def.l, def.p];
    case 'meetLS':
      return [def.l, def.s];
    case 'lineCross':
      return [def.p, def.l1, def.l2];
    case 'circleCut':
      return [def.x, def.s];
    default:
      return [];
  }
}

/** `vals`: giá trị của `oxyzRefs(def)` theo đúng thứ tự. */
export function evalOxyz(def: OxyzDef, vals: Val[]): { ok: true; v: Val } | { ok: false; why: Why } {
  const ok = (v: Val) => ({ ok: true as const, v });
  const fail = (why: Why) => ({ ok: false as const, why });
  const point = (i: number) => (vals[i]?.kind === 'point' ? (vals[i] as Extract<Val, { kind: 'point' }>).pos : null);
  const vector = (i: number) => (vals[i]?.kind === 'vector' ? (vals[i] as Extract<Val, { kind: 'vector' }>) : null);
  const line = (i: number): Seg | null => (vals[i]?.kind === 'line' ? (vals[i] as Extract<Val, { kind: 'line' }>) : null);
  const ball = (i: number) => {
    const v = vals[i];
    return v?.kind === 'surface' && v.surface.kind === 'sphere' ? v.surface : null;
  };
  /** Mặt phẳng pháp tuyến `n` qua `at`; `poly`: các điểm miếng vẽ phải chứa. */
  const flat = (n: Vec3, at: Vec3, poly: Vec3[]) => {
    const u = unit(n);
    const plane: Plane = { n: u, d: dot(u, at) };
    return ok({ kind: 'plane', plane, poly, bounded: false });
  };
  /** Pháp tuyến mặt (p, đường); điểm nằm trên đường: null. */
  const spanned = (l: Seg, p: Vec3): Vec3 | null => {
    const [d, w] = [dirOf(l), sub(p, l.a)];
    const n = cross(d, w);
    return norm(n) > 1e-9 * norm(d) * Math.max(1, norm(w)) ? n : null;
  };
  switch (def.t) {
    case 'planeLL': {
      const [l, m] = [line(0), line(1)];
      if (!l || !m) return fail('parent');
      const kind = relationOf(l, m).kind;
      if (kind === 'same' || kind === 'skew') return fail(kind);
      return flat(cross(dirOf(l), kind === 'intersect' ? dirOf(m) : sub(m.a, l.a)), l.a, [l.a, m.a]);
    }
    case 'planeLP': {
      const l = line(0);
      const p = point(1);
      if (!l || !p) return fail('parent');
      const n = spanned(l, p);
      return n ? flat(n, l.a, [l.a, p]) : fail('on-line');
    }
    case 'meetLS': {
      const l = line(0);
      const s = ball(1);
      if (!l || !s) return fail('parent');
      const d = dirOf(l);
      const foot = footOnLine(s.center, l.a, d);
      const gap = norm(sub(foot, s.center));
      const slack = 1e-7 * s.radius;
      if (gap > s.radius + slack) return fail('outside');
      const touch = gap > s.radius - slack;
      if (touch && def.end) return fail('outside');
      const half = touch ? 0 : Math.sqrt(s.radius * s.radius - gap * gap);
      return ok({ kind: 'point', pos: add(foot, scale(unit(d), def.end ? half : -half)) });
    }
    case 'lineCross': {
      const p = point(0);
      const l = line(1);
      const m = line(2);
      if (!p || !l || !m) return fail('parent');
      const [a, b] = [spanned(l, p), spanned(m, p)];
      if (!a || !b) return fail('not-unique');
      const g = cross(unit(a), unit(b));
      // hai mặt trùng nhau: điểm và hai đường cùng một mặt phẳng
      if (norm(g) <= 1e-9) return fail('not-unique');
      const u = unit(g);
      if ([l, m].some((o) => norm(cross(u, unit(dirOf(o)))) <= 1e-9)) return fail('parallel');
      // phương lấy từ pháp tuyến chưa chuẩn hoá để số nguyên vẫn là số nguyên
      return ok({ kind: 'line', a: p, b: add(p, cross(a, b)), ext: 'line' });
    }
    case 'circleCut': {
      const s = ball(1);
      const x = vals[0]!;
      if (!s) return fail('parent');
      const round = (center: Vec3, normal: Vec3, square: number, size: number) =>
        square > 1e-9 * size * size ? ok({ kind: 'circle', circle: { center, normal, radius: Math.sqrt(square) } }) : fail('outside');
      if (x.kind === 'plane') {
        const h = signedDist(x.plane, s.center);
        return round(sub(s.center, scale(x.plane.n, h)), x.plane.n, s.radius * s.radius - h * h, s.radius);
      }
      const first = ball(0);
      if (!first) return fail('parent');
      const d = norm(sub(s.center, first.center));
      if (d <= 1e-9 * s.radius) return fail('outside');
      const along = (d * d + first.radius * first.radius - s.radius * s.radius) / (2 * d);
      const n = unit(sub(s.center, first.center));
      return round(add(first.center, scale(n, along)), n, first.radius * first.radius - along * along, Math.min(first.radius, s.radius));
    }
    case 'xyz':
      return ok({ kind: 'point', pos: def.at });
    case 'vec': {
      const a = point(0);
      const b = point(1);
      return a && b ? ok({ kind: 'vector', from: a, to: b }) : fail('parent');
    }
    case 'vecXyz': {
      const from: Vec3 | null = def.from === undefined ? [0, 0, 0] : point(0);
      return from ? ok({ kind: 'vector', from, to: add(from, def.v) }) : fail('parent');
    }
    case 'vecOp': {
      const u = vector(0);
      const v = vector(1);
      if (!u || !v) return fail('parent');
      if (def.op !== 'cross') return ok({ kind: 'vector', ...combine(u, v, def.op.ku, def.op.kv) });
      const c = crossVector(u, v);
      return c.ok ? ok({ kind: 'vector', ...c.v }) : fail(c.why);
    }
    case 'line2': {
      const a = point(0);
      const b = point(1);
      if (!a || !b) return fail('parent');
      return norm(sub(b, a)) > 0 ? ok({ kind: 'line', a, b, ext: 'line' }) : fail('same');
    }
    case 'lineEq':
      return norm(def.dir) > 0 ? ok({ kind: 'line', a: def.at, b: add(def.at, def.dir), ext: 'line' }) : fail('same');
    case 'planeEq': {
      const [a, b, c, d] = def.abcd;
      const size = norm([a, b, c]);
      if (!(size > 0)) return fail('collinear');
      const n = scale([a, b, c], 1 / size);
      // poly: chân của gốc trên mặt phẳng, để khung nhìn chứa nó
      return ok({ kind: 'plane', plane: { n, d: -d / size }, poly: [scale(n, -d / size)], bounded: false });
    }
  }
}
