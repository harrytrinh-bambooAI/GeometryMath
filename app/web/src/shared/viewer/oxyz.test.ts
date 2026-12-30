import assert from 'node:assert/strict';
import { test } from 'node:test';
import { evaluate, remove, type Doc } from './doc.ts';
import { saveDraft } from './figureDraft.ts';
import {
  addOp, compare, describe, emptySpace, items, ORIGIN, parseEntry, renameItem, SPACE, submit, type Sent,
} from './oxyz.ts';
import { axisTicks, clipLine, clipPlane, dragPoint, frameOf, nextFrame } from './oxyzView.ts';

const sent = (doc: Doc, text: string): Extract<Sent, { ok: true }> => {
  const r = submit(doc, text, 'open');
  assert.ok(r.ok, `${text}: ${r.ok ? '' : r.message}`);
  return r;
};
const build = (...lines: string[]) => lines.reduce((d, t) => sent(d, t).doc, emptySpace());
const byName = (doc: Doc, name: string) => {
  const it = items(doc).find((x) => x.name === name);
  assert.ok(it, `không có ${name} trong ${items(doc).map((x) => x.name)}`);
  return it;
};
const rows = (doc: Doc, name: string) => describe(doc, byName(doc, name).id, 'open').rows.map((r) => `${r.label}: ${r.text}`);

test('cảnh trống: chỉ có gốc toạ độ', () => {
  const out = evaluate(emptySpace(), SPACE);
  assert.deepEqual([...out.keys()], [ORIGIN]);
  assert.equal(items(emptySpace()).length, 0);
});

test('điểm: có tên, không tên, số lớn', () => {
  const doc = build('A(1; 2; 3)', '(800; 500; 7)', 'B = (-100000; 0; 1,5)');
  assert.deepEqual(items(doc).map((i) => [i.kind, i.name]), [['point', 'A'], ['point', 'M'], ['point', 'B']]);
  assert.deepEqual(rows(doc, 'M'), ['Toạ độ: M(800; 500; 7)']);
});

test('vectơ: (x;y;z), 2i − j + k, hai điểm', () => {
  const doc = build('u = (1; 0; −1)', 'v = 2i − j + k', 'A(1;1;1)', 'B(2;3;4)', 'vectơ AB', '→BA');
  const list = items(doc);
  assert.deepEqual(list.map((i) => i.kind), ['vector', 'vector', 'point', 'point', 'vector', 'vector']);
  assert.ok(rows(doc, 'v').includes('Toạ độ: v(2; −1; 1)'));
  assert.ok(rows(doc, 'AB').includes('Toạ độ: AB(1; 2; 3)'));
  assert.ok(rows(doc, 'AB').some((r) => r.startsWith('Độ dài: √14')));
  assert.ok(rows(doc, 'u').includes('Độ dài: √2'));
});

test('mặt phẳng, đường thẳng, mặt cầu', () => {
  const doc = build(
    '2x − y + 2z − 5 = 0',
    '(Q): z = 0',
    'x = 1 + 2t; y = −t; z = 3',
    'Δ: (x − 1)/2 = (y + 2)/(−3) = z/4',
    '(x−1)² + y² + (z+2)² = 9',
    'x^2 + y^2 + z^2 - 2x - 8 = 0',
    'mặt cầu tâm I(1; 1; 1) R = 2',
  );
  const kinds = items(doc).filter((i) => i.kind !== 'point').map((i) => `${i.kind} ${i.name}`);
  assert.deepEqual(kinds, ['plane (P)', 'plane (Q)', 'line d', 'line Δ', 'sphere (S)', 'sphere (S1)', 'sphere (S2)']);
  assert.ok(rows(doc, '(P)').includes('Phương trình: 2x − y + 2z − 5 = 0'));
  assert.ok(rows(doc, '(P)').includes('Vectơ pháp tuyến: (2; −1; 2)'));
  assert.ok(rows(doc, 'd').some((r) => r === 'Tham số: x = 1 + 2t; y = −t; z = 3'));
  assert.ok(rows(doc, '(S)').some((r) => r === 'Bán kính: 3'));
  assert.ok(rows(doc, '(S)').some((r) => r.startsWith('Tâm: ') && r.endsWith('(1; 0; −2)')));
});

