import assert from 'node:assert/strict';
import { test } from 'node:test';
import { fromCoords, parseHidden } from './adapter.ts';
import { DEFAULT_VIEW, makeProjector, VIEW_PRESETS, type ViewState } from './camera.ts';
import { dist, planeFrom3, signedDist, type Vec3 } from './geometry.ts';
import { commit, startHistory, undo } from './history.ts';
import { addPointOn, applyTap, initialState, pointPos, type FigureState, type Target } from './model.ts';
import { cancelDrag, dragTo, endDrag, handles, startDrag, type Drag, type DragContext, type DragOptions } from './drag.ts';
import { buildSolid, type BuiltSolid, type SolidSpec } from './solids.ts';
import { TOOL_EVENT_CODE, type ToolId } from './types.ts';

const solid = (spec: SolidSpec): BuiltSolid => {
  const r = buildSolid(spec);
  assert.ok(r.ok);
  return r.solid;
};
const HKG01: SolidSpec = { k: 'pyramid', base: { k: 'square', a: 1 }, h: 1, foot: 'A' };
const ctx = (view: Partial<ViewState> = {}): DragContext => ({ view: { ...DEFAULT_VIEW, ...view }, width: 800, height: 600 });
const front = ctx(VIEW_PRESETS.front);
const P = (id: string): Target => ({ kind: 'point', id });
const taps = (s: FigureState, tool: ToolId, ...ts: Target[]) => ts.reduce((cur, t) => applyTap(cur, tool, t).state, s);
const screen = (s: FigureState, c: DragContext, p: Vec3) => makeProjector(c.view, c.width, c.height, s.base.center, s.base.radius).project(p);
/** Nắm điểm `name` đúng chỗ nó đang hiện rồi đi lần lượt qua các độ dời (px). */
function pull(s: FigureState, name: string, c: DragContext, opt: DragOptions, ...moves: Array<[number, number]>): Drag {
  const q = screen(s, c, pointPos(s, name)!);
  let d = startDrag(s, name, q.x, q.y, c, opt);
  assert.ok(d, `không nắm được ${name}`);
  for (const [dx, dy] of moves) d = dragTo(d, q.x + dx, q.y + dy);
  return d;
}
const close = (a: number, b: number, tol: number, what = '') => assert.ok(Math.abs(a - b) <= tol, `${what} ${a} khác ${b}`);
const specOf = (s: FigureState) => {
  assert.equal(s.doc.base.k, 'spec');
  return (s.doc.base as { spec: SolidSpec }).spec as Extract<SolidSpec, { k: 'pyramid' | 'prism' }>;
};
const VERT: DragOptions = { vertices: 'keep' };
const FREE: DragOptions = { vertices: 'free' };

test('HKG-01, khung 800 × 600, nhìn trước: kéo S lên 138,56 px thì sa = 1,5', () => {
  const s = initialState(solid(HKG01), 'open');
  const d = pull(s, 'S', front, VERT, [3, -138.56]);
  close(specOf(d.state).h, 1.5, 1e-4, 'sa');
  close(pointPos(d.state, 'S')![2], 1.5, 1e-4);
  assert.deepEqual(d.state.base.center, s.base.center);
  assert.deepEqual([d.pan.x, d.pan.y], [0, 0]);
});

test('cùng góc nhìn, đáy kéo tự do chỉ đi được một chiều ngang', () => {
  const s = initialState(solid(HKG01), 'open');
  const d = pull(s, 'B', front, FREE, [20, -80]);
  const b = pointPos(d.state, 'B')!;
  close(b[1], 0, 1e-12, 'sâu');
  close(b[2], 0, 1e-12, 'cao');
  assert.ok(b[0] > 1.05);
});

test('đáy tứ giác kéo tự do 200 vị trí: luôn phẳng, luôn lồi, mặt bên không đổi đỉnh', () => {
  let s = initialState(solid({ k: 'pyramid', base: { k: 'square', a: 2 }, h: 2, foot: 'center' }), 'open');
  const c = ctx({ yaw: 20, pitch: 55 });
  let seed = 11;
  const rnd = () => ((seed = (seed * 48271) % 2147483647) / 2147483647) * 400 - 200;
  let moved = 0;
  for (let i = 0; i < 200; i++) {
    const name = 'ABCD'[i % 4]!;
    const next = endDrag(pull(s, name, c, FREE, [rnd(), rnd()])).state;
    if (next !== s) moved++;
    s = next;
    const [a, b, cc, dd] = ['A', 'B', 'C', 'D'].map((n) => pointPos(s, n)!) as [Vec3, Vec3, Vec3, Vec3];
    close(signedDist(planeFrom3(a, b, cc)!, dd), 0, 1e-9, `lệch phẳng lần ${i}`);
    const q = [a, b, cc, dd];
    for (let j = 0; j < 4; j++) {
      const [p, r, t] = [q[j]!, q[(j + 1) % 4]!, q[(j + 2) % 4]!];
      assert.ok((r[0] - p[0]) * (t[1] - r[1]) - (r[1] - p[1]) * (t[0] - r[0]) > 0, `lõm ở lần ${i}`);
    }
  }
  assert.ok(moved > 100, `chỉ ${moved} lần đổi`);
});

