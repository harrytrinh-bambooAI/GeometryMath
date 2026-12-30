import assert from 'node:assert/strict';
import { test } from 'node:test';
import { initialState, select, type FigureState, type Target } from './model.ts';
import { buildSolid } from './solids.ts';
import { entriesFor, itemsOf, type Entry } from './stage2Tools.ts';
import { actionsFor } from './tools.ts';

const built = buildSolid({ k: 'pyramid', base: { k: 'square', a: 1 }, h: 1, foot: 'A' });
assert.ok(built.ok);
const open = initialState({ ...built.solid, unit: { symbol: 'a', value: 1 } }, 'open');
const P = (id: string): Target => ({ kind: 'point', id });
const L = (s: FigureState, ends: string): Target => ({ kind: 'line', id: [...s.ids.line.keys()].find((k) => k === ends)! });
const F = (s: FigureState, names: string): Target => ({
  kind: 'face',
  id: s.base.faces.find((f) => f.names.length === names.length && [...names].every((n) => f.names.includes(n)))!.id,
});
const entries = (s: FigureState, ts: Target[]) => entriesFor(s, itemsOf(s, ts));
const labels = (es: Entry[]) => es.map((e) => e.label);
/** Chạy mọi phép (mọi lựa chọn) của một nhóm: phải dựng, đo được hoặc nói lí do. */
const runAll = (s: FigureState, ts: Target[]) => {
  for (const e of entries(s, ts)) {
    for (const c of e.choices ?? [{ label: e.label, run: e.run! }]) {
      const out = c.run(s);
      const done = out.state.doc.steps.length > s.doc.steps.length || !!out.notice?.text;
      assert.ok(done, `${e.label} / ${c.label}: không làm gì và không nói gì`);
    }
  }
};

test('nhóm vật nào ra đúng phép của nhóm đó', () => {
  const s = open;
  assert.deepEqual(labels(entries(s, [P('S'), P('B'), P('C')])), ['Trung tuyến', 'Đường cao', 'Phân giác', 'Tâm tam giác', 'Đường tròn']);
  assert.deepEqual(labels(entries(s, [F(s, 'SBC')])), ['Trung tuyến', 'Đường cao', 'Phân giác', 'Tâm tam giác', 'Đường tròn']);
  assert.deepEqual(labels(entries(s, [P('A'), L(s, 'SB')])), ['Song song', 'Vuông góc', 'Mặt vuông góc', 'Hình chiếu', 'Đối xứng']);
  assert.deepEqual(labels(entries(s, [P('A'), F(s, 'SBC')])), ['Hình chiếu', 'Đường vuông góc', 'Mặt song song', 'Đối xứng']);
  assert.deepEqual(labels(entries(s, [L(s, 'SB'), L(s, 'CD')])), ['Góc hai đường', 'Vuông góc chung']);
  assert.deepEqual(labels(entries(s, [L(s, 'SC'), F(s, 'ABCD')])), ['Giao điểm', 'Góc với mặt', 'Hình chiếu lên mặt']);
  assert.deepEqual(labels(entries(s, [F(s, 'SBC'), F(s, 'ABCD')])), ['Giao tuyến', 'Góc hai mặt', 'Nhị diện']);
  assert.deepEqual(labels(entries(s, [L(s, 'SB')])), ['Trung trực']);
  assert.deepEqual(labels(entries(s, [P('A'), P('B')])), ['Trung trực', 'Đối xứng', 'Mặt cầu']);
  assert.deepEqual(labels(entries(s, [P('S'), P('A'), P('B'), P('D')])), ['Mặt cầu qua 4 điểm']);
  assert.deepEqual(labels(entries(s, [F(s, 'ABCD')])), ['Tâm mặt', 'Đường tròn']);
  assert.deepEqual(labels(entries(s, [])), ['Cầu của khối']);
});

test('cầu ngoại tiếp khối chỉ lấy đỉnh: chóp đáy vuông có tâm đáy O vẫn dựng được', () => {
  const b = buildSolid({ k: 'pyramid', base: { k: 'square', a: 2 }, h: 2, foot: 'center' });
  assert.ok(b.ok);
  const s = initialState(b.solid, 'open');
  const out = entries(s, [])[0]!.choices![0]!.run(s);
  assert.equal(out.state.spheres.length, 1, out.notice?.text ?? 'không có cầu');
});

test('phép nào cũng dựng được hoặc nói lí do', () => {
  const s = open;
  for (const ts of [
    [P('S'), P('B'), P('C')], [P('A'), L(s, 'SB')], [P('A'), F(s, 'SBC')], [L(s, 'SB'), L(s, 'CD')], [L(s, 'SC'), F(s, 'ABCD')],
    [L(s, 'AB'), F(s, 'ABCD')], [F(s, 'SBC'), F(s, 'ABCD')], [L(s, 'SB')], [P('A'), P('B')], [P('S'), P('A'), P('B'), P('D')], [F(s, 'ABCD')], [],
  ]) runAll(s, ts);
});

test('đường cao kẻ từ A trong SAB có chân và đoạn; đường tròn, mặt cầu dựng xong chọn và đo bán kính được', () => {
  const s = open;
  const alt = entries(s, [P('S'), P('A'), P('B')]).find((e) => e.label === 'Đường cao')!.choices!;
  assert.deepEqual(alt.map((c) => c.label), ['từ S', 'từ A', 'từ B']);
  const foot = alt[1]!.run(s).state;
  assert.equal(foot.userPoints.length, 1);
  assert.equal(foot.segments.length, 1);
  const round = entries(s, [P('S'), P('B'), P('C')]).find((e) => e.label === 'Đường tròn')!.choices![0]!.run(s).state;
  const c: Target = { kind: 'face', id: round.circles[0]!.id };
  assert.equal(select(round, c).state.selection, null); // mô hình không chọn đường tròn: lớp công cụ tự lo nhãn
  assert.deepEqual(labels(entries(round, [c])), ['Đo bán kính', 'Tâm']);
  const rad = entries(round, [c])[0]!.run!(round).state;
  assert.equal(rad.measures.length, 1);
});

test('hình chiếu của đoạn lên mặt ra đoạn nối hai chân, kể cả chân trùng điểm có sẵn', () => {
  const b = buildSolid({ k: 'pyramid', base: { k: 'square', a: 2 }, h: 2, foot: 'center' });
  assert.ok(b.ok);
  const s = initialState(b.solid, 'open');
  const out = entries(s, [L(s, 'SB'), F(s, 'ABCD')]).find((e) => e.label === 'Hình chiếu lên mặt')!.run!(s);
  assert.ok(out.state.segments.some((g) => [...g.ends].sort().join('') === 'BO'), JSON.stringify(out.state.segments));
});

test('đường tròn, mặt cầu dựng thêm không có "Mở rộng"', () => {
  assert.deepEqual(actionsFor([{ kind: 'face', id: 'c:C' }]), []);
  assert.deepEqual(actionsFor([{ kind: 'face', id: 'sph:S' }]), []);
});