test('số làm tròn có dấu ≈', () => {
  const doc = build('mặt cầu tâm (0;0;0) R = 1,2345');
  assert.ok(rows(doc, '(S)').some((r) => r.startsWith('Bán kính: ≈ ')));
});

test('gõ sai: chỉ đúng chỗ sai, không thêm gì', () => {
  const at = (text: string) => {
    const r = submit(emptySpace(), text, 'open');
    assert.equal(r.ok, false, text);
    return r.ok ? -1 : r.at;
  };
  assert.equal(at('A(1; 2; q)'), 8);
  assert.equal(at('(P): 2x − y + & = 0'), 14);
  assert.equal(at('u = 2i − j + &'), 13);
  assert.equal(at('A(1;2;200000)'), 6);
  for (const bad of ['', 'xin chào', '0x + 0y + 0z = 1', 'x² + y² + z² + 3 = 0', 'vectơ AB', 'mặt cầu tâm (1;2;3) R = −1']) at(bad);
  const zero = submit(emptySpace(), '0x = 1', 'open');
  assert.equal(!zero.ok && zero.message, 'Vectơ pháp tuyến phải khác 0.');
});

test('tên trùng thì từ chối', () => {
  const r = submit(build('A(1;2;3)'), 'A(0;0;0)', 'open');
  assert.equal(r.ok, false);
});

test('parseEntry phân loại', () => {
  const kind = (t: string) => {
    const r = parseEntry(t);
    return r.ok ? r.v.kind : r.why;
  };
  assert.equal(kind('x = 2'), 'plane');
  assert.equal(kind('I(1;2;3), R = 2'), 'ball');
  assert.equal(kind('u(1;2;3)'), 'vector');
  assert.equal(kind('M(1;2;3)'), 'point');
});

test('hai vật: vị trí, khoảng cách, góc', () => {
  const doc = build('z = 0', 'A(1; 1; 5)', 'd: x = 0; y = 0; z = t', 'x = 0');
  const c = (a: string, b: string) => compare(doc, byName(doc, a).id, byName(doc, b).id, 'open')!.rows.map((r) => r.text).join(' | ');
  assert.equal(c('A', '(P)'), 'Điểm nằm ngoài mặt phẳng | 5');
  assert.equal(c('d', '(P)'), 'Đường thẳng cắt mặt phẳng | 90°');
  assert.equal(c('(P)', '(Q)'), 'Hai mặt phẳng cắt nhau | 90°');
});

test('hai vectơ: tổng, hiệu, tích vô hướng, tích có hướng, góc; vẽ được', () => {
  const doc = build('u = (1;0;0)', 'v = (0;2;0)');
  const [u, v] = items(doc).map((i) => i.id) as [string, string];
  const c = compare(doc, u, v, 'open')!;
  const text = c.rows.map((r) => `${r.label}: ${r.text}`);
  assert.deepEqual(text, ['u + v: (1; 2; 0)', 'u − v: (1; −2; 0)', 'u · v: 0', '[u, v]: (0; 0; 2)', 'Góc: 90°', 'Quan hệ: Hai vectơ vuông góc']);
  assert.deepEqual(c.ops, ['sum', 'diff', 'cross']);
  const r = addOp(doc, u, v, 'cross', 'open');
  assert.ok(r.ok);
  assert.ok(r.ok && describe(r.doc, r.select, 'open').rows.some((x) => x.text.endsWith('(0; 0; 2)')));
});

test('xoá điểm thì vectơ theo điểm mất', () => {
  const doc = build('A(0;0;0)', 'B(1;1;1)', 'vectơ AB');
  assert.deepEqual(items(remove(doc, byName(doc, 'A').id).doc).map((i) => i.name), ['B']);
});

test('BÀI CÒN KHOÁ: hàm xử lý từ chối, không lộ số', () => {
  const doc = build('z = 0', 'A(1; 1; 5)', 'u = (1;2;2)', 'v = (0;1;0)');
  const s = submit(doc, 'B(1;1;1)', 'locked');
  assert.equal(s.ok, false);
  for (const i of items(doc)) assert.deepEqual(describe(doc, i.id, 'locked').rows, [], i.name);
  assert.equal(compare(doc, byName(doc, 'A').id, byName(doc, '(P)').id, 'locked'), null);
  assert.equal(compare(doc, byName(doc, 'u').id, byName(doc, 'v').id, 'locked'), null);
  assert.equal(addOp(doc, byName(doc, 'u').id, byName(doc, 'v').id, 'sum', 'locked').ok, false);
  const a = byName(doc, 'A').id;
  assert.equal(dragPoint(doc, a, 'x', (p) => [p[0] * 10, p[1] * 10], 20, 0, 0.1, 'locked'), doc);
});

