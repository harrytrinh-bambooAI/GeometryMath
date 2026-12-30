/**
 * Nháp của không gian Oxyz trên máy: một nháp mỗi người, cùng tiền tố với nháp bài học nên đăng nhập người khác hay xoá
 * tài khoản là mất (`draftPurge.ts`), bỏ sau 30 ngày. Chỉ đọc lại phép dựng toạ độ đúng dạng; sai một chỗ thì bỏ cả.
 */
import type { Def, Doc, Step } from './doc.ts';
import { deviceStorage, draftOwner, type DraftStorage } from './draftPurge.ts';
import { DRAFT_MAX_AGE_MS } from './figureDraft.ts';
import { MAX_COORD } from './coords.ts';
import { emptySpace, ORIGIN } from './oxyz.ts';

const MAX_STEPS = 200;
const MAX_CHARS = 64 * 1024;
// '~' không có trong mã bài
const keyOf = (userId: string) => `${draftOwner(userId)}~oxyz`;

const need: (ok: unknown) => asserts ok = (ok) => {
  if (!ok) throw new Error('nháp hỏng');
};
type Raw = Record<string, unknown>;
const num = (x: unknown): number => {
  need(typeof x === 'number' && Math.abs(x) <= 4 * MAX_COORD);
  return x;
};
const nums = <N extends number>(x: unknown, n: N): number[] => {
  need(Array.isArray(x) && x.length === n);
  return x.map(num);
};
const vec = (x: unknown) => nums(x, 3) as [number, number, number];

const nOf = (x: string[], n: number) => {
  need(x.length === n);
  return x;
};
const rel = (x: unknown) => {
  need(x === 'par' || x === 'perp');
  return x;
};

function cleanDef(d: Raw, ref: (x: unknown) => string): Def {
  const refs = (x: unknown) => {
    need(Array.isArray(x) && x.length <= 8);
    return x.map(ref);
  };
  switch (d.t) {
    case 'xyz':
      return { t: d.t, at: vec(d.at) };
    case 'vec':
      return { t: d.t, a: ref(d.a), b: ref(d.b) };
    case 'vecXyz':
      return { t: d.t, v: vec(d.v), ...(d.from === undefined ? {} : { from: ref(d.from) }) };
    case 'vecOp': {
      const op = d.op === 'cross' ? d.op : { ku: num((d.op as Raw).ku), kv: num((d.op as Raw).kv) };
      return { t: d.t, u: ref(d.u), v: ref(d.v), op };
    }
    case 'lineEq':
      return { t: d.t, at: vec(d.at), dir: vec(d.dir) };
    case 'planeEq':
      return { t: d.t, abcd: nums(d.abcd, 4) as [number, number, number, number] };
    case 'planeLL':
    case 'meetLL': {
      const pair = { l1: ref(d.l1), l2: ref(d.l2) };
      if (d.t === 'planeLL') return { t: d.t, ...pair };
      need(d.within === 'line');
      return { t: d.t, ...pair, within: 'line' };
    }
    case 'commonPerp':
      need(d.end === 0 || d.end === 1);
      return { t: d.t, l1: ref(d.l1), l2: ref(d.l2), end: d.end };
    case 'planeLP':
      return { t: d.t, l: ref(d.l), p: ref(d.p) };
    case 'meetLS':
      need(d.end === 0 || d.end === 1);
      return { t: d.t, l: ref(d.l), s: ref(d.s), end: d.end };
    case 'lineCross':
      return { t: d.t, p: ref(d.p), l1: ref(d.l1), l2: ref(d.l2) };
    case 'circleCut':
      return { t: d.t, x: ref(d.x), s: ref(d.s) };
    case 'sphere': {
      const by = d.by as Raw;
      return { t: d.t, c: ref(d.c), by: by.through === undefined ? { r: num(by.r) } : { through: ref(by.through) } };
    }
    case 'sphereOf':
      need(d.what === 'circum');
      return { t: d.t, of: refs(d.of), what: 'circum' };
    case 'seg':
    case 'line2':
      return { t: d.t, a: ref(d.a), b: ref(d.b) };
    case 'by3':
      return { t: d.t, p: nOf(refs(d.p), 3) as [string, string, string] };
    case 'centroid':
      return { t: d.t, of: refs(d.of) };
    case 'foot':
      return { t: d.t, p: ref(d.p), on: ref(d.on) };
    case 'mirror':
      return { t: d.t, p: ref(d.p), over: ref(d.over) };
    case 'meetLP':
      return { t: d.t, l: ref(d.l), p: ref(d.p) };
    case 'centerOf':
      return { t: d.t, of: ref(d.of) };
    case 'lineThrough':
      return { t: d.t, p: ref(d.p), rel: rel(d.rel), to: ref(d.to) };
    case 'planeThrough':
      return { t: d.t, rel: rel(d.rel), to: refs(d.to), ...(d.p === undefined ? {} : { p: ref(d.p) }), ...(d.l === undefined ? {} : { l: ref(d.l) }) };
    case 'bisector':
      return { t: d.t, a: ref(d.a), b: ref(d.b) };
    case 'meetPP':
      return { t: d.t, p1: ref(d.p1), p2: ref(d.p2) };
    case 'tangentPlane':
      return { t: d.t, s: ref(d.s), at: ref(d.at) };
    default:
      throw new Error('nháp hỏng');
  }
}

function clean(steps: unknown, nextId: unknown): Doc {
  need(Array.isArray(steps) && steps.length <= MAX_STEPS);
  const next = num(nextId);
  const seen = new Set<string>([ORIGIN]);
  const ref = (x: unknown) => {
    need(typeof x === 'string' && seen.has(x));
    return x;
  };
  const out = (steps as Raw[]).map((s): Step => {
    const id = String(s.id);
    need(Number(/^u:(\d+)$/.exec(id)?.[1]) < next && !seen.has(id));
    const step: Step = { id, def: cleanDef(s.def as Raw, ref) };
    seen.add(id);
    if (s.name !== undefined) {
      need(typeof s.name === 'string' && /^[\p{L}\d′']{1,12}$/u.test(s.name));
      step.name = s.name;
    }
    if (s.hiddenByUser === true) step.hiddenByUser = true;
    if (s.group !== undefined) step.group = num(s.group);
    return step;
  });
  return { ...emptySpace(), steps: out, nextId: next };
}

/** Ghi nháp; không gian trống thì xoá nháp. `false`: không lưu được (quá lớn, hết chỗ, máy chặn). */
export function saveSpace(userId: string, doc: Doc, storage: DraftStorage | undefined = deviceStorage(), now = Date.now()): boolean {
  try {
    if (!storage) return false;
    if (!doc.steps.length) {
      storage.removeItem(keyOf(userId));
      return true;
    }
    const { steps, nextId } = clean(doc.steps, doc.nextId);
    const text = JSON.stringify({ schema: 1, savedAt: now, nextId, steps });
    if (text.length > MAX_CHARS) return false;
    storage.setItem(keyOf(userId), text);
    return true;
  } catch {
    return false;
  }
}

export function loadSpace(userId: string, storage: DraftStorage | undefined = deviceStorage(), now = Date.now()): Doc | null {
  try {
    const text = storage?.getItem(keyOf(userId));
    if (!text) return null;
    try {
      need(text.length <= MAX_CHARS);
      const d = JSON.parse(text) as Raw;
      need(d.schema === 1 && typeof d.savedAt === 'number' && now - d.savedAt <= DRAFT_MAX_AGE_MS);
      return clean(d.steps, d.nextId);
    } catch {
      storage!.removeItem(keyOf(userId));
      return null;
    }
  } catch {
    return null;
  }
}
