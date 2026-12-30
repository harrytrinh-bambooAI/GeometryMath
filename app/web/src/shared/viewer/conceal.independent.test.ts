/**
 * K-GEOH3D52 (lỗ L8): ổ khoá không mang tin. Đáp số đi vào luật chỉ qua hình của đề, nên thay đáp số = dựng cùng đề
 * với số đo khác (đáp số khác), làm cùng phép dựng: trạng thái hiện / ẩn của MỌI số đo, mọi số của mặt cắt giữ nguyên.
 */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { parseHidden } from './adapter.ts';
import { add, emptyDoc, evaluate, refsOf, setHidden, type BaseDef, type Def, type Doc, type Id, type Meas } from './doc.ts';
import { loadDraft, restoreFigure, saveDraft } from './figureDraft.ts';
import { rightMarks } from './marks.ts';
import { addBuild, addPointOn, angleTap, cutInfo, initialState, lengthTap, setFigureBase, setLock, withDoc, type FigureState, type Target } from './model.ts';
import { buildSolid, setParam, specOfTemplate, type SolidSpec } from './solids.ts';
import type { ViewerSolid } from './types.ts';

const HKG01: SolidSpec = { k: 'pyramid', base: { k: 'square', a: 1 }, h: 1, foot: 'A' };
const solid = (spec: SolidSpec, hidden: string[], chips: string[] = []): ViewerSolid => {
  const r = buildSolid(spec);
  assert.ok(r.ok);
  return { ...r.solid, model: spec, unit: { symbol: 'a', value: 1 }, hiddenMeasures: parseHidden(hidden), chips };
};
const pt = (id: string): Target => ({ kind: 'point', id });
const length = (s: FigureState, a: string, b: string) => [a, b].reduce((c, n) => lengthTap(c, pt(n)).state, s).measures.at(-1)!;
const angle = (s: FigureState, a: string, o: string, b: string) => [a, o, b].reduce((c, n) => angleTap(c, pt(n)).state, s).measures.at(-1)!;

test('L8 HKG-01 hỏi góc 45°: góc BAC (cũng 45°) và mọi góc đều ẩn; độ dài hiện, kể cả cạnh bằng đáp số', () => {
  const s = initialState(solid(HKG01, ['ang:S-D-A', 'alp:S-D|A-B-C-D']), 'locked');
  for (const [a, o, b] of [['B', 'A', 'C'], ['A', 'B', 'C'], ['S', 'A', 'D']] as const) assert.equal(angle(s, a, o, b).hidden, true, `${a}${o}${b}`);
  assert.equal(angle(s, 'B', 'A', 'C').note, 'Số đo góc đang khoá để em tự tính. Em vẫn đo được độ dài.');
  assert.equal(length(s, 'A', 'C').hidden, false);
});

test('L8 HKN-14 hỏi độ dài: mọi độ dài ẩn (kể cả AC), góc hiện; dữ kiện trên thẻ hiện trên hình đề, ẩn trong Khám phá', () => {
  const s = initialState(solid(HKG01, ['len:S-C'], ['AB = a']), 'locked');
  assert.equal(length(s, 'A', 'C').note, 'Độ dài đang khoá để em tự tính. Em vẫn đo được góc.');
  assert.equal(angle(s, 'B', 'A', 'C').text, '45°');
  assert.equal(length(s, 'A', 'B').text, 'a');
  const explored = setFigureBase(s, { k: 'spec', spec: setParam(HKG01, 'h', 2) }).state;
  assert.equal(length(explored, 'A', 'B').hidden, true);
  // thẻ ghi đúng đại lượng được hỏi thì vẫn ẩn
  assert.equal(length(initialState(solid(HKG01, ['len:A-B'], ['AB = a']), 'locked'), 'A', 'B').hidden, true);
});

const bankConceal = (id: string) => initialState(bank(id)!, 'locked').base.conceal;

type Bank = Record<string, { template: string; params: Record<string, number | string>; unit: string; chips: Array<{ text: string }>; asked: Array<{ kind: string; points: string[] }>; hidden: string[] }>;
const BANK = JSON.parse(readFileSync(new URL('../../../../server/src/main/resources/geometry/problem-specs.json', import.meta.url), 'utf8')) as Bank;
const PROBLEMS = Object.keys(BANK).filter((k) => BANK[k]!.asked?.length);
const CHAINS = process.env.GEO_SWEEP === 'full' ? 200 : 30;

