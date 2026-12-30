/**
 * K-GEOH3D41 (lỗ L5): khi lời giải còn khoá, ổ khoá không được mách con số đang đoán có đúng đáp số hay không.
 *  1. Đặt kích thước, góc của hình bằng đáp số hay bằng số khác: trạng thái hiện, ẩn của mọi số đo giống hệt nhau.
 *  2. Trên hình của đề: điểm chia tuỳ ý không đọc ra số gần đáp số.
 */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { parseHidden } from './adapter.ts';
import type { Meas } from './doc.ts';
import { addMeasure, addPointOn, allLines, initialState, lineTap, setFigureBase, type FigureState } from './model.ts';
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
    else if (kind === 'sphere_radius') ['rad:*', 'vol:*', 'area:tot'].forEach((x) => hidden.add(x));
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

const pt = (id: string) => ({ kind: 'point' as const, id });
const last = (s: FigureState, meas: Meas) => {
  const out = addMeasure(s, meas).state;
  return out === s ? null : out.measures.at(-1)!;
};
/** Mọi cặp đỉnh (độ dài) và mọi góc ba đỉnh. */
function vertexMeasures(s: FigureState): Meas[] {
  const ids = s.base.points.map((p) => `b:${p.name}`);
  const out: Meas[] = [];
  for (const [i, a] of ids.entries()) for (const b of ids.slice(i + 1)) out.push({ kind: 'len', a, b });
  for (const o of ids) for (const [i, a] of ids.entries()) for (const b of ids.slice(i + 1)) if (o !== a && o !== b) out.push({ kind: 'ang3', a, o, b });
  return out;
}
const status = (s: FigureState) =>
  vertexMeasures(s)
    .map((m) => {
      const r = last(s, m);
      return !r ? '-' : r.hidden ? '1' : '0';
    })
    .join('');

test('L5: đặt hình bằng đáp số hay số khác, mọi số đo hiện, ẩn giống hệt nhau', () => {
  const differ: string[] = [];
  for (const id of PROBLEMS) {
    const solid = bank(id);
    const s0 = initialState(solid, 'locked');
    const want = s0.base.conceal.values[0];
    for (const { key, value } of buildSolid(solid.model!).ok ? (buildSolid(solid.model!) as { solid: { params: Array<{ key: string; value: number }> } }).solid.params : []) {
      // đáp số gõ làm kích thước (tham số góc thì theo độ) rồi các số khác
      const guesses = [...(want && (key === 'deg') === (want.cls === 'angle') ? [want.value] : []), ...[0.6, 0.85, 1.15, 1.5, 2].map((k) => k * value)];
      const seen = new Set<string>();
      for (const v of guesses) {
        const spec = setParam(solid.model!, key, v);
        if (!buildSolid(spec).ok) continue;
        const s = setFigureBase(s0, { k: 'spec', spec }).state;
        if (s.doc.base.k !== 'given') seen.add(status(s));
      }
      if (seen.size > 1) differ.push(`${id}:${key}`);
    }
  }
  assert.deepEqual([...new Set(differ.map((x) => x.split(':')[0]))], [], `${PROBLEMS.length} đề, khác nhau: ${differ.join(' ')}`);
});

test('L5: điểm chia tuỳ ý trên hình của đề không đọc ra số gần đáp số (lệch ≤ 0,5 %)', () => {
  const leaks = new Set<string>();
  for (const id of PROBLEMS) {
    const s0 = initialState(bank(id), 'locked');
    const want = s0.base.conceal.values[0];
    if (!want) continue;
    const near = (v: number) => Math.abs(v - want.value) <= (want.cls === 'angle' ? 0.5 : 0.005 * want.value) && !(want.cls === 'angle' && want.value === 90);
    // thêm mọi đoạn nối hai đỉnh để điểm chia đặt được cả trên đường chéo
    const names = s0.base.points.map((p) => p.name);
    let full = s0;
    for (const [i, a] of names.entries()) for (const b of names.slice(i + 1)) full = lineTap(lineTap({ ...full, pending: [] }, pt(a)).state, pt(b)).state;
    const pts = names.map((p) => `b:${p}`);
    search: for (const [m, n] of [[99, 101], [101, 99], [49, 51], [51, 49], [2, 3]] as const) {
      for (const line of allLines(full)) {
        const s = addPointOn({ ...full, pending: [] }, line.id, { kind: 'ratio', m, n, from: line.ends[0] }).state;
        const step = s.doc.steps.at(-1);
        if (step?.def.t !== 'onLine') continue;
        const metas: Meas[] =
          want.cls === 'length'
            ? [
                ...pts.map((b) => ({ kind: 'len' as const, a: step.id, b })),
                ...s.base.faces.map((f) => ({ kind: 'dist' as const, x: step.id, y: `b:f:${f.id}` })),
                ...s.base.edges.map((e) => ({ kind: 'dist' as const, x: step.id, y: `b:e:${e.id}` })),
              ]
            : pts.flatMap((a, i) => pts.slice(i + 1).flatMap((b): Meas[] => [{ kind: 'ang3', a, o: step.id, b }, { kind: 'ang3', a: step.id, o: a, b }, { kind: 'ang3', a: step.id, o: b, b: a }]));
        for (const meas of metas) {
          const r = last(s, meas);
          if (r && !r.hidden && near(r.value)) {
            leaks.add(id);
            break search;
          }
        }
      }
    }
  }
  assert.deepEqual([...leaks], [], `${leaks.size}/${PROBLEMS.length} đề lộ`);
});
