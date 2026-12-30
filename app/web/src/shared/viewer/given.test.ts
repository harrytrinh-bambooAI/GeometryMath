import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { factValue, GIVEN_HINT, solveGiven, type Fact, type GivenMeas, type GivenResult } from './given.ts';
import { buildSolid, specOfTemplate, type BuiltSolid, type SolidSpec } from './solids.ts';
import type { HiddenRef } from './types.ts';

const built = (spec: SolidSpec): BuiltSolid => {
  const r = buildSolid(spec);
  assert.ok(r.ok, r.ok ? '' : r.message);
  return r.solid;
};
const len = (a: string, b: string, value: number): Fact => ({ meas: { kind: 'len', a, b }, value, label: `${a}${b}` });
const ang = (meas: GivenMeas, value: number): Fact => ({ meas, value, label: meas.kind });
const close = (x: number, y: number, tol = 1e-6) => assert.ok(Math.abs(x - y) <= tol * Math.max(1e-9, Math.abs(y)), `${x} khác ${y}`);
const solved = (r: GivenResult) => {
  assert.ok(r.ok, r.ok ? '' : r.why);
  return r;
};
const failedWith = (r: GivenResult) => (r.ok ? r.code : r.why);
const param = (spec: SolidSpec, key: string) => built(spec).params.find((p) => p.key === key)!.value;
const reproduces = (spec: SolidSpec, facts: Fact[]) => {
  const solid = built(spec);
  for (const f of facts) close(factValue(solid, f.meas)!, f.value);
};

const sq = (a: number, h: number, foot: 'center' | 'A' = 'center'): SolidSpec => ({ k: 'pyramid', base: { k: 'square', a }, h, foot });
const sqKeys = ['a', 'h'];
const plane = ['A', 'B', 'D'];
const sc: GivenMeas = { kind: 'linePlane', line: ['S', 'C'], plane };

test('một ẩn, tính tay: góc SC với đáy 60° cho h = √6 (SA ⊥ đáy)', () => {
  const r = solved(solveGiven(sq(1, 1, 'A'), ['h'], [ang(sc, 60)]));
  assert.equal(r.code, 'solved');
  close(param(r.spec, 'h'), Math.sqrt(6));
  assert.deepEqual(r.derived, [{ key: 'h', value: param(r.spec, 'h') }]);
});

test('hai ẩn: chóp đều mọi cạnh 1; cạnh bên 2 và góc mặt bên–đáy 60°', () => {
  const equal = solved(solveGiven(sq(2.3, 0.4), sqKeys, [len('A', 'B', 1), len('S', 'A', 1)]));
  close(param(equal.spec, 'h'), Math.SQRT1_2);
  const face: GivenMeas = { kind: 'planePlane', p1: ['S', 'B', 'C'], p2: ['A', 'B', 'C'] };
  const r = solved(solveGiven(sq(1, 1), sqKeys, [len('S', 'A', 2), ang(face, 60)]));
  close(param(r.spec, 'a'), 4 / Math.sqrt(5));
  close(param(r.spec, 'h'), Math.sqrt(3) * (2 / Math.sqrt(5)));
});

test('ba ẩn: hình hộp chữ nhật; góc nhị diện; khoảng cách từ điểm tới mặt và giữa hai đường', () => {
  const box: SolidSpec = { k: 'prism', base: { k: 'rect', a: 1, b: 1 }, h: 1, shift: [0, 0] };
  const r = solved(solveGiven(box, ['a', 'b', 'h'], [len('A', 'B', 3), len('A', 'C', 5), len('A', 'C′', 13)]));
  close(param(r.spec, 'b'), 4);
  close(param(r.spec, 'h'), 12);
  const d = solved(solveGiven(sq(1, 2, 'A'), ['h'], [ang({ kind: 'dihedral', p: 'S', edge: ['B', 'C'], q: 'A' }, 30)]));
  close(param(d.spec, 'h'), Math.tan(Math.PI / 6));
  const dist = solved(
    solveGiven(sq(2, 3, 'A'), sqKeys, [
      ang({ kind: 'dpp', p: 'A', plane: ['S', 'B', 'C'] }, Math.SQRT1_2),
      ang({ kind: 'dll', l1: ['S', 'A'], l2: ['B', 'C'] }, 1),
    ]),
  );
  close(param(dist.spec, 'a'), 1);
  close(param(dist.spec, 'h'), 1);
});

