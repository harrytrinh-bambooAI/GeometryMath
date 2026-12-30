import assert from 'node:assert/strict';
import { test } from 'node:test';
import { parseHidden } from './adapter.ts';
import { DEFAULT_VIEW } from './camera.ts';
import { evaluate, type Def, type Id, type Meas } from './doc.ts';
import { startDrag, dragTo, handles } from './drag.ts';
import type { DraftStorage } from './draftPurge.ts';
import { loadDraft, saveDraft } from './figureDraft.ts';
import { dist } from './geometry.ts';
import { commit, startHistory, undo } from './history.ts';
import { addBuild, addMeasure, cutInfo, initialState, pointPos, setCut, setFigureBase, withDoc, type FigureState } from './model.ts';
import { objectRows } from './panel.ts';
import { buildRender } from './render.ts';
import { buildSolid, type SolidSpec } from './solids.ts';
import type { ViewerSolid } from './types.ts';

const CONE: SolidSpec = { k: 'cone', r: 3, h: 4 };
const CYL: SolidSpec = { k: 'cylinder', r: 2, h: 3 };
const BALL: SolidSpec = { k: 'sphere', r: 3 };
const CUBE: SolidSpec = { k: 'cube', a: 2 };
const solid = (spec: SolidSpec, hidden: string[] = []): ViewerSolid => {
  const r = buildSolid(spec);
  assert.ok(r.ok);
  return { ...r.solid, unit: null, unitSuffix: '', hiddenMeasures: parseHidden(hidden) };
};
const start = (spec: SolidSpec, ...hidden: string[]) => initialState(solid(spec, hidden), 'locked');
const p = (s: FigureState, name: string): Id => s.ids.point.get(name)!;
function make(s: FigureState, def: Def) {
  const out = addBuild(s, def);
  assert.notEqual(out.state, s, `${def.t}: ${out.notice?.text}`);
  return { s: out.state, id: out.state.doc.steps.at(-1)!.id };
}
const measure = (s: FigureState, ref: Meas) => {
  const next = addMeasure(s, ref).state;
  assert.equal(next.measures.length, s.measures.length + 1, ref.kind);
  return next.measures.at(-1)!;
};
const hidden = (m: { hidden: boolean; text: string | null; value: number }) => m.hidden && m.text === null && Number.isNaN(m.value);
const memory = () => {
  const bag = new Map<string, string>();
  return { getItem: (k: string) => bag.get(k) ?? null, setItem: (k: string, v: string) => void bag.set(k, v), removeItem: (k: string) => void bag.delete(k) } as unknown as DraftStorage;
};
const drawn = (s: FigureState) => {
  const m = buildRender(s, DEFAULT_VIEW, 600, 400);
  return m.points.length + m.lines.length + m.faces.length + m.circles.length + m.surfaces.length;
};

/** Mỗi phép một hàng: khối, các bước cần trước (mã `u:1`…), phép. */
const on = (uv: [number, number]): Def => ({ t: 'onSurface', s: 'b:s:0', uv });
const ROWS: Array<[SolidSpec, Def[], Def]> = [
  [CONE, [], on([0.3, 1.5])],
  [CONE, [on([0.3, 1.5])], { t: 'generator', s: 'b:s:0', p: 'u:1' }],
  [CYL, [on([0.3, 1.5])], { t: 'parallel', s: 'b:s:0', p: 'u:1' }],
  [BALL, [on([0.1, 0.7]), on([0.4, 0.6])], { t: 'greatCircle', s: 'b:s:0', p: ['u:1', 'u:2'] }],
  [CONE, [on([0.3, 1.5])], { t: 'tangentPlane', s: 'b:s:0', at: 'u:1' }],
  [BALL, [on([0.3, 0.7])], { t: 'tangentLine', s: 'b:s:0', at: 'u:1', turn: 30 }],
  [BALL, [{ t: 'onSurface', s: 'b:s:0', uv: [0, 1] }, { t: 'mirror', p: 'b:O', over: 'u:1' }], { t: 'touchFrom', s: 'b:s:0', p: 'u:2' }],
  [BALL, [{ t: 'onSurface', s: 'b:s:0', uv: [0, 1] }, { t: 'mirror', p: 'b:O', over: 'u:1' }], { t: 'touchCircle', s: 'b:s:0', p: 'u:2' }],
  [CYL, [on([0.2, 1]), { t: 'mirror', p: 'b:O', over: 'u:1' }], { t: 'tangentThrough', s: 'b:s:0', through: 'u:2', pick: 1 }],
  [CUBE, [], { t: 'cut', at: { k: 'face', face: 'b:f:ABCD' }, offset: 1, tiltU: 10, tiltV: 0 }],
  [CUBE, [], { t: 'cut', at: { k: 'three', p: ['b:A', 'b:C', 'b:B′'] }, offset: 0, tiltU: 0, tiltV: 0 }],
  [CONE, [], { t: 'cut', at: { k: 'point', at: 'b:O' }, offset: 2, tiltU: 20, tiltV: 0 }],
];

