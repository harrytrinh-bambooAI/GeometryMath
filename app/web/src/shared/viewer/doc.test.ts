import assert from 'node:assert/strict';
import { test } from 'node:test';
import { fromCoords } from './adapter.ts';
import { add, baseSolid, clearSteps, emptyDoc, evaluate, remove, rename, setBase, setDef, setHidden, type Def, type Doc, type Res } from './doc.ts';
import { canRedo, canUndo, commit, HISTORY_LIMIT, redo, startHistory, undo } from './history.ts';
import { buildSolid, setParam, type SolidSpec } from './solids.ts';
import type { ViewerSolid } from './types.ts';

const HKG01: SolidSpec = { k: 'pyramid', base: { k: 'square', a: 1 }, h: 1, foot: 'A' };
const given = (spec: SolidSpec): ViewerSolid => {
  const r = buildSolid(spec);
  assert.ok(r.ok);
  return r.solid;
};
/** Dựng lần lượt; trả tài liệu và mã các vật vừa thêm. */
function build(doc: Doc, ...defs: Array<(ids: string[]) => Def>): { doc: Doc; ids: string[] } {
  const ids: string[] = [];
  for (const def of defs) {
    const r = add(doc, def(ids));
    doc = r.doc;
    ids.push(r.id);
  }
  return { doc, ids };
}
const spec = (doc: Doc, s: SolidSpec): Doc => {
  const next = setBase(doc, { k: 'spec', spec: s });
  assert.ok(next);
  return next;
};
const point = (res: Map<string, Res>, id: string) => {
  const r = res.get(id);
  assert.ok(r?.ok && r.v.kind === 'point', `${id}: ${JSON.stringify(r)}`);
  return r.v.pos;
};
const closeVec = (a: readonly number[], b: readonly number[]) =>
  assert.ok(a.every((x, i) => Math.abs(x - b[i]!) < 1e-9), `${a.join(';')} khác ${b.join(';')}`);
const why = (res: Map<string, Res>, id: string) => {
  const r = res.get(id);
  assert.ok(r, `thiếu ${id}`);
  return r.ok ? 'ok' : `${r.why}@${r.root}`;
};
const mid = (line: string): Def => ({ t: 'onLine', line, u: 0.5, src: 'mid' });

test('vật của hình gốc có mã ổn định: đỉnh, cạnh, mặt', () => {
  const res = evaluate(emptyDoc(), given(HKG01));
  for (const id of ['b:S', 'b:D', 'b:e:SD', 'b:e:AB', 'b:f:SAD', 'b:f:ABCD']) assert.ok(res.get(id)?.ok, id);
});

test('HKG-01, M trung điểm SD: SA từ 1 lên 2 thì M = (0; 0,5; 1)', () => {
  const g = given(HKG01);
  const { doc, ids } = build(emptyDoc(), () => mid('b:e:SD'));
  closeVec(point(evaluate(doc, g), ids[0]!), [0, 0.5, 0.5]);
  closeVec(point(evaluate(spec(doc, setParam(HKG01, 'h', 2)), g), ids[0]!), [0, 0.5, 1]);
});

test('đáy thang: AD cắt BC tại (0; 2; 0); đổi sang vuông thì song song; đổi lại thì hiện lại đúng mã', () => {
  const trapezoid: SolidSpec = { k: 'pyramid', base: { k: 'trapezoid', a: 2, b: 1, h: 1, dx: 0 }, h: 1, foot: 'A' };
  const square: SolidSpec = { k: 'pyramid', base: { k: 'square', a: 1 }, h: 1, foot: 'A' };
  const g = given(trapezoid);
  const { doc, ids } = build(
    emptyDoc(),
    () => ({ t: 'meetLL', l1: 'b:e:AD', l2: 'b:e:BC', within: 'line' }),
    ([k]) => ({ t: 'seg', a: 'b:S', b: k! }),
  );
  const [k, sk] = ids as [string, string];
  closeVec(point(evaluate(doc, g), k), [0, 2, 0]);
  const asSquare = evaluate(spec(doc, square), g);
  assert.equal(why(asSquare, k), `parallel@${k}`);
  assert.equal(why(asSquare, sk), `parent@${k}`);
  const back = spec(spec(doc, square), trapezoid);
  assert.deepEqual(back.steps, doc.steps);
  closeVec(point(evaluate(back, g), k), [0, 2, 0]);
});