test('chân đường cao đặt theo tên: trung điểm cạnh, đỉnh, trọng tâm, trực tâm, tâm đường tròn', () => {
  // mặt bên SAB đều và vuông góc đáy: chân là trung điểm AB, SA = AB = 2 ⇒ h = √3
  const mid = solved(solveGiven(sq(1, 1), sqKeys, [len('A', 'B', 2), len('S', 'A', 2)], { foot: { at: 'mid', of: ['A', 'B'] } }));
  close(param(mid.spec, 'h'), Math.sqrt(3));
  const s = built(mid.spec);
  close(factValue(s, { kind: 'len', a: 'S', b: 'H' })!, Math.sqrt(3));
  const vertex = solved(solveGiven(sq(1, 1), sqKeys, [len('A', 'B', 1), len('S', 'B', 2)], { foot: { at: 'vertex', v: 'B' } }));
  close(param(vertex.spec, 'h'), 2);
  const tri: SolidSpec = { k: 'pyramid', base: { k: 'triRight', ab: 4, ac: 3 }, h: 1, foot: 'center' };
  const at = (spec: SolidSpec) => built(spec).points.find((p) => p.name === 'S')!.pos;
  const want = { centroid: [4 / 3, 1], ortho: [0, 0], circum: [2, 1.5], in: [1, 1] } as const;
  for (const rule of ['centroid', 'ortho', 'circum', 'in'] as const) {
    const r = solved(solveGiven(tri, ['h'], [ang({ kind: 'dpp', p: 'S', plane: ['A', 'B', 'C'] }, 5)], { foot: { at: rule, of: ['A', 'B', 'C'] } }));
    const p = at(r.spec);
    assert.ok(Math.hypot(p[0] - want[rule][0], p[1] - want[rule][1]) < 1e-9, rule);
    close(p[2], 5);
  }
});

test('chưa biết chân đường cao, biết ba cạnh bên: tìm được S', () => {
  const s: SolidSpec = { k: 'pyramid', base: { k: 'square', a: 2 }, h: 1, foot: 'center' };
  const facts = [len('S', 'A', 3), len('S', 'B', Math.sqrt(5)), len('S', 'D', Math.sqrt(13))];
  const r = solved(solveGiven(s, ['h', 'footX', 'footY'], facts, { foot: { at: 'free' } }));
  reproduces(r.spec, facts);
  assert.ok(built(r.spec).points.find((p) => p.name === 'S')!.pos[2] > 0);
});

test('thiếu dữ kiện: nói còn thiếu gì, giữ phần đang hiện', () => {
  const r = solveGiven(sq(1, 1), sqKeys, [ang(sc, 45)]);
  assert.ok(!r.ok && r.why === 'missing');
  assert.deepEqual(r.free, ['a', 'h']);
  reproduces(r.spec!, [ang(sc, 45)]);
  const none = solveGiven(sq(2, 3), sqKeys, []);
  assert.ok(!none.ok && none.why === 'missing');
  assert.deepEqual(none.spec, sq(2, 3));
  // một độ dài: chỉ còn h chưa biết
  const one = solveGiven(sq(2, 3), sqKeys, [len('A', 'B', 4)]);
  assert.ok(!one.ok && one.why === 'missing');
  assert.deepEqual(one.free, ['h']);
  close(param(one.spec!, 'a'), 4);
  close(param(one.spec!, 'h'), 3);
});

