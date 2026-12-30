/**
 * K-GEOH3D69 (L13): đề góc đường–đường, duyệt MỌI loại `Def` và loại số đo trên cả năm đề của kho.
 * Bảng `KINDS` phải đủ loại (`Record<Def['t'], …>`): thêm phép mới mà chưa khai thì không biên dịch được.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { parseHidden } from './adapter.ts';
import { add, type Def, type Meas } from './doc.ts';
import { addBuild, addPointOn, allFaces, allLines, atomic, initialState, lineTap, planeTap, withDoc, type FigureState, type Target } from './model.ts';
import { entriesFor, itemsOf } from './stage2Tools.ts';
import { moreEntries } from './surfaceTools.ts';
import { ACTIONS, runAction } from './tools.ts';
import { buildSolid, specOfTemplate } from './solids.ts';

const BANK = JSON.parse(readFileSync(new URL('../../../../server/src/main/resources/geometry/problem-specs.json', import.meta.url), 'utf8')) as Record<
  string,
  { template: string; params: Record<string, number | string>; asked: Array<{ kind: string; points: string[] }> }
>;
const ASKED = ['HKN-19', 'HKN-47', 'HKN-48', 'HKN-49', 'HKN-50'];

function locked(id: string): FigureState {
  const d = BANK[id]!;
  // đủ để có hình đúng loại; số đo cụ thể không quyết định luật
  const params = Object.fromEntries(Object.entries(d.params).map(([k, v]) => [k, typeof v === 'number' ? v : k === 'l' ? 6 : 3]));
  const r = buildSolid(specOfTemplate(d.template, params)!);
  assert.ok(r.ok, id);
  const angle = d.asked.find((a) => a.kind === 'angle')!;
  return initialState({ ...r.solid, unit: null, unitSuffix: '', hiddenMeasures: parseHidden([`ang:${angle.points.join('-')}`]) }, 'locked');
}

/**
 * Vật dựng sẵn cho các phép cần tới, giống nhau trên cả năm đề (nón không có đỉnh A, B, C): bốn điểm, hai đường, một
 * mặt, một mặt cầu. Mọi bước ở đây đều thuộc loại không khoá.
 */
function stage(id: string) {
  let doc = locked(id).doc;
  const put = (def: Def) => {
    const made = add(doc, def);
    doc = made.doc;
    return made.id;
  };
  const [a, b, c, s] = ([[0, 0, 0], [1, 0, 0], [1, 1, 0], [0, 0, 1]] as const).map((at) => put({ t: 'xyz', at: [...at] })) as [string, string, string, string];
  const l = put({ t: 'line2', a: s, b: c });
  const m = put({ t: 'line2', a, b });
  const f = put({ t: 'by3', p: [a, b, c] });
  const ball = put({ t: 'sphere', c: a, by: { through: s } });
  const env = withDoc(locked(id), doc);
  assert.equal(env.broken.length, 0, id);
  return { s: env, ball, l, m, f, a, b, c, top: s };
}
type Env = ReturnType<typeof stage>;
type Case = [locks: boolean, def: (e: Env) => Def];
const measure = (ref: (e: Env) => Meas) => (e: Env): Def => ({ t: 'measure', ref: ref(e) });
const flat = { offset: 0, tiltU: 0, tiltV: 0 };