test('mỗi phép đợt 4 và mặt cắt ra vật vẽ được, hoàn tác được, lưu nháp mở lại được, dựng lại khi đổi kích thước', () => {
  for (const [spec, first, def] of ROWS) {
    const from = first.reduce((s, d) => make(s, d).s, start(spec));
    const { s } = make(from, def);
    assert.ok(drawn(s) > drawn(from), `${def.t}: không có gì để vẽ`);
    assert.equal(s.broken.length, 0, def.t);
    assert.equal(undo(commit(startHistory(from.doc), s.doc)).present, from.doc);
    assert.equal(withDoc(s, from.doc).doc, from.doc);
    const storage = memory();
    assert.ok(saveDraft('u', 'l', s.given, s.doc, storage), def.t);
    assert.deepEqual(loadDraft('u', 'l', s.given, storage)!.steps, s.doc.steps, def.t);
    assert.ok(objectRows(s.doc).every((r) => !r.how.includes('?') && r.name !== '?'), `${def.t}: ${JSON.stringify(objectRows(s.doc))}`);
    const bigger = setFigureBase(s, { k: 'spec', spec: spec.k === 'cube' ? { k: 'cube', a: 3 } : spec.k === 'sphere' ? { k: 'sphere', r: 4 } : { ...spec, h: 5 } as SolidSpec }).state;
    assert.equal(bigger.doc.steps.length, s.doc.steps.length);
  }
});

test('suy biến có mã, không mất khỏi danh sách; đỉnh thiết diện giữ tên khi kéo và đo được', () => {
  const made = make(start(CUBE), { t: 'cut', at: { k: 'face', face: 'b:f:ABCD' }, offset: 0.5, tiltU: 0, tiltV: 0 });
  const id = made.id;
  let s = made.s;
  const names = s.sections.get(id)!.vertices.map((v) => v.name);
  assert.deepEqual(names, ['M', 'N', 'P', 'Q']);
  s = addMeasure(s, { kind: 'len', a: p(s, 'M'), b: p(s, 'N') }).state;
  const moved = setCut(s, id, { offset: 1.5 });
  assert.deepEqual(moved.sections.get(id)!.vertices.map((v) => v.name), names);
  assert.equal(moved.measures.length, 1);
  const out = setCut(moved, id, { offset: 5 });
  assert.deepEqual(out.broken.map((b) => b.why), ['no-section', 'parent']);
  assert.equal(out.doc.steps.length, 2);
  assert.equal(setCut(out, id, { offset: 0.5 }).broken.length, 0);
  const tip = make(start(CONE), { t: 'onSurface', s: 'b:s:0', uv: [0.2, 1.5] });
  const g = make(tip.s, { t: 'generator', s: 'b:s:0', p: tip.id });
  const apex = withDoc(g.s, { ...g.s.doc, steps: g.s.doc.steps.map((x) => (x.id === tip.id ? { ...x, def: on([0.2, 2]) } : x)) });
  assert.deepEqual(apex.broken.map((b) => b.why), ['apex']);
});

