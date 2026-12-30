import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import type { Scene } from '../scene/types.ts';
import { fromCoords, fromScene, parseHidden } from './adapter.ts';
import { concealmentOf, concealsQuantity } from './conceal.ts';
import { add as addStep, setDef, type Def } from './doc.ts';
import { formatAngle, formatLength } from './format.ts';
import { addPointOn, applyTap, initialState, sameSolid, setFigureBase, setLock, withDoc, type FigureState, type Target } from './model.ts';
import { buildSolid, setParam, specOfTemplate, type SolidSpec } from './solids.ts';
import type { ToolId, ViewerSolid } from './types.ts';

const HKG01: SolidSpec = { k: 'pyramid', base: { k: 'square', a: 1 }, h: 1, foot: 'A' };
const solid = (spec: SolidSpec, hidden: string[] = []): ViewerSolid => {
  const r = buildSolid(spec);
  assert.ok(r.ok);
  return { ...r.solid, unit: { symbol: 'a', value: 1 }, hiddenMeasures: parseHidden(hidden) };
};
const locked = (spec: SolidSpec, ...hidden: string[]) => initialState(solid(spec, hidden), 'locked');
const P = (id: string): Target => ({ kind: 'point', id });
const Ln = (id: string): Target => ({ kind: 'line', id });
const F = (id: string): Target => ({ kind: 'face', id });
const taps = (s: FigureState, tool: ToolId, ...ts: Target[]) => ts.reduce((cur, t) => applyTap(cur, tool, t).state, s);
const last = (s: FigureState) => s.measures[s.measures.length - 1]!;
const angle = (s: FigureState, a: string, o: string, b: string) => last(taps(s, 'angle', P(a), P(o), P(b)));
const length = (s: FigureState, x: Target, y: Target) => last(taps(s, 'length', x, y));
/** Điểm tự do tại tham số `t` trên đường. */
const free = (s: FigureState, line: string, t: number) => addPointOn(s, line, { kind: 'free', t }).state;
/** Kéo điểm trên đường (thẻ kéo sau này làm đúng thế). */
const drag = (s: FigureState, name: string, u: number) => {
  const id = s.ids.point.get(name)!;
  const def = s.doc.steps.find((x) => x.id === id)!.def;
  assert.equal(def.t, 'onLine');
  return withDoc(s, setDef(s.doc, id, { ...(def as Extract<typeof def, { t: 'onLine' }>), u }));
};
const hidden = (m: { hidden: boolean; text: string | null; value: number }) => {
  if (!m.hidden) return false;
  assert.equal(m.text, null);
  assert.ok(Number.isNaN(m.value));
  return true;
};

test('HKG-01 khóa: góc phụ, góc bù và góc bằng do đối xứng (DSA, SBA) đều ẩn; góc vuông vẫn hiện', () => {
  const s = locked(HKG01, 'ang:S-D-A', 'ang:A-S-D');
  for (const [a, o, b] of [['D', 'S', 'A'], ['S', 'B', 'A'], ['B', 'S', 'A']] as const) assert.ok(hidden(angle(s, a, o, b)), `${a}${o}${b}`);
  assert.equal(angle(s, 'S', 'A', 'D').text, '90°');
  // đề hỏi 60° thì 30° và 120° cũng ẩn
  const sixty = locked({ k: 'prism', base: { k: 'triEq', a: 1 }, h: Math.sqrt(3), shift: [0, 0] }, 'ang:B′-A-B');
  assert.ok(hidden(angle(sixty, 'A', 'B′', 'B')), '30°');
});

test('điểm tự do đặt sát D: góc SMA ẩn ở mọi vị trí, kể cả khi kéo ra giữa', () => {
  let s = free(locked(HKG01, 'ang:S-D-A', 'ang:A-S-D'), 'SD', 0.999);
  s = taps(s, 'angle', P('S'), P('M'), P('A'));
  assert.ok(hidden(last(s)));
  for (const u of [0.31, 0.5, 0.77]) assert.ok(hidden(last(drag(s, 'M', u))), `u = ${u}`);
  // mở khóa rồi đo lại thì có số
  assert.equal(angle(setLock(s, 'open'), 'S', 'M', 'A').hidden, false);
});

test('đổi sa thành 1,001 lúc khám phá: SDA, ASD vẫn ẩn (xét trên hình của đề)', () => {
  const s = setFigureBase(locked(HKG01, 'ang:S-D-A', 'ang:A-S-D'), { k: 'spec', spec: setParam(HKG01, 'h', 1.001) }).state;
  assert.ok(hidden(angle(s, 'S', 'D', 'A')));
  assert.ok(hidden(angle(s, 'A', 'S', 'D')));
});