const KINDS: Record<Def['t'], Case[]> = {
  onLine: [[false, (e) => ({ t: 'onLine', line: e.l, u: 0.5, src: 'mid' })]],
  meetLL: [[false, (e) => ({ t: 'meetLL', l1: e.l, l2: e.m, within: 'line' })]],
  seg: [[false, (e) => ({ t: 'seg', a: e.a, b: e.c })]],
  by3: [[false, (e) => ({ t: 'by3', p: [e.top, e.a, e.c] })]],
  extend: [[false, (e) => ({ t: 'extend', of: e.l, k: 1 })]],
  triPoint: [
    [true, (e) => ({ t: 'triPoint', p: [e.top, e.a, e.c], what: 'ortho' })],
    [true, (e) => ({ t: 'triPoint', p: [e.top, e.a, e.c], what: 'circum' })],
    [false, (e) => ({ t: 'triPoint', p: [e.top, e.a, e.c], what: 'centroid' })],
    [false, (e) => ({ t: 'triPoint', p: [e.top, e.a, e.c], what: 'in' })],
  ],
  centroid: [[false, (e) => ({ t: 'centroid', of: [e.top, e.a, e.b, e.c] })]],
  triFoot: [
    [true, (e) => ({ t: 'triFoot', at: e.top, b: e.a, c: e.c, what: 'alt' })],
    [false, (e) => ({ t: 'triFoot', at: e.top, b: e.a, c: e.c, what: 'med' })],
    [false, (e) => ({ t: 'triFoot', at: e.top, b: e.a, c: e.c, what: 'bis' })],
    [false, (e) => ({ t: 'triFoot', at: e.top, b: e.a, c: e.c, what: 'bisExt' })],
  ],
  foot: [
    [true, (e) => ({ t: 'foot', p: e.top, on: e.l })],
    [true, (e) => ({ t: 'foot', p: e.top, on: e.f })],
    [false, (e) => ({ t: 'foot', p: e.top, on: e.f, along: e.l })],
  ],
  mirror: [
    [true, (e) => ({ t: 'mirror', p: e.top, over: e.l })],
    [true, (e) => ({ t: 'mirror', p: e.top, over: e.f })],
    [false, (e) => ({ t: 'mirror', p: e.top, over: e.a })],
  ],
  rightAt: [[true, (e) => ({ t: 'rightAt', p: e.top, at: e.a, on: e.l })]],
  meetLP: [[false, (e) => ({ t: 'meetLP', l: e.l, p: e.f })]],
  commonPerp: [[true, (e) => ({ t: 'commonPerp', l1: e.l, l2: e.m, end: 0 })]],
  centerOf: [[false, (e) => ({ t: 'centerOf', of: e.ball })]],
  lineThrough: [
    [true, (e) => ({ t: 'lineThrough', p: e.top, rel: 'perp', to: e.l })],
    [false, (e) => ({ t: 'lineThrough', p: e.top, rel: 'par', to: e.l })],
  ],
  bisector: [[true, (e) => ({ t: 'bisector', a: e.a, b: e.c })]],
  meetPP: [[false, (e) => ({ t: 'meetPP', p1: e.f, p2: e.f })]],
  planeThrough: [
    [true, (e) => ({ t: 'planeThrough', p: e.top, rel: 'perp', to: [e.l] })],
    [false, (e) => ({ t: 'planeThrough', p: e.top, rel: 'par', to: [e.f] })],
  ],
  circleOf: [
    [true, (e) => ({ t: 'circleOf', p: [e.top, e.a, e.c], what: 'circum' })],
    [false, (e) => ({ t: 'circleOf', p: [e.top, e.a, e.c], what: 'in' })],
  ],
  sphere: [
    [false, (e) => ({ t: 'sphere', c: e.b, by: { through: e.top } })],
    [false, (e) => ({ t: 'sphere', c: e.b, by: { r: 1 } })],
    [true, (e) => ({ t: 'sphere', c: e.top, by: { tangent: e.f } })],
  ],
  sphereOf: [
    [true, (e) => ({ t: 'sphereOf', of: [e.top, e.a, e.b, e.c], what: 'circum' })],
    [false, (e) => ({ t: 'sphereOf', of: [e.f, e.f, e.f, e.f], what: 'in' })],
  ],
  onSurface: [[false, (e) => ({ t: 'onSurface', s: e.ball, uv: [0.3, 0.6] })]],
  generator: [[false, (e) => ({ t: 'generator', s: e.ball, p: e.top })]],
  parallel: [[true, (e) => ({ t: 'parallel', s: e.ball, p: e.top })]],
  greatCircle: [[true, (e) => ({ t: 'greatCircle', s: e.ball, p: [e.top, e.c] })]],
  tangentPlane: [[true, (e) => ({ t: 'tangentPlane', s: e.ball, at: e.top })]],
  tangentLine: [[true, (e) => ({ t: 'tangentLine', s: e.ball, at: e.top, turn: 30 })]],
  touchFrom: [[true, (e) => ({ t: 'touchFrom', s: e.ball, p: e.c })]],
  touchCircle: [[true, (e) => ({ t: 'touchCircle', s: e.ball, p: e.c })]],
  tangentThrough: [
    [true, (e) => ({ t: 'tangentThrough', s: e.ball, through: e.c, pick: 0 })],
    [true, (e) => ({ t: 'tangentThrough', s: e.ball, through: e.l, pick: 1 })],
  ],
  cut: [
    [true, (e) => ({ t: 'cut', at: { k: 'point', at: e.top, along: e.l }, ...flat })],
    [false, (e) => ({ t: 'cut', at: { k: 'point', at: e.top }, ...flat })],
    [false, (e) => ({ t: 'cut', at: { k: 'three', p: [e.top, e.a, e.c] }, ...flat })],
    [false, (e) => ({ t: 'cut', at: { k: 'face', face: e.f, through: e.top }, ...flat })],
    [false, (e) => ({ t: 'cut', at: { k: 'edge', e: e.l, toward: e.top }, ...flat })],
  ],
  measure: [
    [false, measure((e) => ({ kind: 'len', a: e.a, b: e.c }))],
    [false, measure((e) => ({ kind: 'dist', x: e.a, y: e.c }))],
    [true, measure((e) => ({ kind: 'dist', x: e.top, y: e.l }))],
    [true, measure((e) => ({ kind: 'dist', x: e.l, y: e.f }))],
    [false, measure((e) => ({ kind: 'ang3', a: e.a, o: e.top, b: e.c }))],
    [false, measure((e) => ({ kind: 'angle', x: e.l, y: e.m }))],
    [true, measure((e) => ({ kind: 'angle', x: e.l, y: e.f }))],
    [true, measure((e) => ({ kind: 'angle', x: e.f, y: e.f }))],
    [true, measure((e) => ({ kind: 'dihedral', p: e.top, edge: e.l, q: e.c }))],
    [false, measure((e) => ({ kind: 'rad', of: e.ball }))],
    [false, measure((e) => ({ kind: 'size', of: e.l }))],
    [false, measure((e) => ({ kind: 'arc', on: e.ball, a: e.top, b: e.c }))],
  ],
  xyz: [[false, () => ({ t: 'xyz', at: [0, 0, 0] })]],
  vec: [[false, (e) => ({ t: 'vec', a: e.a, b: e.c })]],
  vecXyz: [[false, () => ({ t: 'vecXyz', v: [1, 0, 0] })]],
  vecOp: [
    [true, (e) => ({ t: 'vecOp', u: e.l, v: e.m, op: 'cross' })],
    [false, (e) => ({ t: 'vecOp', u: e.l, v: e.m, op: { ku: 1, kv: 1 } })],
  ],
  line2: [[false, (e) => ({ t: 'line2', a: e.a, b: e.c })]],
  lineEq: [[false, () => ({ t: 'lineEq', at: [0, 0, 0], dir: [1, 0, 0] })]],
  planeEq: [[false, () => ({ t: 'planeEq', abcd: [0, 0, 1, 0] })]],
  planeLL: [[false, (e) => ({ t: 'planeLL', l1: e.l, l2: e.m })]],
  planeLP: [[false, (e) => ({ t: 'planeLP', l: e.l, p: e.top })]],
  meetLS: [[true, (e) => ({ t: 'meetLS', l: e.l, s: e.ball, end: 0 })]],
  lineCross: [[true, (e) => ({ t: 'lineCross', p: e.top, l1: e.l, l2: e.m })]],
  circleCut: [[true, (e) => ({ t: 'circleCut', x: e.f, s: e.ball })]],
};

