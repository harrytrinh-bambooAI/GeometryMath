import assert from 'node:assert/strict';
import { test } from 'node:test';
import { parseHidden } from './adapter.ts';
import { DEFAULT_VIEW } from './camera.ts';
import { add as addStep, evaluate, remove, type Def, type Id, type Meas } from './doc.ts';
import { loadDraft, restoreFigure, saveDraft } from './figureDraft.ts';
import type { DraftStorage } from './draftPurge.ts';
import { dist } from './geometry.ts';
import { commit, startHistory, undo } from './history.ts';
import { addBuild, addMeasure, addPointOn, initialState, pointPos, renameObject, setFigureBase, withDoc, type FigureState } from './model.ts';
import { objectRows } from './panel.ts';
import { buildRender } from './render.ts';
import { buildSolid, type SolidSpec } from './solids.ts';
import type { ViewerSolid } from './types.ts';

// chóp đáy vuông cạnh 4, SA ⊥ đáy, SA = 3
const SPEC: SolidSpec = { k: 'pyramid', base: { k: 'square', a: 4 }, h: 3, foot: 'A' };
const CUBE: SolidSpec = { k: 'cube', a: 2 };
const solid = (spec: SolidSpec, hidden: string[] = []): ViewerSolid => {
  const r = buildSolid(spec);
  assert.ok(r.ok);
  return { ...r.solid, unit: null, unitSuffix: '', hiddenMeasures: parseHidden(hidden) };
};
const start = (spec: SolidSpec = SPEC, ...hidden: string[]) => initialState(solid(spec, hidden), 'locked');
const p = (s: FigureState, name: string): Id => s.ids.point.get(name)!;
const newId = (s: FigureState) => s.doc.steps.at(-1)!.id;
function make(s: FigureState, def: Def, opt?: Parameters<typeof addBuild>[2]) {
  const out = addBuild(s, def, opt);
  assert.notEqual(out.state, s, `${def.t}: ${out.notice?.text}`);
  return { s: out.state, id: newId(out.state) };
}
const val = (s: FigureState, id: Id) => {
  const r = evaluate(s.doc, s.given).get(id)!;
  assert.ok(r.ok, id);
  return r.v;
};
const measure = (s: FigureState, ref: Meas) => {
  const next = addMeasure(s, ref).state;
  assert.equal(next.measures.length, s.measures.length + 1, ref.kind);
  return next.measures.at(-1)!;
};
const ABC = (s: FigureState): [Id, Id, Id] => [p(s, 'A'), p(s, 'B'), p(s, 'C')];

/** Một ví dụ cho mỗi phép dựng đợt 2: tên phép, cách dựng, loại vật. */
function everything(s0: FigureState) {
  const P = (n: string) => p(s0, n);
  /** Phần tử thứ ba: phép dựng cần có trước (mã `u:1`). */
  const rows: Array<[Def, string, Def?]> = [
    [{ t: 'triPoint', p: [P('S'), P('B'), P('C')], what: 'centroid' }, 'point'],
    [{ t: 'centroid', of: [P('S'), P('A'), P('B'), P('C')] }, 'point'],
    [{ t: 'triFoot', at: P('A'), b: P('S'), c: P('B'), what: 'alt' }, 'point'],
    [{ t: 'foot', p: P('A'), on: 'b:f:SBC' }, 'point'],
    [{ t: 'foot', p: P('D'), on: 'b:f:SBC', along: 'b:e:SA' }, 'point'],
    [{ t: 'mirror', p: P('A'), over: 'b:f:SBC' }, 'point'],
    [{ t: 'meetLP', l: 'b:e:SB', p: 'u:1' }, 'point', { t: 'bisector', a: P('A'), b: P('S') }],
    [{ t: 'commonPerp', l1: 'b:e:SB', l2: 'b:e:AD', end: 0 }, 'point'],
    [{ t: 'centerOf', of: 'b:f:ABCD' }, 'point'],
    [{ t: 'lineThrough', p: P('S'), rel: 'par', to: 'b:e:AB' }, 'line'],
    [{ t: 'bisector', a: P('A'), b: P('C'), plane: 'b:f:ABCD' }, 'line'],
    [{ t: 'meetPP', p1: 'b:f:SAD', p2: 'b:f:SBC' }, 'line'],
    [{ t: 'bisector', a: P('S'), b: P('C') }, 'plane'],
    [{ t: 'planeThrough', p: P('A'), rel: 'perp', to: ['b:e:SC'] }, 'plane'],
    [{ t: 'planeThrough', l: 'b:e:AB', rel: 'perp', to: ['b:f:SCD'] }, 'plane'],
    [{ t: 'circleOf', p: [P('S'), P('B'), P('C')], what: 'circum' }, 'circle'],
    [{ t: 'circleOf', p: [P('A'), P('B'), P('C'), P('D')], what: 'in' }, 'circle'],
    [{ t: 'sphere', c: P('A'), by: { r: 2 } }, 'surface'],
    [{ t: 'sphere', c: P('A'), by: { through: P('B') } }, 'surface'],
    [{ t: 'sphere', c: P('A'), by: { tangent: 'b:f:SBC' } }, 'surface'],
    [{ t: 'sphereOf', of: [P('S'), P('A'), P('B'), P('C'), P('D')], what: 'circum' }, 'surface'],
    [{ t: 'sphereOf', of: ['b:f:ABCD', 'b:f:SAB', 'b:f:SBC', 'b:f:SCD', 'b:f:SAD'], what: 'in' }, 'surface'],
  ];
  return rows;
}