test('ẩn SD: đầu mút C cho AM = AC = SD, nên AM ẩn suốt, dù M đang ở đâu (không bật khóa đúng lúc khi kéo)', () => {
  let s = free(taps(locked(HKG01, 'len:S-D'), 'line', P('A'), P('C')), 'seg:AC', 0.2);
  s = taps(s, 'length', P('A'), P('M'));
  for (const u of [0.2, 0.31, 0.77, 0.9999, 1]) assert.ok(hidden(last(drag(s, 'M', u))), `u = ${u}`);
  // K-GEOH3D41: điểm em đặt tự do thì số đo cùng loại ẩn dù không ra đáp số (ổ khoá không mang tin)
  let t = free(locked(HKG01, 'len:S-C'), 'AB', 0.2);
  t = taps(t, 'length', P('A'), P('M'));
  for (const u of [0.2, 0.5, 0.999]) assert.ok(hidden(last(drag(t, 'M', u))), `u = ${u}`);
});

test('HKG-02: M tự do trên AB, d(M, (A′B′C′D′)) ẩn vì bằng đại lượng ẩn ở mọi vị trí', () => {
  const s = free(locked({ k: 'cube', a: 1 }, 'len:O-O′', 'dll:A-C|B′-D′'), 'AB', 0.4);
  assert.ok(hidden(length(s, P('M'), F('A′B′C′D′'))));
  // O, O′ là tâm hai đáy: đọc được mục ẩn nên số đo khác vẫn hiện
  assert.equal(length(s, P('A'), P('C')).text, 'a√2');
});

test('điểm chia tỉ lệ sát đầu mút (ngoài [0,05; 0,95]) cũng xét đầu mút; trung điểm thì không', () => {
  const base = locked(HKG01, 'ang:S-D-A');
  const near = addPointOn(base, 'SD', { kind: 'ratio', m: 99, n: 1, from: 'S' }).state;
  assert.ok(hidden(angle(near, 'S', 'M', 'A')));
  const middle = addPointOn(base, 'SD', { kind: 'mid' }).state;
  assert.equal(angle(middle, 'S', 'M', 'A').hidden, false);
});

test('mục không hiểu hoặc trỏ tới điểm không có: khi khóa ẩn mọi số đo, có một câu giải thích', () => {
  for (const entry of ['bad:x', 'len:Z-A', 'ask:unknown', 'ang:S-D']) {
    const s = locked(HKG01, entry);
    const out = applyTap(taps(s, 'length', P('A')), 'length', P('B'));
    assert.ok(hidden(last(out.state)), entry);
    assert.match(out.notice!.text, /đại lượng đề hỏi/);
    assert.ok(hidden(angle(s, 'S', 'A', 'D')), entry);
    assert.equal(angle(setLock(s, 'open'), 'S', 'A', 'D').text, '90°');
  }
});

test('alp: góc đường–mặt ẩn cả khi đo bằng ba điểm và góc phụ của nó', () => {
  const s = locked(HKG01, 'alp:S-C|A-B-D');
  assert.ok(hidden(angle(s, 'S', 'C', 'A')));
  assert.ok(hidden(angle(s, 'A', 'S', 'C')));
});

test('đề hỏi thể tích hoặc diện tích: đại lượng cùng nhóm ẩn, độ dài vẫn hiện', () => {
  const of = (...entries: string[]) => locked({ k: 'prism', base: { k: 'triEq', a: 4 }, h: 6, shift: [0, 0] }, ...entries);
  const v = of('vol:*');
  assert.ok(concealsQuantity(v.base.conceal, 'volume'));
  assert.ok(!concealsQuantity(v.base.conceal, 'base'));
  assert.ok(!concealsQuantity(v.base.conceal, 'total'));
  assert.equal(length(v, P('A'), P('A′')).hidden, false);
  const lat = of('area:lat').base.conceal;
  assert.ok(concealsQuantity(lat, 'lateral') && concealsQuantity(lat, 'total') && !concealsQuantity(lat, 'volume'));
  assert.ok(concealsQuantity(of('bad:x').base.conceal, 'base'));
});

test('đề hỏi bán kính cầu: học sinh dựng tâm rồi đo thì ẩn; cầu ẩn cả bán kính, diện tích, thể tích', () => {
  let s = locked({ k: 'cube', a: 1 }, 'rad:*');
  s = taps(s, 'line', P('A'), P('C′'));
  s = addPointOn(s, 'seg:AC′', { kind: 'mid' }).state;
  assert.ok(hidden(length(s, P('M'), P('A'))));
  assert.ok(hidden(length(s, P('M'), P('B′'))));
  assert.equal(length(s, P('A'), P('B')).text, 'a');
  for (const q of ['radius', 'volume', 'total'] as const) assert.ok(concealsQuantity(s.base.conceal, q), q);
  const given = locked({ k: 'sphereCube', a: 1 }, 'rad:*');
  assert.ok(hidden(length(given, P('I'), P('A'))));
});

