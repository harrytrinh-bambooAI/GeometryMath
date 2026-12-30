import assert from 'node:assert/strict';
import { test } from 'node:test';
import { purgeDrafts } from './draftPurge.ts';
import { clearExplore, loadExplore, saveExplore } from './exploreDraft.ts';
import { add, emptyDoc, type Doc, type Step } from './doc.ts';
import { DRAFT_MAX_AGE_MS } from './figureDraft.ts';
import { initialState, withDoc } from './model.ts';
import { buildSolid, type SolidSpec } from './solids.ts';
import type { ViewerSolid } from './types.ts';

const solid = (spec: SolidSpec): ViewerSolid => {
  const r = buildSolid(spec);
  assert.ok(r.ok);
  return r.solid;
};
const CARD: SolidSpec = { k: 'pyramid', base: { k: 'square', a: 2 }, h: 2, foot: 'center' };
const RECT: SolidSpec = { k: 'pyramid', base: { k: 'rect', a: 3, b: 2 }, h: 4, foot: 'center' };
const home = solid(CARD);
function memory() {
  const m = new Map<string, string>();
  return {
    m,
    get length() {
      return m.size;
    },
    key: (i: number) => [...m.keys()][i] ?? null,
    getItem: (k: string) => m.get(k) ?? null,
    setItem: (k: string, v: string) => void m.set(k, v),
    removeItem: (k: string) => void m.delete(k),
  };
}
const drawn = (): Doc => ({ ...add(emptyDoc(), { t: 'onLine', line: 'b:e:SC', u: 0.5, src: 'mid' }, 'M').doc, base: { k: 'spec', spec: RECT } });
const none = new Map<string, Step[]>();

test('lưu rồi đọc lại: loại đáy, kích thước, điểm M và phần cất của loại khác', () => {
  const st = memory();
  const kept = new Map([['cone', add(emptyDoc(), { t: 'seg', a: 'b:S', b: 'b:M' }).doc.steps]]);
  assert.equal(saveExplore('u1', 'pyramid', home, drawn(), kept, st), true);
  const back = loadExplore('u1', 'pyramid', home, st)!;
  assert.deepEqual(back.doc, drawn());
  assert.deepEqual([...back.kept], [...kept]);
  assert.equal(withDoc(initialState(home, 'open'), back.doc).userPoints[0]!.name, 'M');
  // loại hình khác và người khác không thấy
  assert.equal(loadExplore('u1', 'cone', home, st), null);
  assert.equal(loadExplore('u2', 'pyramid', home, st), null);
});

test('chỉ đổi kích thước hay kéo đỉnh tự do cũng được giữ; về nguyên mẫu thì xoá nháp', () => {
  const st = memory();
  saveExplore('u1', 'pyramid', home, { ...emptyDoc(), base: { k: 'spec', spec: RECT } }, none, st);
  assert.deepEqual(loadExplore('u1', 'pyramid', home, st)!.doc.base, { k: 'spec', spec: RECT });
  const moved: Doc = { ...emptyDoc(), base: { k: 'moved', at: { S: [0.5, 0.5, 3] } } };
  saveExplore('u1', 'pyramid', home, moved, none, st);
  assert.deepEqual(loadExplore('u1', 'pyramid', home, st)!.doc.base, moved.base);
  saveExplore('u1', 'pyramid', home, emptyDoc(), none, st);
  assert.equal(st.m.size, 0);
});

test('nháp hỏng, khác phiên bản, khác mẫu, quá hạn: bỏ qua êm và xoá', () => {
  const st = memory();
  saveExplore('u1', 'pyramid', home, drawn(), none, st, 1000);
  const [key, text] = [...st.m][0]!;
  const good = JSON.parse(text) as Record<string, unknown>;
  const bad = [
    '{', 'null', '[]',
    JSON.stringify({ ...good, schema: 2 }),
    JSON.stringify({ ...good, sceneKey: 'x' }),
    JSON.stringify({ ...good, base: { k: 'spec', spec: { k: 'torus' } } }),
    JSON.stringify({ ...good, base: { k: 'spec', spec: { k: 'pyramid', h: 1 } } }),
    JSON.stringify({ ...good, base: { k: 'spec', spec: { k: 'pyramid', base: { k: 'ngon', n: 1e9, a: 1 }, h: 1, foot: 'center' } } }),
    JSON.stringify({ ...good, base: { k: 'moved', at: { S: [1, 'a', 2] } } }),
    JSON.stringify({ ...good, steps: [{ id: 'u:0', def: { t: 'bomb' } }] }),
    JSON.stringify({ ...good, kept: { cone: 5 } }),
  ];
  for (const t of bad) {
    st.m.set(key, t);
    assert.equal(loadExplore('u1', 'pyramid', home, st, 2000), null, t);
    assert.equal(st.m.size, 0, t);
  }
  st.m.set(key, text);
  assert.equal(loadExplore('u1', 'pyramid', home, st, 1000 + DRAFT_MAX_AGE_MS + 1), null);
});

test('"Làm lại từ đầu" và đăng nhập người khác làm mất nháp', () => {
  const st = memory();
  saveExplore('u1', 'pyramid', home, drawn(), none, st);
  clearExplore('u1', 'pyramid', st);
  assert.equal(st.m.size, 0);
  saveExplore('u1', 'pyramid', home, drawn(), none, st);
  purgeDrafts('u2', st);
  assert.equal(st.m.size, 0);
});
