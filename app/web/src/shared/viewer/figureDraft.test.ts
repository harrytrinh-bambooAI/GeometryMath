import assert from 'node:assert/strict';
import { test } from 'node:test';
import { parseHidden } from './adapter.ts';
import { add, emptyDoc, type Doc } from './doc.ts';
import { purgeDrafts } from './draftPurge.ts';
import { loadDraft, restoreFigure, sceneKey, saveDraft, DRAFT_MAX_AGE_MS } from './figureDraft.ts';
import { applyTap, initialState, setLock, type FigureState, type Target } from './model.ts';
import { buildSolid, type SolidSpec } from './solids.ts';
import type { ViewerSolid } from './types.ts';

const HKG01: SolidSpec = { k: 'pyramid', base: { k: 'square', a: 1 }, h: 1, foot: 'A' };
const solid = (spec: SolidSpec = HKG01): ViewerSolid => {
  const r = buildSolid(spec);
  assert.ok(r.ok);
  return { ...r.solid, unit: { symbol: 'a', value: 1 }, hiddenMeasures: parseHidden(['ang:S-D-A']) };
};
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
const P = (id: string): Target => ({ kind: 'point', id });
/** Đo góc SDA (đại lượng đề hỏi của HKG-01, 45°). */
const measured = (lock: 'locked' | 'open'): FigureState =>
  [P('S'), P('D'), P('A')].reduce((s, t) => applyTap(s, 'angle', t).state, initialState(solid(), lock));
const texts = (s: FigureState) => s.measures.map((m) => m.text);
const seg = (): Doc => add(emptyDoc(), { t: 'seg', a: 'b:A', b: 'b:C' }).doc;

test('lưu rồi đọc lại đúng phần vẽ thêm; nháp luôn về hình của đề', () => {
  const st = memory();
  const doc = measured('open').doc;
  assert.equal(saveDraft('u1', 'bai1', solid(), { ...doc, base: { k: 'spec', spec: HKG01 } }, st), true);
  assert.deepEqual(loadDraft('u1', 'bai1', solid(), st), doc);
});

test('nháp không chứa giá trị số đo, trạng thái đã mở hay trường lạ', () => {
  const st = memory();
  const open = measured('open');
  assert.ok(texts(open).includes('45°'));
  const dirty: Doc = { ...open.doc, steps: open.doc.steps.map((s) => ({ ...s, text: '45°', def: { ...s.def, value: 45 } }) as never) };
  saveDraft('u1', 'bai1', solid(), dirty, st);
  // giờ lưu và khóa hình là chuỗi số bất kỳ, không xét
  const { savedAt, sceneKey: key, ...rest } = JSON.parse([...st.m.values()][0]!) as Record<string, unknown>;
  assert.ok(savedAt && key);
  assert.doesNotMatch(JSON.stringify(rest), /45|°|text|value|sealed|lock|hidden/);
});

test('đo khi bài đang mở, tải lại ở trạng thái khóa thì không lộ số, mở khóa lại vẫn phải đo lại', () => {
  const st = memory();
  saveDraft('u1', 'bai1', solid(), measured('open').doc, st);
  const back = restoreFigure(initialState(solid(), 'locked'), loadDraft('u1', 'bai1', solid(), st)!);
  assert.equal(back.measures.length, 1);
  assert.deepEqual(texts(back), [null]);
  assert.doesNotMatch(JSON.stringify(back.measures), /45°/);
  assert.deepEqual(texts(setLock(back, 'open')), [null]);
});

test('tải lại khi bài đang mở thì số đo hiện như thường', () => {
  const back = restoreFigure(initialState(solid(), 'open'), measured('open').doc);
  assert.deepEqual(texts(back), ['45°']);
});

test('em khác, bài khác không thấy nháp; hai mã ghép khóa không đụng nhau', () => {
  const st = memory();
  saveDraft('u1', 'bai1', solid(), seg(), st);
  assert.equal(loadDraft('u2', 'bai1', solid(), st), null);
  assert.equal(loadDraft('u1', 'bai2', solid(), st), null);
  saveDraft('a:b', 'c', solid(), seg(), st);
  assert.equal(loadDraft('a', 'b:c', solid(), st), null);
});

test('hình của đề đổi thì bỏ nháp; chỉ đổi danh sách ẩn thì giữ', () => {
  const st = memory();
  saveDraft('u1', 'bai1', solid(), seg(), st);
  assert.ok(loadDraft('u1', 'bai1', { ...solid(), hiddenMeasures: [] }, st));
  assert.notEqual(sceneKey(solid()), sceneKey(solid({ ...HKG01, h: 2 })));
  assert.equal(loadDraft('u1', 'bai1', solid({ ...HKG01, h: 2 }), st), null);
  assert.equal(st.m.size, 0);
});