test('vật không có trên hình của đề (đổi sang lục giác): cùng loại với đại lượng ẩn thì ẩn', () => {
  const hex: SolidSpec = { k: 'pyramid', base: { k: 'ngon', n: 6, a: 1 }, h: 1, foot: 'A' };
  const s = setFigureBase(locked(HKG01, 'ang:S-D-A'), { k: 'spec', spec: hex }).state;
  assert.ok(hidden(angle(s, 'S', 'E', 'A')));
  assert.equal(length(s, P('A'), P('E')).hidden, false);
});

test('vật bị học sinh ẩn đi không làm số đo lộ ra; xoá rồi dựng lại vẫn ẩn', () => {
  let s = free(locked(HKG01, 'ang:S-D-A'), 'SD', 0.999);
  s = taps(s, 'angle', P('S'), P('M'), P('A'));
  const extra = addStep(s.doc, { t: 'seg', a: 'b:A', b: s.ids.point.get('M')! });
  assert.ok(hidden(last(withDoc(s, extra.doc))));
});

const scene = (coordSource: 'engine' | 'ai', hiddenMeasures: string[]): Scene =>
  ({
    schemaVersion: 1,
    figureType: '3d',
    coordSource,
    unit: 'a',
    params: { a: 1 },
    points: [['A', 0, 0, 0], ['B', 1, 0, 0], ['C', 0, 1, 0], ['S', 0, 0, 1]].map(([name, x, y, z]) => ({ name, x, y, z })),
    edges: [['A', 'B'], ['B', 'C'], ['C', 'A'], ['S', 'A'], ['S', 'B'], ['S', 'C']],
    faces: [['A', 'B', 'C'], ['S', 'A', 'B'], ['S', 'B', 'C'], ['S', 'C', 'A']],
    surfaces: [],
    chips: [],
    hiddenMeasures,
  }) as unknown as Scene;

test('cảnh AI dựng không có đại lượng đề hỏi: khi khóa ẩn mọi số đo; cảnh engine rỗng thì không', () => {
  const ai = initialState(fromScene(scene('ai', [])), 'locked');
  assert.ok(hidden(length(ai, P('A'), P('B'))));
  assert.equal(length(initialState(fromScene(scene('engine', [])), 'locked'), P('A'), P('B')).text, 'a');
  assert.equal(length(initialState(fromScene(scene('ai', ['len:S-A'])), 'locked'), P('A'), P('B')).hidden, true, 'cùng giá trị');
  assert.equal(length(initialState(fromScene(scene('ai', ['len:S-B'])), 'locked'), P('A'), P('B')).text, 'a');
});

test('hai đề khác nhau có cảnh giống hệt không phải một đề: phần vẽ và số đo không đi theo', () => {
  const open = fromScene(scene('engine', []), 'bai-1');
  const other = fromScene(scene('engine', []), 'bai-2');
  assert.ok(sameSolid(open, fromScene(scene('engine', []), 'bai-1')), 'cùng bài thì giữ');
  assert.ok(!sameSolid(open, other), 'khác bài thì dựng lại');
});

test('cách dựng quyết định, không phải tên: danh sách ẩn rỗng thì không ẩn gì', () => {
  const s = initialState(fromCoords('pyramid', { A: [0, 0, 0], B: [1, 0, 0], C: [1, 1, 0], D: [0, 1, 0], S: [0, 0, 1] }), 'locked');
  assert.equal(angle(s, 'S', 'D', 'A').text, '45°');
  assert.equal(concealmentOf([], () => undefined, []).all, false);
  assert.equal(length(s, Ln('AB'), Ln('CD')).hidden, false);
});

// ------------------------------------------------------------------ đề kho thật (problem-specs.json)
interface Spec {
  template: string;
  params: Record<string, number | string>;
  unit: string;
  chips: Array<{ text: string }>;
  asked: Array<{ kind: string; points: string[] }>;
  hidden: string[];
}
const BANK = JSON.parse(
  readFileSync(new URL('../../../../server/src/main/resources/geometry/problem-specs.json', import.meta.url), 'utf8'),
) as Record<string, Spec>;
const PROBLEMS = Object.keys(BANK).filter((k) => k !== '_doc');

