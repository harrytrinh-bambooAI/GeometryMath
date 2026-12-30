/**
 * Nháp phần học sinh vẽ thêm, lưu trên máy (H1-13; TECH-HINH-3D mục 7.4). Một nháp cho mỗi người dùng và bài.
 * Chỉ ghi các phép dựng theo mã vật, từng trường được kê ra: không có giá trị số đo, không có trạng thái khóa hay niêm,
 * không có hình đã đổi (mở lại luôn ở hình của đề). Đọc ra thứ gì không đúng dạng thì bỏ cả nháp.
 */
import type { Def, Doc, Meas, Step } from './doc.ts';
import { deviceStorage, draftOwner, type DraftStorage } from './draftPurge.ts';
import { setLock, withDoc, type FigureState } from './model.ts';
import type { OxyzDef } from './oxyzDefs.ts';
import { owner, type CutAt } from './stage4.ts';
import type { ViewerSolid } from './types.ts';

export const DRAFT_MAX_AGE_MS = 30 * 24 * 3600 * 1000;
const MAX_STEPS = 200;
const MAX_CHARS = 64 * 1024;

const keyOf = (userId: string, lessonId: string) => draftOwner(userId) + encodeURIComponent(lessonId);

/** Dấu của nội dung hình của đề (FNV-1a). Danh sách ẩn và thẻ dữ kiện không phải hình nên không tính. */
export function sceneKey(s: ViewerSolid): string {
  const text = JSON.stringify([s.problemKey, s.points, s.edges, s.faces, s.circles, s.surfaces, s.unit, s.unitSuffix]);
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 0x01000193);
  return `${text.length}-${(h >>> 0).toString(36)}`;
}

// ------------------------------------------------------------------ chép đúng các trường được phép
class Bad extends Error {}
const need = (ok: boolean) => {
  if (!ok) throw new Bad('nháp hỏng');
};
type Obj = Record<string, unknown>;
const obj = (x: unknown): Obj => {
  need(typeof x === 'object' && x !== null && !Array.isArray(x));
  return x as Obj;
};
const num = (x: unknown): number => {
  need(typeof x === 'number' && Number.isFinite(x));
  return x as number;
};
const oneOf = <T extends string>(x: unknown, ...all: T[]): T => {
  need(all.includes(x as T));
  return x as T;
};

