/** K-GEOH3D66 (N1, N2): đường và mặt dựng ra viết theo một quy ước; đối chiếu nhiều bộ số; gõ "D đối xứng qua (ABC)". */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { Doc, Id } from './doc.ts';
import { parseLine, parsePlane } from './equation.ts';
import { cross, dot, norm, sub, type Vec3 } from './geometry.ts';
import { brief, describe, emptySpace, items, submit } from './oxyz.ts';
import { apply, command, readings } from './oxyzBuild.ts';

function build(...lines: string[]): Doc {
  return lines.reduce((doc, l) => {
    const r = submit(doc, l, 'open');
    assert.ok(r.ok, `${l}: ${r.ok ? '' : r.message}`);
    return r.doc;
  }, emptySpace());
}
const id = (doc: Doc, label: string): Id => items(doc).find((i) => i.label === label)!.id;
const row = (doc: Doc, sel: Id, label: string) => describe(doc, sel, 'open').rows.find((r) => r.label === label)!.text;
const made = (doc: Doc, labels: string[], key: string) => {
  const r = apply(doc, labels.map((l) => id(doc, l)), key, 'open');
  return r.ok ? r : null;
};

test('hai ví dụ của thẻ: giao tuyến viết gọn, thẻ hai mặt trùng thẻ đường', () => {
  for (const [p, q, param, vector] of [
    ['(P): x = 0', '(Q): y = 0', 'x = 0; y = 0; z = t', '(0; 0; 1)'],
    ['(P): x + y + z - 1 = 0', '(Q): x - y + 2z - 3 = 0', 'x = 2 + 3t; y = −1 − t; z = −2t', '(3; −1; −2)'],
  ] as const) {
    const doc = build(p, q);
    const r = made(doc, ['(P)', '(Q)'], 'meet')!;
    assert.equal(row(r.doc, r.select, 'Tham số'), param);
    assert.equal(row(r.doc, r.select, 'Vectơ chỉ phương'), vector);
    assert.equal(brief(items(r.doc).find((i) => i.id === r.select)!, 'open'), param);
    assert.equal(readings(doc, [id(doc, '(P)'), id(doc, '(Q)')], 'open').find((x) => x.label === 'Giao tuyến')!.text, param);
  }
});

test('cùng một đường dựng bằng hai cách ra cùng một chữ', () => {
  const doc = build('(P): x + y + z - 1 = 0', '(Q): x - y + 2z - 3 = 0', 'A(5; -2; -2)', 'B(-7; 2; 6)');
  const meet = made(doc, ['(P)', '(Q)'], 'meet')!;
  const two = made(doc, ['A', 'B'], 'line')!;
  assert.equal(row(two.doc, two.select, 'Tham số'), row(meet.doc, meet.select, 'Tham số'));
});

/** Toạ độ để thử: nguyên, phân số (mẫu nhỏ và lớn), căn. */
const POOLS: Record<string, string[]> = {
  nguyên: ['0', '1', '-1', '2', '3', '-4', '5', '7', '-11', '13'],
  'phân số': ['0', '1/2', '-1/2', '3/2', '1/3', '-2/3', '1', '-2', '3', '5/2'],
  căn: ['0', '√2', '-√2', '2√2', '1', '-1', '√2/2', '2', '-3√2', '3'],
};
function sets(pool: string[], count: number, seed: number): string[][][] {
  let s = seed;
  const next = () => (s = (s * 48271) % 2147483647);
  const point = () => [0, 1, 2].map(() => pool[next() % pool.length]!);
  return Array.from({ length: count }, () => [point(), point(), point(), point()]);
}
const integers = (text: string) => {
  const parts = text.replace(/[()]/g, '').split('; ').map((p) => Number(p.replace('−', '-')));
  const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);
  return parts.every(Number.isInteger) && parts.reduce((g, v) => gcd(g, Math.abs(v)), 0) === 1 && parts.find((v) => v !== 0)! > 0;
};

