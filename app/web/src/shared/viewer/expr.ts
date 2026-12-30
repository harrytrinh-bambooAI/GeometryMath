/**
 * Đọc biểu thức học sinh gõ thành đa thức của x, y, z, t (bậc ≤ 2). Phân tích đệ quy, KHÔNG dùng `eval`; chuỗi dài và
 * lồng sâu bị chặn. Nhận dấu trừ kiểu chữ, dấu phẩy thập phân, phân số, √, ², ^2, nhân ngầm ("2√3x").
 * Vị trí lỗi `at` là chỉ số trong chuỗi gốc.
 */
export type ParseWhy =
  | 'empty' | 'syntax' | 'unclosed' | 'too-long' | 'too-deep' | 'too-big' | 'degree' | 'divide' | 'root' | 'variable'
  | 'coords' | 'too-far' | 'axis-on-eye' | 'no-equals'
  | 'not-plane' | 'zero-normal' | 'not-line' | 'zero-direction' | 'not-sphere' | 'bad-radius';

export type Parsed<T> = { ok: true; v: T } | { ok: false; why: ParseWhy; at: number; value?: number };

export const EXPR_HINT: Record<ParseWhy, string> = {
  empty: 'Em chưa nhập gì.',
  syntax: 'Chỗ này chưa đọc được, em kiểm lại kí hiệu.',
  unclosed: 'Thiếu dấu đóng ngoặc.',
  'too-long': 'Chuỗi dài quá, em viết gọn lại.',
  'too-deep': 'Lồng nhiều ngoặc quá, em viết gọn lại.',
  'too-big': 'Số lớn quá.',
  degree: 'Phương trình ở đây chỉ có bậc một hoặc bậc hai.',
  divide: 'Không chia được cho 0 hoặc cho biểu thức chứa chữ.',
  root: 'Chỉ lấy căn của số không âm.',
  variable: 'Ô này chỉ nhận số, không có chữ.',
  coords: 'Cần đủ ba toạ độ, cách nhau bằng dấu chấm phẩy, ví dụ (1; 2; 3).',
  'too-far': 'Toạ độ lớn quá, em nhập trong khoảng −100 000 đến 100 000.',
  'axis-on-eye': 'Trục này đang hướng thẳng vào mắt, em xoay hình rồi kéo.',
  'no-equals': 'Phương trình cần có dấu bằng.',
  'not-plane': 'Đây không phải phương trình mặt phẳng.',
  'zero-normal': 'Vectơ pháp tuyến phải khác 0.',
  'not-line': 'Đây không phải phương trình đường thẳng dạng tham số hoặc chính tắc.',
  'zero-direction': 'Vectơ chỉ phương phải khác 0.',
  'not-sphere': 'Đây không phải phương trình mặt cầu.',
  'bad-radius': 'Phương trình này không phải mặt cầu vì R² không dương.',
};

const MAX_LENGTH = 400;
const MAX_DEPTH = 32;
/** Số gõ vào không quá 1e9; kết quả trung gian (chia cho số rất nhỏ) được rộng hơn. */
const MAX_VALUE = 1e9;
const MAX_RESULT = 1e16;

/** Khoá là các biến đã sắp ('' là hằng số, 'x', 'xx', 'xy'…). */
export type Poly = Map<string, number>;

class Bad extends Error {
  why: ParseWhy;
  at: number;
  constructor(why: ParseWhy, at: number) {
    super(why);
    this.why = why;
    this.at = at;
  }
}

interface Token {
  k: string;
  v: number;
  at: number;
}
function lex(text: string): Token[] {
  const out: Token[] = [];
  for (let i = 0; i < text.length; ) {
    const c = text[i]!;
    const num = /^\d+(?:[.,]\d+)?/.exec(text.slice(i))?.[0];
    if (num) {
      out.push({ k: 'num', v: Number(num.replace(',', '.')), at: i });
      i += num.length;
      continue;
    }
    if (!/\s/.test(c)) {
      const k = '−–—'.includes(c) ? '-' : '·×⋅∙'.includes(c) ? '*' : c;
      if (!'+-*/^()√²³xyzt'.includes(k)) throw new Bad('syntax', i);
      out.push({ k, v: 0, at: i });
    }
    i++;
  }
  return out;
}

const constant = (v: number): Poly => new Map([['', v]]);
const isConstant = (p: Poly) => [...p].every(([k, v]) => k === '' || v === 0);
function sum(a: Poly, b: Poly, sign: number): Poly {
  const out = new Map(a);
  for (const [k, v] of b) out.set(k, (out.get(k) ?? 0) + sign * v);
  return out;
}
function product(a: Poly, b: Poly, at: number): Poly {
  const out: Poly = new Map();
  for (const [i, x] of a) {
    for (const [j, y] of b) {
      if (x === 0 || y === 0) continue;
      const key = [...i, ...j].sort().join('');
      if (key.length > 2) throw new Bad('degree', at);
      out.set(key, (out.get(key) ?? 0) + x * y);
    }
  }
  return out;
}