test('mỗi phép dựng đợt 2 ra một vật vẽ được, hoàn tác được, lưu nháp mở lại được', () => {
  const s0 = start();
  const bag = new Map<string, string>();
  const storage = { getItem: (k: string) => bag.get(k) ?? null, setItem: (k: string, v: string) => void bag.set(k, v), removeItem: (k: string) => void bag.delete(k) } as unknown as DraftStorage;
  for (const [def, kind, first] of everything(s0)) {
    const from = first ? make(s0, first).s : s0;
    const { s } = make(from, def);
    const id = s.doc.steps[from.doc.steps.length]!.id;
    assert.equal(val(s, id).kind, kind, def.t);
    const rm = buildRender(s, DEFAULT_VIEW, 600, 400);
    const before = buildRender(from, DEFAULT_VIEW, 600, 400);
    const count = (m: typeof rm) => m.points.length + m.lines.length + m.faces.length + m.circles.length + m.surfaces.length;
    assert.ok(count(rm) > count(before), `${def.t}: không có gì để vẽ`);
    assert.ok(!JSON.stringify([rm.points, rm.lines, rm.faces, rm.circles, rm.surfaces]).includes('null,"y"'), def.t);
    assert.equal(undo(commit(startHistory(from.doc), s.doc)).present, from.doc);
    assert.equal(withDoc(s, from.doc).doc.steps.length, from.doc.steps.length);
    assert.ok(saveDraft('u', 'l', s.given, s.doc, storage), def.t);
    assert.deepEqual(loadDraft('u', 'l', s.given, storage)!.steps, s.doc.steps, def.t);
    assert.equal(restoreFigure(s0, loadDraft('u', 'l', s.given, storage)!).broken.length, 0, def.t);
    assert.equal(objectRows(s.doc).length, s.doc.steps.length);
    assert.ok(objectRows(s.doc).every((r) => !r.how.includes('?') && r.name !== '?'), `${def.t}: ${JSON.stringify(objectRows(s.doc))}`);
  }
});

test('nháp lưu trước thẻ này vẫn mở được', () => {
  const s0 = start();
  const old = addStep(s0.doc, { t: 'onLine', line: 'b:e:SB', u: 0.5, src: 'mid' }, 'M').doc;
  const text = new Map<string, string>();
  const storage = { getItem: () => text.get('x') ?? null, setItem: (_: string, v: string) => void text.set('x', v), removeItem: () => void text.delete('x') } as unknown as DraftStorage;
  saveDraft('u', 'l', s0.given, old, storage);
  assert.equal(restoreFigure(s0, loadDraft('u', 'l', s0.given, storage)!).userPoints[0]!.name, 'M');
});

test('suy biến lúc kéo: vật vẫn ở danh sách kèm mã lí do, hết suy biến thì hiện lại đúng tên', () => {
  let s = addPointOn(start(), 'SB', { kind: 'free', t: 0.4 }).state;
  const M = newId(s);
  const made = make(s, { t: 'circleOf', p: [p(s, 'S'), M, p(s, 'C')], what: 'circum' });
  s = made.s;
  const at = (u: number) => withDoc(s, { ...s.doc, steps: s.doc.steps.map((x) => (x.id === M ? { ...x, def: { t: 'onLine' as const, line: 'b:e:SB', u, src: 'free' as const } } : x)) });
  const flat = at(0); // M trùng S
  assert.deepEqual(flat.broken, [{ id: made.id, why: 'same', root: made.id }]);
  assert.equal(flat.circles.length, 0);
  assert.equal(objectRows(flat.doc).length, 2);
  const back = withDoc(flat, at(0.7).doc);
  assert.equal(back.broken.length, 0);
  assert.equal(back.circles[0]!.label, s.circles[0]!.label);
});