/** Như `GeometryEngine.conceal` của máy chủ (SCENE-CONTRACT mục 2.3), cho các loại có trong kho. */
function serverHidden({ hidden: hand, asked }: Spec): string[] {
  const out = new Set(hand);
  for (const { kind, points: p } of asked) {
    const j = (xs: string[]) => xs.join('-');
    const add = (...xs: string[]) => xs.forEach((x) => out.add(x));
    if (kind === 'length') add(`len:${j(p)}`);
    else if (kind === 'angle') add(`ang:${j(p)}`);
    else if (kind === 'dist_lines') add(`dll:${j(p.slice(0, 2))}|${j(p.slice(2))}`);
    else if (kind === 'dist_point_plane') add(`dpp:${p[0]}|${j(p.slice(1))}`);
    else if (kind === 'angle_line_plane') add(`alp:${j(p.slice(0, 2))}|${j(p.slice(2))}`);
    else if (/volume$|^volume_/.test(kind) && !kind.startsWith('sphere')) add('vol:*');
    else if (/_lateral$|_total_area$/.test(kind)) add('area:lat', 'area:tot');
    else if (kind.startsWith('sphere_')) add('rad:*', 'vol:*', 'area:tot');
    else add('ask:unknown');
  }
  return [...out];
}
const bank = (id: string): ViewerSolid => {
  const d = BANK[id]!;
  const value = (e: number | string) =>
    typeof e === 'number' ? e : (Function(`return ${e.replace(/√(\d+)/g, '*Math.sqrt($1)').replace(/^\*/, '').replace(/(\d)a/g, '$1*a').replace(/a/g, '1').replace(/M1th/g, 'Math')}`)() as number);
  const r = buildSolid(specOfTemplate(d.template, Object.fromEntries(Object.entries(d.params).map(([k, v]) => [k, value(v)])))!);
  assert.ok(r.ok, id);
  return {
    ...r.solid,
    unit: d.unit === 'a' ? { symbol: 'a', value: 1 } : null,
    unitSuffix: d.unit === 'cm' ? 'cm' : '',
    chips: d.chips.map((c) => c.text),
    hiddenMeasures: parseHidden(serverHidden(d)),
  };
};
const asks = (id: string) => initialState(bank(id), 'locked');
const freeNamed = (s: FigureState, line: string, t: number) => {
  const next = free(s, line, t);
  return { s: next, name: next.userPoints.at(-1)!.name };
};

test('C1: điểm tự do sát đỉnh không đọc được đáp số, ở mọi vị trí', () => {
  // HKG-01 (45°): M trên AB sát B, góc SMA; M trên SB sát B, góc MAC
  for (const u of [0.999, 0.9, 0.5]) {
    assert.ok(hidden(angle(freeNamed(asks('HKG-01'), 'AB', u).s, 'S', 'M', 'A')), `SMA ${u}`);
    assert.ok(hidden(angle(freeNamed(asks('HKG-01'), 'SB', u).s, 'M', 'A', 'C')), `MAC ${u}`);
  }
  // HKN-22 (AC′): hai điểm cùng sát đỉnh
  const m = freeNamed(asks('HKN-22'), 'AB', 0.001);
  const n = freeNamed(m.s, 'CC′', 0.999);
  assert.ok(hidden(length(n.s, P(m.name), P(n.name))), 'MN');
  // HKN-16 (d(O, (SBC))): M trên SO sát O, đo tới mặt bên đối xứng
  assert.ok(hidden(length(freeNamed(asks('HKN-16'), 'SO', 0.999).s, P('M'), F('SAB'))), 'd(M, (SAB))');
});

test('N1: đề hỏi bán kính, thể tích, diện tích cầu thì đường kính cũng ẩn', () => {
  assert.ok(hidden(length(asks('HKG-06'), P('A'), P('C′'))), 'HKG-06 AC′');
  assert.ok(hidden(length(asks('HKN-45'), P('B'), P('D′'))), 'HKN-45 BD′');
  assert.ok(hidden(length(asks('HKN-83'), P('B′'), P('C'))), 'HKN-83 B′C');
  // chỉ đường kính cầu ngoại tiếp: cạnh lập phương (đường kính cầu nội tiếp) là dữ kiện, vẫn hiện
  assert.equal(length(asks('HKG-06'), P('A'), P('B')).text, 'a');
});

test('N2: đại lượng đề đã cho thì hiện, trừ khi chính nó nằm trong danh sách đề hỏi', () => {
  assert.equal(length(asks('HKN-46'), P('O'), P('M')).text, '2a');
  assert.equal(length(asks('HKN-76'), P('O'), P('M')).text, '10 cm');
  assert.equal(length(asks('HKN-77'), P('O'), P('M')).text, '6 cm');
  // HKN-79: R = a = AB, cạnh đáy đã cho; HKN-74 ghi tay ẩn OM nhưng OM có trên thẻ (K-GEOH3D45)
  assert.equal(length(asks('HKN-79'), P('A'), P('B')).text, 'a');
  assert.equal(length(asks('HKN-74'), P('O'), P('M')).text, '4 cm');
});

const EPS = [0.001, 0.005, 0.02, 0.1];

/**
 * Phép vét điểm sát đỉnh (soát K-GEOH3D15): mọi số đo trên đỉnh đang bị giấu, thay một hoặc hai đỉnh bằng điểm tự do
 * cách đỉnh đó `eps` (tính theo cạnh); không lần nào được hiện đúng chữ của đáp số.
 */
