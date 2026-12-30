import assert from 'node:assert/strict';
import { test } from 'node:test';
import { hasDrafts, purgeDrafts, type DraftStorage } from './draftPurge.ts';
import { DRAFT_MAX_AGE_MS } from './figureDraft.ts';
import { addOp, emptySpace, items, submit } from './oxyz.ts';
import { loadSpace, saveSpace } from './oxyzDraft.ts';

function memory(): DraftStorage {
  const m = new Map<string, string>();
  return {
    get length() {
      return m.size;
    },
    key: (i) => [...m.keys()][i] ?? null,
    getItem: (k) => m.get(k) ?? null,
    setItem: (k, v) => void m.set(k, v),
    removeItem: (k) => void m.delete(k),
  };
}
const build = () => {
  let doc = emptySpace();
  for (const t of ['A(1; 2; 3)', 'B(0; 1; 0)', 'vectơ AB', 'u = (1;0;0)', 'v = (0;1;0)', 'z = 1', 'x = t; y = 0; z = 2', 'mặt cầu tâm I(1; 1; 1) R = 2']) {
    const r = submit(doc, t, 'open');
    assert.ok(r.ok, t);
    doc = r.doc;
  }
  const [u, v] = items(doc).filter((i) => i.name === 'u' || i.name === 'v').map((i) => i.id) as [string, string];
  const sum = addOp(doc, u, v, 'sum', 'open');
  assert.ok(sum.ok);
  return sum.doc;
};

test('lưu rồi đọc lại đúng không gian; người khác không thấy; xoá hết thì bỏ nháp', () => {
  const s = memory();
  const doc = build();
  assert.ok(saveSpace('an', doc, s, 1000));
  assert.deepEqual(items(loadSpace('an', s, 2000)!), items(doc));
  assert.equal(loadSpace('binh', s, 2000), null);
  assert.ok(hasDrafts(s));
  purgeDrafts('an', s);
  assert.ok(loadSpace('an', s, 2000));
  purgeDrafts('binh', s);
  assert.equal(loadSpace('an', s, 2000), null);
  saveSpace('an', doc, s, 1000);
  saveSpace('an', emptySpace(), s, 1000);
  assert.equal(s.length, 0);
});

test('quá 30 ngày hoặc nháp bị sửa tay thì bỏ', () => {
  const s = memory();
  saveSpace('an', build(), s, 1000);
  assert.equal(loadSpace('an', s, 1001 + DRAFT_MAX_AGE_MS), null);
  assert.equal(s.length, 0);
  for (const bad of ['x', '{}', '{"schema":1,"savedAt":0,"nextId":2,"steps":[{"id":"u:1","def":{"t":"cut"}}]}', '{"schema":1,"savedAt":0,"nextId":2,"steps":[{"id":"u:1","def":{"t":"xyz","at":[1,null,2]}}]}', '{"schema":1,"savedAt":0,"nextId":3,"steps":[{"id":"u:1","def":{"t":"vec","a":"u:2","b":"u:2"}}]}']) {
    s.setItem('geo.h3d.draft:an:~oxyz', bad);
    assert.equal(loadSpace('an', s, 10), null, bad);
  }
});
