import assert from 'node:assert/strict';
import { test } from 'node:test';
import { DEFAULT_VIEW, type ViewState } from './camera.ts';
import { applyTap, initialState, type FigureState } from './model.ts';
import { pick } from './pick.ts';
import type { Target } from './model.ts';
import { buildRender, inPoly, type RenderModel } from './render.ts';
import { buildSolid, type SolidSpec } from './solids.ts';

const W = 800;
const H = 600;
const solid = (spec: SolidSpec) => {
  const r = buildSolid(spec);
  assert.ok(r.ok);
  return r.solid;
};
const state = (spec: SolidSpec) => initialState(solid(spec), 'open');
const draw = (s: FigureState, view: Partial<ViewState> = {}) => buildRender(s, { ...DEFAULT_VIEW, ...view }, W, H);
const line = (rm: RenderModel, id: string) => rm.lines.find((l) => l.id === id)!;
const circle = (rm: RenderModel, id: string) => rm.circles.find((c) => c.id === id)!;
const screen = (rm: RenderModel, x: number, y: number, z: number) => rm.proj.project([x, y, z]);
const hidden = (c: RenderModel['circles'][number]) => c.runs.filter((r) => r.hidden);
const CONE: SolidSpec = { k: 'cone', r: 3, h: 4 };
const CYL: SolidSpec = { k: 'cylinder', r: 3, h: 4 };
const BALL: SolidSpec = { k: 'sphere', r: 3 };
const ALL = { points: true, lines: true, faces: true, surfaces: true };

test('nón: trục SO và bán kính OM nét đứt, đường sinh SM phía trước nét liền', () => {
  const rm = draw(state(CONE));
  assert.equal(line(rm, 'SO').style, 'dashed');
  assert.equal(line(rm, 'MO').style, 'dashed');
  assert.equal(line(rm, 'SM').style, 'solid');
});

test('đường tròn đáy nón, xích đạo cầu: nửa khuất nét đứt; đáy trên của trụ nhìn từ trên thì liền cả vòng', () => {
  const cone = circle(draw(state(CONE)), 'đáy-0');
  assert.equal(cone.style, 'mixed');
  assert.equal(hidden(cone).length >= 1, true);
  assert.equal(circle(draw(state(BALL)), 'xích-đạo-0').style, 'mixed');
  const cyl = draw(state(CYL));
  assert.equal(circle(cyl, 'đáy-trên-0').style, 'solid');
  assert.equal(circle(cyl, 'đáy-dưới-0').style, 'mixed');
});

test('đường biên: nón hai đường sinh tới 53°, không còn ở 54°; trụ hai; cầu là vòng tròn bán kính R', () => {
  assert.equal(draw(state(CONE)).surfaces[0]!.outline.length, 2);
  assert.equal(draw(state(CONE), { pitch: 54 }).surfaces[0]!.outline.length, 0);
  assert.equal(draw(state(CYL)).surfaces[0]!.outline.length, 2);
  const rm = draw(state(BALL));
  const ball = rm.surfaces[0]!.ball!;
  assert.ok(Math.abs(ball.r - 3 * rm.proj.pxPerUnit) < 1e-9);
});

test('thân tô: đa giác bao của nón chứa đỉnh và đáy; đáy chỉ tô khi nhìn thấy', () => {
  const rm = draw(state(CONE));
  const s = rm.surfaces[0]!;
  assert.equal(s.id, 'b:s:0');
  for (const z of [0.1, 2, 3.9]) {
    const p = screen(rm, 0, 0, z);
    assert.ok(inPoly(s.body, p.x, p.y), `z = ${z}`);
  }
  assert.deepEqual(s.caps, []);
  assert.deepEqual(draw(state(CONE), { pitch: -30 }).surfaces[0]!.caps.map((c) => c.id), ['b:s:0:base']);
  assert.deepEqual(draw(state(CYL)).surfaces[0]!.caps.map((c) => c.id), ['b:s:0:top']);
});

test('HKG-06: cầu ngoại tiếp không đổi nét của cạnh lập phương ở mọi góc nhìn', () => {
  const withBall = state({ k: 'sphereCube', a: 2 });
  const cube = state({ k: 'cube', a: 2 });
  for (const view of [{}, { yaw: -90, pitch: 0 }, { yaw: 137, pitch: -40 }]) {
    const a = draw(withBall, view);
    const b = draw(cube, view);
    assert.deepEqual(line(a, 'AB').runs, line(b, 'AB').runs);
    assert.deepEqual(a.lines.map((l) => l.style), b.lines.map((l) => l.style));
  }
});

