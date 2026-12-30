/**
 * Viết toạ độ và phương trình theo lối sách (H2b-05): hệ số nguyên gọn khi được, không thì phân số, căn, thập phân.
 * Thuần. `text` là chữ hiện ra (số không viết gọn được làm tròn hai chữ số); `full` đủ chữ số để đọc lại đúng vật;
 * `exact`: hai chuỗi như nhau về giá trị.
 */
import { surd } from './format.ts';
import type { Vec3 } from './geometry.ts';

export interface Written {
  text: string;
  full: string;
  exact: boolean;
}

/** |x| = num/den với `num` là số nguyên, k√m hoặc số thập phân. */
interface Abs {
  num: string;
  den: number;
  exact: boolean;
}
const EPS = 1e-9;
const close = (x: number, y: number) => Math.abs(x - y) <= EPS * Math.max(1, Math.abs(y));

/** Mẫu của dạng viết gọn (1: nguyên) và phần căn; null: không viết gọn được. */
function shape(x: number): { k: number; m: number; q: number } | null {
  const a = Math.abs(x);
  for (let q = 1; q <= 12; q++) {
    const p = Math.round(a * q);
    if (Math.abs(a * q - p) <= EPS * Math.max(1, a)) return { k: p, m: 1, q };
  }
  const s = surd(a);
  return s && close((s.k * Math.sqrt(s.m)) / s.q, a) ? s : null;
}
function abs(x: number, digits: number): Abs {
  const s = shape(x);
  if (s) {
    const num = s.m === 1 ? String(s.k) : `${s.k === 1 ? '' : s.k}√${s.m}`;
    return { num, den: s.q, exact: true };
  }
  // số rất nhỏ cần thêm chữ số, không thì thành 0 hoặc mất độ chính xác khi đọc lại
  const size = Math.abs(x);
  const lead = size > 0 ? Math.max(0, -Math.floor(Math.log10(size))) : 0;
  const places = digits > 2 ? digits + lead : size < 0.005 ? lead + 1 : digits;
  const fixed = size.toFixed(Math.min(20, places)).replace(/\.?0+$/, '');
  return { num: fixed.replace('.', ','), den: 1, exact: false };
}
const negative = (x: number, a: Abs) => x < 0 && a.num !== '0';
const over = (a: Abs, symbol: string) => {
  const head = symbol && a.num === '1' ? symbol : `${a.num}${symbol}`;
  return a.den === 1 ? head : `${head}/${a.den}`;
};

/** Tổng các hạng tử [hệ số, kí hiệu]; bỏ hạng tử bằng 0. */
function joined(terms: ReadonlyArray<readonly [number, string]>, digits: number): { s: string; exact: boolean } {
  let s = '';
  let exact = true;
  for (const [c, symbol] of terms) {
    const a = abs(c, digits);
    exact &&= a.exact;
    if (a.num === '0') continue;
    const minus = negative(c, a);
    s += s ? ` ${minus ? '−' : '+'} ${over(a, symbol)}` : `${minus ? '−' : ''}${over(a, symbol)}`;
  }
  return { s: s || '0', exact };
}
/** Dựng `text` (2 chữ số) và `full` (12 chữ số) từ cùng một khuôn. */
function written(make: (digits: number) => { s: string; exact: boolean }): Written {
  const short = make(2);
  return { text: short.s, full: make(12).s, exact: short.exact };
}

export const numberText = (x: number): Written => written((d) => joined([[x, '']], d));
export function pointText(name: string, p: Vec3): Written {
  return written((d) => {
    const parts = p.map((v) => joined([[v, '']], d));
    return { s: `${name}(${parts.map((x) => x.s).join('; ')})`, exact: parts.every((x) => x.exact) };
  });
}

const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);
/**
 * Nhân cả bộ hệ số với một số khác 0 cho gọn: nguyên tố cùng nhau, hệ số đầu (trong `lead` hệ số đầu tiên) dương.
 * Không gọn được: chia cho hệ số dẫn đầu rồi để nguyên (sẽ viết thập phân).
 */