test('giao trong đoạn thì mất khi ra ngoài; hai đường chéo nhau báo skew', () => {
  const trapezoid: SolidSpec = { k: 'pyramid', base: { k: 'trapezoid', a: 2, b: 1, h: 1, dx: 0 }, h: 1, foot: 'A' };
  const { doc, ids } = build(
    emptyDoc(),
    () => ({ t: 'meetLL', l1: 'b:e:AD', l2: 'b:e:BC', within: 'segment' }),
    () => ({ t: 'meetLL', l1: 'b:e:SA', l2: 'b:e:BC', within: 'line' }),
    () => ({ t: 'meetLL', l1: 'b:e:AB', l2: 'b:e:AB', within: 'line' }),
  );
  const res = evaluate(doc, given(trapezoid));
  assert.equal(why(res, ids[0]!), `outside@${ids[0]}`);
  assert.equal(why(res, ids[1]!), `skew@${ids[1]}`);
  assert.equal(why(res, ids[2]!), `same@${ids[2]}`);
});

test('đổi đáy tứ giác sang tam giác: vật dựng từ D báo base-gone, đổi về thì có lại', () => {
  const tri: SolidSpec = { k: 'pyramid', base: { k: 'triEq', a: 1 }, h: 1, foot: 'A' };
  const g = given(HKG01);
  const { doc, ids } = build(emptyDoc(), () => mid('b:e:SD'), ([m]) => ({ t: 'seg', a: 'b:A', b: m! }));
  const res = evaluate(spec(doc, tri), g);
  assert.equal(why(res, ids[0]!), `base-gone@${ids[0]}`);
  assert.equal(why(res, ids[1]!), `parent@${ids[0]}`);
  assert.equal(why(evaluate(spec(spec(doc, tri), HKG01), g), ids[1]!), 'ok');
});

test('mặt phẳng ba điểm, ba điểm thẳng hàng, kéo dài cạnh và mặt, số đo giữ mã chứ không giữ giá trị', () => {
  const { doc, ids } = build(
    emptyDoc(),
    () => mid('b:e:SD'),
    () => ({ t: 'by3', p: ['b:S', 'b:B', 'b:D'] }),
    ([m]) => ({ t: 'by3', p: ['b:S', m!, 'b:D'] }),
    () => ({ t: 'extend', of: 'b:e:AB', k: 1 }),
    () => ({ t: 'extend', of: 'b:f:ABCD', k: 2 }),
    ([m]) => ({ t: 'measure', ref: { kind: 'ang3', a: 'b:S', o: m!, b: 'b:A' } }),
  );
  const res = evaluate(doc, given(HKG01));
  const plane = res.get(ids[1]!);
  assert.ok(plane?.ok && plane.v.kind === 'plane' && plane.v.poly.length === 3);
  assert.equal(why(res, ids[2]!), `collinear@${ids[2]}`);
  const line = res.get(ids[3]!);
  assert.ok(line?.ok && line.v.kind === 'line');
  closeVec(line.v.a, [-1, 0, 0]);
  closeVec(line.v.b, [2, 0, 0]);
  const face = res.get(ids[4]!);
  assert.ok(face?.ok && face.v.kind === 'plane');
  closeVec(face.v.poly[0]!, [-0.5, -0.5, 0]);
  const m = res.get(ids[5]!);
  assert.ok(m?.ok && m.v.kind === 'measure');
  assert.deepEqual(Object.keys(m.v), ['kind', 'ref']);
});