test('chạm giữa thân nón chọn b:s:0; chạm đáy từ dưới chọn đáy; ngoài khối thì không', () => {
  const s = state(CONE);
  const rm = draw(s);
  const p = screen(rm, -0.5, 1.5, 1);
  const hit = pick(rm, p.x, p.y, ALL);
  assert.deepEqual(hit?.target, { kind: 'face', id: 'b:s:0' });
  assert.equal(pick(rm, p.x, p.y, { points: true, lines: true, faces: true }), null);
  assert.equal(pick(rm, 5, 5, ALL), null);
  const picked = applyTap(s, 'select', hit!.target).state.selection;
  assert.deepEqual(picked, { kind: 'surface', id: 'b:s:0', label: 'Mặt xung quanh hình nón' });

  const below = draw(s, { pitch: -60 });
  const q = screen(below, -1, 1.2, 0);
  const cap = pick(below, q.x, q.y, ALL);
  assert.deepEqual(cap?.target, { kind: 'face', id: 'b:s:0:base' });
  assert.equal(applyTap(s, 'select', cap!.target).state.selection?.label, 'Đáy hình nón');
});

test('trụ, cầu: chạm đáy trên và thân; điểm được ưu tiên hơn thân', () => {
  const rm = draw(state(CYL));
  const top = screen(rm, -1, 1, 4);
  assert.equal(pick(rm, top.x, top.y, ALL)?.target.id, 'b:s:0:top');
  const body = screen(rm, 3 * Math.cos(1), 3 * Math.sin(1), 1.5);
  assert.equal(pick(rm, body.x, body.y, ALL)?.target.id, 'b:s:0');
  const m = rm.points.find((x) => x.name === 'M')!;
  assert.deepEqual(pick(rm, m.x, m.y, ALL)?.target, { kind: 'point', id: 'M' });
  const ball = draw(state(BALL));
  const c = screen(ball, 0, 0, 1.5);
  assert.equal(pick(ball, c.x, c.y, ALL)?.target.id, 'b:s:0');
});

test('lật úp và dời khung: chạm vẫn đúng chỗ', () => {
  const rm = draw(state(CONE), { roll: true, panX: 60, panY: -30, zoom: 1.4 });
  const p = screen(rm, -0.5, 1.5, 1);
  assert.equal(pick(rm, p.x, p.y, ALL)?.target.id, 'b:s:0');
});

/** HKN-08: chóp đáy vuông cạnh a, SA = a, hỏi d(B, (SAC)); mặt phẳng (SAC) do học sinh dựng nằm trong khối. */
test('mặt phẳng tự dựng chạm được dù nằm trong khối; ngoài nó vẫn chọn mặt khối; d(B, (SAC)) khi khóa không ra số', () => {
  const pyramid = solid({ k: 'pyramid', base: { k: 'square', a: 1 }, h: 1, foot: 'A' });
  const locked = initialState({ ...pyramid, hiddenMeasures: [{ kind: 'dpp', p: 'B', plane: ['S', 'A', 'C'] }] }, 'locked');
  const s = (['S', 'A', 'C'] as const).reduce((cur, id) => applyTap(cur, 'plane', { kind: 'point', id }).state, locked);
  const rm = draw(s);
  const plane = rm.faces.find((f) => f.id === '(SAC)')!;
  let onPlane: Target | undefined;
  let offPlane = 0;
  for (let x = 0; x < W; x += 6) {
    for (let y = 0; y < H; y += 6) {
      const hit = pick(rm, x, y)?.target;
      if (hit?.kind !== 'face') continue;
      if (inPoly(plane.pts, x, y)) {
        assert.equal(hit.id, '(SAC)', `(${x}, ${y})`);
        onPlane = hit;
      } else {
        assert.notEqual(hit.id, '(SAC)');
        offPlane++;
      }
    }
  }
  assert.ok(onPlane && offPlane > 0);
  const measured = [{ kind: 'point', id: 'B' } as const, onPlane].reduce((cur, t) => applyTap(cur, 'length', t).state, s);
  assert.equal(measured.measures[0]!.label, 'd(B, (SAC))');
  assert.equal(measured.measures[0]!.hidden, true);
  assert.equal(measured.measures[0]!.text, null);
});

test('công cụ Mở rộng chỉ nhắm mặt của khối, mặt phẳng dựng thêm không chắn', () => {
  const s = (['S', 'A', 'C'] as const).reduce(
    (cur, id) => applyTap(cur, 'plane', { kind: 'point', id }).state,
    state({ k: 'pyramid', base: { k: 'square', a: 1 }, h: 1, foot: 'A' }),
  );
  const rm = draw(s);
  const pts = rm.faces.find((f) => f.id === '(SAC)')!.pts;
  const x = (pts[0]!.x + pts[1]!.x + pts[2]!.x) / 3;
  const y = (pts[0]!.y + pts[1]!.y + pts[2]!.y) / 3;
  const hit = pick(rm, x, y, { points: false, lines: false, faces: true, planes: false });
  assert.ok(hit && hit.target.id !== '(SAC)', JSON.stringify(hit));
});