test('thừa mà khớp, thừa mà mâu thuẫn, không có nghiệm: ba mã khác nhau', () => {
  const ab = len('A', 'B', 1);
  const sa = len('S', 'A', 1);
  const extra = len('S', 'B', Math.SQRT2);
  const ok = solved(solveGiven(sq(2, 2, 'A'), sqKeys, [ab, sa, extra]));
  assert.equal(ok.code, 'redundant');
  assert.deepEqual(ok.extra, [extra]);
  const wrong = len('S', 'B', 2);
  const clash = solveGiven(sq(2, 2, 'A'), sqKeys, [ab, sa, wrong]);
  assert.ok(!clash.ok && clash.why === 'conflict');
  assert.equal(clash.fact, wrong);
  // SA ⊥ đáy nên góc SA–đáy luôn 90°
  const fixed = ang({ kind: 'linePlane', line: ['S', 'A'], plane }, 60);
  const clash2 = solveGiven(sq(2, 2, 'A'), sqKeys, [ab, sa, fixed]);
  assert.ok(!clash2.ok && clash2.why === 'conflict' && clash2.fact === fixed);
  // cạnh bên ngắn hơn khoảng cách từ A tới tâm đáy
  const short = len('S', 'A', 0.5);
  const none = solveGiven(sq(2, 2), sqKeys, [ab, short]);
  assert.ok(!none.ok && none.why === 'no-solution' && none.fact === short);
  assert.equal(failedWith(solveGiven(sq(2, 2), ['h'], [ang(sc, 100)])), 'no-solution');
  assert.equal(failedWith(solveGiven(sq(2, 2), ['h'], [len('S', 'Z', 1)])), 'unknown-object');
  assert.equal(failedWith(solveGiven(sq(2, 2), ['h'], [len('S', 'A', -1)])), 'bad-value');
  assert.equal(failedWith(solveGiven(sq(2, 2), ['q'], [sa])), 'unknown-object');
});

test('hai hình cùng thoả: lấy hình gần hình đang có, báo nhiều nghiệm', () => {
  // AB = 4, BC = 3, góc A = 30°: AC = 2√3 ± √5
  const at = (ca: number): SolidSpec => ({ k: 'prism', base: { k: 'triSides', ab: 4, bc: 3, ca }, h: 1, shift: [0, 0] });
  const facts = [len('A', 'B', 4), len('B', 'C', 3), ang({ kind: 'ang3', a: 'B', o: 'A', b: 'C' }, 30)];
  for (const [start, want] of [[6, 2 * Math.sqrt(3) + Math.sqrt(5)], [1.3, 2 * Math.sqrt(3) - Math.sqrt(5)]] as const) {
    const r = solved(solveGiven(at(start), ['ab', 'bc', 'ca'], facts));
    assert.equal(r.code, 'multiple');
    close(param(r.spec, 'ca'), want);
    assert.equal(r.others.length, 1);
    reproduces(r.others[0]!, facts);
  }
});

// ------------------------------------------------------------------ đề thật
interface Spec {
  template: string;
  params: Record<string, string>;
  chips: Array<{ text: string; points: string[] }>;
}
const problems = Object.entries(
  JSON.parse(readFileSync(new URL('../../../../server/src/main/resources/geometry/problem-specs.json', import.meta.url), 'utf8')) as Record<string, Spec>,
).filter(([k]) => k !== '_doc');
/** "a√6/2", "3√2", "2a" với a = 1. */
function number(text: string): number {
  const m = /^(\d+(?:[.,]\d+)?)?(a)?(?:√(\d+))?(?:\/(\d+))?$/.exec(text.replace(/\s*cm$/, '').trim());
  assert.ok(m && m[0], `không đọc được "${text}"`);
  return (m[1] ? Number(m[1].replace(',', '.')) : 1) * (m[3] ? Math.sqrt(Number(m[3])) : 1) / (m[4] ? Number(m[4]) : 1);
}
function chipFact({ text }: { text: string }): Fact | null {
  const angle = /^∠([A-Z]′?)([A-Z]′?)([A-Z]′?) = (\d+)°$/.exec(text);
  if (angle) return { meas: { kind: 'ang3', a: angle[1]!, o: angle[2]!, b: angle[3]! }, value: Number(angle[4]), label: text };
  const m = /^([A-Z]′?)([A-Z]′?) = (.+)$/.exec(text);
  return m ? { meas: { kind: 'len', a: m[1]!, b: m[2]! }, value: number(m[3]!), label: text } : null;
}