test('vét điểm sát đỉnh trên mọi đề kho: không đề nào đọc được đáp số', () => {
  const leaks: string[] = [];
  let tried = 0;
  for (const id of PROBLEMS) {
    const asked = BANK[id]!.asked.filter((q) => ['length', 'angle', 'dist_lines', 'dist_point_plane', 'angle_line_plane', 'sphere_radius'].includes(q.kind));
    if (!asked.length) continue;
    const s0 = asks(id);
    const c = s0.base.conceal;
    const unit = s0.base.unit;
    // đáp số: giá trị đầu của danh sách; bán kính thì là bán kính lớn nhất (cầu ngoại tiếp) và đường kính
    const radius = Math.max(0, ...c.values.map((v) => v.value)) / 2;
    const answers = asked[0]!.kind === 'sphere_radius' ? [radius, 2 * radius] : [c.values[0]!.value];
    const cls = asked[0]!.kind.startsWith('angle') ? 'angle' : 'length';
    const given = (BANK[id]!.chips ?? []).map((x) => x.text.split('=')[1]!.trim());
    const want = new Set(
      answers
        .map((v) => (cls === 'angle' ? formatAngle(v) : `${formatLength(v, unit)}${unit ? '' : ' cm'}`))
        // đáp số trùng chữ với một độ dài đề đã cho (HKN-79: R = a = AB) thì chữ đó không lộ gì
        .filter((t) => !given.includes(t)),
    );
    const names = s0.base.points.map((p) => p.name);
    const cands: Array<{ tool: ToolId; names: string[]; face?: string }> = [];
    const measure = (s: FigureState, tool: ToolId, ns: string[], face?: string) => {
      const out = taps(s, tool, ...ns.map(P), ...(face ? [F(face)] : []));
      return out.measures.length > s.measures.length ? last(out) : null;
    };
    const consider = (tool: ToolId, ns: string[], face?: string) => {
      const m = measure(s0, tool, ns, face);
      if (m?.hidden) cands.push({ tool, names: ns, ...(face ? { face } : {}) });
    };
    for (const [i, a] of names.entries()) {
      for (const b of names.slice(i + 1)) if (cls === 'length') consider('length', [a, b]);
      if (cls === 'length') for (const f of s0.base.faces) consider('length', [a], f.id);
      if (cls === 'angle') for (const o of names) for (const b of names.slice(i + 1)) if (o !== a && o !== b) consider('angle', [a, o, b]);
    }
    // điểm tự do sát `vertex` trên từng cạnh đi qua nó; dựng một lần cho mỗi (trạng thái, đỉnh)
    const made = new Map<FigureState, Map<string, Array<{ s: FigureState; name: string; line: string; end: number }>>>();
    const near = (s: FigureState, vertex: string) => {
      const of = made.get(s) ?? made.set(s, new Map()).get(s)!;
      const known = of.get(vertex);
      if (known) return known;
      const out = s0.base.edges.flatMap((e) => {
        const end = e.ends.indexOf(vertex);
        if (end < 0) return [];
        const next = addPointOn(s, e.id, { kind: 'free', t: end === 0 ? EPS[0]! : 1 - EPS[0]! }).state;
        return next === s ? [] : [{ s: next, name: next.userPoints.at(-1)!.name, line: e.id, end }];
      });
      of.set(vertex, out);
      return out;
    };
    for (const cand of cands) {
      // đo một lần rồi KÉO các điểm ra từng khoảng cách `eps`, đúng như học sinh kéo
      const attempt = (s: FigureState, ns: string[], at: Array<{ name: string; end: number }>, how: string) => {
        let out = taps(s, cand.tool, ...ns.map(P), ...(cand.face ? [F(cand.face)] : []));
        if (out.measures.length === s.measures.length) return;
        for (const eps of EPS) {
          if (eps !== EPS[0]) {
            out = withDoc(
              out,
              at.reduce((doc, p) => {
                const id = out.ids.point.get(p.name)!;
                const def = doc.steps.find((x) => x.id === id)!.def as Extract<Def, { t: 'onLine' }>;
                return setDef(doc, id, { ...def, u: p.end === 0 ? eps : 1 - eps });
              }, out.doc),
            );
          }
          tried++;
          const m = last(out);
          if (!m.hidden && want.has(m.text!)) leaks.push(`${id} eps=${eps} ${how} -> ${m.label} = ${m.text}`);
        }
      };
      for (const [i, v] of cand.names.entries())
        for (const f of near(s0, v)) {
          const one = cand.names.with(i, f.name);
          attempt(f.s, one, [f], `${f.line} sát ${v}`);
          for (let k = i + 1; k < cand.names.length; k++)
            for (const g of near(f.s, cand.names[k]!)) attempt(g.s, one.with(k, g.name), [f, g], `${f.line} sát ${v}, ${g.line} sát ${cand.names[k]}`);
        }
    }
  }
  assert.ok(tried > 20000, `chỉ thử ${tried}`);
  assert.deepEqual([...new Set(leaks.map((l) => l.split(' ')[0]))], [], leaks.slice(0, 5).join('\n'));
});

