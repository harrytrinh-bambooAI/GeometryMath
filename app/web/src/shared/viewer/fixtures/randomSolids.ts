/** Khối đa diện ngẫu nhiên, xoay và đặt bất kì, dựng trên "thế giới" của `randomShapes.ts`. */
import { add, cross, dot, scale, sub, unit, type Plane, type Vec3 } from '../geometry.ts';
import { buildSolid, type NGon, type SolidSpec } from '../solids.ts';
import type { World } from './randomShapes.ts';

export interface Body {
  points: Array<{ name: string; pos: Vec3 }>;
  edges: Array<[string, string]>;
  faces: string[][];
}

/** Đặt khối vào hệ trục ngẫu nhiên, gốc ở một điểm của thế giới. */
export function placed(w: World, spec: SolidSpec): Body {
  const built = buildSolid(spec);
  if (!built.ok) throw new Error(built.message);
  const x = w.dir();
  const y = unit(cross(x, w.dir()));
  const z = cross(x, y);
  const o = w.point();
  const at = ([a, b, c]: Vec3): Vec3 => add(o, add(scale(x, a), add(scale(y, b), scale(z, c))));
  const { points, edges, faces } = built.solid;
  return { points: points.map((p) => ({ name: p.name, pos: at(p.pos) })), edges, faces };
}

const rnd = (w: World) => Math.abs(w.dir()[0]);

/** Chóp (cả xiên), lăng trụ (cả xiên), lập phương, hộp. */
export function randomSpec(w: World, i: number): SolidSpec {
  const a = w.s * (0.4 + rnd(w));
  const h = w.s * (0.4 + rnd(w));
  const n = (3 + (i % 6)) as NGon;
  const off = (): number => w.dir()[1] * w.s;
  switch (i % 4) {
    case 0:
      return { k: 'pyramid', base: { k: 'ngon', n, a }, h, foot: [off(), off()] };
    case 1:
      return { k: 'prism', base: { k: 'ngon', n, a }, h, shift: [off(), off()] };
    case 2:
      return { k: 'cube', a };
    default:
      return { k: 'pyramid', base: { k: 'rect', a, b: w.s * (0.4 + rnd(w)) }, h, foot: 'center' };
  }
}

/** Mặt phẳng đi qua một điểm thật sự bên trong khối (tổ hợp lồi của các đỉnh đa diện). */
export function inner(w: World, body: Body): Plane {
  const weights = body.points.map(() => 0.05 + rnd(w) ** 3);
  const total = weights.reduce((s, x) => s + x, 0);
  // bỏ tâm O, chân H: chúng nằm trong hoặc trên mặt đáy nên không làm lệch ra ngoài
  const p = body.points.reduce<Vec3>((s, q, k) => add(s, scale(q.pos, weights[k]! / total)), [0, 0, 0]);
  const n = w.dir();
  return { n, d: dot(n, p) };
}

export const sizeOfBody = (body: Body): number => Math.max(...body.points.map((p) => Math.hypot(...sub(p.pos, body.points[0]!.pos))));