test('vẽ lại đúng khi đổi kích thước hình; xoá vật gốc thì xoá cả vật con', () => {
  const s0 = start();
  const { s, id } = make(s0, { t: 'mirror', p: p(s0, 'S'), over: 'b:f:ABCD' });
  const name = s.userPoints[0]!.name;
  assert.equal(name, 'S′');
  const bigger = setFigureBase(s, { k: 'spec', spec: { ...SPEC, h: 5 } as SolidSpec }).state;
  assert.ok(dist(pointPos(bigger, name)!, pointPos(bigger, 'S')!) - 10 < 1e-9);
  const two = make(s, { t: 'lineThrough', p: id, rel: 'par', to: 'b:e:AB' });
  assert.deepEqual(remove(two.s.doc, id).removed, [id, two.id]);
});

test('một chạm nhiều vật: đường cao là chân + đoạn cùng nhóm; vuông góc chung là hai chân + đoạn; cầu kèm tâm', () => {
  const s0 = start();
  const alt = make(s0, { t: 'triFoot', at: p(s0, 'A'), b: p(s0, 'S'), c: p(s0, 'B'), what: 'alt' }, { join: p(s0, 'A') });
  assert.deepEqual(alt.s.doc.steps.map((x) => x.def.t), ['triFoot', 'seg']);
  assert.equal(remove(alt.s.doc, alt.id).removed.length, 2);
  const cp = make(s0, { t: 'commonPerp', l1: 'b:e:SB', l2: 'b:e:AD', end: 0 });
  // chân trên AD là đỉnh A: dùng A, không tạo điểm thứ hai
  assert.deepEqual(cp.s.doc.steps.map((x) => x.def.t), ['commonPerp', 'seg']);
  const ball = make(s0, { t: 'sphereOf', of: ['S', 'A', 'B', 'C', 'D'].map((n) => p(s0, n)), what: 'circum' }, { center: true });
  assert.deepEqual(ball.s.doc.steps.map((x) => x.def.t), ['sphereOf', 'centerOf']);
});

test('phép vô nghĩa lúc dựng: báo một câu, không thêm gì; trùng vật đã có thì không thêm', () => {
  const s0 = start();
  const bad = addBuild(s0, { t: 'meetPP', p1: 'b:f:ABCD', p2: 'b:f:ABCD' });
  assert.equal(bad.state, s0);
  assert.ok(bad.notice!.text);
  const one = make(s0, { t: 'centerOf', of: 'b:f:ABCD' }).s;
  assert.equal(addBuild(one, { t: 'centerOf', of: 'b:f:ABCD' }).state, one);
});

test('tên không trùng và đổi được', () => {
  let s = start();
  s = make(s, { t: 'triPoint', p: ABC(s), what: 'centroid' }).s;
  s = make(s, { t: 'triPoint', p: [p(s, 'S'), p(s, 'B'), p(s, 'C')], what: 'centroid' }).s;
  s = make(s, { t: 'sphere', c: p(s, 'A'), by: { r: 1 } }).s;
  s = make(s, { t: 'lineThrough', p: p(s, 'S'), rel: 'par', to: 'b:e:AB' }).s;
  const names = s.doc.steps.map((x) => x.name);
  assert.equal(new Set(names).size, names.length);
  assert.deepEqual(names, ['G', 'G1', 'S', 'd']);
  const id = s.doc.steps[0]!.id;
  assert.equal(renameObject(s, id, 'S'), null, 'trùng đỉnh');
  assert.equal(renameObject(s, id, 'gg'), null);
  assert.equal(renameObject(s, id, 'K')!.userPoints[0]!.name, 'K');
  assert.equal(renameObject(s, s.doc.steps[3]!.id, 'e')!.ids.line.get('ln:e'), s.doc.steps[3]!.id);
});

test('bốn loại góc có số đo và cung; đường tròn sau hình có khúc khuất', () => {
  const s = initialState(solid(SPEC), 'open');
  for (const ref of [
    { kind: 'angle', x: 'b:e:SB', y: 'b:e:AD' },
    { kind: 'angle', x: 'b:e:SC', y: 'b:f:ABCD' },
    { kind: 'angle', x: 'b:f:SBC', y: 'b:f:ABCD' },
    { kind: 'dihedral', p: p(s, 'S'), edge: 'b:e:BC', q: p(s, 'A') },
  ] as Meas[]) {
    const m = measure(s, ref);
    assert.ok(m.value > 0 && m.draw.kind === 'angle', JSON.stringify(ref));
  }
  assert.ok(buildRender(addMeasure(s, { kind: 'angle', x: 'b:e:SC', y: 'b:f:ABCD' }).state, DEFAULT_VIEW, 600, 400).traces.length > 0);
  const c = make(s, { t: 'circleOf', p: ['A', 'B', 'C', 'D'].map((n) => p(s, n)), what: 'circum' }).s;
  assert.ok(buildRender(c, DEFAULT_VIEW, 600, 400).circles[0]!.runs.some((r) => r.hidden));
});