function evaluate(text: string): Poly {
  if (text.length > MAX_LENGTH) throw new Bad('too-long', MAX_LENGTH);
  const tokens = lex(text);
  if (!tokens.length) throw new Bad('empty', text.length);
  let i = 0;
  let depth = 0;
  const peek = () => tokens[i]?.k;
  const here = () => tokens[i]?.at ?? text.length;
  const checked = (p: Poly, at: number): Poly => {
    for (const v of p.values()) if (!(Math.abs(v) <= MAX_RESULT)) throw new Bad('too-big', at);
    return p;
  };
  const nested = <T>(f: () => T): T => {
    if (++depth > MAX_DEPTH) throw new Bad('too-deep', here());
    const v = f();
    depth--;
    return v;
  };
  const expression = (): Poly => {
    let out = term();
    while (peek() === '+' || peek() === '-') {
      const sign = tokens[i++]!.k === '-' ? -1 : 1;
      out = checked(sum(out, term(), sign), here());
    }
    return out;
  };
  const term = (): Poly => {
    let out = signed();
    for (;;) {
      const k = peek();
      const at = here();
      if (k === '*') {
        i++;
        out = product(out, signed(), at);
      } else if (k === '/') {
        i++;
        const d = signed();
        const v = d.get('') ?? 0;
        if (!isConstant(d) || v === 0) throw new Bad('divide', at);
        out = product(out, constant(1 / v), at);
      } else if (k === '(' || k === '√' || (k && 'xyzt'.includes(k))) out = product(out, power(), at);
      else return out;
      out = checked(out, at);
    }
  };
  const signed = (): Poly => {
    if (peek() !== '-' && peek() !== '+') return power();
    const at = here();
    const sign = tokens[i++]!.k === '-' ? -1 : 1;
    return nested(() => product(constant(sign), signed(), at));
  };
  const power = (): Poly => {
    let out = atom();
    for (;;) {
      const at = here();
      let n: number;
      if (peek() === '²' || peek() === '³') n = tokens[i++]!.k === '²' ? 2 : 3;
      else if (peek() === '^') {
        i++;
        if (peek() !== 'num') throw new Bad('syntax', here());
        n = tokens[i++]!.v;
        if (n !== 1 && n !== 2) throw new Bad('degree', at);
      } else return out;
      if (n === 3) throw new Bad('degree', at);
      if (n === 2) out = checked(product(out, out, at), at);
    }
  };
  const atom = (): Poly => {
    const t = tokens[i];
    if (!t) throw new Bad('syntax', text.length);
    i++;
    if (t.k === 'num') {
      if (!(t.v <= MAX_VALUE)) throw new Bad('too-big', t.at);
      return constant(t.v);
    }
    if ('xyzt'.includes(t.k)) return new Map([[t.k, 1]]);
    if (t.k === '(') {
      const inner = nested(expression);
      if (peek() !== ')') throw tokens[i] ? new Bad('syntax', here()) : new Bad('unclosed', t.at);
      i++;
      return inner;
    }
    if (t.k === '√') {
      const of = nested(atom);
      const v = of.get('') ?? 0;
      if (!isConstant(of) || v < 0) throw new Bad('root', t.at);
      return constant(Math.sqrt(v));
    }
    throw new Bad('syntax', t.at);
  };
  const out = expression();
  if (i < tokens.length) throw new Bad('syntax', here());
  return out;
}

/** Đọc một biểu thức (không có dấu bằng). `offset`: vị trí của `text` trong chuỗi gốc. */
export function parsePoly(text: string, offset = 0): Parsed<Poly> {
  try {
    return { ok: true, v: evaluate(text) };
  } catch (e) {
    if (e instanceof Bad) return { ok: false, why: e.why, at: offset + e.at };
    throw e;
  }
}

export interface Part {
  text: string;
  at: number;
}
/** Tách ở các dấu trong `seps` nằm ngoài ngoặc; dấu phẩy giữa hai chữ số là dấu thập phân, không tách. */
export function splitTop(text: string, seps: string, offset = 0): Part[] {
  const out: Part[] = [];
  let depth = 0;
  let from = 0;
  for (let i = 0; i <= text.length; i++) {
    const c = text[i];
    if (c === '(') depth++;
    else if (c === ')') depth--;
    const decimal = c === ',' && /\d/.test(text[i - 1] ?? '') && /\d/.test(text[i + 1] ?? '');
    if (i === text.length || (depth === 0 && seps.includes(c!) && !decimal)) {
      out.push({ text: text.slice(from, i), at: offset + from });
      from = i + 1;
    }
  }
  return out;
}