/** Đề trong kho; `factor`, `which`: nhân một kích thước lên (đáp số khác, đề khác giữ nguyên). Không dựng được: null. */
function bank(id: string, which = 0, factor = 1): ViewerSolid | null {
  const d = BANK[id]!;
  const value = (e: number | string) =>
    typeof e === 'number' ? e : (Function(`return ${e.replace(/√(\d+)/g, '*Math.sqrt($1)').replace(/^\*/, '').replace(/(\d)a/g, '$1*a').replace(/a/g, '1').replace(/M1th/g, 'Math')}`)() as number);
  let spec = specOfTemplate(d.template, Object.fromEntries(Object.entries(d.params).map(([k, v]) => [k, value(v)])))!;
  if (factor !== 1) {
    const { params } = (buildSolid(spec) as { solid: { params: Array<{ key: string; value: number }> } }).solid;
    const p = params[which % params.length]!;
    spec = setParam(spec, p.key, p.value * factor);
  }
  const r = buildSolid(spec);
  if (!r.ok) return null;
  const hidden = new Set(d.hidden);
  for (const { kind, points: p } of d.asked) {
    const j = (xs: string[]) => xs.join('-');
    if (kind === 'length') hidden.add(`len:${j(p)}`);
    else if (kind === 'angle') hidden.add(`ang:${j(p)}`);
    else if (kind === 'dist_lines') hidden.add(`dll:${j(p.slice(0, 2))}|${j(p.slice(2))}`);
    else if (kind === 'dist_point_plane') hidden.add(`dpp:${p[0]}|${j(p.slice(1))}`);
    else if (kind === 'angle_line_plane') hidden.add(`alp:${j(p.slice(0, 2))}|${j(p.slice(2))}`);
    else if (/volume$|^volume_/.test(kind) && !kind.startsWith('sphere')) hidden.add('vol:*');
    else if (/_lateral$|_total_area$/.test(kind)) ['area:lat', 'area:tot'].forEach((x) => hidden.add(x));
    else if (kind.startsWith('sphere_')) ['rad:*', 'vol:*', 'area:tot'].forEach((x) => hidden.add(x));
    else hidden.add('ask:unknown');
  }
  return { ...r.solid, model: spec, unit: d.unit === 'a' ? { symbol: 'a', value: 1 } : null, unitSuffix: d.unit === 'cm' ? 'cm' : '', chips: d.chips.map((c) => c.text), hiddenMeasures: parseHidden([...hidden]) };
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

/** Chuỗi 1…6 phép dựng dùng được, đủ loại; vật mới dựng được chọn lại nhiều hơn để chuỗi sâu. */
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
    () => ({ t: 'triFoot', at: pick(have.point), b: pick(have.point), c: pick(have.point), what: 'alt' }),
    () => ({ t: 'cut', at: { k: 'point', at: pick(have.point), along: pick(have.line) }, offset: 0, tiltU: 0, tiltV: 0 }),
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
  const want = 1 + int(6);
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

/** Số đo đủ loại trên các vật của chuỗi và trên đỉnh của hình; thỉnh thoảng ẩn một vật trung gian. */
function measured(doc: Doc, solid: ViewerSolid, rnd: () => number): Doc {
  const have = things(doc, solid);
  const pick = (xs: readonly Id[]) => (rnd() < 0.6 ? xs[xs.length - 1 - Math.floor(rnd() * Math.min(3, xs.length))]! : xs[Math.floor(rnd() * xs.length)]!);
  const corner = () => `b:${solid.points[Math.floor(rnd() * solid.points.length)]!.name}`;
  const make: Array<() => Meas> = [
    () => ({ kind: 'len', a: pick(have.point), b: pick(have.point) }),
    () => ({ kind: 'len', a: corner(), b: corner() }),
    () => ({ kind: 'dist', x: pick(have.point), y: pick(have.line) }),
    () => ({ kind: 'dist', x: pick(have.point), y: pick(have.plane) }),
    () => ({ kind: 'ang3', a: pick(have.point), o: pick(have.point), b: pick(have.point) }),
    () => ({ kind: 'ang3', a: corner(), o: corner(), b: corner() }),
    () => ({ kind: 'angle', x: pick(have.line), y: pick(have.line) }),
    () => ({ kind: 'angle', x: pick(have.line), y: pick(have.plane) }),
    () => ({ kind: 'dihedral', p: pick(have.point), edge: pick(have.line), q: pick(have.point) }),
    () => ({ kind: 'size', of: pick(have.line) }),
    () => ({ kind: 'rad', of: pick([...have.circle, ...have.surface]) }),
    () => ({ kind: 'arc', on: pick(have.circle), a: pick(have.point), b: pick(have.point) }),
  ];
  let out = rnd() < 0.2 && doc.steps.length ? setHidden(doc, doc.steps[0]!.id, true) : doc;
  for (let i = 0; i < 14; i++) {
    const def: Def = { t: 'measure', ref: make[Math.floor(rnd() * make.length)]!() };
    if (!refsOf(def).some((r) => r === undefined)) out = add(out, def).doc;
  }
  return out;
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

/** Trạng thái hiện / ẩn của mọi số đo (kèm câu cạnh ổ khoá) và mọi số của mặt cắt. */
function status(s: FigureState): Map<string, string> {
  const out = new Map(s.measures.map((m) => [m.id, `${m.hidden} ${m.note ?? ''}`]));
  for (const step of s.doc.steps) {
    out.set(`${step.id} dựng`, String(s.broken.some((b) => b.id === step.id && b.why === 'locked')));
    const info = step.def.t === 'cut' ? cutInfo(s, step.id) : null;
    if (info) out.set(step.id, [info.offsetText, ...info.tiltText, info.areaText, info.ratioText, ...info.parts.flatMap((p) => [p.volumeText, p.totalText, p.percentText])].map((t) => t === null).join());
  }
  return out;
}

test('tính chất: đổi đáp số (5 bộ kích thước khác) không đổi trạng thái hiện / ẩn của bất kỳ số đo nào', () => {
  const differ: string[] = [];
  let compared = 0;
  let shown = 0;
  let cuts = 0;
  let blocked = 0;
  for (const [n, id] of PROBLEMS.entries()) {
    const solid = bank(id)!;
    const others = [0.7, 0.85, 1.15, 1.4, 1.9].flatMap((f, i) => bank(id, i, f) ?? []);
    const rnd = random(1000 + n);
    const fixed = diagonals(solid);
    for (let i = 0; i < CHAINS + fixed.length; i++) {
      const doc = measured(fixed[i - CHAINS] ?? chain(solid, rnd), solid, rnd);
      // hình của đề và một hình Khám phá
      for (const explore of [false, true]) {
        const open = (of: ViewerSolid): FigureState => {
          const s0 = initialState(of, 'locked');
          if (!explore) return withDoc(s0, doc);
          const p = (buildSolid(of.model!) as { solid: { params: Array<{ key: string; value: number }> } }).solid.params[0]!;
          const base = { k: 'spec' as const, spec: setParam(of.model!, p.key, p.value * 1.1) };
          return withDoc(s0, buildSolid(base.spec).ok ? { ...doc, base } : doc);
        };
        const first = status(open(solid));
        for (const [key, value] of first) {
          if (key.endsWith(' dựng') && value === 'true') blocked++;
          if (value.startsWith('false') && !key.endsWith(' dựng')) shown++;
          if (!key.startsWith('m') && !key.endsWith(' dựng')) cuts++;
        }
        for (const other of others) {
          for (const [key, value] of status(open(other))) {
            if (!first.has(key)) continue;
            compared++;
            // Khám phá đổi tỉ lệ thì vật dựng có thể trùng hẳn vật đề hỏi: câu cạnh khoá đổi được, hiện / ẩn thì không
            const flag = (v: string) => (explore ? v.split(' ')[0]! : v);
            if (flag(first.get(key)!) !== flag(value)) differ.push(`${id} ${explore ? 'Khám phá ' : ''}${JSON.stringify(doc.steps.find((x) => x.id === key)?.def)}: ${first.get(key)} / ${value}`);
          }
        }
      }
    }
  }
  assert.ok(blocked > 500, `chuỗi không chạm phép vuông góc: ${blocked}`);
  console.log(`bước dựng bị khoá: ${blocked}`);
  console.log(`ổ khoá không mang tin: ${PROBLEMS.length} đề, ${compared} lần so, ${shown} số đo hiện, ${cuts} mặt cắt, ${differ.length} chỗ khác`);
  assert.ok(compared > 20_000 && shown > 1000 && cuts > 100, `phép thử quá hẹp: ${compared}, ${shown}, ${cuts}`);
  assert.deepEqual(differ.slice(0, 8), [], `${differ.length} chỗ khác`);
});

test('kho đề: đề chỉ hỏi góc thì mọi góc ẩn, mọi độ dài hiện; đề chỉ hỏi độ dài thì ngược lại (trừ dữ kiện trên thẻ)', () => {
  let seen = 0;
  for (const id of PROBLEMS) {
    const kinds = BANK[id]!.asked.map((a) => a.kind);
    const only = kinds.every((k) => k === 'angle' || k === 'angle_line_plane') ? 'angle' : kinds.every((k) => ['length', 'dist_lines', 'dist_point_plane'].includes(k)) ? 'length' : null;
    if (!only) continue;
    let s = initialState(bank(id)!, 'locked');
    const edge = s.base.edges[0]!;
    s = addPointOn(s, edge.id, { kind: 'free', t: 0.3 }).state;
    const names = [...s.base.points, ...s.userPoints].map((p) => p.name);
    const card = BANK[id]!.chips.map((c) => c.text.split('=')[0]!.trim());
    for (const [i, a] of names.entries()) {
      for (const b of names.slice(i + 1)) {
        const m = length(s, a, b);
        if (m) assert.equal(m.hidden, only === 'length' && !card.includes(`${a}${b}`) && !card.includes(`${b}${a}`), `${id} ${a}${b}`);
        for (const o of names) {
          const g = o === a || o === b ? undefined : angle(s, a, o, b);
          if (g) assert.equal(g.hidden, only === 'angle' && !card.includes(`∠${a}${o}${b}`) && !card.includes(`∠${b}${o}${a}`), `${id} ${a}${o}${b}`);
        }
        seen++;
      }
    }
  }
  assert.ok(seen > 500, `${seen}`);
});

test('dữ kiện trên thẻ thì hiện trên hình của đề, dù máy chủ ghi tay vào danh sách ẩn (HKN-74, 75)', () => {
  for (const [id, text] of [['HKN-74', '4 cm'], ['HKN-75', '5 cm']] as const) {
    let s = initialState(bank(id)!, 'locked');
    for (const name of ['O', 'M']) s = lengthTap(s, { kind: 'point', id: name }).state;
    assert.equal(s.measures.at(-1)!.text, text, id);
  }
});

test('đo trong Khám phá rồi về hình đề: xét lại theo hình đề; sang lại thì ẩn lại', () => {
  const solid = bank('HKN-16')!; // đáy vuông 6 cm, hỏi d(O, (SBC))
  const p = (buildSolid(solid.model!) as { solid: { params: Array<{ key: string; value: number }> } }).solid.params[0]!;
  const spec: BaseDef = { k: 'spec', spec: setParam(solid.model!, p.key, p.value * 1.15) };
  let s = setFigureBase(initialState(solid, 'locked'), spec).state;
  for (const name of ['A', 'B']) s = lengthTap(s, { kind: 'point', id: name }).state;
  assert.equal(s.measures.at(-1)!.hidden, true);
  const home = setFigureBase(s, { k: 'given' }).state;
  assert.equal(home.measures.at(-1)!.text, '6 cm');
  assert.equal(setFigureBase(home, spec).state.measures.at(-1)!.hidden, true);
});

test('phép nhận nhiều điểm từ chối điểm lặp hoặc trùng chỗ, cả khi đọc nháp', () => {
  const solid = bank('HKN-16')!;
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

const P = (id: string) => ({ kind: 'point', id }) as const;
const edgeOf = (s: FigureState, a: string, b: string) => s.base.edges.find((e) => e.ends.includes(a) && e.ends.includes(b))!.id;
const idOf = (s: FigureState, a: string) => s.ids.point.get(a)!;

const LINE_LINE = ['HKN-19', 'HKN-47', 'HKN-48', 'HKN-49', 'HKN-50'];

test('đề góc đường–đường (theo loại, không theo đáp số) là đúng 5 đề trong 90; đề khác không đổi', () => {
  const hit = PROBLEMS.filter((id) => bankConceal(id).noPerp);
  assert.deepEqual(hit, LINE_LINE);
  assert.deepEqual(LINE_LINE.filter((id) => bankConceal(id).pairs.length), []);
});

test('L10, L11, L12 HKN-50 còn khoá: mọi phép vuông góc khoá, bất kể vật nào', () => {
  const s = initialState(bank('HKN-50')!, 'locked');
  const line = (a: string, b: string) => s.ids.line.get(edgeOf(s, a, b))!;
  const at = (n: string) => idOf(s, n);
  const base = s.ids.face.get(s.base.faces[0]!.id)!;
  const tri: [string, string, string] = [at('B'), at('S'), at('D')];
  const defs: Def[] = [
    { t: 'foot', p: at('A'), on: line('S', 'C') },
    { t: 'foot', p: at('B'), on: line('S', 'D') }, // L12: cặp đối xứng
    { t: 'foot', p: at('S'), on: base },
    { t: 'mirror', p: at('A'), over: line('S', 'C') },
    { t: 'mirror', p: at('S'), over: base },
    { t: 'lineThrough', p: at('A'), rel: 'perp', to: line('S', 'B') },
    { t: 'planeThrough', p: at('A'), rel: 'perp', to: [line('S', 'B')] },
    { t: 'bisector', a: at('A'), b: at('B') },
    { t: 'triFoot', at: at('B'), b: at('S'), c: at('D'), what: 'alt' },
    { t: 'triPoint', p: tri, what: 'ortho' },
    { t: 'triPoint', p: tri, what: 'circum' },
    { t: 'circleOf', p: tri, what: 'circum' },
    { t: 'sphereOf', of: [at('S'), at('A'), at('B'), at('C')], what: 'circum' },
    { t: 'sphere', c: at('B'), by: { tangent: line('S', 'D') } },
    { t: 'commonPerp', l1: line('S', 'A'), l2: line('B', 'C'), end: 0 },
    { t: 'cut', at: { k: 'point', at: at('A'), along: line('S', 'B') }, offset: 0, tiltU: 0, tiltV: 0 },
  ];
  for (const def of defs) {
    const out = addBuild(s, def);
    assert.equal(out.existing, undefined, JSON.stringify(def));
    assert.equal(out.state.doc.steps.length, 0, JSON.stringify(def));
    assert.match(out.notice!.text, /đang khoá/, JSON.stringify(def));
    // nháp đã có sẵn bước đó (dựng lúc mở, khoá lại): không hiện, không dấu vuông
    const draft = withDoc(s, add(s.doc, def).doc);
    assert.equal(rightMarks(draft).length, 0, JSON.stringify(def));
    assert.equal(draft.userPoints.length + draft.lines.length + draft.planes.length + draft.circles.length, 0, JSON.stringify(def));
  }
  // "Đo dài" từ điểm tới đường, tới mặt: vẽ chân và dấu vuông, cũng khoá; điểm–điểm vẫn đo
  for (const target of [{ kind: 'line', id: edgeOf(s, 'S', 'D') }, { kind: 'face', id: s.base.faces[0]!.id }] as Target[]) {
    const d = lengthTap(lengthTap(s, P('S')).state, target);
    assert.equal(d.state.measures.length, 0, JSON.stringify(target));
    assert.match(d.notice!.text, /đang khoá/);
  }
  assert.equal(length(s, 'S', 'B').hidden, false);
  // L11: đối xứng qua điểm và dựng mặt vẫn được, hạ vuông góc xuống mặt đó thì không
  const m = addBuild(s, { t: 'mirror', p: at('A'), over: at('B') }).state;
  const pl = withDoc(m, add(m.doc, { t: 'by3', p: [at('S'), at('C'), m.doc.steps[0]!.id] }).doc);
  assert.equal(pl.doc.steps.length, 2);
  assert.equal(addBuild(pl, { t: 'foot', p: at('A'), on: pl.doc.steps[1]!.id }).state.doc.steps.length, 2);
  assert.equal(addBuild(setLock(s, 'open'), { t: 'foot', p: at('A'), on: line('S', 'C') }).existing, 'S');
});

test('L9 HKN-41, 61 hỏi Sxq: nửa đường sinh, đoạn chia đường sinh khoá như đường sinh', () => {
  for (const id of ['HKN-41', 'HKN-61']) {
    let s = initialState(bank(id)!, 'locked');
    s = addPointOn(s, edgeOf(s, 'S', 'M'), { kind: 'ratio', m: 1, n: 3, from: 'S' }).state;
    const q = s.userPoints.at(-1)!.name;
    for (const end of ['S', 'M']) {
      const out = lengthTap(lengthTap(s, P(end)).state, P(q));
      assert.equal(out.state.measures.at(-1)!.hidden, true, `${id} ${end}${q}`);
    }
  }
});

test('HKN-16 hỏi độ dài: thanh mặt cắt không in diện tích thiết diện, tỉ lệ hai phần vẫn như cũ', () => {
  const s = initialState(bank('HKN-16')!, 'locked');
  const made = addBuild(s, { t: 'cut', at: { k: 'point', at: idOf(s, 'A') }, offset: 3, tiltU: 0, tiltV: 0 }).state;
  const info = cutInfo(made, made.doc.steps.at(-1)!.id)!;
  assert.equal(info.areaText, null);
  assert.ok(info.parts.length && info.parts.every((p) => p.totalText === null && p.percentText !== null));
  assert.ok(cutInfo(setLock(made, 'open'), made.doc.steps.at(-1)!.id)!.areaText);
});
