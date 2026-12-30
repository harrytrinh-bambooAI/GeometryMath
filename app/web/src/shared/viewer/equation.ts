/**
 * Đọc phương trình mặt phẳng, đường thẳng, mặt cầu (H2b-03). Thuần. Đúng cú pháp nhưng không phải vật thì có mã riêng.
 */
import { parsePoly, splitTop, type Parsed, type ParseWhy, type Part, type Poly } from './expr.ts';
import { norm, scale, type Plane, type Vec3 } from './geometry.ts';

const no = (why: ParseWhy, at = 0, value?: number): { ok: false; why: ParseWhy; at: number; value?: number } => ({ ok: false, why, at, value });
const AXES = ['x', 'y', 'z'] as const;
const coeff = (p: Poly, k: string) => p.get(k) ?? 0;
const keys = (p: Poly) => [...p].flatMap(([k, v]) => (Math.abs(v) > 1e-12 ? [k] : []));

/** "vế trái = vế phải" → vế trái − vế phải. */
function difference(text: string): Parsed<Poly> {
  const sides = splitTop(text, '=');
  if (sides.length === 1) return no('no-equals', text.length);
  if (sides.length > 2) return no('syntax', sides[2]!.at - 1);
  const [l, r] = sides.map((s) => parsePoly(s.text, s.at)) as [Parsed<Poly>, Parsed<Poly>];
  if (!l.ok) return l;
  if (!r.ok) return r;
  const out = new Map(l.v);
  for (const [k, v] of r.v) out.set(k, (out.get(k) ?? 0) - v);
  return { ok: true, v: out };
}

/** Dạng tổng quát, đoạn chắn hay bất kỳ phương trình bậc nhất nào của x, y, z. `abcd`: Ax + By + Cz + D = 0. */
export function parsePlane(text: string): Parsed<{ abcd: [number, number, number, number]; plane: Plane }> {
  const p = difference(text);
  if (!p.ok) return p;
  if (keys(p.v).some((k) => k.length > 1 || k === 't')) return no('not-plane');
  const abcd: [number, number, number, number] = [coeff(p.v, 'x'), coeff(p.v, 'y'), coeff(p.v, 'z'), coeff(p.v, '')];
  const n: Vec3 = [abcd[0], abcd[1], abcd[2]];
  const length = norm(n);
  if (length <= 1e-9) return no('zero-normal');
  return { ok: true, v: { abcd, plane: { n: scale(n, 1 / length), d: -abcd[3] / length } } };
}

/** Tham số "x = 1 + 2t; y = …; z = …" hoặc chính tắc "(x − 1)/2 = (y + 2)/(−3) = z/4". */
export function parseLine(input: string): Parsed<{ at: Vec3; dir: Vec3 }> {
  const text = input.replace(/[{}]/g, ' ');
  const parts = splitTop(text, ';,\n').filter((p) => p.text.trim());
  const at: number[] = [];
  const dir: number[] = [];
  if (parts.length === 3) {
    for (const part of parts) {
      const sides = splitTop(part.text, '=', part.at);
      const axis = AXES.indexOf(sides[0]!.text.trim() as 'x');
      if (sides.length !== 2 || axis < 0 || at[axis] !== undefined) return no('not-line', part.at);
      const rhs = parsePoly(sides[1]!.text, sides[1]!.at);
      if (!rhs.ok) return rhs;
      if (keys(rhs.v).some((k) => k !== '' && k !== 't')) return no('not-line', sides[1]!.at);
      at[axis] = coeff(rhs.v, '');
      dir[axis] = coeff(rhs.v, 't');
    }
  } else {
    const sides: Part[] = splitTop(text, '=');
    if (parts.length !== 1 || sides.length !== 3) return no('not-line');
    for (const side of sides) {
      const p = parsePoly(side.text, side.at);
      if (!p.ok) return p;
      const used = keys(p.v).filter((k) => k !== '');
      const axis = AXES.indexOf(used[0] as 'x');
      if (used.length !== 1 || axis < 0 || at[axis] !== undefined) return no('not-line', side.at);
      const k = coeff(p.v, used[0]!);
      at[axis] = -coeff(p.v, '') / k + 0;
      dir[axis] = 1 / k;
    }
  }
  const d = dir as unknown as Vec3;
  if (norm(d) <= 1e-9) return no('zero-direction');
  return { ok: true, v: { at: at as unknown as Vec3, dir: d } };
}

/** Dạng tâm – bán kính, khai triển, hoặc bất kỳ phương trình nào rút về x² + y² + z² + … = 0. */
export function parseSphere(text: string): Parsed<{ center: Vec3; radius: number }> {
  const p = difference(text);
  if (!p.ok) return p;
  const lead = coeff(p.v, 'xx');
  const even = (k: string) => Math.abs(coeff(p.v, k) - lead) <= 1e-9 * Math.abs(lead);
  if (!(Math.abs(lead) > 1e-9) || !even('yy') || !even('zz') || keys(p.v).some((k) => k.includes('t') || ['xy', 'xz', 'yz'].includes(k))) {
    return no('not-sphere');
  }
  const center = AXES.map((a) => -coeff(p.v, a) / lead / 2 + 0) as unknown as Vec3;
  const size = norm(center) ** 2;
  const r2 = size - coeff(p.v, '') / lead;
  if (!(r2 > 1e-12 * Math.max(1, size))) return no('bad-radius', 0, Math.abs(r2) <= 1e-12 * Math.max(1, size) ? 0 : r2);
  return { ok: true, v: { center, radius: Math.sqrt(r2) } };
}
