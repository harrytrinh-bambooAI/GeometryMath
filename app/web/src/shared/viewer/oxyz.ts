/**
 * Không gian Oxyz trống (đợt 2b): đọc một dòng học sinh gõ, thêm vật vào tài liệu dựng, đọc toạ độ và phương trình,
 * vị trí tương đối, phép toán vectơ, kéo điểm. Thuần. LUẬT KHOÁ chặn ngay ở đây: `lock = 'locked'` thì không thêm,
 * không kéo, không trả phương trình, toạ độ, độ dài, vị trí tương đối, dù giao diện có gọi.
 */
import { dragAlongAxis, MAX_COORD, parseCoords, parseNumber, type Axis } from './coords.ts';
import { add as addStep, evaluate, rename, setDef, type Def, type Doc, type Id, type Val } from './doc.ts';
import { lineText, neatLine, neatVector, numberText, planeText, pointText, sphereText, type Written } from './equationText.ts';
import { parseLine, parsePlane, parseSphere } from './equation.ts';
import { EXPR_HINT, parsePoly, splitTop, type Parsed, type ParseWhy } from './expr.ts';
import { formatAngle } from './format.ts';
import { add, dist, sub, type Vec3 } from './geometry.ts';
import { position, type Obj, type Rel } from './position.ts';
import type { LockState, ViewerSolid } from './types.ts';
import { combine, crossVector, dotValue, relateVectors, vectorAngle } from './vectors.ts';

export const ORIGIN = 'b:origin';
/** "Hình của đề" rỗng: tài liệu Oxyz không có khối nào. */
export const SPACE: ViewerSolid = { points: [], edges: [], faces: [] };
export const emptySpace = (): Doc => ({ base: { k: 'empty' }, steps: [], nextId: 1 });

export const LOCKED_MESSAGE = 'Bài đang khoá lời giải nên em chưa nhập toạ độ được.';

export type Entry =
  | { kind: 'point'; name?: string; p: Vec3 }
  | { kind: 'vector'; name?: string; p: Vec3 }
  | { kind: 'arrow'; a: string; b: string }
  | { kind: 'plane'; name?: string; abcd: [number, number, number, number] }
  | { kind: 'line'; name?: string; at: Vec3; dir: Vec3 }
  | { kind: 'ball'; name?: string; center: { name?: string; p: Vec3 } | string; radius: number };

// ------------------------------------------------------------------ đọc một dòng
/** Xoá bằng dấu cách (không cắt) để vị trí lỗi vẫn đúng với chuỗi học sinh gõ. */
const blank = (text: string, re: RegExp) => text.replace(re, (m) => ' '.repeat(m.length));
const no = (why: ParseWhy, at = 0): { ok: false; why: ParseWhy; at: number } => ({ ok: false, why, at });
const far = (v: readonly number[]) => v.some((x) => Math.abs(x) > MAX_COORD);
const yes = (v: Entry): Parsed<Entry> => ({ ok: true, v });
const named = <T extends object>(name: string | undefined, rest: T) => (name ? { name, ...rest } : rest);

/** "2i − j + 3k": đổi i, j, k thành x, y, z (mỗi chữ một kí tự nên vị trí lỗi giữ nguyên). */
function parseBasis(text: string): Parsed<Vec3> {
  const xyz = text.replace(/[ijk]/g, (c) => ({ i: 'x', j: 'y', k: 'z' })[c as 'i']!);
  const p = parsePoly(xyz);
  if (!p.ok) return p;
  if ([...p.v].some(([k, v]) => v !== 0 && !['x', 'y', 'z'].includes(k))) return no('syntax', 0);
  const v: Vec3 = [p.v.get('x') ?? 0, p.v.get('y') ?? 0, p.v.get('z') ?? 0];
  return far(v) ? no('too-far') : { ok: true, v };
}