for (const id of ASKED)
  test(`${id}: mọi loại phép khoá / không khoá đúng bảng`, () => {
    const env = stage(id);
    const wrong: string[] = [];
    for (const [kind, cases] of Object.entries(KINDS))
      cases.forEach(([want, make], i) => {
        const made = add(env.s.doc, make(env));
        const got = withDoc(env.s, made.doc).broken.some((x) => x.id === made.id && x.why === 'locked');
        if (got !== want) wrong.push(`${kind}#${i} ${got ? 'bị khoá' : 'không khoá'}`);
      });
    assert.deepEqual(wrong, []);
  });

test('L13: trên cả năm đề, các phép tiếp xúc trả câu khoá, không dựng gì, không báo trùng', () => {
  for (const id of ASKED) {
    const env = stage(id);
    for (const def of [
      { t: 'tangentPlane', s: env.ball, at: env.top },
      { t: 'tangentLine', s: env.ball, at: env.top, turn: 30 },
      { t: 'touchFrom', s: env.ball, p: env.c },
      { t: 'touchCircle', s: env.ball, p: env.c },
      { t: 'tangentThrough', s: env.ball, through: env.c, pick: 0 },
    ] satisfies Def[]) {
      const out = addBuild(env.s, def);
      assert.equal(out.state, env.s, `${id} ${def.t}`);
      assert.match(out.notice!.text, /đang khoá/, `${id} ${def.t}`);
    }
  }
});