test('nháp quá cũ, hỏng hoặc quá lớn thì bỏ, không ném lỗi', () => {
  const st = memory();
  saveDraft('u1', 'bai1', solid(), seg(), st, 1000);
  assert.ok(loadDraft('u1', 'bai1', solid(), st, 1000 + DRAFT_MAX_AGE_MS));
  assert.equal(loadDraft('u1', 'bai1', solid(), st, 1001 + DRAFT_MAX_AGE_MS), null);
  assert.equal(st.m.size, 0);

  saveDraft('u1', 'bai1', solid(), seg(), st);
  const [key, good] = [...st.m][0]!;
  const d = JSON.parse(good) as { steps: Array<Record<string, unknown>> };
  const bad = [
    '{',
    'null',
    '[]',
    JSON.stringify({ ...d, schema: 2 }),
    JSON.stringify({ ...d, steps: 'x' }),
    JSON.stringify({ ...d, steps: [null] }),
    JSON.stringify({ ...d, steps: [{ id: 'u:1', def: { t: 'laser' } }] }),
    JSON.stringify({ ...d, steps: [{ id: 'u:1', def: { t: 'seg', a: 'u:9', b: 'b:A' } }] }),
    JSON.stringify({ ...d, steps: [{ id: 'u:1', def: { t: 'by3', p: ['b:A'] } }] }),
    JSON.stringify({ ...d, steps: [{ id: 'u:1', def: { t: 'measure', ref: { kind: 'x' } } }] }),
    JSON.stringify({ ...d, steps: [...d.steps, ...d.steps] }),
    JSON.stringify({ ...d, nextId: 1 }),
    ' '.repeat(100_000) + good,
  ];
  for (const raw of bad) {
    st.m.set(key, raw);
    assert.equal(loadDraft('u1', 'bai1', solid(), st), null, raw.slice(-80));
    assert.equal(st.m.size, 0);
  }
  let big = emptyDoc();
  for (let i = 0; i < 201; i++) big = add(big, { t: 'seg', a: 'b:A', b: 'b:C' }).doc;
  assert.equal(saveDraft('u1', 'bai1', solid(), big, st), false);
  assert.equal(st.m.size, 0);
});

test('xóa hết phần vẽ thì xóa nháp; máy không cho lưu thì không vỡ', () => {
  const st = memory();
  saveDraft('u1', 'bai1', solid(), seg(), st);
  saveDraft('u1', 'bai1', solid(), emptyDoc(), st);
  assert.equal(st.m.size, 0);
  const full = {
    ...memory(),
    setItem: () => {
      throw new Error('QuotaExceededError');
    },
  };
  assert.equal(saveDraft('u1', 'bai1', solid(), seg(), full), false);
  assert.equal(saveDraft('u1', 'bai1', solid(), seg(), undefined), false);
  assert.equal(loadDraft('u1', 'bai1', solid(), undefined), null);
});

test('đăng xuất xóa mọi nháp; em khác đăng nhập thì xóa nháp của người trước, giữ khóa khác của app', () => {
  const st = memory();
  st.setItem('geo.theme', 'x');
  saveDraft('u1', 'bai1', solid(), seg(), st);
  saveDraft('u2', 'bai1', solid(), seg(), st);
  purgeDrafts('u2', st);
  assert.equal(loadDraft('u1', 'bai1', solid(), st), null);
  assert.ok(loadDraft('u2', 'bai1', solid(), st));
  purgeDrafts(null, st);
  assert.deepEqual([...st.m.keys()], ['geo.theme']);
});

test('mở lại rồi đo tiếp: mã số đo mới không trùng mã đã lưu, kể cả số lớn', () => {
  const doc = measured('open').doc;
  const late: Doc = { ...doc, steps: doc.steps.map((s) => ({ ...s, name: 'm120' })) };
  const st = memory();
  assert.equal(saveDraft('u1', 'bai1', solid(), late, st), true);
  const back = restoreFigure(initialState(solid(), 'open'), loadDraft('u1', 'bai1', solid(), st)!);
  const more = [P('S'), P('B'), P('A')].reduce((s, t) => applyTap(s, 'angle', t).state, back);
  assert.equal(new Set(more.measures.map((m) => m.id)).size, 2);
});

// K-GEOH3D36 L6: nháp sửa tay không được đặt điểm lệch khỏi vị trí cố định theo cách dựng
const tampered = (...defs: Parameters<typeof add>[1][]) => {
  const st = memory();
  saveDraft('u1', 'bai1', solid(), defs.reduce((d, def) => add(d, def).doc, emptyDoc()), st);
  return loadDraft('u1', 'bai1', solid(), st);
};

test('nháp sửa tay: "trung điểm" đặt lệch được đưa về đúng 0,5; tỉ lệ và điểm tự do giữ nguyên', () => {
  const doc = tampered(
    { t: 'onLine', line: 'b:e:SB', u: 0.49, src: 'mid' },
    { t: 'onLine', line: 'b:e:SC', u: 0.49, src: 'ratio' },
    { t: 'onLine', line: 'b:e:SD', u: 0.49, src: 'free' },
  );
  assert.deepEqual(doc?.steps.map((s) => (s.def.t === 'onLine' ? s.def.u : null)), [0.5, 0.49, 0.49]);
});

test('nháp sửa tay: điểm ngoài đoạn hoặc trên đường kéo dài (màn không tạo được) thì bỏ nháp', () => {
  for (const u of [-0.01, 1.01]) assert.equal(tampered({ t: 'onLine', line: 'b:e:SB', u, src: 'free' }), null, String(u));
  for (const src of ['ratio', 'free', 'mid'] as const) {
    assert.equal(tampered({ t: 'extend', of: 'b:e:SB', k: 7.3 }, { t: 'onLine', line: 'u:1', u: 0.3, src }), null, src);
  }
});