test('mọi đề trong problem-specs.json: từ hình lệch giải lại đúng dữ kiện', () => {
  const bad: string[] = [];
  let slowest = 0;
  let state = 7;
  const rnd = () => (state = (Math.imul(state, 1664525) + 1013904223) >>> 0) / 2 ** 32;
  for (const [id, p] of problems) {
    const truth = specOfTemplate(p.template, Object.fromEntries(Object.entries(p.params).map(([k, v]) => [k, number(v)])))!;
    const facts = p.chips.map(chipFact);
    if (facts.some((f) => !f)) {
      bad.push(`${id}: dữ kiện chưa hỗ trợ`);
      continue;
    }
    const keys = built(truth).params.map((q) => q.key);
    let skew = truth;
    for (const k of keys) skew = { ...skew, ...stretch(skew, k, 0.5 + 1.3 * rnd()) } as SolidSpec;
    const t = process.cpuUsage();
    const r = solveGiven(skew, keys, facts as Fact[]);
    const used = process.cpuUsage(t);
    slowest = Math.max(slowest, (used.user + used.system) / 1000);
    if (!r.ok) {
      bad.push(`${id}: ${r.why}`);
      continue;
    }
    try {
      reproduces(r.spec, facts as Fact[]);
      for (const k of keys) close(param(r.spec, k), param(truth, k));
    } catch (e) {
      bad.push(`${id}: ${(e as Error).message}`);
    }
  }
  console.log(`đề đạt ${problems.length - bad.length}/${problems.length}, lần giải lâu nhất ${slowest.toFixed(1)} ms CPU`);
  assert.deepEqual(bad, []);
  assert.ok(problems.length >= 90);
  assert.ok(slowest < 50, `${slowest} ms`);
});
function stretch(spec: SolidSpec, key: string, k: number): SolidSpec {
  if (spec.k === 'pyramid' || spec.k === 'prism') {
    if (key === 'h') return { ...spec, h: spec.h * k };
    const base = spec.base as unknown as Record<string, number>;
    // tam giác ba cạnh: kéo cả ba cạnh cùng tỉ lệ để còn là tam giác
    if (spec.base.k === 'triSides') return key === 'ab' ? { ...spec, base: { k: 'triSides', ab: base.ab! * k, bc: base.bc! * k, ca: base.ca! * k } } : spec;
    return { ...spec, base: { ...spec.base, [key]: base[key]! * k } as typeof spec.base };
  }
  const v = (spec as unknown as Record<string, number>)[key]!;
  return { ...spec, [key]: key === 'l' ? v * Math.max(1, k) : key === 'r' && spec.k === 'coneRl' ? v * Math.min(1, k) : v * k } as SolidSpec;
}

test('lần giải xấu nhất (mâu thuẫn, không nghiệm, nhiều ẩn) dưới 50 ms CPU', () => {
  const hard: SolidSpec = { k: 'pyramid', base: { k: 'para', a: 2, b: 3, deg: 70 }, h: 2, foot: 'center' };
  const keys = ['a', 'b', 'deg', 'h', 'footX', 'footY'];
  const facts = [len('A', 'B', 2), len('A', 'D', 3), len('S', 'A', 4), len('S', 'B', 4), len('S', 'C', 40), ang(sc, 89), len('S', 'D', 1)];
  // lấy lần nhanh nhất: CPU của tiến trình còn tính cả luồng biên dịch và tranh chấp với tệp test chạy song song
  let best = Infinity;
  for (let i = 0; i < 6; i++) {
    const t = process.cpuUsage();
    const r = solveGiven(hard, keys, facts, { foot: { at: 'free' } });
    const used = process.cpuUsage(t);
    assert.ok(!r.ok);
    best = Math.min(best, (used.user + used.system) / 1000);
  }
  assert.ok(best < 50, `${best} ms`);
});

// ------------------------------------------------------------------ khi còn khoá
const locked = (spec: SolidSpec, hiddenMeasures: HiddenRef[], chips: string[] = []) => ({ lock: { locked: true, given: { ...built(spec), hiddenMeasures, chips } } });