function cleanDef(raw: unknown, ref: (x: unknown) => string): Def {
  const d = obj(raw);
  // phép dựng theo toạ độ chỉ có ở không gian trống, nơi không lưu nháp: nháp bài học mà có là bị sửa tay
  const t = oneOf<Exclude<Def['t'], OxyzDef['t']>>(
    d.t,
    ...(['onLine', 'meetLL', 'seg', 'by3', 'extend', 'measure', 'triPoint', 'centroid', 'triFoot', 'foot', 'mirror', 'rightAt', 'meetLP', 'commonPerp', 'centerOf', 'lineThrough', 'bisector', 'meetPP', 'planeThrough', 'circleOf', 'sphere', 'sphereOf', 'onSurface', 'generator', 'parallel', 'greatCircle', 'tangentPlane', 'tangentLine', 'touchFrom', 'touchCircle', 'tangentThrough', 'cut'] as const),
  );
  const refs = (x: unknown, max = 64): string[] => {
    need(Array.isArray(x) && x.length <= max);
    return (x as unknown[]).map(ref);
  };
  const three = (x: unknown) => {
    const p = refs(x, 3);
    need(p.length === 3);
    return p as [string, string, string];
  };
  /** Trường mã vật không bắt buộc: chỉ chép khi có. */
  const opt = <K extends string>(key: K) => (d[key] === undefined ? {} : ({ [key]: ref(d[key]) } as Record<K, string>));
  switch (t) {
    case 'onLine': {
      // vị trí cố định theo cách dựng thì lấy theo cách dựng, không tin số trong nháp (luật khoá coi "mid" là đứng yên)
      const src = oneOf(d.src, 'mid', 'ratio', 'free');
      const u = src === 'mid' ? 0.5 : num(d.u);
      need(u >= 0 && u <= 1);
      return { t, line: ref(d.line), u, src };
    }
    case 'meetLL':
      return { t, l1: ref(d.l1), l2: ref(d.l2), within: oneOf(d.within, 'segment', 'line') };
    case 'seg':
      return { t, a: ref(d.a), b: ref(d.b) };
    case 'by3': {
      need(Array.isArray(d.p) && d.p.length === 3);
      const [a, b, c] = d.p as unknown[];
      return { t, p: [ref(a), ref(b), ref(c)] };
    }
    case 'extend':
      return { t, of: ref(d.of), k: num(d.k) };
    case 'measure':
      return { t, ref: cleanMeas(d.ref, ref) };
    case 'triPoint':
      return { t, p: three(d.p), what: oneOf(d.what, 'centroid', 'ortho', 'in', 'circum') };
    case 'centroid':
      return { t, of: refs(d.of) };
    case 'triFoot':
      return { t, at: ref(d.at), b: ref(d.b), c: ref(d.c), what: oneOf(d.what, 'med', 'alt', 'bis', 'bisExt') };
    case 'foot':
      return { t, p: ref(d.p), on: ref(d.on), ...opt('along') };
    case 'mirror':
      return { t, p: ref(d.p), over: ref(d.over) };
    case 'rightAt':
      return { t, p: ref(d.p), at: ref(d.at), on: ref(d.on) };
    case 'meetLP':
      return { t, l: ref(d.l), p: ref(d.p) };
    case 'commonPerp':
      need(d.end === 0 || d.end === 1);
      return { t, l1: ref(d.l1), l2: ref(d.l2), end: d.end as 0 | 1 };
    case 'centerOf':
      return { t, of: ref(d.of) };
    case 'lineThrough':
      return { t, p: ref(d.p), rel: oneOf(d.rel, 'par', 'perp'), to: ref(d.to), ...opt('inPlane') };
    case 'bisector':
      return { t, a: ref(d.a), b: ref(d.b), ...opt('plane') };
    case 'meetPP':
      return { t, p1: ref(d.p1), p2: ref(d.p2) };
    case 'planeThrough':
      return { t, ...opt('p'), ...opt('l'), rel: oneOf(d.rel, 'par', 'perp'), to: refs(d.to, 2) };
    case 'circleOf':
      return { t, p: refs(d.p), what: oneOf(d.what, 'in', 'circum') };
    case 'sphere': {
      const by = obj(d.by);
      return { t, c: ref(d.c), by: by.r !== undefined ? { r: num(by.r) } : by.through !== undefined ? { through: ref(by.through) } : { tangent: ref(by.tangent) } };
    }
    case 'sphereOf':
      return { t, of: refs(d.of), what: oneOf(d.what, 'in', 'circum') };
    case 'onSurface':
      return { t, s: ref(d.s), uv: uv(d.uv), ...(d.rim === true && t === 'onSurface' ? { rim: true as const } : {}) };
    case 'generator':
    case 'parallel':
    case 'touchCircle':
      return { t, s: ref(d.s), p: ref(d.p) };
    case 'greatCircle': {
      const p = refs(d.p, 2);
      need(p.length === 2);
      return { t, s: ref(d.s), p: p as [string, string] };
    }
    case 'tangentPlane':
      return { t, s: ref(d.s), at: ref(d.at) };
    case 'tangentLine':
      return { t, s: ref(d.s), at: ref(d.at), turn: num(d.turn) };
    case 'touchFrom':
      return { t, s: ref(d.s), p: ref(d.p), ...(d.uv === undefined ? {} : { uv: uv(d.uv) }) };
    case 'tangentThrough':
      need(d.pick === 0 || d.pick === 1);
      return { t, s: ref(d.s), through: ref(d.through), pick: d.pick as 0 | 1 };
    case 'cut':
      return { t, at: cleanAt(d.at, ref), offset: num(d.offset), tiltU: num(d.tiltU), tiltV: num(d.tiltV) };
  }
}

const uv = (x: unknown): [number, number] => {
  need(Array.isArray(x) && x.length === 2);
  const [u, v] = x as unknown[];
  return [num(u), num(v)];
};

function cleanAt(raw: unknown, ref: (x: unknown) => string): CutAt {
  const a = obj(raw);
  const k = oneOf<CutAt['k']>(a.k, 'three', 'point', 'edge', 'face');
  switch (k) {
    case 'three': {
      need(Array.isArray(a.p) && a.p.length === 3);
      const [x, y, z] = a.p as unknown[];
      return { k, p: [ref(x), ref(y), ref(z)] };
    }
    case 'point':
      return { k, at: ref(a.at), ...(a.along === undefined ? {} : { along: ref(a.along) }) };
    case 'edge':
      return { k, e: ref(a.e), toward: ref(a.toward) };
    case 'face':
      return { k, face: ref(a.face), ...(a.through === undefined ? {} : { through: ref(a.through) }) };
  }
}