test('xoá M có 3 vật phụ thuộc: còn 0; hoàn tác: đủ 4; làm lại: còn 0', () => {
  const g = given(HKG01);
  const { doc, ids } = build(
    emptyDoc(),
    () => mid('b:e:SD'),
    ([m]) => ({ t: 'seg', a: 'b:A', b: m! }),
    ([, am]) => mid(am!),
    ([m]) => ({ t: 'measure', ref: { kind: 'len', a: m!, b: 'b:B' } }),
  );
  const del = remove(doc, ids[0]!);
  assert.deepEqual(del.removed, ids);
  assert.equal(del.doc.steps.length, 0);
  let h = commit(startHistory(doc), del.doc);
  h = undo(h);
  assert.equal(h.present.steps.length, 4);
  const res = evaluate(h.present, g);
  assert.ok(ids.every((id) => res.get(id)?.ok));
  assert.equal(redo(h).present.steps.length, 0);
});

test('xoá vật giữa chuỗi giữ vật đứng trước; vật của hình gốc không xoá được; mã không dùng lại', () => {
  const { doc, ids } = build(emptyDoc(), () => mid('b:e:SD'), () => mid('b:e:SB'), ([m]) => ({ t: 'seg', a: 'b:A', b: m! }));
  assert.deepEqual(remove(doc, ids[2]!).removed, [ids[2]]);
  const same = remove(doc, 'b:e:SD');
  assert.equal(same.doc, doc);
  assert.deepEqual(same.removed, []);
  const next = add(remove(doc, ids[2]!).doc, mid('b:e:SC'));
  assert.ok(!ids.includes(next.id));
  assert.equal(clearSteps(doc).steps.length, 0);
  assert.equal(clearSteps(doc).nextId, doc.nextId);
});

test('đổi tên không đổi mã; ẩn/hiện; không cho trỏ tới vật đứng sau hoặc không có', () => {
  const { doc, ids } = build(emptyDoc(), () => mid('b:e:SD'), ([m]) => ({ t: 'seg', a: 'b:A', b: m! }));
  const [m, am] = ids as [string, string];
  assert.equal(rename(doc, m, 'K').steps[0]!.name, 'K');
  assert.equal(rename(doc, m, 'K').steps[0]!.id, m);
  assert.equal(setHidden(doc, am, true).steps[1]!.hiddenByUser, true);
  assert.equal(rename(doc, 'u:999', 'K'), doc);
  assert.throws(() => add(doc, mid('u:999')));
  assert.throws(() => setDef(doc, m, mid(am)));
  assert.equal(setDef(doc, m, { t: 'onLine', line: 'b:e:SD', u: 0.25, src: 'free' }).steps.length, 2);
});

test('base given / spec / moved: khối hỏng bị từ chối, hình kéo tự do chỉ đổi điểm, đại lượng ẩn đi theo đề', () => {
  const g: ViewerSolid = { ...fromCoords('pyramid', { A: [0, 0, 0], B: [1, 0, 0], C: [1, 1, 0], D: [0, 1, 0], S: [0, 0, 1] }, { params: { a: 1 }, hiddenMeasures: ['góc SDA'] }), chips: ['SA = a'] };
  assert.equal(setBase(emptyDoc(), { k: 'spec', spec: { k: 'sphere', r: 0 } }), null);
  assert.equal(baseSolid({ k: 'given' }, g), g);
  const bigger = baseSolid({ k: 'spec', spec: setParam(HKG01, 'a', 3) }, g);
  assert.deepEqual(bigger.hiddenMeasures, g.hiddenMeasures);
  assert.deepEqual(bigger.unit, g.unit);
  assert.deepEqual(bigger.chips, g.chips);
  const moved = baseSolid({ k: 'moved', at: { S: [0, 0, 2] } }, g);
  closeVec(moved.points.find((p) => p.name === 'S')!.pos, [0, 0, 2]);
  assert.equal(moved.edges, g.edges);
});

test('mặt cong có mã b:s:n', () => {
  const res = evaluate(emptyDoc(), given({ k: 'cone', r: 1, h: 2 }));
  assert.ok(res.get('b:s:0')?.ok);
});