test('K-GEOH3D19: điểm tự do kéo tới vị trí có ý nghĩa (trung điểm, 1/3, 1/4…) cũng không lộ đáp số', () => {
  const on = (id: string, line: string, t = 0.1) => freeNamed(asks(id), line, t);
  // HKN-03: trung điểm SB là chân đường vuông góc, MA = d(A, (SBC))
  const m3 = on('HKN-03', 'SB');
  assert.ok(hidden(length(m3.s, P(m3.name), P('A'))), 'HKN-03');
  const m4 = on('HKN-04', 'SB');
  assert.ok(hidden(angle(m4.s, m4.name, 'D', 'C')), 'HKN-04: 2/3');
  const m5 = on('HKN-05', 'SB');
  assert.ok(hidden(length(m5.s, P(m5.name), P('A'))), 'HKN-05: 3/4');
  const m29 = on('HKN-29', 'AA′');
  assert.ok(hidden(angle(m29.s, m29.name, 'B′', 'C')), 'HKN-29: 1/4');
});

test('K-GEOH3D19: vị trí làm số đo nhỏ nhất cũng không lộ (cực trị không nằm ở vị trí đặc biệt)', () => {
  // HKN-28 (hộp 3 x 4 x 5): d(AA′, BD) = 2,4; AM nhỏ nhất khi M ở 9/25 trên BD
  const bd = taps(asks('HKN-28'), 'line', P('B'), P('D'));
  const one = freeNamed(bd, 'seg:BD', 0.9);
  assert.ok(hidden(length(one.s, P('A'), P(one.name))), 'một điểm: AM');
  // hai điểm: MN nhỏ nhất là đoạn vuông góc chung
  const m = freeNamed(bd, 'AA′', 0.8);
  const n = freeNamed(m.s, 'seg:BD', 0.9);
  assert.ok(hidden(length(n.s, P(m.name), P(n.name))), 'hai điểm: MN');
  // K-GEOH3D41: điểm tự do khác cũng vậy, không xét giá trị
  const other = freeNamed(asks('HKN-28'), 'AB', 0.3);
  assert.ok(hidden(length(other.s, P('A'), P(other.name))));
});

/**
 * Vét vị trí có ý nghĩa. Đáp số được tính RIÊNG ở đây từ toạ độ (không dùng mã của bộ xem): một, hai điểm tự do trên
 * cạnh, đặt ở đầu mút, trung điểm, 1/3, 2/3, 1/4, 3/4 và vị trí cực trị. Chỗ nào ra đúng chữ đáp số thì dựng đúng
 * số đo đó trong bộ xem, phải thấy bị ẩn.
 */
type V = readonly [number, number, number];
const minus = (a: V, b: V): V => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const inner = (a: V, b: V) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const len = (a: V) => Math.sqrt(inner(a, a));
const along = (a: V, b: V, t: number): V => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const degrees = (a: V, o: V, b: V) => {
  const [x, y] = [minus(a, o), minus(b, o)];
  const c = inner(x, y) / (len(x) * len(y));
  return Number.isFinite(c) ? (Math.acos(Math.max(-1, Math.min(1, c))) * 180) / Math.PI : NaN;
};
const toPlane = (p: V, [a, b, c]: V[]) => {
  const [x, y] = [minus(b!, a!), minus(c!, a!)];
  const n: V = [x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]];
  return Math.abs(inner(minus(p, a!), n)) / len(n);
};
/** Đầu mút là giới hạn thật (1e-5): lệch 0,001 mà số chạy qua đáp số là trùng ở vị trí không có nghĩa, được chấp nhận. */
const END = 1e-5;
const SPECIAL = [END, 1 - END, 1 / 2, 1 / 3, 2 / 3, 1 / 4, 3 / 4];

/** Các giá trị đáng đọc của `f` trên [0, 1]^k: ở vị trí đặc biệt, nhỏ nhất và lớn nhất (dò lưới rồi thu hẹp). */
function* readings(f: (u: number[]) => number, k: number): Generator<{ v: number; u: number[] }> {
  const grid = (axis: number[]): number[][] => (k === 1 ? axis.map((a) => [a]) : axis.flatMap((a) => axis.map((b) => [a, b])));
  for (const u of grid(SPECIAL)) yield { v: f(u), u };
  for (const sign of [1, -1]) {
    let best = { v: Infinity, u: [0] };
    for (const u of grid(Array.from({ length: 9 }, (_, i) => END + ((1 - 2 * END) * i) / 8))) {
      const v = sign * f(u);
      if (v < best.v) best = { v, u };
    }
    for (let h = 0.08; h > 2e-4; h /= 2) {
      for (let moved = true; moved; ) {
        moved = false;
        for (let d = 0; d < k; d++)
          for (const step of [h, -h]) {
            const u = best.u.with(d, Math.min(1 - END, Math.max(END, best.u[d]! + step)));
            const v = sign * f(u);
            if (v < best.v - 1e-12) {
              best = { v, u };
              moved = true;
            }
          }
      }
    }
    yield { v: sign * best.v, u: best.u };
  }
}