function parseBall(text: string, name: string | undefined): Parsed<Entry> {
  const m = /[,;]?\s*R\s*=/.exec(text)!;
  const head = blank(text.slice(0, m.index), /mặt\s+cầu|tâm/giu);
  const tail = m.index + m[0].length;
  const r = parseNumber(text.slice(tail), tail);
  if (!r.ok) return r;
  if (!(r.v > 0)) return no('bad-radius', tail);
  if (r.v > MAX_COORD) return no('too-far', tail);
  const ref = /^\s*([A-Z][0-9]*[′']*)\s*$/.exec(head);
  if (ref) return yes(named(name, { kind: 'ball' as const, center: ref[1]!, radius: r.v }));
  const c = parseCoords(head);
  if (!c.ok) return c;
  return yes(named(name, { kind: 'ball' as const, center: c.v, radius: r.v }));
}

function parseEquation(text: string, name: string | undefined): Parsed<Entry> {
  const parts = splitTop(text.replace(/[{}]/g, ' '), ';,\n').filter((p) => p.text.trim());
  if ((parts.length === 3 && /t/.test(text)) || (text.match(/=/g)?.length ?? 0) > 1) {
    const l = parseLine(text);
    if (!l.ok) return l;
    return far(l.v.at) || far(l.v.dir) ? no('too-far') : yes(named(name, { kind: 'line' as const, ...l.v }));
  }
  if (/[²^]/.test(text)) {
    const s = parseSphere(text);
    if (!s.ok) return s;
    if (far(s.v.center) || s.v.radius > MAX_COORD) return no('too-far');
    return yes(named(name, { kind: 'ball' as const, center: { p: s.v.center }, radius: s.v.radius }));
  }
  const p = parsePlane(text);
  if (!p.ok) return p;
  if (Math.abs(p.v.plane.d) > MAX_COORD) return no('too-far');
  return yes(named(name, { kind: 'plane' as const, abcd: p.v.abcd }));
}

export function parseEntry(input: string): Parsed<Entry> {
  if (!input.trim()) return no('empty', 0);
  if (input.length > 400) return no('too-long', 400);
  const mark = /→|\u20d7|vectơ|vecto|véc\s*tơ/iu;
  const arrow = mark.test(input);
  let text = blank(input, new RegExp(mark, 'giu'));
  let name: string | undefined;
  const prefix = /^\s*(?:\(\s*([A-ZΔ][0-9]*[′']*)\s*\)|([A-Za-zΔ][0-9]*[′']*))\s*:/u.exec(text);
  if (prefix) {
    name = prefix[1] ?? prefix[2];
    text = blank(text, /^[^:]*:/);
  }
  const pair = /^\s*([A-Z][0-9]?[′']*)\s*([A-Z][0-9]?[′']*)\s*$/.exec(text);
  if (pair) return yes({ kind: 'arrow', a: pair[1]!, b: pair[2]! });
  if (/R\s*=/.test(text)) return parseBall(text, name);
  if (/[ijk]/.test(text) && !/[xyzt]/.test(text) && !/[;(]\s*-?\d+\s*;/.test(text)) {
    const head = /^\s*([a-z][0-9]*[′']*)\s*=/.exec(text);
    const basis = parseBasis(head ? blank(text, /^[^=]*=/) : text);
    if (!basis.ok) return basis;
    return yes(named(head?.[1] ?? name, { kind: 'vector' as const, p: basis.v }));
  }
  if (/[xyz]/.test(text) && text.includes('=')) return parseEquation(text, name);
  const c = parseCoords(text);
  if (!c.ok) return c;
  const own = c.v.name ?? name;
  return yes(named(own, { kind: arrow || (own && /^[a-z]/.test(own)) ? ('vector' as const) : ('point' as const), p: c.v.p }));
}

// ------------------------------------------------------------------ vật trong tài liệu
export type Kind = 'point' | 'vector' | 'line' | 'plane' | 'sphere' | 'circle';
export interface Item {
  id: Id;
  /** Tên trong tài liệu. */
  name: string;
  /** Tên hiện cho học sinh: mặt phẳng, mặt cầu có ngoặc. */
  label: string;
  kind: Kind;
  hidden: boolean;
  val: Val | null;
  def: Def;
}
export function kindOf(def: Def): Kind | null {
  switch (def.t) {
    case 'xyz':
      return 'point';
    case 'vec':
    case 'vecXyz':
    case 'vecOp':
      return 'vector';
    case 'lineEq':
    case 'line2':
    case 'seg':
    case 'lineThrough':
    case 'meetPP':
    case 'lineCross':
      return 'line';
    case 'planeEq':
    case 'by3':
    case 'planeThrough':
    case 'bisector':
    case 'tangentPlane':
    case 'planeLL':
    case 'planeLP':
      return 'plane';
    case 'circleCut':
      return 'circle';
    case 'sphere':
    case 'sphereOf':
      return 'sphere';
    case 'centroid':
    case 'foot':
    case 'mirror':
    case 'meetLP':
    case 'meetLL':
    case 'meetLS':
    case 'commonPerp':
    case 'centerOf':
      return 'point';
    default:
      return null;
  }
}
export function items(doc: Doc): Item[] {
  const out = evaluate(doc, SPACE);
  return doc.steps.flatMap((s): Item[] => {
    const kind = kindOf(s.def);
    if (!kind) return [];
    const r = out.get(s.id);
    const name = s.name ?? s.id;
    const label = kind === 'plane' || kind === 'sphere' || kind === 'circle' ? `(${name})` : name;
    return [{ id: s.id, name: label, label, kind, hidden: !!s.hiddenByUser, val: r?.ok ? r.v : null, def: s.def }];
  });
}

const POINT_NAMES = ['M', 'N', 'P', 'Q', 'E', 'F', 'G', 'H', 'K'];
const NAMES: Record<Kind, string[]> = { point: POINT_NAMES, vector: ['u', 'v', 'w', 'a', 'b', 'c'], line: ['d', 'Δ'], plane: ['P', 'Q', 'R'], sphere: ['S'], circle: ['C'] };
const used = (doc: Doc, kind: Kind) => new Set([...(kind === 'point' ? ['O'] : []), ...doc.steps.flatMap((s) => (s.name && kindOf(s.def) === kind ? [s.name] : []))]);
export function freeName(doc: Doc, kind: Kind, wanted = NAMES[kind]): string {
  const taken = used(doc, kind);
  const free = wanted.find((n) => !taken.has(n));
  if (free) return free;
  for (let k = 1; ; k++) if (!taken.has(`${wanted[0]}${k}`)) return `${wanted[0]}${k}`;
}

// ------------------------------------------------------------------ thêm vật
export type Sent = { ok: true; doc: Doc; select: Id } | { ok: false; message: string; at: number };
const refuse = (message: string, at = 0): Sent => ({ ok: false, message, at });

function pointId(doc: Doc, name: string): Id | null {
  if (name === 'O') return ORIGIN;
  return doc.steps.find((s) => s.name === name && kindOf(s.def) === 'point')?.id ?? null;
}
const samePos = (a: Vec3, b: Vec3) => dist(a, b) <= 1e-9 * Math.max(1, ...a.map(Math.abs));

function push(doc: Doc, def: Def, kind: Kind, name: string | undefined, group?: number): Sent {
  if (name && used(doc, kind).has(name)) return refuse(`Tên ${name} đã có, em đặt tên khác.`);
  const r = addStep(doc, def, name ?? freeName(doc, kind), group);
  return { ok: true, doc: r.doc, select: r.id };
}

export function submit(doc: Doc, input: string, lock: LockState): Sent {
  if (lock !== 'open') return refuse(LOCKED_MESSAGE);
  const parsed = parseEntry(input);
  if (!parsed.ok) return refuse(EXPR_HINT[parsed.why], parsed.at);
  const e = parsed.v;
  switch (e.kind) {
    case 'point':
      return push(doc, { t: 'xyz', at: e.p }, 'point', e.name);
    case 'vector':
      return push(doc, { t: 'vecXyz', v: e.p }, 'vector', e.name);
    case 'arrow': {
      const a = pointId(doc, e.a);
      const b = pointId(doc, e.b);
      if (!a || !b) return refuse(`Chưa có điểm ${a ? e.b : e.a}. Em nhập điểm đó trước.`, Math.max(0, input.indexOf(a ? e.b : e.a)));
      return push(doc, { t: 'vec', a, b }, 'vector', `${e.a}${e.b}`);
    }
    case 'plane':
      return push(doc, { t: 'planeEq', abcd: e.abcd }, 'plane', e.name);
    case 'line':
      return push(doc, { t: 'lineEq', at: e.at, dir: e.dir }, 'line', e.name);
    case 'ball': {
      if (e.name && used(doc, 'sphere').has(e.name)) return refuse(`Tên ${e.name} đã có, em đặt tên khác.`);
      const by = { r: e.radius };
      if (typeof e.center === 'string') {
        const c = pointId(doc, e.center);
        if (!c) return refuse(`Chưa có điểm ${e.center}. Em nhập điểm đó trước.`, Math.max(0, input.indexOf(e.center)));
        return push(doc, { t: 'sphere', c, by }, 'sphere', e.name);
      }
      const { name, p } = e.center;
      const there = items(doc).find((i) => i.kind === 'point' && i.val?.kind === 'point' && samePos(i.val.pos, p) && (!name || i.name === name));
      if (there) return push(doc, { t: 'sphere', c: there.id, by }, 'sphere', e.name);
      // tâm mới đi cùng nhóm với mặt cầu: xoá mặt cầu thì tâm đi theo
      const group = doc.nextId;
      const centre = push(doc, { t: 'xyz', at: p }, 'point', name ?? freeName(doc, 'point', ['T']), group);
      return centre.ok ? push(centre.doc, { t: 'sphere', c: centre.select, by }, 'sphere', e.name, group) : centre;
    }
  }
}

/** Đổi tên: điểm, mặt phẳng, mặt cầu chữ in hoa; vectơ, đường thẳng chữ thường. Trả câu báo khi không được. */
export function renameItem(doc: Doc, id: Id, name: string): Doc | string {
  const it = items(doc).find((i) => i.id === id);
  if (!it) return 'Không còn vật này.';
  const lower = it.kind === 'vector' || it.kind === 'line';
  if (!(lower ? /^[a-zΔ]\d?′?$/ : /^[A-Z]\d?′?$/).test(name)) return lower ? 'Tên là một chữ thường, ví dụ u hoặc d1.' : 'Tên là một chữ in hoa, ví dụ A hoặc P1.';
  if (used({ ...doc, steps: doc.steps.filter((s) => s.id !== id) }, it.kind).has(name)) return `Tên ${name} đã có, em đặt tên khác.`;
  return rename(doc, id, name);
}

// ------------------------------------------------------------------ đọc số của vật
/** Mặt nhập bằng phương trình giữ đúng hệ số đã gõ; mặt dựng ra lấy từ pháp tuyến đơn vị. */
const abcdOf = (def: Def, v: Extract<Val, { kind: 'plane' }>): [number, number, number, number] =>
  def.t === 'planeEq' ? def.abcd : [v.plane.n[0], v.plane.n[1], v.plane.n[2], -v.plane.d];
/** Pháp tuyến gọn, đọc lại từ chính phương trình đã viết. */
function normalOf(abcd: [number, number, number, number]): Vec3 {
  const p = parsePlane(planeText(abcd).full);
  return neatVector(p.ok ? [p.v.abcd[0], p.v.abcd[1], p.v.abcd[2]] : [abcd[0], abcd[1], abcd[2]]);
}

/** Đường nhập bằng phương trình giữ đúng điểm và vectơ đã gõ; đường dựng ra viết theo một quy ước. */
const written = (def: Def, v: Extract<Val, { kind: 'line' }>) => (def.t === 'lineEq' ? def : neatLine(v.a, sub(v.b, v.a)));

export interface Row {
  label: string;
  text: string;
}
const show = (w: Written) => (w.exact ? w.text : `≈ ${w.text}`);
const number = (x: number) => show(numberText(x));
const triple = (v: Vec3) => show(pointText('', v));
const length = (v: Vec3) => Math.hypot(...v);

export function describe(doc: Doc, id: Id, lock: LockState): { title: string; rows: Row[] } {
  const all = items(doc);
  const it = all.find((i) => i.id === id);
  if (!it) return { title: '', rows: [] };
  const title = `${{ point: 'Điểm', vector: 'Vectơ', line: 'Đường thẳng', plane: 'Mặt phẳng', sphere: 'Mặt cầu', circle: 'Đường tròn' }[it.kind]} ${it.label}`;
  const v = it.val;
  // khoá: không một con số nào đi ra
  if (lock !== 'open' || !v) return { title, rows: [] };
  const rows: Row[] = [];
  const row = (label: string, text: string) => rows.push({ label, text });
  const nameOf = (ref: Id) => (ref === ORIGIN ? 'O' : (all.find((i) => i.id === ref)?.label ?? ''));
  const def = it.def;
  if (v.kind === 'point') row('Toạ độ', show(pointText(it.name, v.pos)));
  if (v.kind === 'vector') {
    const c = sub(v.to, v.from);
    row('Toạ độ', show(pointText(it.name, c)));
    row('Độ dài', number(length(c)));
    if (def.t === 'vecOp') {
      const [a, b] = [nameOf(def.u), nameOf(def.v)];
      row('Cách tính', def.op === 'cross' ? `[${a}, ${b}]` : `${a} ${def.op.kv < 0 ? '−' : '+'} ${b}`);
    }
  }
  if (v.kind === 'plane') {
    const abcd = abcdOf(def, v);
    row('Phương trình', show(planeText(abcd)));
    row('Vectơ pháp tuyến', triple(def.t === 'planeEq' ? [abcd[0], abcd[1], abcd[2]] : normalOf(abcd)));
  }
  if (v.kind === 'line') {
    const { at, dir } = written(def, v);
    const t = lineText(at, dir);
    if (v.ext === 'segment') row('Độ dài', number(length(sub(v.b, v.a))));
    row('Tham số', show(t.param));
    if (t.symmetric) row('Chính tắc', show(t.symmetric));
    row('Vectơ chỉ phương', triple(dir));
  }
  if (v.kind === 'circle') {
    const { center, radius, normal } = v.circle;
    row('Tâm', triple(center));
    row('Bán kính', number(radius));
    row('Nằm trên mặt phẳng', show(planeText([normal[0], normal[1], normal[2], -(normal[0] * center[0] + normal[1] * center[1] + normal[2] * center[2])])));
  }
  if (v.kind === 'surface') {
    const { center, radius } = v.surface as { center: Vec3; radius: number };
    const t = sphereText(center, radius);
    row('Tâm', show(pointText(def.t !== 'sphere' ? '' : def.c === ORIGIN ? 'O' : nameOf(def.c), center)));
    row('Bán kính', number(radius));
    row('Phương trình', show(t.standard));
    row('Khai triển', show(t.expanded));
  }
  return { title, rows };
}

/** Toạ độ / phương trình rút gọn cho một dòng danh sách; khoá thì rỗng. */
export function brief(it: Item, lock: LockState): string {
  const v = it.val;
  if (lock !== 'open' || !v) return '';
  const def = it.def;
  if (v.kind === 'point') return triple(v.pos);
  if (v.kind === 'vector') return triple(sub(v.to, v.from));
  if (v.kind === 'plane') return show(planeText(abcdOf(def, v)));
  if (v.kind === 'line') {
    const { at, dir } = written(def, v);
    return show(lineText(at, dir).param);
  }
  if (v.kind === 'circle') return `tâm ${triple(v.circle.center)}, r = ${number(v.circle.radius)}`;
  if (v.kind !== 'surface') return '';
  const { center, radius } = v.surface as { center: Vec3; radius: number };
  return show(sphereText(center, radius).standard);
}

// ------------------------------------------------------------------ hai vật
export type Op = 'sum' | 'diff' | 'cross';
export interface Comparison {
  rows: Row[];
  ops: Op[];
}
function objectOf(v: Val): Obj | null {
  if (v.kind === 'point') return { t: 'point', p: v.pos };
  if (v.kind === 'line') return { t: 'line', line: v };
  if (v.kind === 'plane') return { t: 'plane', plane: v.plane };
  if (v.kind !== 'surface') return null;
  const s = v.surface as { center: Vec3; radius: number };
  return { t: 'sphere', center: s.center, radius: s.radius };
}
const RANK = { point: 0, line: 1, plane: 2, sphere: 3 };
/** Câu vị trí tương đối theo cặp loại (thứ tự điểm, đường, mặt phẳng, mặt cầu). */
function sentence(x: Obj['t'], y: Obj['t'], rel: Rel): string {
  const key = `${x} ${y} ${rel}`;
  const text: Record<string, string> = {
    'point point same': 'Hai điểm trùng nhau',
    'point point apart': 'Hai điểm khác nhau',
    'point line contains': 'Điểm nằm trên đường thẳng',
    'point line apart': 'Điểm nằm ngoài đường thẳng',
    'point plane contains': 'Điểm thuộc mặt phẳng',
    'point plane apart': 'Điểm nằm ngoài mặt phẳng',
    'point sphere contains': 'Điểm nằm trên mặt cầu',
    'point sphere inside': 'Điểm nằm trong mặt cầu',
    'point sphere apart': 'Điểm nằm ngoài mặt cầu',
    'line line same': 'Hai đường thẳng trùng nhau',
    'line line parallel': 'Hai đường thẳng song song',
    'line line intersect': 'Hai đường thẳng cắt nhau',
    'line line skew': 'Hai đường thẳng chéo nhau',
    'line plane contains': 'Đường thẳng nằm trong mặt phẳng',
    'line plane parallel': 'Đường thẳng song song mặt phẳng',
    'line plane intersect': 'Đường thẳng cắt mặt phẳng',
    'line sphere apart': 'Đường thẳng không cắt mặt cầu',
    'line sphere tangent': 'Đường thẳng tiếp xúc mặt cầu',
    'line sphere intersect': 'Đường thẳng cắt mặt cầu tại hai điểm',
    'plane plane same': 'Hai mặt phẳng trùng nhau',
    'plane plane parallel': 'Hai mặt phẳng song song',
    'plane plane intersect': 'Hai mặt phẳng cắt nhau',
    'plane sphere apart': 'Mặt phẳng không cắt mặt cầu',
    'plane sphere tangent': 'Mặt phẳng tiếp xúc mặt cầu',
    'plane sphere intersect': 'Mặt phẳng cắt mặt cầu theo một đường tròn',
    'sphere sphere same': 'Hai mặt cầu trùng nhau',
    'sphere sphere apart': 'Hai mặt cầu ngoài nhau',
    'sphere sphere inside': 'Mặt cầu này nằm trong mặt cầu kia',
    'sphere sphere tangent': 'Hai mặt cầu tiếp xúc nhau',
    'sphere sphere intersect': 'Hai mặt cầu cắt nhau theo một đường tròn',
  };
  return text[key] ?? '';
}

export function compare(doc: Doc, a: Id, b: Id, lock: LockState): Comparison | null {
  if (lock !== 'open' || a === b) return null;
  const all = items(doc);
  const x = all.find((i) => i.id === a);
  const y = all.find((i) => i.id === b);
  if (!x?.val || !y?.val) return null;
  if (x.val.kind === 'vector' || y.val.kind === 'vector') {
    if (x.val.kind !== 'vector' || y.val.kind !== 'vector') return null;
    const [u, v] = [x.val, y.val];
    const plus = combine(u, v, 1, 1);
    const minus = combine(u, v, 1, -1);
    const cross = crossVector(u, v);
    const rows: Row[] = [
      { label: `${x.name} + ${y.name}`, text: triple(sub(plus.to, plus.from)) },
      { label: `${x.name} − ${y.name}`, text: triple(sub(minus.to, minus.from)) },
      { label: `${x.name} · ${y.name}`, text: number(dotValue(u, v)) },
      { label: `[${x.name}, ${y.name}]`, text: triple(cross.ok ? sub(cross.v.to, cross.v.from) : [0, 0, 0]) },
    ];
    const angle = vectorAngle(u, v);
    if (angle.ok) rows.push({ label: 'Góc', text: formatAngle(angle.v) });
    const rel = relateVectors(u, v);
    const said = { zero: 'Có vectơ không', 'same-direction': 'Hai vectơ cùng hướng', opposite: 'Hai vectơ ngược hướng', orthogonal: 'Hai vectơ vuông góc', none: '' }[rel];
    if (said) rows.push({ label: 'Quan hệ', text: said });
    return { rows, ops: cross.ok ? ['sum', 'diff', 'cross'] : ['sum', 'diff'] };
  }
  let p = objectOf(x.val);
  let q = objectOf(y.val);
  if (!p || !q) return null;
  if (RANK[p.t] > RANK[q.t]) [p, q] = [q, p];
  const r = position(p, q);
  const rows: Row[] = [{ label: 'Vị trí', text: sentence(p.t, q.t, r.rel) }];
  if (r.distance !== undefined && r.distance > 1e-9) rows.push({ label: q.t === 'sphere' ? 'Khoảng cách từ tâm' : 'Khoảng cách', text: number(r.distance) });
  if (r.angle !== undefined && r.angle > 1e-9) rows.push({ label: 'Góc', text: formatAngle(r.angle) });
  return { rows, ops: [] };
}

export function addOp(doc: Doc, u: Id, v: Id, op: Op, lock: LockState): Sent {
  if (lock !== 'open') return refuse(LOCKED_MESSAGE);
  if (op === 'cross' && !compare(doc, u, v, lock)?.ops.includes('cross')) return refuse('Hai vectơ cùng phương nên tích có hướng là vectơ không.');
  const def: Def = { t: 'vecOp', u, v, op: op === 'cross' ? 'cross' : { ku: 1, kv: op === 'sum' ? 1 : -1 } };
  return push(doc, def, 'vector', undefined);
}

// ------------------------------------------------------------------ kéo điểm
export type DragMode = Axis | 'xy' | 'yz' | 'xz';
type Screen = (q: Vec3) => readonly [number, number];

/**
 * Tài liệu sau khi kéo điểm `id` một đoạn (dx, dy) px tính từ `start`. Không kéo được (khoá, không phải điểm nhập
 * toạ độ, trục hoặc mặt đang nhìn nghiêng hết cỡ): trả nguyên `start`.
 */
export function dragPoint(start: Doc, id: Id, mode: DragMode, screen: Screen, dx: number, dy: number, step: number, lock: LockState): Doc {
  const def = start.steps.find((s) => s.id === id)?.def;
  if (lock !== 'open' || def?.t !== 'xyz') return start;
  const p = def.at;
  // bội của bước hay ra 0,30000000000000004
  const round = (x: number) => Math.min(MAX_COORD, Math.max(-MAX_COORD, Number((Math.round(x / step) * step).toPrecision(12))));
  let next: number[];
  if (mode.length === 1) {
    const r = dragAlongAxis(p, mode as Axis, screen, dx, dy, step);
    if (!r.ok) return start;
    const k = 'xyz'.indexOf(mode);
    next = p.map((x, i) => (i === k ? round(r.v[i]!) : x));
  } else {
    const [i, j] = [...mode].map((c) => 'xyz'.indexOf(c)) as [number, number];
    const unitAt = (k: number) => screen(add(p, [0, 1, 2].map((n) => (n === k ? 1 : 0)) as unknown as Vec3));
    const o = screen(p);
    const [ax, ay] = [unitAt(i)[0] - o[0], unitAt(i)[1] - o[1]];
    const [bx, by] = [unitAt(j)[0] - o[0], unitAt(j)[1] - o[1]];
    const det = ax * by - ay * bx;
    // mặt nhìn gần như nghiêng cạnh: kéo một chút là bay xa
    if (Math.abs(det) <= 0.05 * Math.hypot(ax, ay) * Math.hypot(bx, by) || det === 0) return start;
    const s = (dx * by - dy * bx) / det;
    const t = (ax * dy - ay * dx) / det;
    next = p.map((x, n) => (n === i ? round(x + s) : n === j ? round(x + t) : x));
  }
  return next.every((x, i) => x === p[i]) ? start : setDef(start, id, { t: 'xyz', at: next as unknown as Vec3 });
}
