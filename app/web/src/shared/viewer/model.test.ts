import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { Scene } from '../scene/types.ts';
import { fromScene } from './adapter.ts';
import { remove } from './doc.ts';
import { polygonArea, signedDist, planeFrom3 } from './geometry.ts';
import { applyTap, addPointOn, initialState, pointPos, sameSolid, setFigureBase, setLock, withDoc, type FigureState, type Target } from './model.ts';
import { buildSolid, setParam, type SolidSpec } from './solids.ts';
import type { ToolId } from './types.ts';

const solid = (spec: SolidSpec) => {
  const r = buildSolid(spec);
  assert.ok(r.ok);
  return r.solid;
};
const HKG01: SolidSpec = { k: 'pyramid', base: { k: 'square', a: 1 }, h: 1, foot: 'A' };
const P = (id: string): Target => ({ kind: 'point', id });
const taps = (s: FigureState, tool: ToolId, ...ts: Target[]) => ts.reduce((cur, t) => applyTap(cur, tool, t).state, s);

test('nón và trụ: mặt phẳng qua trục cho đúng thiết diện (SOM) = 12, (OMM′) = 24', () => {
  const cone = taps(initialState(solid({ k: 'cone', r: 3, h: 4 }), 'open'), 'plane', P('S'), P('O'), P('M'));
  assert.ok(Math.abs(polygonArea(cone.planes[0]!.poly) - 12) < 1e-9);
  const cylinder = taps(initialState(solid({ k: 'cylinder', r: 3, h: 4 }), 'open'), 'plane', P('O'), P('M'), P('M′'));
  assert.ok(Math.abs(polygonArea(cylinder.planes[0]!.poly) - 24) < 1e-9);
});

test('đổi sa từ 1 lên 2: mặt (SBD), giao tuyến, điểm và số đo đi theo hình', () => {
  let s = initialState(solid(HKG01), 'open');
  s = taps(s, 'plane', P('S'), P('B'), P('D'));
  s = addPointOn(s, 'SD', { kind: 'mid' }).state;
  s = taps(s, 'length', P('S'), P('A'));
  const next = setFigureBase(s, { k: 'spec', spec: setParam(HKG01, 'h', 2) }).state;
  assert.deepEqual(pointPos(next, 'M'), [0, 0.5, 1]);
  assert.equal(next.measures[0]!.value, 2);
  const [a, b, c] = ['S', 'B', 'D'].map((n) => pointPos(next, n)!);
  const plane = planeFrom3(a!, b!, c!)!;
  assert.ok(Math.abs(polygonArea(next.planes[0]!.poly) - 1.5) < 1e-9);
  assert.equal(next.planes[0]!.traces.length, s.planes[0]!.traces.length);
  for (const t of next.planes[0]!.traces) assert.ok(Math.abs(signedDist(plane, t.a)) < 1e-9 && Math.abs(signedDist(plane, t.b)) < 1e-9);
  assert.ok(next.planes[0]!.traces.some((t) => t.a[2] === 2 || t.b[2] === 2));
  // khung nhìn đứng yên
  assert.deepEqual([next.base.center, next.base.radius], [s.base.center, s.base.radius]);
});

test('xoá M thì đoạn SM mất; hoàn tác thì có lại cùng tên; điểm kéo dài của cạnh và mặt giữ mã cũ', () => {
  let s = initialState(solid(HKG01), 'open');
  s = addPointOn(s, 'AB', { kind: 'mid' }).state;
  s = taps(s, 'line', P('S'), P('M'));
  assert.deepEqual(s.segments.map((g) => g.id), ['SM']);
  const gone = withDoc(s, remove(s.doc, s.ids.point.get('M')!).doc);
  assert.equal(gone.userPoints.length + gone.segments.length, 0);
  const back = withDoc(gone, s.doc);
  assert.deepEqual([back.userPoints.map((p) => p.name), back.segments.map((g) => g.id)], [['M'], ['SM']]);
  s = taps(back, 'extend', { kind: 'line', id: 'SB' }, { kind: 'face', id: 'ABCD' });
  s = taps(s, 'plane', P('S'), P('B'), P('D'));
  assert.deepEqual(s.extensions.map((e) => e.id), ['ext:SB', 'ext:(ABCD)']);
});

test('đổi chân đường cao về tâm khi học sinh đã đặt điểm tên O: điểm của học sinh thành O1, có một câu báo', () => {
  let s = initialState(solid(HKG01), 'open');
  for (const t of [0.1, 0.2]) s = addPointOn(s, 'AB', { kind: 'free', t }).state;
  const rename = { ...s.doc, steps: s.doc.steps.map((x, i) => (i === 0 ? { ...x, name: 'O' } : x)) };
  s = withDoc(s, rename);
  const out = setFigureBase(s, { k: 'spec', spec: { ...HKG01, foot: 'center' } });
  assert.deepEqual(out.state.userPoints.map((p) => p.name), ['O1', 'N']);
  assert.match(out.notice!.text, /O thành O1/);
  assert.equal(out.state.base.points.filter((p) => p.name === 'O').length, 1);
});

test('khối hỏng thì giữ nguyên; niêm không mất khi mở khóa rồi hoàn tác', () => {
  const s = initialState(solid(HKG01), 'open');
  assert.equal(setFigureBase(s, { k: 'spec', spec: { k: 'sphere', r: -1 } }).state, s);
  const hidden = { ...solid(HKG01), hiddenMeasures: [{ kind: 'ang' as const, a: 'S', o: 'D', b: 'A' }] };
  let t = taps(initialState(hidden, 'locked'), 'angle', P('S'), P('D'), P('A'));
  assert.equal(t.measures[0]!.text, null);
  const doc = t.doc;
  t = withDoc(withDoc(setLock(t, 'open'), remove(doc, doc.steps[0]!.id).doc), doc);
  assert.equal(t.measures[0]!.text, null);
});

test('cảnh mới cùng nội dung là cùng một đề; khác toạ độ thì không', () => {
  assert.ok(sameSolid(solid(HKG01), solid(HKG01)));
  assert.ok(!sameSolid(solid(HKG01), solid({ ...HKG01, h: 2 })));
});

test('cảnh nón từ máy chủ (không có height) có mặt cong, mặt (SOM) đúng diện tích 12', () => {
  const scene = {
    schemaVersion: 1,
    figureType: 'solid',
    coordSource: 'template',
    template: 'cone',
    unit: 'cm',
    params: { r: 3, h: 4 },
    points: [{ name: 'S', x: 0, y: 0, z: 4 }, { name: 'O', x: 0, y: 0, z: 0 }, { name: 'M', x: 3, y: 0, z: 0 }],
    edges: [['S', 'O'], ['O', 'M'], ['S', 'M']],
    faces: [],
    surfaces: [{ kind: 'cone', center: [0, 0, 0], radius: 3, axis: [0, 0, 1], apex: [0, 0, 4], height: null }],
    chips: [],
    hiddenMeasures: [],
  } as unknown as Scene;
  const input = fromScene(scene);
  assert.deepEqual(input.surfaces, [{ kind: 'cone', center: [0, 0, 0], radius: 3, axis: [0, 0, 1], apex: [0, 0, 4] }]);
  assert.deepEqual(input.model, { k: 'cone', r: 3, h: 4 });
  const s = taps(initialState(input, 'open'), 'plane', P('S'), P('O'), P('M'));
  assert.ok(Math.abs(polygonArea(s.planes[0]!.poly) - 12) < 1e-9);
});