test('vét vị trí đặc biệt và cực trị của một, hai điểm tự do trên mọi đề kho: 0 đề lộ', () => {
  const leaks: string[] = [];
  let hits = 0;
  for (const id of PROBLEMS) {
    const kind = BANK[id]!.asked[0]?.kind ?? '';
    if (!['length', 'angle', 'dist_lines', 'dist_point_plane', 'angle_line_plane', 'sphere_radius'].includes(kind)) continue;
    const s0 = asks(id);
    const c = s0.base.conceal;
    const unit = s0.base.unit;
    const cls = kind.startsWith('angle') ? 'angle' : 'length';
    const radius = Math.max(0, ...c.values.map((v) => v.value)) / 2;
    const answers = kind === 'sphere_radius' ? [radius, 2 * radius] : [c.values[0]!.value];
    const given = (BANK[id]!.chips ?? []).map((x) => x.text.split('=')[1]!.trim());
    const want = answers
      .map((v) => ({ v, t: cls === 'angle' ? formatAngle(v) : `${formatLength(v, unit)}${unit ? '' : ' cm'}` }))
      .filter((w) => !given.includes(w.t));
    const reads = (v: number) =>
      want.some((w) => Math.abs(v - w.v) <= 0.06 && (cls === 'angle' ? formatAngle(v) : `${formatLength(v, unit)}${unit ? '' : ' cm'}`) === w.t);
    const pts = s0.base.points.map((p) => ({ name: p.name, pos: p.pos as V }));
    const at = new Map(pts.map((p) => [p.name, p.pos]));
    const edges = s0.base.edges;
    /** Số đo đạt đáp số tại `u`: dựng đúng như học sinh rồi đo, phải bị ẩn. */
    const check = (lines: string[], u: number[], tool: ToolId, target: (m: string[]) => Target[], label: string) => {
      hits++;
      let s = s0;
      const names: string[] = [];
      for (const [i, line] of lines.entries()) {
        const next = freeNamed(s, line, Math.min(1 - END, Math.max(END, u[i]!)));
        s = next.s;
        names.push(next.name);
      }
      const out = taps(s, tool, ...target(names));
      if (out.measures.length && !last(out).hidden) leaks.push(`${id} ${label} [${lines}] u=${u.map((x) => x.toFixed(3))} -> ${last(out).text}`);
    };
    const scan = (lines: string[], f: (m: V[]) => number, tool: ToolId, target: (m: string[]) => Target[], label: string) => {
      const ends = lines.map((l) => edges.find((e) => e.id === l)!);
      const value = (u: number[]) => f(u.map((t, i) => along(ends[i]!.a as V, ends[i]!.b as V, t)));
      for (const r of readings(value, lines.length))
        if (reads(r.v)) {
          check(lines, r.u, tool, target, label);
          return;
        }
    };
    for (const [i, e] of edges.entries()) {
      if (cls === 'length') {
        for (const p of pts) scan([e.id], ([m]) => len(minus(m!, p.pos)), 'length', ([m]) => [P(m!), P(p.name)], `M${p.name}`);
        for (const fc of s0.base.faces) scan([e.id], ([m]) => toPlane(m!, fc.poly as V[]), 'length', ([m]) => [P(m!), F(fc.id)], `d(M,${fc.id})`);
      } else {
        for (const a of pts)
          for (const b of pts) {
            if (a === b) continue;
            scan([e.id], ([m]) => degrees(a.pos, m!, b.pos), 'angle', ([m]) => [P(a.name), P(m!), P(b.name)], `${a.name}M${b.name}`);
            scan([e.id], ([m]) => degrees(m!, a.pos, b.pos), 'angle', ([m]) => [P(m!), P(a.name), P(b.name)], `M${a.name}${b.name}`);
          }
      }
      for (const g of edges.slice(i + 1)) {
        if (cls === 'length') scan([e.id, g.id], ([m, n]) => len(minus(m!, n!)), 'length', ([m, n]) => [P(m!), P(n!)], 'MN');
        else
          for (const a of pts) {
            scan([e.id, g.id], ([m, n]) => degrees(m!, at.get(a.name)!, n!), 'angle', ([m, n]) => [P(m!), P(a.name), P(n!)], `M${a.name}N`);
            scan([e.id, g.id], ([m, n]) => degrees(a.pos, m!, n!), 'angle', ([m, n]) => [P(a.name), P(m!), P(n!)], `${a.name}MN`);
          }
      }
    }
  }
  assert.ok(hits > 500, `chỉ ${hits} chỗ đạt đáp số`);
  assert.deepEqual([...new Set(leaks.map((l) => l.split(' ')[0]))], [], `${leaks.length}\n${leaks.slice(0, 8).join('\n')}`);
});