test('kéo: theo trục và theo mặt phẳng toạ độ', () => {
  const doc = build('A(1; 1; 1)');
  const a = byName(doc, 'A').id;
  const screen = (p: readonly number[]): [number, number] => [p[0]! * 10, p[1]! * 20];
  const pos = (d: Doc) => (evaluate(d, SPACE).get(a) as unknown as { v: { pos: number[] } }).v.pos;
  assert.deepEqual(pos(dragPoint(doc, a, 'x', screen, 20, 40, 0.5, 'open')), [3, 1, 1]);
  assert.deepEqual(pos(dragPoint(doc, a, 'xy', screen, 20, 40, 0.5, 'open')), [3, 3, 1]);
  assert.equal(dragPoint(doc, a, 'z', screen, 20, 40, 0.5, 'open'), doc);
});

test('khung nhìn: tối thiểu, số lớn, không giật', () => {
  const empty = frameOf(emptySpace());
  assert.equal(empty.radius, 3);
  const small = build('A(1;1;1)');
  assert.equal(nextFrame(empty, small), empty);
  const far = build('A(1;1;1)', 'B(100000;0;0)');
  const f = nextFrame(empty, far);
  assert.ok(f.radius >= 50000 && f.radius < 200000, String(f.radius));
  // thêm vật nằm trong khung: không đổi
  assert.equal(nextFrame(f, sent(far, 'C(500;500;0)').doc), f);
  // xoá vật xa: thu lại
  assert.ok(nextFrame(f, small).radius === 3);
});

test('vạch trục: bước 1-2-5, không quá dày, gồm cỡ lớn', () => {
  for (const [lo, hi] of [[-3.6, 3.6], [-1, 100000], [-7, 13], [-120000, 120000]]) {
    const t = axisTicks(lo!, hi!);
    assert.ok(t.values.length >= 3 && t.values.length <= 9, `${lo}..${hi}: ${t.values.length}`);
    const m = t.step / 10 ** Math.floor(Math.log10(t.step));
    assert.ok([1, 2, 5].some((k) => Math.abs(m - k) < 1e-9), String(t.step));
    assert.ok(!t.values.includes(0));
  }
});

test('cắt mặt phẳng và đường thẳng theo khung', () => {
  const frame = { center: [0, 0, 0] as [number, number, number], radius: 3 };
  assert.equal(clipPlane({ n: [0, 0, 1], d: 0 }, frame).length, 4);
  assert.equal(clipPlane({ n: [0, 0, 1], d: 50 }, frame).length, 0);
  assert.equal(clipPlane({ n: [0.577350269, 0.577350269, 0.577350269], d: 0 }, frame).length, 6);
  const l = clipLine([0, 0, 0], [1, 0, 0], frame)!;
  assert.deepEqual(l.map((p) => Math.round(p[0]! * 10) / 10), [-3.6, 3.6]);
  assert.equal(clipLine([0, 0, 50], [1, 0, 0], frame), null);
});

test('nháp bài học không nhận phép dựng toạ độ', () => {
  const store = new Map<string, string>();
  const storage = { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => void store.set(k, v), removeItem: (k: string) => void store.delete(k) };
  for (const line of ['A(1;2;3)', 'u = (1;0;0)', 'z = 1', 'x = t; y = 0; z = 0']) {
    assert.equal(saveDraft('u1', 'l1', SPACE, build(line), storage as never), false, line);
  }
});

test('đổi tên: đúng dạng theo loại, không trùng', () => {
  const doc = build('A(1;1;1)', 'B(2;2;2)', 'u = (1;0;0)');
  const a = byName(doc, 'A').id;
  assert.equal(typeof renameItem(doc, a, 'B'), 'string');
  assert.equal(typeof renameItem(doc, a, 'abc'), 'string');
  assert.equal(typeof renameItem(doc, byName(doc, 'u').id, 'U'), 'string');
  const next = renameItem(doc, a, 'I');
  assert.ok(typeof next !== 'string' && items(next).some((i) => i.name === 'I'));
});
