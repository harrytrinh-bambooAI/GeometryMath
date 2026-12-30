/**
 * K-GEOH3D45 (lỗ L7): luật tầng dựng. Tính chất, không vét theo từng đường lách: thay đáp số bằng 5 giá trị khác thì
 * mọi số đo dính vật tầng ≥ 2, dính điểm tự đặt, hoặc đo trong Khám phá phải hiện, ẩn y như cũ.
 * Chuỗi phép dựng sinh ngẫu nhiên có hạt giống; `GEO_SWEEP=full` chạy 200 chuỗi mỗi đề (mặc định 30).
 */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { parseHidden } from './adapter.ts';
import { add, emptyDoc, evaluate, refsOf, setHidden, type BaseDef, type Def, type Doc, type Id, type Meas } from './doc.ts';
import { initialState, lengthTap, setFigureBase, withDoc, type FigureState } from './model.ts';
import { loadDraft, restoreFigure, saveDraft } from './figureDraft.ts';
import { buildSolid, setParam, specOfTemplate } from './solids.ts';
import type { ViewerSolid } from './types.ts';

interface Spec {
  template: string;
  params: Record<string, number | string>;
  unit: string;
  chips: Array<{ text: string }>;
  asked: Array<{ kind: string; points: string[] }>;
  hidden: string[];
}
const BANK = JSON.parse(readFileSync(new URL('../../../../server/src/main/resources/geometry/problem-specs.json', import.meta.url), 'utf8')) as Record<string, Spec>;
const KINDS = ['length', 'angle', 'dist_lines', 'dist_point_plane', 'angle_line_plane', 'sphere_radius'];
const PROBLEMS = Object.keys(BANK).filter((k) => KINDS.includes(BANK[k]!.asked?.[0]?.kind ?? ''));
const CHAINS = process.env.GEO_SWEEP === 'full' ? 200 : 30;

function bank(id: string): ViewerSolid {
  const d = BANK[id]!;
  const value = (e: number | string) =>
    typeof e === 'number' ? e : (Function(`return ${e.replace(/√(\d+)/g, '*Math.sqrt($1)').replace(/^\*/, '').replace(/(\d)a/g, '$1*a').replace(/a/g, '1').replace(/M1th/g, 'Math')}`)() as number);
  const spec = specOfTemplate(d.template, Object.fromEntries(Object.entries(d.params).map(([k, v]) => [k, value(v)])))!;
  const r = buildSolid(spec);
  assert.ok(r.ok, id);
  const hidden = new Set(d.hidden);
  for (const { kind, points: p } of d.asked) {
    const j = (xs: string[]) => xs.join('-');
    if (kind === 'length') hidden.add(`len:${j(p)}`);
    else if (kind === 'angle') hidden.add(`ang:${j(p)}`);
    else if (kind === 'dist_lines') hidden.add(`dll:${j(p.slice(0, 2))}|${j(p.slice(2))}`);
    else if (kind === 'dist_point_plane') hidden.add(`dpp:${p[0]}|${j(p.slice(1))}`);
    else if (kind === 'angle_line_plane') hidden.add(`alp:${j(p.slice(0, 2))}|${j(p.slice(2))}`);
    else if (kind.startsWith('sphere_')) ['rad:*', 'vol:*', 'area:tot'].forEach((x) => hidden.add(x));
  }
  return {
    ...r.solid,
    model: spec,
    unit: d.unit === 'a' ? { symbol: 'a', value: 1 } : null,
    unitSuffix: d.unit === 'cm' ? 'cm' : '',
    chips: d.chips.map((c) => c.text),
    hiddenMeasures: parseHidden([...hidden]),
  };
}

