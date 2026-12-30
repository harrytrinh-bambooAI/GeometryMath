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
  if (s && close((s.k * Math.sqrt(s.m)) / s.q, a)) return s;
  // số thập phân hết sau ≤ 4 chữ số giữ lối thập phân (đúng giá trị); còn lại là phân số có mẫu lớn
  const r = Math.abs(a * 1e4 - Math.round(a * 1e4)) <= 1e-7 ? null : ratio(a);
  return r && { k: r.p, m: 1, q: r.q };
}
/** Phân số p/q của |x| (liên phân số, q ≤ 100000). Dung sai chặt để căn thức không bị nhận là phân số. */
function ratio(x: number): { p: number; q: number } | null {
  let [p0, p1, q0, q1] = [0, 1, 1, 0];
  let rest = Math.abs(x);
  for (let i = 0; i < 24; i++) {
    const n = Math.floor(rest);
    [p0, p1] = [p1, n * p1 + p0];
    [q0, q1] = [q1, n * q1 + q0];
    if (q1 > 100_000 || p1 > 1e9) return null;
    if (Math.abs(Math.abs(x) - p1 / q1) <= 2e-13 * Math.max(1, Math.abs(x))) return { p: p1, q: q1 };
    rest = 1 / (rest - n);
  }
  return null;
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
  // tỉ số hữu tỉ, mẫu lớn: quy đồng thành bộ số nguyên
  for (let p = 0; p < lead; p++) {
    if (!clean[p]) continue;
    const parts = clean.map((v) => (v ? ratio(v / clean[p]!) : { p: 0, q: 1 }));
    if (parts.some((s) => !s)) continue;
    const m = parts.reduce((acc, s) => (acc * s!.q) / gcd(acc, s!.q), 1);
    const whole = clean.map((v, i) => (v ? Math.sign(v / clean[p]!) * parts[i]!.p * (m / parts[i]!.q) : 0));
    if (whole.every((v) => Math.abs(v) <= 1e7)) return reduce(whole);
  }
  for (let p = 0; p < lead; p++) {
    if (!clean[p]) continue;
    const ratios = clean.map((v) => v / Math.abs(clean[p]!));
    const shapes = ratios.map(shape);
    if (shapes.some((s) => !s)) continue;
    const m = shapes.reduce((acc, s) => (acc * s!.q) / gcd(acc, s!.q), 1);
    const scaled = ratios.map((v) => v * m);
    // bội chung quá lớn: số nguyên khổng lồ không phải cách viết của sách
    if (scaled.some((v) => Math.abs(v) > 1e7)) continue;
    return scaled.every((v) => close(v, Math.round(v))) ? reduce(scaled.map(Math.round)) : signed(scaled);
  }
  const first = clean.slice(0, lead).find((v) => Math.abs(v) > 1e-3 * top)!;
  return signed(clean.map((v) => v / first));
}

/** Bộ số cùng phương gọn nhất (nguyên tố cùng nhau khi được, thành phần đầu dương). */
export const neatVector = (v: Vec3): Vec3 => tidy(v, 3) as unknown as Vec3;

/** Ax + By + Cz + D = 0. */
export function planeText(abcd: readonly [number, number, number, number]): Written {
  const [a, b, c, d] = tidy(abcd, 3) as [number, number, number, number];
  return written((digits) => {
    const l = joined([[a, 'x'], [b, 'y'], [c, 'z'], [d, '']], digits);
    return { s: `${l.s} = 0`, exact: l.exact };
  });
}

/** Độ rối của toạ độ một điểm: càng nhỏ càng gọn (đúng, không căn, mẫu nhỏ, số nhỏ, nhiều số 0). */
function weight(p: Vec3): number[] {
  const parts = p.map((v) => (Math.abs(v) <= EPS ? { k: 0, m: 1, q: 1 } : shape(v)));
  return [
    parts.filter((s) => !s).length,
    parts.filter((s) => s && s.m !== 1).length,
    Math.max(...parts.map((s) => s?.q ?? 1)),
    parts.reduce((sum, s) => sum + (s?.q ?? 1), 0),
    p.reduce((sum, v) => sum + Math.abs(v), 0),
    p.filter((v) => Math.abs(v) > EPS).length,
    p.filter((v) => v < -EPS).length,
  ];
}
const lighter = (a: number[], b: number[]) => {
  const i = a.findIndex((v, k) => Math.abs(v - b[k]!) > 1e-7);
  return i >= 0 && a[i]! < b[i]!;
};

/**
 * Một đường thẳng, một cách viết (đường được DỰNG ra): điểm đi qua là điểm gọn nhất trong các giao với x, y, z = 0, ±1…
 * và chân đường vuông góc từ gốc. Chỉ phụ thuộc đường, không phụ thuộc đầu đoạn vẽ đưa vào.
 */
export function neatLine(at: Vec3, dir: Vec3): { at: Vec3; dir: Vec3 } {
  // danh sách vật vẽ lại liên tục: nhớ kết quả gần đây
  const key = `${at}|${dir}`;
  const known = neat.get(key);
  if (known) return known;
  if (neat.size > 200) neat.clear();
  const out = findNeat(at, dir);
  neat.set(key, out);
  return out;
}
const neat = new Map<string, { at: Vec3; dir: Vec3 }>();
function findNeat(at: Vec3, dir: Vec3): { at: Vec3; dir: Vec3 } {
  const u = tidy(dir, 3) as [number, number, number];
  const size = u[0] ** 2 + u[1] ** 2 + u[2] ** 2;
  const along = (t: number) => at.map((v, i) => {
    const x = v + u[i]! * t;
    return Math.abs(x) <= EPS * Math.max(1, Math.abs(v)) ? 0 : x;
  }) as [number, number, number];
  const base = along(-(at[0] * u[0] + at[1] * u[1] + at[2] * u[2]) / size);
  let best = base;
  let cost = weight(base);
  // điểm có toạ độ nguyên (nếu có) lặp lại theo chu kỳ không quá thành phần lớn nhất của vectơ
  const reach = Math.min(200, Math.max(24, ...u.map((v) => Math.ceil(Math.abs(v)))));
  for (const i of [2, 1, 0]) {
    if (!u[i]) continue;
    for (let k = 0; k <= reach; k++) {
      for (const v of k ? [k, -k] : [0]) {
        const p = along((v - at[i]!) / u[i]!);
        p[i] = v;
        const c = weight(p);
        if (lighter(c, cost)) [best, cost] = [p, c];
      }
    }
  }
  return { at: best, dir: u };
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