test('lịch sử: không ghi khi không đổi, ghi mới thì mất nhánh làm lại, tối đa 100 bước', () => {
  let h = startHistory(0);
  assert.equal(commit(h, 0), h);
  assert.equal(undo(h), h);
  assert.equal(redo(h), h);
  for (let i = 1; i <= 150; i++) h = commit(h, i);
  assert.equal(h.past.length, HISTORY_LIMIT);
  h = undo(undo(h));
  assert.equal(h.present, 148);
  assert.ok(canRedo(h));
  h = commit(h, 999);
  assert.ok(!canRedo(h) && canUndo(h));
});

test('tính lại toàn bộ tài liệu 60 vật dưới 2 ms (trung vị)', (t) => {
  const prism: SolidSpec = { k: 'prism', base: { k: 'ngon', n: 8, a: 1 }, h: 3, shift: [0, 0] };
  const g = given(prism);
  let doc = spec(emptyDoc(), prism);
  const L = 'ABCDEFGH';
  for (let i = 0; i < 10; i++) {
    const x = L[i % 8]!;
    const r = build(
      doc,
      () => mid(`b:e:${x}${x}′`),
      () => mid('b:e:AB'),
      ([p, q]) => ({ t: 'seg', a: p!, b: q! }),
      ([, , s]) => ({ t: 'meetLL', l1: s!, l2: 'b:e:AB', within: 'line' }),
      ([p, q]) => ({ t: 'by3', p: [p!, q!, 'b:E′'] }),
      ([p]) => ({ t: 'measure', ref: { kind: 'len', a: p!, b: 'b:A' } }),
    );
    doc = r.doc;
  }
  assert.equal(doc.steps.length, 60);
  const ms: number[] = [];
  for (let i = 0; i < 300; i++) {
    const t0 = performance.now();
    evaluate(doc, g);
    ms.push(performance.now() - t0);
  }
  ms.sort((a, b) => a - b);
  t.diagnostic(`60 vật: trung vị ${ms[150]!.toFixed(3)} ms, p95 ${ms[285]!.toFixed(3)} ms`);
  assert.ok(ms[150]! < 2, `trung vị ${ms[150]} ms`);
});

test('bốn kiểu mới: đoạn hay đường thẳng, mặt có biên hay không, số đo giữa hai vật bất kỳ, xoá cả nhóm', () => {
  const { doc, ids } = build(
    emptyDoc(),
    () => ({ t: 'extend', of: 'b:e:AB', k: 1 }),
    () => ({ t: 'by3', p: ['b:S', 'b:B', 'b:D'] }),
    ([, p]) => ({ t: 'extend', of: p!, k: 2 }),
    ([, p]) => ({ t: 'measure', ref: { kind: 'dist', x: 'b:A', y: p! } }),
  );
  const res = evaluate(doc, given(HKG01));
  const val = (id: string) => {
    const r = res.get(id);
    assert.ok(r?.ok, id);
    return r.v;
  };
  assert.deepEqual([val('b:e:AB'), val(ids[0]!)].map((v) => v.kind === 'line' && v.ext), ['segment', 'line']);
  assert.deepEqual([val('b:f:ABCD'), val(ids[1]!), val(ids[2]!)].map((v) => v.kind === 'plane' && v.bounded), [true, false, false]);
  const plane = val(ids[1]!);
  assert.deepEqual(val(ids[2]!), plane);
  assert.deepEqual(remove(doc, ids[1]!).removed, [ids[1], ids[2], ids[3]]);

  const foot = add(emptyDoc(), mid('b:e:AB'), undefined, 1);
  const segment = add(foot.doc, { t: 'seg', a: 'b:S', b: foot.id }, undefined, 1);
  const other = add(segment.doc, mid('b:e:SD'));
  const on = add(other.doc, mid(segment.id));
  assert.deepEqual(remove(on.doc, segment.id).removed, [foot.id, segment.id, on.id]);
});