test('đối chiếu 90 bộ số: vectơ cùng phương, điểm thuộc đường, mặt đúng, dạng gọn', () => {
  let lines = 0;
  let planes = 0;
  let total = 0;
  for (const [kind, pool] of Object.entries(POOLS)) {
    for (const [n, q] of sets(pool, 30, kind.length * 7919).entries()) {
      let doc: Doc;
      try {
        doc = build(...q.map((p, i) => `${'ABCD'[i]}(${p.join('; ')})`));
      } catch {
        continue;
      }
      const tag = `${kind} #${n} ${q.map((p) => `(${p.join(';')})`).join(' ')}`;
      // đường AB, CD và mặt ABC, BCD làm vật nguồn cho các phép còn lại
      const steps: Array<[string[], string]> = [[['A', 'B'], 'line'], [['C', 'D'], 'line'], [['A', 'B', 'C'], 'plane'], [['B', 'C', 'D'], 'plane']];
      const sources: string[] = [];
      for (const [labels, key] of steps) {
        const r = made(doc, labels, key);
        if (!r) continue;
        doc = r.doc;
        sources.push(items(doc).find((i) => i.id === r.select)!.label);
      }
      if (sources.length < 4) continue;
      total++;
      const [d, e, P, Q] = sources as [string, string, string, string];
      const all: Array<[string[], string]> = [
        ...steps,
        [['A', 'B'], 'bisector'], [['A', e], 'parallel'], [['A', e], 'perp'], [['A', e], 'perpPlane'], [['A', e], 'both'],
        [[d, e], 'commonPerp'], [[d, e], 'planeLL'], [[d, e], 'parA'], [['A', Q], 'parallel'], [['A', Q], 'perp'],
        [['A', d, e], 'cross'], [['B', d, e], 'parBoth'], [[e, P], 'through'], [[P, Q], 'meet'],
      ];
      for (const [labels, key] of all) {
        const r = made(doc, labels, key);
        if (!r) continue;
        const it = items(r.doc).find((i) => i.id === r.select)!;
        const v = it.val!;
        const why = `${tag}: ${key} ${labels.join(',')}`;
        if (v.kind === 'line') {
          lines++;
          const text = row(r.doc, r.select, 'Tham số');
          assert.equal(brief(it, 'open'), text, why);
          if (kind !== 'căn') assert.ok(!text.startsWith('≈'), `${why}: ${text}`);
          if (text.startsWith('≈')) continue;
          const read = parseLine(text);
          assert.ok(read.ok, `${why}: ${text}`);
          const dir = sub(v.b, v.a);
          const size = norm(dir) * norm(read.v.dir);
          assert.ok(norm(cross(dir, read.v.dir)) <= 1e-8 * size, `${why}: phương ${text}`);
          assert.ok(norm(cross(sub(read.v.at, v.a), dir)) <= 1e-7 * norm(dir) * Math.max(1, norm(read.v.at)), `${why}: điểm ${text}`);
          if (kind !== 'căn') assert.ok(integers(row(r.doc, r.select, 'Vectơ chỉ phương')), `${why}: ${row(r.doc, r.select, 'Vectơ chỉ phương')}`);
        } else if (v.kind === 'plane') {
          planes++;
          const text = row(r.doc, r.select, 'Phương trình');
          if (kind !== 'căn') assert.ok(!text.startsWith('≈'), `${why}: ${text}`);
          if (text.startsWith('≈')) continue;
          const read = parsePlane(text);
          assert.ok(read.ok, `${why}: ${text}`);
          const nrm: Vec3 = [read.v.abcd[0], read.v.abcd[1], read.v.abcd[2]];
          assert.ok(norm(cross(nrm, v.plane.n)) <= 1e-8 * norm(nrm), `${why}: ${text}`);
          assert.ok(Math.abs(dot(v.plane.n, nrm) * v.plane.d * -1 - read.v.abcd[3]) <= 1e-7 * Math.max(1, Math.abs(read.v.abcd[3])) * 10, `${why}: d ${text}`);
          if (kind !== 'căn') assert.ok(integers(row(r.doc, r.select, 'Vectơ pháp tuyến')), `${why}: ${row(r.doc, r.select, 'Vectơ pháp tuyến')}`);
        }
      }
    }
  }
  console.log(`bộ số ${total}, đường ${lines}, mặt ${planes}`);
  assert.ok(total >= 60, `chỉ ${total} bộ`);
});

test('gõ "D đối xứng qua (ABC)", "A đối xứng qua (P)"; câu báo có mẫu', () => {
  const doc = build('A(1;0;0)', 'B(0;1;0)', 'C(0;0;1)', 'D(1;1;1)', '(P): z = 3');
  for (const text of ['D đối xứng qua (ABC)', 'D đối xứng qua (P)', 'A đối xứng với B']) {
    const r = command(doc, text, 'open');
    assert.ok(r?.ok, `${text}: ${r && !r.ok ? r.message : ''}`);
  }
  const bad = command(doc, 'đối xứng gì đó', 'open');
  assert.ok(bad && !bad.ok && bad.message.includes('A đối xứng qua (P)'));
});