test('điểm trên mặt kéo được và ở lại trên mặt', () => {
  const { s } = make(start(BALL), on([0.1, 0.6]));
  const name = s.userPoints[0]!.name;
  assert.ok(handles(s, {}).includes(name));
  const ctx = { view: DEFAULT_VIEW, width: 600, height: 400 };
  const at = buildRender(s, DEFAULT_VIEW, 600, 400).points.find((x) => x.name === name)!;
  const d = dragTo(startDrag(s, name, at.x, at.y, ctx, {})!, at.x + 40, at.y + 20);
  assert.ok(dist(pointPos(d.state, name)!, pointPos(s, name)!) > 0.1);
  assert.ok(Math.abs(dist(pointPos(d.state, name)!, [0, 0, 0]) - 3) < 1e-9);
});

test('khóa: đường sinh, đoạn tiếp tuyến, bán kính tiếp điểm, khoảng cách tới tiếp diện, cung bằng đáp số thì ẩn', () => {
  const cone = start(CONE, 'len:M-S'); // l = 5
  const tip = make(cone, on([0.3, 1.5]));
  const g = make(tip.s, { t: 'generator', s: 'b:s:0', p: tip.id });
  assert.ok(hidden(measure(g.s, { kind: 'size', of: g.id })));
  // cầu R = 3, P cách tâm 6: tiếp tuyến dài 3√3, đường tròn tiếp điểm r = 3√3/2
  const ball = start(BALL, 'len:O-M'); // đại lượng ẩn = R = 3
  const top = make(ball, { t: 'onSurface', s: 'b:s:0', uv: [0, 1] });
  const far = make(top.s, { t: 'mirror', p: 'b:O', over: top.id });
  const c = make(far.s, { t: 'touchCircle', s: 'b:s:0', p: far.id });
  // K-GEOH3D41: dựng trên điểm em đặt ở mặt cong nên ẩn dù không trùng đáp số
  assert.ok(hidden(measure(c.s, { kind: 'rad', of: c.id })));
  const plane = make(far.s, { t: 'tangentPlane', s: 'b:s:0', at: top.id });
  assert.ok(hidden(measure(plane.s, { kind: 'dist', x: 'b:O', y: plane.id })), 'tâm tới tiếp diện');
});

test('khóa: thanh kéo mặt cắt chỉ ghi phần trăm; diện tích, thể tích, góc trùng đề hỏi thì không ra chữ', () => {
  const cut: Def = { t: 'cut', at: { k: 'face', face: 'b:f:ABCD' }, offset: 0.5, tiltU: 45, tiltV: 0 };
  const info = (hide: string[], offset = 0.5, tiltU = 45) => {
    const { s, id } = make(start(CUBE, ...hide), { ...cut, offset, tiltU });
    return cutInfo(s, id)!;
  };
  const angle = info(['ang:B′-A-B']);
  assert.equal(angle.offsetText, null);
  assert.equal(angle.tiltText[0], null);
  assert.equal(angle.tiltText[1], '0°');
  const volume = info(['vol:*'], 1, 0);
  assert.deepEqual(volume.parts.map((x) => [x.volumeText, x.percentText]), [[null, '50%'], [null, '50%']]);
  // K-GEOH3D55: hỏi thể tích thì diện tích thiết diện (số trung gian) cũng không in; hỏi góc thì vẫn in
  assert.equal(volume.areaText, null);
  assert.notEqual(angle.areaText, null);
  assert.equal(info(['area:lat'], 1, 0).areaText, null);
  assert.equal(info(['ask:unknown'], 1, 0).ratioText, null);
  const open = make(initialState(solid(CUBE, ['vol:*']), 'open'), { ...cut, offset: 1, tiltU: 0 });
  assert.equal(cutInfo(open.s, open.id)!.parts[0]!.volumeText, '4');
  assert.ok(evaluate(open.s.doc, open.s.given).size > 0);
});