test('lăng trụ kéo C theo cặp với C′; đỉnh trên không nắm được; lập phương không dời riêng được', () => {
  const prism = initialState(solid({ k: 'prism', base: { k: 'rect', a: 2, b: 1 }, h: 1, shift: [0, 0] }), 'open');
  const d = pull(prism, 'C', ctx({ pitch: 60 }), FREE, [40, 25]);
  const [c, c1] = [pointPos(d.state, 'C')!, pointPos(d.state, 'C′')!];
  assert.ok(dist(c, [2, 1, 0]) > 0.05);
  close(c1[0], c[0], 1e-12);
  close(c1[1], c[1], 1e-12);
  close(c1[2], 1, 1e-12);
  assert.ok(!handles(prism, FREE).includes('C′'));
  assert.deepEqual(handles(initialState(solid({ k: 'cube', a: 1 }), 'open'), FREE), []);
});

test('S kéo tự do đi trong mặt ngang; "Lên xuống" đổi sang trục đứng', () => {
  const s = initialState(solid(HKG01), 'open');
  const flat = pointPos(pull(s, 'S', ctx({ pitch: 40 }), FREE, [30, 30]).state, 'S')!;
  close(flat[2], 1, 1e-12);
  assert.ok(dist(flat, [0, 0, 1]) > 0.05);
  const up = pointPos(pull(s, 'S', front, { vertices: 'free', vertical: true }, [30, -55.425]).state, 'S')!;
  close(up[0], 0, 1e-12);
  close(up[1], 0, 1e-12);
  close(up[2], 1.2, 1e-4);
});

test('giữ tính chất: đáy vuông đổi a, điểm neo đứng yên trên màn (kéo A thì khung dời theo C)', () => {
  const s = initialState(solid(HKG01), 'open');
  const c = ctx({ pitch: 35 });
  for (const [name, anchor] of [['B', 'A'], ['A', 'C']] as const) {
    const before = screen(s, c, pointPos(s, anchor)!);
    const d = pull(s, name, c, VERT, [-35, 12]);
    const spec = specOf(d.state);
    assert.equal(spec.base.k, 'square');
    assert.notEqual((spec.base as { a: number }).a, 1);
    assert.equal(spec.h, 1);
    const after = screen(d.state, { ...c, view: { ...c.view, panX: c.view.panX + d.pan.x, panY: c.view.panY + d.pan.y } }, pointPos(d.state, anchor)!);
    close(after.x, before.x, 1e-6, `neo ${anchor}`);
    close(after.y, before.y, 1e-6, `neo ${anchor}`);
  }
});

test('trụ: kéo M chỉ đổi r, kéo O′ chỉ đổi h; nón: S đổi h, M đổi r; cầu: M đổi r theo khoảng cách trên màn', () => {
  const run = (spec: SolidSpec, name: string, move: [number, number]) => {
    const s = initialState(solid(spec), 'open');
    const d = pull(s, name, ctx({ yaw: -90, pitch: 10 }), VERT, move);
    return (d.state.doc.base as unknown as { spec: Record<string, number> }).spec;
  };
  const cyl = run({ k: 'cylinder', r: 2, h: 3 }, 'M', [60, 40]);
  assert.ok(cyl.r! > 2.2);
  assert.equal(cyl.h, 3);
  const tall = run({ k: 'cylinder', r: 2, h: 3 }, 'O′', [50, -40]);
  assert.ok(tall.h! > 3.2);
  assert.equal(tall.r, 2);
  assert.equal(run({ k: 'cone', r: 2, h: 3 }, 'S', [0, -40]).r, 2);
  assert.ok(run({ k: 'cone', r: 2, h: 3 }, 'S', [0, -40]).h! > 3.2);
  const cone = run({ k: 'cone', r: 2, h: 3 }, 'M', [-50, 0]);
  assert.ok(cone.r! < 1.8);
  assert.equal(cone.h, 3);
  const s = initialState(solid({ k: 'sphere', r: 2 }), 'open');
  const c = ctx({ yaw: -90, pitch: 10 });
  const o = screen(s, c, [0, 0, 0]);
  const m = screen(s, c, [2, 0, 0]);
  const ball = pull(s, 'M', c, VERT, [o.x - m.x, o.y - m.y - 2 * Math.hypot(m.x - o.x, m.y - o.y)]);
  close((ball.state.doc.base as { spec: { r: number } }).spec.r, 4, 1e-6, 'bán kính cầu');
});