// ------------------------------------------------------------------ luật ẩn
const hidden = (m: { hidden: boolean; text: string | null; value: number }) => m.hidden && m.text === null && Number.isNaN(m.value);

test('khóa: ảnh đối xứng đo tới điểm gốc bằng gấp đôi khoảng cách đề hỏi thì ẩn (qua mặt, đường, điểm)', () => {
  for (const [ask, over] of [
    ['dpp:A|S-B-C', 'b:f:SBC'],
    ['len:A-S', 'b:f:ABCD'],
    ['len:A-B', 'b:e:BC'],
  ] as const) {
    const s0 = start(SPEC, ask);
    const src = ask === 'len:A-S' ? 'S' : 'A';
    const { s, id } = make(s0, { t: 'mirror', p: p(s0, src), over });
    assert.ok(hidden(measure(s, { kind: 'len', a: p(s, src), b: id })), ask);
  }
  const s0 = start(SPEC, 'len:A-B');
  const via = make(s0, { t: 'mirror', p: p(s0, 'A'), over: p(s0, 'B') });
  assert.ok(hidden(measure(via.s, { kind: 'len', a: via.id, b: p(s0, 'A') })), 'qua điểm');
});

test('khóa: bán kính đường tròn, mặt cầu dựng thêm là độ dài: ẩn khi đề hỏi độ dài, hiện khi đề hỏi góc', () => {
  // cạnh đáy 4: đường tròn nội tiếp đáy r = 2
  const s0 = start(SPEC, 'len:S-A');
  for (const r of [3, 2]) {
    const { s, id } = make(s0, { t: 'sphere', c: p(s0, 'A'), by: { r } });
    assert.ok(hidden(measure(s, { kind: 'rad', of: id })), `r = ${r}`);
  }
  const half = start(SPEC, 'dll:S-A|B-C'); // = 4
  const { s, id } = make(half, { t: 'circleOf', p: ['A', 'B', 'C', 'D'].map((n) => p(half, n)), what: 'in' });
  assert.ok(hidden(measure(s, { kind: 'rad', of: id })));
  const angles = start(SPEC, 'ang:S-B-A');
  const inside = make(angles, { t: 'circleOf', p: ['A', 'B', 'C', 'D'].map((n) => p(angles, n)), what: 'in' });
  assert.equal(measure(inside.s, { kind: 'rad', of: inside.id }).text, '2');
  const asked = start(CUBE, 'len:A-B');
  const ball = make(asked, { t: 'sphere', c: p(asked, 'A'), by: { through: p(asked, 'B') } });
  assert.ok(hidden(measure(ball.s, { kind: 'rad', of: ball.id })));
});

test('khóa: góc giữa các vật dựng thêm ẩn khi đề hỏi góc; đề hỏi khoảng cách thì khoảng cách từ trọng tâm cũng ẩn', () => {
  const s0 = start(CUBE, 'ang:B′-A-B'); // 45°
  const diagonal = make(s0, { t: 'seg', a: p(s0, 'A'), b: p(s0, 'B′') });
  const a = make(diagonal.s, { t: 'lineThrough', p: p(s0, 'C'), rel: 'par', to: diagonal.id });
  assert.ok(hidden(measure(a.s, { kind: 'angle', x: a.id, y: 'b:e:AB' })));
  const d = start(SPEC, 'dpp:A|S-B-C');
  const g = make(d, { t: 'centroid', of: ['A', 'B', 'C'].map((n) => p(d, n)) });
  assert.ok(hidden(measure(g.s, { kind: 'dist', x: g.id, y: 'b:f:SBC' })));
});

test('20 vật đợt 2: kéo vẫn tính được mọi khung', () => {
  let s = addPointOn(start(SPEC, 'dpp:A|S-B-C'), 'SB', { kind: 'free', t: 0.4 }).state;
  const M = newId(s);
  const P = (n: string) => p(s, n);
  const more: Def[] = [['S', 'A', 'B'], ['S', 'C', 'D'], ['S', 'A', 'D']].map((t) => ({ t: 'triPoint', p: t.map(P) as [Id, Id, Id], what: 'in' }));
  for (const def of [...everything(s).flatMap(([d, , first]) => (first ? [first, d] : [d])), ...more]) s = addBuild(s, def).state;
  s = addMeasure(s, { kind: 'len', a: p(s, 'A'), b: M }).state;
  assert.ok(s.doc.steps.length >= 20);
});