// ------------------------------------------------------------------ K-GEOH3D27: đường lách L1, L2 (LACH-DAP-SO v1.00)
/** Điểm "Chia tỉ lệ" m : n trên cạnh, tính từ đầu `from`. */
const ratio = (s: FigureState, line: string, m: number, n: number, from: string) => {
  const next = addPointOn(s, line, { kind: 'ratio', m, n, from }).state;
  return { s: next, name: next.userPoints.at(-1)!.name };
};

test('L1: điểm chia tỉ lệ lệch chút khỏi chỗ bị khóa (49:51…) vẫn ẩn, từ đầu nào cũng vậy', () => {
  type Ask = (s: FigureState, m: string) => ReturnType<typeof last>;
  const L = (line: string): Ask => (s, m) => length(taps(s, 'line', P(line[0]!), P(line[1]!)), P(m), Ln(`seg:${line}`));
  const rows: Array<[string, string, number, number, Ask]> = [
    ['HKN-03', 'AB', 5, 6, L('SC')],
    ['HKN-03', 'SB', 49, 51, (s, m) => length(s, P(m), P('A'))],
    ['HKN-08', 'SB', 49, 51, (s, m) => length(s, P(m), P('A'))],
    ['HKN-33', 'AB', 19, 21, (s, m) => length(s, P(m), P('C'))],
    ['HKN-13', 'AB', 9, 11, (s, m) => length(s, P(m), Ln('SD'))],
    ['HKG-01', 'BC', 49, 51, (s, m) => angle(s, m, 'S', 'D')],
    ['HKN-02', 'SB', 51, 49, (s, m) => angle(s, 'C', m, 'D')],
    ['HKN-01', 'SC', 49, 51, (s, m) => angle(s, m, 'B', 'D')],
  ];
  const seen: string[] = [];
  for (const [id, line, m, n, ask] of rows)
    for (const from of line) {
      const p = ratio(asks(id), line, m, n, from);
      const out = ask(p.s, p.name);
      if (!out.hidden) seen.push(`${id} ${line} ${m}:${n} từ ${from}: ${out.label} = ${out.text}`);
    }
  // HKN-07 (30°) chưa đóng được bằng luật đã chốt: góc MDS bằng 30° ở u ≈ 0,511, không phải đầu mút, 1/4…3/4 hay cực trị
  assert.deepEqual(seen, []);
});

test('L1: trung điểm thật vẫn là điểm cố định, số đo không liên quan đáp số vẫn hiện', () => {
  const s = addPointOn(asks('HKG-01'), 'SD', { kind: 'mid' }).state;
  assert.equal(length(s, P('S'), P(s.userPoints.at(-1)!.name)).hidden, false);
});

test('L1 đã đóng (K-GEOH3D41): HKN-07 chia SB 51 : 49 không đọc được góc nào (trước đọc 29,9°, đáp số 30°)', () => {
  const p = ratio(asks('HKN-07'), 'SB', 51, 49, 'S');
  assert.ok(hidden(angle(p.s, p.name, 'D', 'S')));
});

test('L2: Khám phá đổi kích thước để đỉnh đổi vai (HKN-26), số bằng đáp số trên hình đang hiện cũng ẩn', () => {
  const s = asks('HKN-26'); // 45° là góc C′AC; trên hình đề góc BAC′ là 69,3°
  assert.equal(angle(s, 'B', 'A', 'C′').hidden, false);
  const spec = bank('HKN-26').model!;
  assert.equal(spec.k, 'prism');
  const shaped = setFigureBase(s, { k: 'spec', spec: setParam(setParam(spec, 'a', 2), 'h', 1) }).state;
  assert.ok(hidden(angle(shaped, 'B', 'A', 'C′')), 'BAC′ = 45° trên hình đang hiện');
  // số đo đã hiện từ trước cũng ẩn khi hình đổi tới đó, và hiện lại khi về hình đề
  const before = taps(s, 'angle', P('B'), P('A'), P('C′'));
  const after = setFigureBase(before, { k: 'spec', spec: setParam(setParam(spec, 'a', 2), 'h', 1) }).state;
  assert.ok(hidden(last(after)));
  assert.equal(last(setFigureBase(after, { k: 'given' }).state).hidden, false);
});