test('điểm tự do trên cạnh: chạy theo ngón tay, không ra ngoài đoạn, hút vào đầu mút và các vạch quen', () => {
  const s = addPointOn(initialState(solid(HKG01), 'open'), 'AB', { kind: 'free', t: 0.4 }).state;
  const c = front;
  const at = (x: number) => screen(s, c, [x, 0, 0]).x - screen(s, c, [0.4, 0, 0]).x;
  const u = (dx: number) => pointPos(pull(s, 'M', c, {}, [dx, 37]).state, 'M')![0];
  close(u(at(0.62)), 0.62, 1e-9);
  assert.equal(u(at(2)), 1);
  assert.equal(u(at(-1)), 0);
  assert.equal(u(at(1) - 7), 1, 'cách đầu mút 7 px');
  assert.equal(u(at(0.5) + 4), 0.5, 'hít vạch 1/2');
  assert.deepEqual(handles(s, {}), ['M']);
  const mid = addPointOn(s, 'SD', { kind: 'mid' }).state;
  assert.deepEqual(handles(mid, {}), ['M'], 'trung điểm không kéo được');
});

test('trục nhìn dọc theo mắt: không kéo, giữ nguyên hình', () => {
  const s = addPointOn(initialState(solid(HKG01), 'open'), 'SA', { kind: 'free', t: 0.4 }).state;
  const d = pull(s, 'M', ctx(VIEW_PRESETS.top), {}, [50, 50]);
  assert.ok(d.blocked);
  assert.equal(d.state, s);
});

test('mặc định không kéo được đỉnh; đề máy chủ không khớp mô tả khối thì không có thanh trượt ngầm', () => {
  const s = initialState(solid(HKG01), 'locked');
  assert.deepEqual(handles(s, {}), []);
  assert.equal(startDrag(s, 'S', 0, 0, front, {}), null);
  assert.deepEqual(handles(s, VERT), ['A', 'B', 'C', 'D', 'S']);
  const odd = fromCoords('pyramid', { A: [0, 0, 0], B: [3, 0, 0], C: [3, 1, 0], D: [0, 1, 0], S: [0, 0, 1] });
  assert.deepEqual(handles(initialState({ ...odd, model: HKG01 }, 'open'), VERT), []);
  assert.ok(handles(initialState(odd, 'open'), FREE).includes('S'), 'hình AI dựng vẫn kéo tự do được');
});

test('một lần kéo: một bước lịch sử, một sự kiện mã 8; không đổi gì thì không ghi; huỷ thì về như cũ', () => {
  const s = addPointOn(initialState(solid(HKG01), 'open'), 'SD', { kind: 'free', t: 0.3 }).state;
  const d = pull(s, 'M', ctx(), {}, [10, 10], [25, 30], [40, 55]);
  const out = endDrag(d);
  assert.equal(out.op, 'drag');
  assert.equal(TOOL_EVENT_CODE[out.op!], 8);
  const h = commit(startHistory(s.doc), out.state.doc);
  assert.equal(h.past.length, 1);
  assert.equal(undo(h).present, s.doc);
  const still = endDrag(pull(s, 'M', ctx(), {}, [10, 10], [0, 0]));
  assert.equal(still.op, undefined);
  assert.equal(still.state, s);
  assert.equal(cancelDrag(d), s);
});

test('khóa: kéo tới lui không lúc nào hiện đại lượng đề hỏi', () => {
  let s = initialState({ ...solid(HKG01), unit: { symbol: 'a', value: 1 }, hiddenMeasures: parseHidden(['ang:S-D-A', 'ang:A-S-D']) }, 'locked');
  s = addPointOn(s, 'SD', { kind: 'free', t: 0.9 }).state;
  s = taps(s, 'angle', P('S'), P('M'), P('A'));
  s = taps(s, 'angle', P('S'), P('D'), P('A'));
  const none = (f: FigureState) => {
    const shown = f.measures.filter((m) => !m.hidden || m.text !== null || !Number.isNaN(m.value));
    assert.deepEqual(shown.map((m) => `${m.label} = ${m.text}`), []);
    // toạ độ để vẽ cung góc có thể chứa dãy "45" nên chỉ soi nhãn, chữ và giá trị
    assert.ok(!JSON.stringify(f.measures.map((m) => [m.label, m.text, m.value])).includes('45'));
  };
  for (const vertices of ['keep', 'free'] as const) {
    let cur = s;
    for (let i = 0; i < 20; i++) {
      const name = ['M', 'S', 'B', 'D'][i % 4]!;
      const d = pull(cur, name, ctx({ pitch: 35 }), { vertices }, [((i * 37) % 90) - 45, ((i * 53) % 90) - 45]);
      none(d.state);
      none(taps(d.state, 'angle', P('S'), P('D'), P('A')).measures.length ? taps(d.state, 'angle', P('A'), P('S'), P('D')) : d.state);
      cur = endDrag(d).state;
      none(cur);
    }
  }
});
