/**
 * Hình học sinh đang dựng ở Khám phá, lưu trên máy (TECH-HINH-3D mục 7.4): một nháp mỗi người và mỗi loại hình (thẻ),
 * gồm kiểu đáy, kích thước hoặc chỗ kéo đỉnh, phép dựng, và phần cất của loại khác đã đổi qua. Cùng tiền tố với nháp
 * bài học nên đăng nhập người khác là mất. Sai một chỗ thì bỏ cả nháp.
 */
import type { BaseDef, Doc, Step } from './doc.ts';
import { deviceStorage, draftOwner, type DraftStorage } from './draftPurge.ts';
import { cleanDoc, DRAFT_MAX_AGE_MS, sceneKey } from './figureDraft.ts';
import { buildSolid, type SolidSpec } from './solids.ts';
import type { ViewerSolid } from './types.ts';

const MAX_CHARS = 64 * 1024;
export interface Explored {
  doc: Doc;
  /** Phép dựng của loại hình khác (`kindKey`), đổi về là thấy lại. */
  kept: Map<string, Step[]>;
}
// '~' không có trong mã bài
const keyOf = (userId: string, code: string) => `${draftOwner(userId)}~kp:${encodeURIComponent(code)}`;

const need: (ok: unknown) => asserts ok = (ok) => {
  if (!ok) throw new Error('nháp hỏng');
};
type Raw = Record<string, unknown>;
const finite = (x: unknown): x is number => typeof x === 'number' && Number.isFinite(x) && Math.abs(x) <= 1e4;

/** Mọi số trong mô tả khối đều hữu hạn, số cạnh đáy trong khoảng dựng được, và dựng ra hình. */
function cleanSpec(raw: unknown): SolidSpec {
  const walk = (x: unknown): void => {
    if (typeof x === 'number') return need(finite(x));
    if (typeof x === 'string') return need(x.length <= 8);
    need(typeof x === 'object' && x !== null);
    Object.values(x).forEach(walk);
  };
  walk(raw);
  const base = (raw as { base?: { n?: unknown } }).base;
  need(base?.n === undefined || (finite(base.n) && base.n <= 12));
  need(buildSolid(raw as SolidSpec).ok);
  return raw as SolidSpec;
}

function cleanBase(raw: unknown, home: ViewerSolid): BaseDef {
  const b = raw as Raw;
  if (b.k === 'given') return { k: 'given' };
  if (b.k === 'spec') return { k: 'spec', spec: cleanSpec(b.spec) };
  need(b.k === 'moved');
  const at = b.at as Record<string, unknown>;
  return {
    k: 'moved',
    at: Object.fromEntries(
      home.points.flatMap(({ name }) => {
        const p = at[name];
        if (p === undefined) return [];
        need(Array.isArray(p) && p.length === 3 && p.every(finite));
        return [[name, p as [number, number, number]]];
      }),
    ),
  };
}

export function clearExplore(userId: string, code: string, storage: DraftStorage | undefined = deviceStorage()): void {
  try {
    storage?.removeItem(keyOf(userId, code));
  } catch {
    /* máy không cho đụng bộ nhớ */
  }
}

/** Ghi nháp; chưa đổi gì so với mẫu thì xoá nháp. `false`: không lưu được. */
export function saveExplore(userId: string, code: string, home: ViewerSolid, doc: Doc, kept: ReadonlyMap<string, Step[]>, storage: DraftStorage | undefined = deviceStorage(), now = Date.now()): boolean {
  try {
    if (!storage) return false;
    const others = [...kept].filter(([, steps]) => steps.length);
    const untouched = doc.base.k === 'given' || (doc.base.k === 'spec' && JSON.stringify(doc.base.spec) === JSON.stringify(home.model));
    if (!doc.steps.length && !others.length && untouched) {
      storage.removeItem(keyOf(userId, code));
      return true;
    }
    const steps = (s: Step[]) => cleanDoc(s, doc.nextId).steps;
    const text = JSON.stringify({
      schema: 1,
      sceneKey: sceneKey(home),
      savedAt: now,
      base: cleanBase(doc.base, home),
      nextId: doc.nextId,
      steps: steps(doc.steps),
      kept: Object.fromEntries(others.map(([kind, s]) => [kind, steps(s)])),
    });
    if (text.length > MAX_CHARS) return false;
    storage.setItem(keyOf(userId, code), text);
    return true;
  } catch {
    return false;
  }
}

export function loadExplore(userId: string, code: string, home: ViewerSolid, storage: DraftStorage | undefined = deviceStorage(), now = Date.now()): Explored | null {
  try {
    const text = storage?.getItem(keyOf(userId, code));
    if (!text) return null;
    try {
      need(text.length <= MAX_CHARS);
      const d = JSON.parse(text) as Raw;
      need(d.schema === 1 && d.sceneKey === sceneKey(home) && typeof d.savedAt === 'number' && now - d.savedAt <= DRAFT_MAX_AGE_MS);
      const kept = Object.entries(d.kept as Raw).map(([kind, s]): [string, Step[]] => [kind, cleanDoc(s, d.nextId).steps]);
      return { doc: { ...cleanDoc(d.steps, d.nextId), base: cleanBase(d.base, home) }, kept: new Map(kept) };
    } catch {
      storage!.removeItem(keyOf(userId, code));
      return null;
    }
  } catch {
    return null;
  }
}