const withConceal = (s: FigureState, pairs: Array<[string, string, string]>): FigureState => ({ ...s, home: { ...s.home, conceal: { ...s.home.conceal, noPerp: false, pairs } } });
const isLocked = (s: FigureState, def: Def) => {
  const made = add(s.doc, def);
  return withDoc(s, made.doc).broken.some((x) => x.id === made.id && x.why === 'locked');
};

test('đề không phải góc đường–đường: tiếp diện, góc đường–mặt không bị khoá thêm', () => {
  const env = stage('HKN-50');
  const open = withConceal(env.s, []);
  assert.equal(isLocked(open, { t: 'tangentPlane', s: env.ball, at: env.top }), false);
  assert.equal(isLocked(open, { t: 'measure', ref: { kind: 'angle', x: env.l, y: env.f } }), false);
});

test('đề góc trên một cặp: tiếp diện có bán kính theo cạnh đang hỏi thì khoá, như mặt vuông góc', () => {
  const env = stage('HKN-50');
  const ball = add(env.s.doc, { t: 'sphere', c: 'b:A', by: { through: 'b:S' } });
  const s = withDoc(env.s, ball.doc);
  const def: Def = { t: 'tangentPlane', s: ball.id, at: 'b:S' };
  assert.equal(isLocked(withConceal(s, [['A', 'S', 'C']]), def), true);
  assert.equal(isLocked(withConceal(s, [['B', 'A', 'D']]), def), false);
});

/** K-GEOH3D70 L14: "Hình chiếu lên mặt" tự nối hai chân sau khi phép hạ chân bị khoá. Đóng ở K-GEOH3D72. */
test('L14: hình chiếu đoạn lên mặt không nối gì khi phép vuông góc đang khoá', () => {
  // đúng số của đề (`locked` thay mọi kích thước chữ bằng 3, không ra hình đang hỏi)
  const made = buildSolid(specOfTemplate('pyramid', { a: 6, h: 3 * Math.SQRT2 })!);
  assert.ok(made.ok);
  let s = initialState({ ...made.solid, unit: null, unitSuffix: '', hiddenMeasures: parseHidden(['ang:A-S-C']) }, 'locked');
  const at = (n: string) => s.ids.point.get(n)!;
  const line = (a: string, b: string) => allLines(s).find((l) => l.ends.includes(a) && l.ends.includes(b))!;
  s = addPointOn(s, line('A', 'D').id, { kind: 'mid' }).state;
  s = addBuild(s, { t: 'mirror', p: at('B'), over: at(s.userPoints.at(-1)!.name) }).state;
  const x = s.userPoints.at(-1)!.name;
  for (const id of ['S', 'A', x]) s = planeTap(s, { kind: 'point', id }).state;
  for (const id of ['C', x]) s = lineTap(s, { kind: 'point', id }).state;
  const face = allFaces(s).at(-1)! as { id: string; names: string[] };
  const cx = line('C', x);
  const items = [
    { t: 'face' as const, id: s.ids.face.get(face.id)!, name: 'mp', names: face.names },
    { t: 'line' as const, id: s.ids.line.get(cx.id)!, name: 'CX', ends: [at(cx.ends[0]!), at(cx.ends[1]!)] as [string, string] },
  ];
  const out = entriesFor(s, items).find((e) => e.id === 'shadow') as unknown as { run: (f: FigureState) => { state: FigureState } };
  assert.equal(out.run(s).state.doc.steps.length, s.doc.steps.length);
});

