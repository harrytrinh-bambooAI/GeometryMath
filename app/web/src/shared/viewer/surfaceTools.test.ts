import assert from 'node:assert/strict';
import { test } from 'node:test';
import { parseHidden } from './adapter.ts';
import { addBuild, cutInfo, initialState, select, type FigureState, type Target } from './model.ts';
import { buildSolid, type SolidSpec } from './solids.ts';
import { itemsOf, type Entry } from './stage2Tools.ts';
import { cutOffset, moreEntries } from './surfaceTools.ts';

const start = (spec: SolidSpec, ...hidden: string[]) => {
  const r = buildSolid(spec);
  assert.ok(r.ok);
  return initialState({ ...r.solid, unit: null, unitSuffix: '', hiddenMeasures: parseHidden(hidden) }, 'locked');
};
const P = (id: string): Target => ({ kind: 'point', id });
const SURF: Target = { kind: 'face', id: 'b:s:0' };
const entries = (s: FigureState, ts: Target[]) => moreEntries(s, itemsOf(s, ts));
const labels = (s: FigureState, ts: Target[]) => entries(s, ts).map((e) => e.label);
/** Chạy phép theo tên nút; trả trạng thái mới, vật mới là bước cuối. */
const run = (s: FigureState, ts: Target[], label: string, choice = 0) => {
  const e = entries(s, ts).find((x) => x.label === label);
  assert.ok(e, `không có nút ${label}: ${labels(s, ts)}`);
  const out = (e.run ?? e.choices![choice]!.run)(s);
  assert.notEqual(out.state.doc.steps.length, s.doc.steps.length, `${label}: ${out.notice?.text}`);
  return out.state;
};
const lastPoint = (s: FigureState) => s.userPoints.at(-1)!.name;

const CUBE: SolidSpec = { k: 'cube', a: 2 };
const ROUND: SolidSpec[] = [{ k: 'cone', r: 3, h: 4 }, { k: 'cylinder', r: 2, h: 3 }, { k: 'coneFrustum', r: 3, r2: 1, h: 4 }, { k: 'sphere', r: 3 }];

test('mặt cắt tạo từ: chưa chọn gì, ba điểm, mặt của khối, điểm với mặt, điểm với đường; kéo giữa khối', () => {
  const s = start(CUBE);
  const face: Target = { kind: 'face', id: s.base.faces.find((f) => f.names.join('') === 'ABCD')!.id };
  const edge: Target = { kind: 'line', id: [...s.ids.line.keys()].find((k) => k === 'AA′')! };
  // đỉnh lập phương đều nằm trên một trong hai mặt song song: lấy trung điểm AA′
  const half = addBuild(s, { t: 'onLine', line: s.ids.line.get('AA′')!, u: 0.5, src: 'mid' }).state;
  const M = P(half.userPoints[0]!.name);
  const made = [
    run(s, [], 'Cắt khối'),
    run(s, [P('A'), P('C'), P('B′')], 'Mặt cắt'),
    run(s, [face], 'Cắt song song'),
    run(half, [M, face], 'Cắt qua điểm'),
    run(half, [M, edge], 'Cắt vuông góc'),
  ];
  assert.equal(made[0]!.sections.size, 1);
  assert.equal(made[2]!.sections.size, 1);
  for (const x of made) assert.equal(x.doc.steps.at(-1)!.def.t, 'cut');
  const id = made[0]!.doc.steps[0]!.id;
  assert.equal(cutInfo(made[0]!, id)!.percent, 50);
  assert.ok(Math.abs(cutOffset(made[0]!, id, 50)! - cutInfo(made[0]!, id)!.offset) < 1e-6);
});

test('mặt cong: cắt, điểm trên mặt, đường sinh, đường tròn, tiếp tuyến, tiếp diện, đo đường sinh', () => {
  for (const spec of ROUND) {
    const s = start(spec);
    assert.deepEqual(labels(s, []), ['Cắt khối', 'Điểm trên mặt'], spec.k);
    assert.ok(labels(s, [SURF]).includes('Cắt ngang khối'), spec.k);
    run(s, [], 'Cắt khối');
    const a = run(s, [SURF], 'Điểm trên mặt');
    const M = P(lastPoint(a));
    run(a, [M, SURF], 'Tiếp tuyến tại điểm');
    run(a, [M, SURF], 'Mặt tiếp xúc');
    if (spec.k === 'sphere') continue;
    run(a, [M], 'Đường tròn song song đáy');
    const g = run(a, [M], 'Đường sinh');
    const line: Target = { kind: 'line', id: g.lines[0]!.id };
    assert.equal(run(g, [line], 'Đo đường sinh').measures.length, 1, spec.k);
  }
});

test('mặt cầu: đường tròn lớn, cung, tiếp tuyến và tiếp diện từ điểm ngoài', () => {
  const s = start({ k: 'sphere', r: 3 });
  const a = run(s, [SURF], 'Điểm trên mặt');
  const M = P(lastPoint(a));
  const b = run(a, [SURF], 'Điểm trên mặt', 0);
  assert.equal(b.userPoints.length, 2);
  const N = P(lastPoint(b));
  run(b, [M, N], 'Đường tròn lớn');
  assert.equal(run(b, [M, N], 'Đo cung lớn').measures.length, 1);
  // điểm ngoài: O đối xứng qua M
  const far = entries(b, [P('O'), M]);
  assert.ok(far);
  const out = run(b, [M], 'Điểm ngoài cầu');
  const F = P(lastPoint(out));
  run(out, [F, SURF], 'Tiếp tuyến từ điểm');
  run(out, [F, SURF], 'Đường tròn tiếp điểm');
});

test('nhóm có vật mới vẫn chọn được: khóa không đưa range, offset ra chữ', () => {
  const s = start(CUBE, 'vol:*');
  const x = run(s, [], 'Cắt khối');
  const info = cutInfo(x, x.doc.steps[0]!.id)!;
  assert.equal(info.offsetText, null);
  assert.equal(info.parts[0]!.volumeText, null);
  assert.ok(select(x, SURF));
});