function tidy(values: readonly number[], lead: number): number[] {
  const top = Math.max(...values.slice(0, lead).map(Math.abs));
  const clean = values.map((v) => (Math.abs(v) <= EPS * top ? 0 : v));
  const signed = (out: number[]) => {
    const first = out.slice(0, lead).find((v) => v !== 0) ?? 1;
    return out.map((v) => (first < 0 ? -v : v) + 0);
  };
  const reduce = (out: number[]) => {
    const g = out.reduce((acc, v) => gcd(acc, Math.abs(v)), 0);
    return signed(out.map((v) => v / g));
  };
  if (clean.every((v) => close(v, Math.round(v)) && Math.abs(v) < 1e9)) return reduce(clean.map(Math.round));
  for (let p = 0; p < lead; p++) {
    if (!clean[p]) continue;
    const ratios = clean.map((v) => v / Math.abs(clean[p]!));
    const shapes = ratios.map(shape);
    if (shapes.some((s) => !s)) continue;
    const m = shapes.reduce((acc, s) => (acc * s!.q) / gcd(acc, s!.q), 1);
    const scaled = ratios.map((v) => v * m);
    return scaled.every((v) => close(v, Math.round(v))) ? reduce(scaled.map(Math.round)) : signed(scaled);
  }
  const first = clean.slice(0, lead).find((v) => Math.abs(v) > 1e-3 * top)!;
  return signed(clean.map((v) => v / first));
}

/** Ax + By + Cz + D = 0. */
export function planeText(abcd: readonly [number, number, number, number]): Written {
  const [a, b, c, d] = tidy(abcd, 3) as [number, number, number, number];
  return written((digits) => {
    const l = joined([[a, 'x'], [b, 'y'], [c, 'z'], [d, '']], digits);
    return { s: `${l.s} = 0`, exact: l.exact };
  });
}

/** Tham số luôn viết được; chính tắc chỉ khi ba thành phần của vectơ chỉ phương đều khác 0. */
export function lineText(at: Vec3, dir: Vec3): { param: Written; symmetric: Written | null } {
  const u = tidy(dir, 3);
  const axes = ['x', 'y', 'z'] as const;
  const param = written((d) => {
    const rows = axes.map((v, i) => ({ v, ...joined([[at[i]!, ''], [u[i]!, 't']], d) }));
    return { s: rows.map((r) => `${r.v} = ${r.s}`).join('; '), exact: rows.every((r) => r.exact) };
  });
  if (u.some((v) => v === 0)) return { param, symmetric: null };
  const symmetric = written((d) => {
    let exact = true;
    const rows = axes.map((v, i) => {
      const a = abs(at[i]!, d);
      const top = a.num === '0' ? v : `(${v} ${negative(at[i]!, a) ? '+' : '−'} ${over(a, '')})`;
      const low = joined([[u[i]!, '']], d);
      exact &&= a.exact && low.exact;
      // "/2√3" sẽ bị đọc là chia 2 rồi nhân √3: chỉ số trần mới không cần ngoặc
      return `${top}/${/^\d+(,\d+)?$/.test(low.s) ? low.s : `(${low.s})`}`;
    });
    return { s: rows.join(' = '), exact };
  });
  return { param, symmetric };
}

export function sphereText(center: Vec3, radius: number): { standard: Written; expanded: Written } {
  const axes = ['x', 'y', 'z'] as const;
  const standard = written((d) => {
    const r2 = joined([[radius * radius, '']], d);
    let exact = r2.exact;
    const rows = axes.map((v, i) => {
      const a = abs(center[i]!, d);
      exact &&= a.exact;
      return a.num === '0' ? `${v}²` : `(${v} ${negative(center[i]!, a) ? '+' : '−'} ${over(a, '')})²`;
    });
    return { s: `${rows.join(' + ')} = ${r2.s}`, exact };
  });
  const free = center[0] ** 2 + center[1] ** 2 + center[2] ** 2 - radius * radius;
  const expanded = written((d) => {
    const rest = joined([...axes.map((v, i) => [-2 * center[i]!, v] as const), [free, '']], d);
    return { s: `x² + y² + z²${rest.s === '0' ? '' : rest.s.startsWith('−') ? ` − ${rest.s.slice(1)}` : ` + ${rest.s}`} = 0`, exact: rest.exact };
  });
  return { standard, expanded };
}
