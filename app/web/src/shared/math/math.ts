/**
 * T-261128-74 · Tách chuỗi có toán LaTeX thành đoạn chữ / đoạn toán (không phụ thuộc trình duyệt, chạy được bằng
 * node --test). Dùng chung cho MỌI màn qua <MathText> (shared/math/MathText.tsx).
 * - Dấu toán: `$...$`, `$$...$$` (khối), `\(...\)`, `\[...\]` (khối). `\$` là dấu đô la thường.
 * - Chuỗi KHÔNG có dấu toán nhưng là biểu thức trần (phương án "\dfrac{a^{3}}{3}", "\approx 50{,}77^\circ") thì cả
 *   chuỗi là toán (looksLikeBareLatex).
 * - Đoạn chữ còn sót lệnh LaTeX (dữ liệu viết thiếu dấu $) được đổi sang ký hiệu Unicode (latexToPlain), để màn hình
 *   không bao giờ hiện `\perp`, `\dfrac`... thô.
 */
export type MathSegment = { kind: 'text'; value: string } | { kind: 'math'; value: string; display: boolean };

const MARKER = /\\[a-zA-Z]+|\^|_\{|\{,\}/;

/** Chuỗi có dấu hiệu toán LaTeX (có dấu $ hoặc lệnh / mũ / chỉ số). */
export function hasMath(text: string): boolean {
  return text.includes('$') || text.includes('\\(') || text.includes('\\[') || MARKER.test(text);
}

/** Biểu thức trần: có dấu hiệu LaTeX và không có từ chữ thường dài ≥ 3 (sau khi bỏ lệnh) — tức không phải câu văn. */
export function looksLikeBareLatex(text: string): boolean {
  const t = text.trim();
  if (!t || t.length > 200 || !MARKER.test(t)) return false;
  const rest = t.replace(/\\[a-zA-Z]+/g, ' ');
  return !/\p{Ll}{3,}/u.test(rest);
}

/**
 * Đề / tiêu đề bị máy chủ cắt ngang giữa công thức (tiêu đề 60 / 80 ký tự, thẻ đề 600) còn một `$` không đóng, làm cả
 * cụm hiện LaTeX thô: bỏ công thức dở, thay bằng "…". `$` đứng trước khoảng trắng là chữ thường.
 */
function trimCutMath(text: string): string {
  const cut = text.endsWith('…');
  let open = -1;
  let closer = '';
  for (let i = 0; i < text.length; i++) {
    if (open < 0) {
      if (text[i] === '$') [open, closer] = [i, text[i + 1] === '$' ? '$$' : '$'];
      else if (text.startsWith('\\(', i)) [open, closer] = [i, '\\)'];
      else if (text.startsWith('\\[', i)) [open, closer] = [i, '\\]'];
      else if (text[i] === '\\') i++;
      if (open >= 0) i += closer.length - 1;
    } else if (text.startsWith(closer, i)) {
      i += closer.length - 1;
      open = -1;
    } else if (text[i] === '\\') i++;
  }
  if (open < 0) return text;
  const tail = text.slice(open + closer.length);
  if (/^\s/.test(tail) || (!cut && !/^[^$]*(\\[a-zA-Z]|[\^_{=])/.test(tail))) return text;
  return `${text.slice(0, open).trimEnd()} …`;
}

export function splitMath(input: string | null | undefined): MathSegment[] {
  const text = trimCutMath(input ?? '');
  if (!text) return [];
  const out: MathSegment[] = [];
  let buf = '';
  let i = 0;
  const pushText = () => {
    if (buf) out.push({ kind: 'text', value: buf });
    buf = '';
  };
  const close = (from: number, end: string): number => {
    let j = from;
    while (j < text.length) {
      if (text[j] === '\\' && end !== '\\)' && end !== '\\]' && text[j + 1] === '$') {
        j += 2;
        continue;
      }
      if (text.startsWith(end, j)) return j;
      j++;
    }
    return -1;
  };
  while (i < text.length) {
    const c = text[i];
    if (c === '\\' && text[i + 1] === '$') {
      buf += '$';
      i += 2;
      continue;
    }
    let open = '';
    let end = '';
    let display = false;
    if (text.startsWith('$$', i)) [open, end, display] = ['$$', '$$', true];
    else if (c === '$') [open, end] = ['$', '$'];
    else if (text.startsWith('\\(', i)) [open, end] = ['\\(', '\\)'];
    else if (text.startsWith('\\[', i)) [open, end, display] = ['\\[', '\\]', true];
    if (open) {
      const j = close(i + open.length, end);
      const body = j < 0 ? '' : text.slice(i + open.length, j);
      if (j >= 0 && body.trim()) {
        pushText();
        out.push({ kind: 'math', value: body.trim(), display });
        i = j + end.length;
        continue;
      }
    }
    buf += c;
    i++;
  }
  pushText();
  const only = out.length === 1 ? out[0] : undefined;
  if (only && only.kind === 'text' && looksLikeBareLatex(only.value)) {
    return [{ kind: 'math', value: only.value.trim(), display: false }];
  }
  return out;
}

const SYMBOLS: Record<string, string> = {
  perp: '⊥', parallel: '∥', approx: '≈', circ: '°', cdot: '·', times: '×', div: '÷', le: '≤', leq: '≤', ge: '≥',
  geq: '≥', ne: '≠', neq: '≠', pm: '±', infty: '∞', in: '∈', notin: '∉', subset: '⊂', subseteq: '⊆', supset: '⊃',
  cap: '∩', cup: '∪', angle: '∠', widehat: '', hat: '', triangle: '△', Delta: 'Δ', alpha: 'α', beta: 'β',
  gamma: 'γ', varphi: 'φ', phi: 'φ', pi: 'π', theta: 'θ', Rightarrow: '⇒', Leftrightarrow: '⇔', rightarrow: '→',
  to: '→', equiv: '≡', sim: '∼', cong: '≅', quad: ' ', qquad: '  ', left: '', right: '', displaystyle: '',
  vec: '', overrightarrow: '', overline: '', mathrm: '', text: '', textbf: '', mathbb: '', ldots: '…', dots: '…',
};

/** Đổi LaTeX sang chữ Unicode (dùng cho <option>, title, aria-label và đoạn chữ còn sót lệnh). */
export function latexToPlain(input: string | null | undefined): string {
  let s = trimCutMath(input ?? '');
  if (!hasMath(s)) return s;
  s = s.replace(/\\\$/g, '\uE000').replace(/\$\$?|\\\(|\\\)|\\\[|\\\]/g, '').replace(/\uE000/g, '$');
  for (let k = 0; k < 4; k++) {
    s = s
      .replace(/\\[dt]?frac\s*\{([^{}]*)\}\s*\{([^{}]*)\}/g, (_m, a: string, b: string) => `${wrap(a)}/${wrap(b)}`)
      .replace(/\\sqrt\s*\[([^\]]*)\]\s*\{([^{}]*)\}/g, (_m, n: string, a: string) => `${n}√${wrap(a)}`)
      .replace(/\\sqrt\s*\{([^{}]*)\}/g, (_m, a: string) => `√${wrap(a)}`);
  }
  s = s
    .replace(/\{,\}/g, ',')
    .replace(/\^\s*\{?\\circ\}?/g, '°')
    .replace(/\^\s*\{([^{}]*)\}/g, (_m, a: string) => sup(a))
    .replace(/\^(\w)/g, (_m, a: string) => sup(a))
    .replace(/_\{([^{}]*)\}/g, '$1')
    .replace(/\\([a-zA-Z]+)\s?/g, (m, name: string) => SYMBOLS[name] ?? m.replace('\\', ''))
    .replace(/\\([,;:! ])/g, ' ')
    .replace(/[{}]/g, '');
  return s;
}

function wrap(a: string): string {
  const t = a.trim();
  return /^[\w√]+$/u.test(t) ? t : `(${t})`;
}

const SUP: Record<string, string> = {
  '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹', '+': '⁺',
  '-': '⁻', n: 'ⁿ',
};
function sup(a: string): string {
  const t = a.trim();
  return [...t].every((ch) => ch in SUP) ? [...t].map((ch) => SUP[ch]).join('') : `^(${t})`;
}

const SUPS = '⁰¹²³⁴⁵⁶⁷⁸⁹';
const MATH_SPAN = /(\$\$[\s\S]*?\$\$|\$[^$]*\$|\\\([\s\S]*?\\\)|\\\[[\s\S]*?\\\])/;

/** Một đoạn công thức chữ trần đã đọc được: `tex` để sắp chữ, `need` = đáng sắp chữ, `end` = vị trí sau đoạn. */
type Plain = { tex: string; need: boolean; end: number; fraction?: [string, string] };

const NUMBER = /\d+(?:,\d+)?/y;
/** Trọn một từ (kèm dấu phẩy trên), để không cắt "Do", "Vậy" thành tên điểm. */
const WORD = /(?:\p{L}['′]*)+/uy;
/** Từ được coi là toán: tên điểm in hoa (A′B′C′), một biến thường, hàm lượng giác, hệ trục. */
const MATH_WORD = /^(?:(?:[A-Z]['′]*)+|[a-z]|sin|cos|tan|cot|arctan|Oxyz?)$/;
const SUBSCRIPT = /_\{?([A-Za-z0-9]+)\}?| (?=[A-Z]{3,4}(?![\p{L}\p{N}]))([A-Z]+)/uy;
const UNIT = /^(?:mm|cm|dm|km|m)$/;
const RELATION = /^ ?([=≈≠≤≥<>⊥∥∩⊂∈⇒+−-]) ?/;
const RELATION_TEX: Record<string, string> = {
  '≈': '\\approx', '≠': '\\ne', '≤': '\\le', '≥': '\\ge', '⊥': '\\perp', '∥': '\\parallel', '∩': '\\cap',
  '⊂': '\\subset', '∈': '\\in', '⇒': '\\Rightarrow',
};
/** Đang sắp chữ thân lời giải (typesetSolution): mọi gạch chia là phân số, cả đẳng thức là một công thức. */
let prose = false;
const SUPERSCRIPT = new RegExp(`[${SUPS}]+`, 'y');

function match(re: RegExp, s: string, at: number): string | null {
  re.lastIndex = at;
  return re.exec(s)?.[0] ?? null;
}

/** Từ toán tại `at`: tên điểm / biến (kèm chỉ số), "S(ABCD)", "d(A, (SBD))", "cos SAO". */
function name(s: string, at: number): { tex: string; end: number } | null {
  const word = match(WORD, s, at);
  if (!word || !MATH_WORD.test(word) || (UNIT.test(word) && /\d $/.test(s.slice(0, at)))) return null;
  let tex = word.replace(/′/g, "'");
  let end = at + word.length;
  if (/^(sin|cos|tan|cot|arctan)$/.test(word)) {
    const arg = factor(s, s[end] === ' ' ? end + 1 : end);
    return arg ? { tex: `\\${word} ${arg.tex}`, end: arg.end } : null;
  }
  if (!/^[A-Z]/.test(word)) return { tex, end };
  // "S.ABCD", "ABC.A′B′C′"
  const rest = /^\.((?:[A-Z]['′]*){2,})(?!\p{L})/u.exec(s.slice(end));
  if (rest) [tex, end] = [`${tex}.${rest[1]!.replace(/′/g, "'")}`, end + rest[0].length];
  SUBSCRIPT.lastIndex = end;
  const low = SUBSCRIPT.exec(s);
  if (low && (low[1] || /^[SV]$/.test(word))) [tex, end] = [`${tex}_{${low[1] ?? low[2]}}`, end + low[0].length];
  if (/^[SVd]$/.test(word) && s[end] === '(') {
    const args: string[] = [];
    for (let i = end + 1; ; ) {
      const q = quotient(s, i);
      if (!q) break;
      args.push(q.tex);
      if (s[q.end] === ')') return { tex: `${tex}(${args.join(', ')})`, end: q.end + 1 };
      if (!s.startsWith(', ', q.end)) break;
      i = q.end + 2;
    }
  }
  return { tex, end };
}

/** Thừa số: số, cụm chữ Latin, π, căn, (tổng); kèm số mũ / dấu độ. */
function factor(s: string, at: number): Plain | null {
  let tex: string;
  let need = false;
  let end: number;
  let fraction: Plain['fraction'];
  const num = match(NUMBER, s, at);
  const word = num ? null : name(s, at);
  if (num) {
    [tex, end] = [num.replace(',', '{,}'), at + num.length];
    // hệ số phân số trong tích ("1/3 · S", "2a·1/2")
    const den = /^\/(\d+)(?![\d\p{L}√π⁰¹²³⁴⁵⁶⁷⁸⁹])/u.exec(s.slice(end));
    if (den && (/· ?$/.test(s.slice(0, at)) || /^ ?·/.test(s.slice(end + den[0].length))))
      [tex, need, end] = [`\\dfrac{${tex}}{${den[1]}}`, true, end + den[0].length];
  } else if (word) [tex, end, need] = [word.tex, word.end, word.tex.includes('_{')];
  else if (s[at] === 'π') [tex, end] = ['\\pi ', at + 1];
  else if (s[at] === '√') {
    const radicand = s[at + 1] === '(' ? group(s, at + 1) : null;
    const single = match(NUMBER, s, at + 1) ?? /^[a-zA-Z](?![a-zA-Z])/.exec(s.slice(at + 1))?.[0];
    if (radicand) [tex, end] = [`\\sqrt{${radicand.tex}}`, radicand.end];
    else if (single) [tex, end] = [`\\sqrt{${single}}`, at + 1 + single.length];
    else return null;
    need = true;
  } else if (s[at] === '(') {
    const inner = group(s, at);
    if (!inner) return null;
    [need, end, fraction] = [inner.need, inner.end, inner.fraction];
    tex = inner.fraction ? `\\left(${inner.tex}\\right)` : `(${inner.tex})`;
  } else return null;
  const sup = match(SUPERSCRIPT, s, end);
  if (sup) {
    tex += `^{${[...sup].map((c) => SUPS.indexOf(c)).join('')}}`;
    [need, end, fraction] = [true, end + sup.length, undefined];
  }
  if (s[end] === '°') [tex, end, fraction] = [`${tex}^{\\circ}`, end + 1, undefined];
  return { tex, need, end, fraction };
}

/** Tích: thừa số viết liền hoặc nối bằng "·". `parts` để bỏ ngoặc thừa khi cả tử / mẫu là một (…). */
function term(s: string, at: number): (Plain & { bare: string }) | null {
  const first = factor(s, at);
  if (!first) return null;
  let { tex, need, end } = first;
  let count = 1;
  for (;;) {
    const dot = /^ ?· ?/.exec(s.slice(end, end + 3))?.[0];
    const next = factor(s, end + (dot?.length ?? 0));
    if (!next) break;
    tex += `${dot ? ' \\cdot ' : ''}${next.tex}`;
    [need, end] = [need || next.need, next.end];
    count++;
  }
  // (…) đứng một mình làm tử / mẫu của phân số thì không cần ngoặc nữa
  const bare = count === 1 && s[at] === '(' && s[end - 1] === ')' ? tex.replace(/^(\\left)?\(([\s\S]*?)(\\right)?\)$/, '$2') : tex;
  return { tex, bare, need, end };
}

/** "tích" hoặc "tích / tích". Gạch liền thì mẫu phải đơn giản (một số, căn hoặc chữ), tránh đoán sai "4/3πa³". */
function quotient(s: string, at: number): Plain | null {
  const top = term(s, at);
  if (!top) return null;
  const slash = /^ ?\/ ?/.exec(s.slice(top.end, top.end + 3))?.[0];
  if (!slash) return top;
  const from = top.end + slash.length;
  const bottom = term(s, from);
  if (!bottom || /[\p{L}\p{N}√/]/u.test(s[bottom.end] ?? '')) return top;
  const den = s.slice(from, bottom.end);
  if (!prose && slash === '/' && !/^(\d+(√(\d+|[a-zA-Z]|\([^()]*\)))?|√(\d+|[a-zA-Z]|\([^()]*\))|[a-zA-Z][⁰¹²³⁴⁵⁶⁷⁸⁹]*|\(.*\))$/.test(den)) return top;
  // Không có căn / mũ: chỉ coi là phân số khi tử là biến hoặc đoạn thẳng và mẫu là số ("a / 2", "SM / 2"); "SB/SC", "1/2" giữ.
  const simple = /^(\d*[a-z]|[A-Z]{2})(·(\d*[a-z]|[A-Z]{2}))*$/.test(s.slice(at, top.end)) && /^\d+$/.test(den);
  // "3 / 2" (hai số, gạch có khoảng trắng) cũng là phân số; trong lời giải thì mọi gạch chia đều là phân số
  const numbers = slash !== '/' && /^\d+(,\d+)?$/.test(s.slice(at, top.end)) && /^\d+(,\d+)?$/.test(den);
  const need = prose || top.need || bottom.need || simple || numbers;
  const tex = `\\dfrac{${top.bare}}{${bottom.bare}}`;
  return { tex, need, end: bottom.end, fraction: [top.bare, bottom.bare] };
}

/** "( a + b − c )" bắt đầu tại `at`; trả nội dung không kèm ngoặc, `end` sau dấu đóng. */
function group(s: string, at: number): Plain | null {
  let i = at + 1;
  let tex = '';
  let need = false;
  let fraction: Plain['fraction'];
  for (let n = 0; ; n++) {
    const q = quotient(s, i);
    if (!q) return null;
    tex += q.tex;
    need ||= q.need;
    fraction = n === 0 ? q.fraction : (fraction ?? q.fraction);
    i = q.end;
    const op = /^ ?[+−-] ?/.exec(s.slice(i, i + 3))?.[0];
    if (!op) break;
    tex += ` ${op.trim()} `;
    i += op.length;
  }
  return s[i] === ')' ? { tex, need, end: i + 1, fraction } : null;
}

/** "a = b = c", "SO ⊥ (ABCD)": một chuỗi quan hệ thành một công thức. */
function chain(s: string, at: number): Plain | null {
  const first = quotient(s, at);
  if (!first) return null;
  let { tex, need, end } = first;
  for (;;) {
    const op = RELATION.exec(s.slice(end, end + 3));
    const next = op && quotient(s, end + op[0].length);
    if (!next) break;
    tex += ` ${RELATION_TEX[op[1]!] ?? op[1]} ${next.tex}`;
    [need, end] = [true, next.end];
  }
  // tên điểm đứng một mình; "cạnh a", "cạnh 2a" (biến lẻ khác có thể là nhãn ý "a)")
  need ||= /[A-Z]/.test(tex) || (/^[\d{},]*[a-z]$/.test(tex) && /cạnh $/.test(s.slice(0, at)));
  return { tex, need, end };
}

function typesetChunk(chunk: string): string {
  let out = '';
  let copied = 0;
  for (let i = 0; i < chunk.length; i++) {
    const c = chunk[i]!;
    // không bắt đầu giữa một từ ("đa²")
    if (c !== '(' && /[\p{L}\p{N}]/u.test(chunk[i - 1] ?? '') && !(c === '√')) continue;
    const q = prose ? chain(chunk, i) : quotient(chunk, i);
    if (!q || !q.need || /[\p{L}\p{N}]/u.test(chunk[q.end] ?? '')) continue;
    out += `${chunk.slice(copied, i)}$${q.tex}$`;
    copied = q.end;
    i = q.end - 1;
  }
  return out + chunk.slice(copied);
}

/** Cả chuỗi là một đẳng thức ngắn ("SA = 3a") thì sắp chữ cả chuỗi; còn lại như `typesetPlain`. */
export function typesetEquation(input: string | null | undefined): string {
  const text = (input ?? '').trim().replace(/\.$/, '');
  const sides = text.split(' = ');
  if (sides.length > 1 && !/[a-zA-Z]{4,}|[$\\\n]/.test(text)) {
    const tex = sides.map((side) => {
      const g = group(`(${side})`, 0);
      return g && g.end === side.length + 2 ? g.tex : null;
    });
    if (tex.every((x) => x !== null)) return `$${tex.join(' = ')}$`;
  }
  return typesetPlain(input);
}

/**
 * Công thức gõ bằng ký tự Unicode, không có `$…$` ("a³√3 / 4", "√((3a)² + (a / 2)²)") -> bọc `$…$` để bộ dựng công
 * thức sắp chữ. Chỉ đụng cụm có căn, số mũ hoặc phân số "biến / số"; đoạn đã là toán hoặc còn lệnh LaTeX giữ nguyên.
 */
export function typesetPlain(input: string | null | undefined): string {
  return (input ?? '')
    .split(MATH_SPAN)
    .map((chunk, i) => (i % 2 || /[$\\]/.test(chunk) ? chunk : typesetChunk(chunk)))
    .join('');
}

/** Thân đề / lời giải chữ trần: như `typesetPlain`, thêm tên điểm, mặt phẳng và cả đẳng thức cùng một kiểu công thức. */
export function typesetSolution(input: string | null | undefined): string {
  prose = true;
  try {
    return typesetPlain(input);
  } finally {
    prose = false;
  }
}

/**
 * BUG-S1-04: KaTeX (như LaTeX) xếp các dòng `cases`, `aligned`, `array`, `matrix` sát nhau nên mẫu số dòng trên dính tử
 * số dòng dưới. Có phân số thì thêm khoảng cho mỗi lần xuống dòng chưa tự ghi khoảng.
 */
export function spaceRows(tex: string): string {
  return /\\begin\{/.test(tex) && /\\[dtc]?frac/.test(tex) ? tex.replace(/\\\\(?!\s*[[*])/g, '\\\\[0.6em]') : tex;
}