function random(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

interface Things {
  point: Id[];
  line: Id[];
  plane: Id[];
  surface: Id[];
  circle: Id[];
}
function things(doc: Doc, solid: ViewerSolid): Things {
  const out: Things = { point: [], line: [], plane: [], surface: [], circle: [] };
  for (const [id, r] of evaluate(doc, solid)) if (r.ok && r.v.kind in out) out[r.v.kind as keyof Things].push(id);
  return out;
}

/** Chuỗi 2…6 phép dựng dùng được, đủ loại; vật mới dựng được chọn lại nhiều hơn để chuỗi sâu. */
function chain(solid: ViewerSolid, rnd: () => number): Doc {
  let doc = emptyDoc();
  let have = things(doc, solid);
  const int = (n: number) => Math.floor(rnd() * n);
  const pick = <T>(xs: readonly T[]): T => (rnd() < 0.5 ? xs[xs.length - 1 - int(Math.min(3, xs.length))]! : xs[int(xs.length)]!);
  const rel = () => (rnd() < 0.5 ? 'par' : 'perp') as 'par' | 'perp';
  const flat = () => pick(rnd() < 0.5 ? have.line : have.plane);
  const pts = () => [pick(have.point), pick(have.point), pick(have.point)] as [Id, Id, Id];
  const ops: Array<() => Def> = [
    () => ({ t: 'onLine', line: pick(have.line), u: 0.5, src: 'mid' }),
    () => ({ t: 'onLine', line: pick(have.line), u: 0.5, src: 'mid' }),
    () => ({ t: 'onLine', line: pick(have.line), u: 0.05 + 0.9 * rnd(), src: rnd() < 0.5 ? 'ratio' : 'free' }),
    () => ({ t: 'seg', a: pick(have.point), b: pick(have.point) }),
    () => ({ t: 'seg', a: pick(have.point), b: pick(have.point) }),
    () => ({ t: 'by3', p: pts() }),
    () => ({ t: 'mirror', p: pick(have.point), over: rnd() < 0.5 ? pick(have.point) : flat() }),
    () => ({ t: 'foot', p: pick(have.point), on: flat() }),
    () => ({ t: 'meetLL', l1: pick(have.line), l2: pick(have.line), within: 'line' }),
    () => ({ t: 'meetLP', l: pick(have.line), p: pick(have.plane) }),
    () => ({ t: 'meetPP', p1: pick(have.plane), p2: pick(have.plane) }),
    () => ({ t: 'centroid', of: pts() }),
    () => ({ t: 'triPoint', p: pts(), what: (['circum', 'in', 'ortho'] as const)[int(3)]! }) as Def,
    () => ({ t: 'commonPerp', l1: pick(have.line), l2: pick(have.line), end: int(2) as 0 | 1 }),
    () => ({ t: 'centerOf', of: pick(rnd() < 0.5 ? have.plane : [...have.circle, ...have.surface, ...have.plane]) }),
    () => ({ t: 'lineThrough', p: pick(have.point), rel: rel(), to: flat() }),
    () => ({ t: 'bisector', a: pick(have.point), b: pick(have.point) }),
    () => ({ t: 'planeThrough', p: pick(have.point), rel: rel(), to: [flat()] }),
    () => ({ t: 'circleOf', p: pts(), what: rnd() < 0.5 ? 'in' : 'circum' }),
    () => ({ t: 'cut', at: { k: 'point', at: pick(have.point) }, offset: rnd() < 0.7 ? 0 : 0.3 * rnd(), tiltU: 0, tiltV: 0 }),
    () => ({ t: 'cut', at: { k: 'face', face: pick(have.plane), through: pick(have.point) }, offset: 0, tiltU: 0, tiltV: 0 }),
    ...(have.surface.length
      ? [
          () => ({ t: 'onSurface', s: pick(have.surface), uv: [int(5) / 4, int(5) / 4] }) as Def,
          () => ({ t: 'generator', s: pick(have.surface), p: pick(have.point) }) as Def,
          () => ({ t: 'parallel', s: pick(have.surface), p: pick(have.point) }) as Def,
          () => ({ t: 'tangentPlane', s: pick(have.surface), at: pick(have.point) }) as Def,
        ]
      : []),
  ];
  const want = 2 + int(5);
  for (let tries = 0; doc.steps.length < want && tries < 40; tries++) {
    if (!have.point.length || !have.line.length) break;
    const def = ops[int(ops.length)]!();
    if (refsOf(def).some((r) => r === undefined)) continue;
    const next = add(doc, def);
    if (!evaluate(next.doc, solid).get(next.id)?.ok) continue;
    doc = next.doc;
    have = things(doc, solid);
  }
  return doc;
}

/** Thêm số đo cùng loại với đại lượng hỏi trên các vật của chuỗi; ẩn ngẫu nhiên một vật trung gian. */
function measured(doc: Doc, solid: ViewerSolid, cls: 'length' | 'angle', rnd: () => number): Doc {
  const have = things(doc, solid);
  const pick = (xs: readonly Id[]) => (rnd() < 0.6 ? xs[xs.length - 1 - Math.floor(rnd() * Math.min(3, xs.length))]! : xs[Math.floor(rnd() * xs.length)]!);
  const make: Array<() => Meas> =
    cls === 'length'
      ? [() => ({ kind: 'len', a: pick(have.point), b: pick(have.point) }), () => ({ kind: 'len', a: pick(have.point), b: pick(have.point) }), () => ({ kind: 'dist', x: pick(have.point), y: pick(have.line) }), () => ({ kind: 'dist', x: pick(have.point), y: pick(have.plane) })]
      : [() => ({ kind: 'ang3', a: pick(have.point), o: pick(have.point), b: pick(have.point) }), () => ({ kind: 'angle', x: pick(have.line), y: pick(have.line) }), () => ({ kind: 'angle', x: pick(have.line), y: pick(have.plane) })];
  let out = rnd() < 0.2 && doc.steps.length ? setHidden(doc, doc.steps[0]!.id, true) : doc;
  for (let i = 0; i < 8; i++) {
    const def: Def = { t: 'measure', ref: make[Math.floor(rnd() * make.length)]!() };
    if (!refsOf(def).some((r) => r === undefined)) out = add(out, def).doc;
  }
  return out;
}

/** Số đo dính vật tầng ≥ 2 hoặc điểm tự đặt: tính độc lập với `model.ts`. Nối (đoạn, mặt, kéo dài) không tăng tầng. */
function deep(doc: Doc, step: Doc['steps'][number]): boolean {
  const need = new Set(refsOf(step.def).map((r) => r.split('/')[0]!));
  for (const x of [...doc.steps].reverse()) if (need.has(x.id)) for (const r of refsOf(x.def)) need.add(r.split('/')[0]!);
  const tier = new Map<Id, number>();
  return doc.steps.some(({ id, def }) => {
    const under = Math.max(0, ...refsOf(def).map((r) => tier.get(r.split('/')[0]!) ?? 0));
    tier.set(id, ['seg', 'by3', 'extend'].includes(def.t) ? under : under + 1);
    return need.has(id) && (tier.get(id)! >= 2 || (def.t === 'onLine' && def.src !== 'mid') || def.t === 'onSurface' || (def.t === 'cut' && def.offset !== 0));
  });
}

/** Hai đoạn chéo nhau của mặt bốn đỉnh đầu tiên: nối rồi trung điểm, giao hai đường chéo, rồi đi tiếp một tầng. */
function diagonals(solid: ViewerSolid): Doc[] {
  const face = solid.faces.find((f) => f.length === 4);
  if (!face) return [];
  const [a, b, c, d] = face.map((n) => `b:${n}`) as [Id, Id, Id, Id];
  const one = add(emptyDoc(), { t: 'seg', a, b: c });
  const two = add(one.doc, { t: 'seg', a: b, b: d });
  const mid = add(two.doc, { t: 'onLine', line: one.id, u: 0.5, src: 'mid' });
  const meet = add(two.doc, { t: 'meetLL', l1: one.id, l2: two.id, within: 'segment' });
  return [mid, meet].flatMap(({ doc, id }) => {
    const next = add(doc, { t: 'seg', a: id, b: a });
    return [doc, add(next.doc, { t: 'onLine', line: next.id, u: 0.5, src: 'mid' }).doc];
  });
}

/** Cùng hình, cùng phép dựng, chỉ đáp số đổi thành `v`. */
function answering(s0: FigureState, v: number): FigureState {
  const c = s0.base.conceal;
  const cls = c.values[0]!.cls;
  const values = (cls === 'angle' ? [v, 180 - v, 90 - v].filter((x) => x >= 0) : [v]).map((value) => ({ cls, value }));
  const home = { ...s0.home, conceal: { ...c, values } };
  return { ...s0, home, base: home };
}

test('L7: đổi đáp số thì số đo tầng ≥ 2, điểm tự đặt và mọi số đo trong Khám phá hiện, ẩn y như cũ', () => {
  const differ = new Set<string>();
  const shown = new Set<string>();
  let invariant = 0;
  let sensitive = 0;
  for (const [n, id] of PROBLEMS.entries()) {
    const solid = bank(id);
    const s0 = initialState(solid, 'locked');
    const first = s0.base.conceal.values[0];
    if (!first) continue;
    const p = (buildSolid(solid.model!) as { solid: { params: Array<{ key: string; value: number }> } }).solid.params[0]!;
    const explored: BaseDef = { k: 'spec', spec: setParam(solid.model!, p.key, p.value * 1.15) };
    assert.equal(setFigureBase(s0, explored).state.doc.base.k, 'spec', id);
    const rnd = random(1000 + n);
    const fixed = diagonals(solid);
    for (let i = 0; i < CHAINS + fixed.length; i++) {
      const doc = measured(fixed[i - CHAINS] ?? chain(solid, rnd), solid, first.cls, rnd);
      for (const base of [{ k: 'given' } as BaseDef, explored]) {
        const at = { ...doc, base };
        const open = withDoc({ ...s0, lock: 'open' }, at).measures;
        // đáp số giả lấy từ chính các số đang đo, để chỗ nào còn so giá trị là lộ ngay
        const fakes = [...new Set([...open.map((m) => m.value), first.value * 0.5, first.value * 0.75, first.value * 1.25, first.value * 1.5, first.value * 2])].filter((v) => v > 1e-6).slice(0, 5);
        const runs = [first.value, ...fakes].map((v) => new Map(withDoc(answering(s0, v), at).measures.map((m) => [m.id, m.hidden])));
        for (const step of at.steps) {
          if (step.def.t !== 'measure' || !runs[0]!.has(step.id)) continue;
          const seen = new Set(runs.map((r) => r.get(step.id)));
          if (base.k === 'given' && !deep(at, step)) {
            if (seen.size > 1) sensitive++;
            continue;
          }
          invariant++;
          if (seen.size > 1) differ.add(id);
          if (seen.has(false)) shown.add(id);
        }
      }
    }
  }
  console.log(`luật tầng dựng: ${PROBLEMS.length} đề × ${CHAINS} chuỗi, ${invariant} số đo phải bất biến, ${differ.size} đề khác nhau, ${shown.size} đề còn hiện; tầng 0-1 có ${sensitive} số đo đổi theo đáp số`);
  assert.ok(invariant > 2000 && sensitive > 0, `phép thử không đủ nhạy: ${invariant}, ${sensitive}`);
  assert.deepEqual([...differ], [], 'trạng thái đổi theo đáp số');
  assert.deepEqual([...shown], [], 'còn hiện số đo phải ẩn');
});

test('dữ kiện trên thẻ thì hiện trên hình của đề, dù máy chủ ghi tay vào danh sách ẩn (HKN-74, 75)', () => {
  for (const [id, text] of [['HKN-74', '4 cm'], ['HKN-75', '5 cm']] as const) {
    let s = initialState(bank(id), 'locked');
    for (const name of ['O', 'M']) s = lengthTap(s, { kind: 'point', id: name }).state;
    assert.equal(s.measures.at(-1)!.text, text, id);
  }
});

test('đo trong Khám phá rồi về hình đề: xét lại theo hình đề; sang lại thì ẩn lại', () => {
  const solid = bank('HKN-16'); // đáy vuông 6 cm, hỏi d(O, (SBC))
  const p = (buildSolid(solid.model!) as { solid: { params: Array<{ key: string; value: number }> } }).solid.params[0]!;
  const spec: BaseDef = { k: 'spec', spec: setParam(solid.model!, p.key, p.value * 1.15) };
  let s = setFigureBase(initialState(solid, 'locked'), spec).state;
  for (const name of ['A', 'B']) s = lengthTap(s, { kind: 'point', id: name }).state;
  assert.equal(s.measures.at(-1)!.hidden, true);
  const home = setFigureBase(s, { k: 'given' }).state;
  assert.equal(home.measures.at(-1)!.text, '6 cm');
  assert.equal(setFigureBase(home, spec).state.measures.at(-1)!.hidden, true);
});

/** Độ dài hoặc góc từ điểm vừa dựng tới các đỉnh, trên hình của đề đang khoá. */
function around(solid: ViewerSolid, doc: Doc, point: Id, meas: (ids: Id[]) => Meas) {
  const s0 = initialState(solid, 'locked');
  return s0.base.points.flatMap((p) => withDoc(s0, add(doc, { t: 'measure', ref: meas([point, `b:${p.name}`]) }).doc).measures);
}

test('nối điểm sẵn có không tăng tầng: trung điểm đường chéo, giao hai đường chéo theo luật hình đề', () => {
  const solid = bank('HKN-16'); // đáy ABCD vuông 6 cm, hỏi d(O, (SBC)) = 2,4
  const docs = diagonals(solid);
  for (const doc of [docs[0]!, docs[2]!]) {
    const point = doc.steps.at(-1)!.id;
    const got = around(solid, doc, point, ([a, b]) => ({ kind: 'len', a: a!, b: b! }));
    assert.ok(got.some((m) => !m.hidden && m.text === '4,24 cm'), got.map((m) => `${m.label} ${m.text}`).join('; '));
  }
});

test('phép nhận nhiều điểm từ chối điểm lặp hoặc trùng chỗ, cả khi đọc nháp', () => {
  const solid = bank('HKN-16');
  const [a, b, c] = ['b:A', 'b:B', 'b:C'] as const;
  const twin = add(emptyDoc(), { t: 'centroid', of: [a, a] });
  assert.deepEqual(evaluate(twin.doc, solid).get(twin.id), { ok: false, why: 'same', root: twin.id });
  const defs: Def[] = [
    { t: 'centroid', of: [a, a, b] },
    { t: 'centroid', of: [a, b, b, b] },
    { t: 'triPoint', p: [a, a, b], what: 'circum' },
    { t: 'triFoot', at: a, b, c: b, what: 'med' },
    { t: 'by3', p: [a, b, a] },
    { t: 'circleOf', p: [a, b, c, a], what: 'circum' },
    { t: 'sphereOf', of: [a, a, b, c], what: 'circum' },
    { t: 'bisector', a, b: a },
  ];
  for (const def of defs) {
    const one = add(emptyDoc(), def);
    const r = evaluate(one.doc, solid).get(one.id)!;
    assert.equal(r.ok ? 'ok' : r.why, 'same', JSON.stringify(def));
  }
  // hai mã khác nhau nhưng cùng một chỗ
  const m = add(emptyDoc(), { t: 'seg', a, b: c });
  const x = add(m.doc, { t: 'onLine', line: m.id, u: 0.5, src: 'mid' });
  const y = add(x.doc, { t: 'onLine', line: m.id, u: 0.5, src: 'mid' });
  const z = add(y.doc, { t: 'centroid', of: [x.id, y.id, a] });
  assert.equal(evaluate(z.doc, solid).get(z.id)!.ok, false);
  // nháp: đọc lại không ra điểm
  const kept = new Map<string, string>();
  const store = { getItem: (k: string) => kept.get(k) ?? null, setItem: (k: string, v: string) => void kept.set(k, v), removeItem: (k: string) => void kept.delete(k) };
  const forged = add(emptyDoc(), { t: 'centroid', of: [a, a, b] }, 'G').doc;
  saveDraft('u', 'l', solid, forged, store as never);
  const read = loadDraft('u', 'l', solid, store as never);
  const points = read ? restoreFigure(initialState(solid, 'locked'), read).userPoints : [];
  assert.deepEqual(points, []);
});