/**
 * K-GEOH3D72 (L14, cả nhóm nút ghép): trên 5 đề góc đường–đường, mỗi nút của màn làm ĐỦ như khi lời giải đã mở, hoặc
 * không thêm gì và có câu báo. Nửa vời (bước bị từ chối mà vẫn vẽ) là lộ đáp số.
 */
function* buttons(s: FigureState) {
  const all: Target[] = [
    ...[...s.base.points, ...s.userPoints].map((p) => ({ kind: 'point' as const, id: p.name })),
    ...allLines(s).map((l) => ({ kind: 'line' as const, id: l.id })),
    ...allFaces(s).map((f) => ({ kind: 'face' as const, id: f.id })),
  ];
  for (let i = 0; i < all.length; i++)
    for (let j = i; j < all.length; j++)
      for (let k = j; k < all.length; k++) {
        if (i === j && j !== k) continue;
        const picked = [...new Set([all[i]!, all[j]!, all[k]!])];
        const items = itemsOf(s, picked);
        const key = picked.map((t) => t.id).join(' ');
        for (const e of [...entriesFor(s, items), ...moreEntries(s, items)])
          for (const c of e.run ? [{ label: '', run: e.run }] : e.choices!) yield { name: `${e.id} ${c.label} [${key}]`, run: c.run };
        for (const a of ACTIONS)
          if (a.id !== 'point' && a.id !== 'ratio' && a.fits(picked)) yield { name: `${a.id} [${key}]`, run: (f: FigureState) => runAction(f, a.id, picked) };
      }
}

const added = (from: FigureState, to: FigureState) => to.doc.steps.slice(from.doc.steps.length).map((x) => JSON.stringify(x.def.t === 'measure' ? x.def.ref : x.def));

test('L14: mọi nút của màn hoặc làm đủ, hoặc không thêm gì và nói lý do (5 đề góc đường–đường)', () => {
  let refused = 0;
  for (const code of ASKED) {
    const { s } = stage(code);
    const free = { ...s, lock: 'open' as const };
    for (const b of buttons(s)) {
      const out = b.run(s);
      const got = added(s, out.state);
      const want = added(free, b.run(free).state);
      if (got.length) assert.deepEqual(got, want, `${code} ${b.name}: chỉ làm một phần`);
      else if (want.length) {
        assert.ok(out.notice?.text, `${code} ${b.name}: không nói lý do`);
        refused++;
      }
    }
  }
  assert.ok(refused > 100, `phải có nhiều nút bị khoá, mới ${refused}`);
});

test('nút thêm sau này tự ghép và bỏ qua lời từ chối: atomic vẫn không vẽ gì', () => {
  const { s, a, c, l, top } = stage('HKN-50');
  const out = atomic((now) => {
    const one = addBuild(now, { t: 'foot', p: a, on: l });
    return addBuild(one.state, { t: 'seg', a: top, b: c });
  })(s);
  assert.equal(out.state.doc.steps.length, s.doc.steps.length);
  assert.equal(out.notice?.code, '24');
});

test('Hình chiếu lên mặt: mặt dựng thêm không có tên đỉnh (mặt song song) vẫn chạy', () => {
  const made = buildSolid(specOfTemplate('pyramid', { a: 6, h: 4 })!);
  assert.ok(made.ok);
  let s = initialState({ ...made.solid, unit: null, unitSuffix: '', hiddenMeasures: [] }, 'open');
  const at = (n: string) => s.ids.point.get(n)!;
  const base = allFaces(s).find((f) => ['A', 'B', 'C', 'D'].every((n) => (f as { names: string[] }).names.includes(n)))!;
  s = addBuild(s, { t: 'planeThrough', p: at('S'), rel: 'par', to: [s.ids.face.get(base.id)!] }).state;
  const face = allFaces(s).at(-1)!;
  const sa = allLines(s).find((l) => l.ends.includes('S') && l.ends.includes('A'))!;
  const items = itemsOf(s, [{ kind: 'face', id: face.id }, { kind: 'line', id: sa.id }]);
  const out = entriesFor(s, items).find((e) => e.id === 'shadow')!.run!(s);
  // S nằm trên mặt nên chân của nó là chính nó; A hạ xuống H, nối AH và SH
  assert.deepEqual(added(s, out.state).map((x) => JSON.parse(x).t), ['foot', 'seg', 'seg']);
});
