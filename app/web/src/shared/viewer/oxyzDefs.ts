/**
 * Phép dựng theo toạ độ (đợt 2b; TECH-HINH-3D mục 2.5): điểm, vectơ, đường, mặt nhập bằng số. Thuần. Mặt cầu dùng
 * phép `sphere` đã có (tâm là một điểm).
 */
import { add, norm, scale, sub, type Vec3 } from './geometry.ts';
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
  | { t: 'planeEq'; abcd: [number, number, number, number] };

const OXYZ: ReadonlySet<string> = new Set<OxyzDef['t']>(['xyz', 'vec', 'vecXyz', 'vecOp', 'line2', 'lineEq', 'planeEq']);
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
  switch (def.t) {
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