test('khoá: từ chối đại lượng đề hỏi, câu trả lời giống hệt dù nhập đúng hay sai', () => {
  // HKG-01: hỏi góc SD với đáy (45°); góc phụ ASD cũng là đại lượng ấy
  const hkg = sq(1, 1, 'A');
  const lock = locked(hkg, [{ kind: 'ang', a: 'S', o: 'D', b: 'A' }, { kind: 'ang', a: 'A', o: 'S', b: 'D' }], ['SA = a', 'AD = a']);
  const probes: GivenMeas[] = [
    { kind: 'ang3', a: 'S', o: 'D', b: 'A' },
    { kind: 'ang3', a: 'A', o: 'S', b: 'D' },
    { kind: 'linePlane', line: ['S', 'D'], plane },
  ];
  for (const meas of probes) {
    const answers = [45, 30, 12.5].map((value) => {
      const r = solveGiven(sq(2, 3, 'A'), sqKeys, [len('A', 'B', 1), len('S', 'A', 1), ang(meas, value)], lock);
      assert.ok(!r.ok && r.why === 'locked');
      assert.equal(r.fact.value, value);
      return { ...r, fact: undefined };
    });
    assert.deepEqual(answers[0], answers[1]);
    assert.deepEqual(answers[0], answers[2]);
    assert.ok(!/\d/.test(JSON.stringify(answers[0])), JSON.stringify(answers[0]));
  }
  // dữ kiện đề cho thì vẫn nhận; mở khoá thì nhận cả đại lượng hỏi
  solved(solveGiven(sq(2, 3, 'A'), sqKeys, [len('A', 'B', 1), len('S', 'A', 1)], lock));
  solved(solveGiven(sq(2, 3, 'A'), sqKeys, [len('A', 'B', 1), ang(probes[0]!, 45)], { lock: { ...lock.lock, locked: false } }));
});

test('khoá: tham số suy ra thuộc loại ẩn thì không kèm giá trị', () => {
  // HKN-14: chóp đều AB = SA = a, hỏi SO
  const spec = sq(1, Math.SQRT1_2);
  const lock = locked(spec, [{ kind: 'len', a: 'S', b: 'O' }], ['AB = a', 'SA = a']);
  const facts = [len('A', 'B', 1), len('S', 'A', 1)];
  const r = solved(solveGiven(sq(2, 3), sqKeys, facts, lock));
  assert.deepEqual(r.hiddenParams, ['h']);
  assert.deepEqual(r.derived.map((d) => [d.key, d.value === null]), [['a', false], ['h', true]]);
  close(param(r.spec, 'h'), Math.SQRT1_2); // hình vẫn đặt đúng, chỉ không đọc số ra
  assert.equal(failedWith(solveGiven(sq(2, 3), sqKeys, [len('S', 'O', 1)], lock)), 'locked');
  assert.deepEqual(solved(solveGiven(sq(2, 3), sqKeys, facts)).hiddenParams, []);
  // không biết đề hỏi gì: mọi tham số ẩn, mọi dữ kiện ngoài thẻ đề bị từ chối
  const blind = locked(spec, [{ kind: 'unknown' }]);
  assert.equal(failedWith(solveGiven(sq(2, 3), sqKeys, facts, blind)), 'locked');
});

test('khoá: đại lượng không có trên hình của đề thì không nhận khi đề giấu đại lượng cùng loại', () => {
  const lock = locked(sq(1, 1), [{ kind: 'len', a: 'S', b: 'A' }]);
  assert.equal(failedWith(solveGiven(sq(1, 1), ['h'], [len('S', 'H', 1)], { ...lock, foot: { at: 'mid', of: ['A', 'B'] } })), 'locked');
});

test('mỗi mã có một câu cho học sinh; câu từ chối không nói đúng sai', () => {
  for (const code of ['solved', 'redundant', 'multiple', 'missing', 'conflict', 'no-solution', 'locked', 'bad-value', 'unknown-object', 'too-many'] as const) {
    assert.ok(GIVEN_HINT[code].length > 10, code);
  }
  assert.equal(new Set(Object.values(GIVEN_HINT)).size, Object.keys(GIVEN_HINT).length);
  assert.ok(!/đúng|sai|khớp|\d/i.test(GIVEN_HINT.locked), GIVEN_HINT.locked);
});