function cleanMeas(raw: unknown, ref: (x: unknown) => string): Meas {
  const m = obj(raw);
  const kind = oneOf<Meas['kind']>(m.kind, 'len', 'dist', 'ang3', 'angle', 'dihedral', 'rad', 'size', 'arc');
  switch (kind) {
    case 'len':
      return { kind, a: ref(m.a), b: ref(m.b) };
    case 'dist':
      return { kind, x: ref(m.x), y: ref(m.y) };
    case 'ang3':
      return { kind, a: ref(m.a), o: ref(m.o), b: ref(m.b) };
    case 'angle':
      return { kind, x: ref(m.x), y: ref(m.y) };
    case 'dihedral':
      return { kind, p: ref(m.p), edge: ref(m.edge), q: ref(m.q) };
    case 'rad':
    case 'size':
      return { kind, of: ref(m.of) };
    case 'arc':
      return { kind, on: ref(m.on), a: ref(m.a), b: ref(m.b) };
  }
}

/** Phép dựng chỉ trỏ tới vật của hình gốc hoặc vật đứng trước, như `add` của `doc.ts`. Sai dạng: ném `Bad`. */
export function cleanDoc(steps: unknown, nextId: unknown): Doc {
  need(Array.isArray(steps) && steps.length <= MAX_STEPS);
  const next = num(nextId);
  const seen = new Set<string>();
  const extended = new Set<string>();
  const ref = (x: unknown) => {
    need(typeof x === 'string' && x.length <= 40 && (x.startsWith('b:') || seen.has(owner(x as string))));
    return x as string;
  };
  const out = (steps as unknown[]).map((raw): Step => {
    const s = obj(raw);
    const id = s.id as string;
    const n = Number(/^u:(\d+)$/.exec(String(id))?.[1]);
    need(n < next && !seen.has(id));
    const step: Step = { id, def: cleanDef(s.def, ref) };
    // màn không đặt được điểm trên đường kéo dài; độ dài phần kéo (`k`) sửa tay được nên điểm trên đó đi đâu cũng được
    if (step.def.t === 'onLine') need(!extended.has(step.def.line));
    if (step.def.t === 'extend') extended.add(id);
    seen.add(id);
    if (s.name !== undefined) {
      need(typeof s.name === 'string' && /^\p{L}\d{0,6}′?$/u.test(s.name));
      step.name = s.name as string;
    }
    if (s.hiddenByUser !== undefined) step.hiddenByUser = s.hiddenByUser === true;
    if (s.group !== undefined) step.group = num(s.group);
    return step;
  });
  return { base: { k: 'given' }, steps: out, nextId: next };
}

// ------------------------------------------------------------------ lưu, đọc
/** Ghi nháp; hết phần vẽ thì xóa nháp. Trả `false` khi không lưu được (quá lớn, hết chỗ, máy chặn). */
export function saveDraft(userId: string, lessonId: string, given: ViewerSolid, doc: Doc, storage: DraftStorage | undefined = deviceStorage(), now = Date.now()): boolean {
  try {
    if (!storage) return false;
    const key = keyOf(userId, lessonId);
    if (!doc.steps.length) {
      storage.removeItem(key);
      return true;
    }
    const { steps, nextId } = cleanDoc(doc.steps, doc.nextId);
    const text = JSON.stringify({ schema: 1, sceneKey: sceneKey(given), savedAt: now, nextId, steps });
    if (text.length > MAX_CHARS) return false;
    storage.setItem(key, text);
    return true;
  } catch {
    return false;
  }
}

/** Phần vẽ thêm đã lưu của đúng người, đúng bài, đúng hình; không dùng được thì xóa và trả null. */
export function loadDraft(userId: string, lessonId: string, given: ViewerSolid, storage: DraftStorage | undefined = deviceStorage(), now = Date.now()): Doc | null {
  const key = keyOf(userId, lessonId);
  try {
    const text = storage?.getItem(key);
    if (!text) return null;
    try {
      need(text.length <= MAX_CHARS);
      const d = obj(JSON.parse(text));
      need(d.schema === 1 && d.sceneKey === sceneKey(given) && now - num(d.savedAt) <= DRAFT_MAX_AGE_MS);
      return cleanDoc(d.steps, d.nextId);
    } catch {
      storage!.removeItem(key);
      return null;
    }
  } catch {
    return null;
  }
}

/**
 * Đặt phần vẽ đã lưu vào hình vừa nạp. Đang khóa thì số đo trúng luật ẩn bị NIÊM như số đo tạo lúc khóa: nháp không
 * giữ niêm, nếu chỉ tính lại thì tải trang rồi chờ mở khóa sẽ thấy số mà không cần đo lại (US-GEO-305-SC6).
 */
export function restoreFigure(state: FigureState, doc: Doc): FigureState {
  // mã số đo là `m<seq>`: đếm tiếp sau mã lớn nhất đã lưu
  const seq = Math.max(state.seq, ...doc.steps.map((s) => Number(/^m(\d+)$/.exec(s.name ?? '')?.[1] ?? 0)));
  return setLock(withDoc(setLock({ ...state, seq }, 'open'), doc), state.lock);
}
