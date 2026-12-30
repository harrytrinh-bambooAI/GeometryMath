import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { dist, polygonArea, type Vec3 } from './geometry.ts';
import { buildSolid, setParam, specOfTemplate, type BuiltSolid, type SolidSpec } from './solids.ts';

interface Golden {
  template: string;
  params: Record<string, number>;
  points: Record<string, number[]>;
  edges: string[][];
  faces: string[][];
  surfaces: Array<{ kind: string; center: number[]; radius: number; axis: number[] | null; apex: number[] | null; height: number | null }>;
}
const golden = JSON.parse(readFileSync(new URL('./fixtures/templates.golden.json', import.meta.url), 'utf8')) as Golden[];

function build(spec: SolidSpec): BuiltSolid {
  const r = buildSolid(spec);
  assert.ok(r.ok, r.ok ? '' : r.message);
  return r.solid;
}
const at = (s: BuiltSolid, n: string): Vec3 => {
  const p = s.points.find((x) => x.name === n);
  assert.ok(p, `thiếu điểm ${n}`);
  return p.pos;
};
const close = (a: number, b: number, what: string) => assert.ok(Math.abs(a - b) <= 1e-9, `${what}: ${a} khác ${b}`);
const closeVec = (a: readonly number[], b: readonly number[], what: string) => a.forEach((x, i) => close(x, b[i]!, `${what}[${i}]`));
const edgeSet = (es: ReadonlyArray<readonly string[]>) => es.map((e) => [...e].sort().join('-')).sort();

test('số mẫu máy chủ: đủ 12 bộ dựng, mỗi bộ 3 bộ tham số', () => {
  assert.equal(golden.length, 36);
  assert.equal(new Set(golden.map((g) => g.template)).size, 12);
});

for (const g of golden) {
  test(`khớp máy chủ: ${g.template} ${JSON.stringify(g.params)}`, () => {
    const spec = specOfTemplate(g.template, g.params);
    assert.ok(spec);
    const s = build(spec);
    assert.deepEqual(s.points.map((p) => p.name).sort(), Object.keys(g.points).sort());
    for (const [n, p] of Object.entries(g.points)) closeVec(at(s, n), p, n);
    assert.deepEqual(edgeSet(s.edges), edgeSet(g.edges));
    assert.deepEqual(s.faces, g.faces);
    assert.equal(s.surfaces.length, g.surfaces.length);
    g.surfaces.forEach((want, i) => {
      const got = s.surfaces[i]!;
      assert.equal(got.kind, want.kind);
      close(got.radius, want.radius, 'radius');
      closeVec(got.center, want.center, 'center');
      for (const k of ['axis', 'apex'] as const) {
        assert.equal(got[k] == null, want[k] == null, k);
        if (want[k]) closeVec(got[k]!, want[k], k);
      }
      assert.equal(got.height == null, want.height == null, 'height');
      if (want.height != null) close(got.height!, want.height, 'height');
    });
  });
}

test('specOfTemplate: mã lạ hoặc thiếu tham số trả null', () => {
  assert.equal(specOfTemplate('torus', { r: 1 }), null);
  assert.equal(specOfTemplate('box', { a: 1, b: 2 }), null);
});

test('lục giác a = 2: diện tích đáy 6√3; lăng trụ cao 3: thể tích 18√3', () => {
  const s = build({ k: 'prism', base: { k: 'ngon', n: 6, a: 2 }, h: 3, shift: [0, 0] });
  const base = s.faces[0]!.map((n) => at(s, n));
  assert.equal(base.length, 6);
  close(polygonArea(base), 6 * Math.sqrt(3), 'diện tích đáy');
  close(polygonArea(base) * dist(at(s, 'A'), at(s, 'A′')), 18 * Math.sqrt(3), 'thể tích');
});

test('đa giác n = 3…8: A ở gốc, AB theo trục x, cạnh đều bằng a', () => {
  for (const n of [3, 4, 5, 6, 7, 8] as const) {
    const s = build({ k: 'pyramid', base: { k: 'ngon', n, a: 1.5 }, h: 2, foot: 'center' });
    const names = s.faces[0]!;
    assert.deepEqual(names, 'ABCDEFGH'.slice(0, n).split(''));
    closeVec(at(s, 'A'), [0, 0, 0], 'A');
    closeVec(at(s, 'B'), [1.5, 0, 0], 'B');
    names.forEach((x, i) => close(dist(at(s, x), at(s, names[(i + 1) % n]!)), 1.5, `cạnh ${x}`));
    close(dist(at(s, 'O'), at(s, 'A')), dist(at(s, 'O'), at(s, names[n - 1]!)), 'tâm');
    close(at(s, 'S')[2], 2, 'cao');
  }
});

test('ba cạnh 1, 2, 4: báo mâu thuẫn', () => {
  const r = buildSolid({ k: 'prism', base: { k: 'triSides', ab: 1, bc: 2, ca: 4 }, h: 1, shift: [0, 0] });
  assert.equal(r.ok, false);
  assert.equal(!r.ok && r.why, 'contradictory');
});

test('thoi a = 2, góc 60°: hai đường chéo 2 và 2√3', () => {
  const s = build({ k: 'pyramid', base: { k: 'rhombus', a: 2, deg: 60 }, h: 1, foot: 'center' });
  close(dist(at(s, 'B'), at(s, 'D')), 2, 'BD');
  close(dist(at(s, 'A'), at(s, 'C')), 2 * Math.sqrt(3), 'AC');
});

test('tham số hỏng: 0, âm, NaN, góc 180°, đường sinh ngắn hơn bán kính, tứ giác lõm', () => {
  const why = (spec: SolidSpec) => {
    const r = buildSolid(spec);
    return r.ok ? 'ok' : r.why;
  };
  assert.equal(why({ k: 'sphere', r: 0 }), 'degenerate');
  assert.equal(why({ k: 'cone', r: 1, h: -1 }), 'degenerate');
  assert.equal(why({ k: 'cube', a: NaN }), 'degenerate');
  assert.equal(why({ k: 'pyramid', base: { k: 'rhombus', a: 1, deg: 180 }, h: 1, foot: 'A' }), 'degenerate');
  assert.equal(why({ k: 'coneRl', r: 3, l: 3 }), 'contradictory');
  assert.equal(why({ k: 'pyramid', base: { k: 'quad', pts: [[0, 0], [4, 0], [1, 1], [0, 4]] }, h: 1, foot: 'A' }), 'degenerate');
});

test('tứ giác thường: đưa A về gốc và AB về trục x, giữ độ dài', () => {
  const s = build({ k: 'pyramid', base: { k: 'quad', pts: [[1, 1], [1, 4], [-2, 4], [-1, 1]] }, h: 2, foot: 'A' });
  closeVec(at(s, 'A'), [0, 0, 0], 'A');
  closeVec(at(s, 'B'), [3, 0, 0], 'B');
  close(dist(at(s, 'C'), at(s, 'D')), Math.sqrt(10), 'CD');
  assert.ok(at(s, 'C')[1] > 0 && at(s, 'D')[1] > 0);
});

test('chân đường cao: tâm thì có O, tại A thì SA vuông góc đáy, điểm khác thì có H', () => {
  const base = { k: 'rect', a: 4, b: 2 } as const;
  closeVec(at(build({ k: 'pyramid', base, h: 3, foot: 'center' }), 'O'), [2, 1, 0], 'O');
  closeVec(at(build({ k: 'pyramid', base, h: 3, foot: 'A' }), 'S'), [0, 0, 3], 'S');
  const s = build({ k: 'pyramid', base, h: 3, foot: [1, 1.5] });
  closeVec(at(s, 'H'), [1, 1.5, 0], 'H');
  closeVec(at(s, 'S'), [1, 1.5, 3], 'S');
  assert.ok(edgeSet(s.edges).includes('H-S'));
});

test('tham số và đỉnh điều khiển: HKG-01 S đổi h; B, C, D đổi a neo A; A đổi a neo C', () => {
  const s = build({ k: 'pyramid', base: { k: 'square', a: 1 }, h: 1, foot: 'A' });
  assert.deepEqual(s.params.map((p) => [p.key, p.value]), [['a', 1], ['h', 1]]);
  assert.deepEqual(s.controls.S, { params: ['h'], anchor: 'A' });
  assert.deepEqual(s.controls.B, { params: ['a'], anchor: 'A' });
  assert.deepEqual(s.controls.D, { params: ['a'], anchor: 'A' });
  assert.deepEqual(s.controls.A, { params: ['a'], anchor: 'C' });
});

test('hộp: C đổi a và b, C′ đổi chiều cao; nón cho đường sinh: S đổi l, M đổi r', () => {
  const box = build({ k: 'prism', base: { k: 'rect', a: 2, b: 3 }, h: 4, shift: [0, 0] });
  assert.deepEqual(box.controls.C, { params: ['a', 'b'], anchor: 'A' });
  assert.deepEqual(box.controls['C′'], { params: ['h'], anchor: 'C' });
  const cone = build({ k: 'coneRl', r: 3, l: 5 });
  assert.deepEqual(cone.params.map((p) => p.key), ['r', 'l']);
  assert.deepEqual(cone.controls.S!.params, ['l']);
  assert.deepEqual(cone.controls.M!.params, ['r']);
});

test('mỗi đỉnh điều khiển chỉ trỏ tới tham số và điểm neo có thật, với mọi loại hình', () => {
  for (const g of golden) {
    const s = build(specOfTemplate(g.template, g.params)!);
    const keys = new Set(s.params.map((p) => p.key));
    const names = new Set(s.points.map((p) => p.name));
    assert.ok(Object.keys(s.controls).length > 0, g.template);
    for (const [v, c] of Object.entries(s.controls)) {
      assert.ok(names.has(v) && names.has(c.anchor), `${g.template} ${v}`);
      assert.ok(c.params.every((k) => keys.has(k)), `${g.template} ${v}: ${c.params.join(',')}`);
    }
  }
});

test('setParam đổi đúng tham số, chặn trong [0,1; 1000], không sửa bản cũ', () => {
  const spec: SolidSpec = { k: 'pyramid', base: { k: 'square', a: 1 }, h: 1, foot: 'A' };
  assert.deepEqual(setParam(spec, 'h', 2), { ...spec, h: 2 });
  assert.deepEqual(setParam(spec, 'a', 5000), { ...spec, base: { k: 'square', a: 1000 } });
  assert.deepEqual(setParam(spec, 'a', -3), { ...spec, base: { k: 'square', a: 0.1 } });
  assert.equal(setParam(spec, 'zz', 2), spec);
  assert.equal(setParam(spec, 'h', NaN), spec);
  assert.deepEqual(spec, { k: 'pyramid', base: { k: 'square', a: 1 }, h: 1, foot: 'A' });
});

test('setParam trên tứ giác thường đổi toạ độ đỉnh trong hệ A ở gốc', () => {
  const spec: SolidSpec = { k: 'prism', base: { k: 'quad', pts: [[0, 0], [3, 0], [3, 2], [0, 2]] }, h: 1, shift: [0, 0] };
  const s = build(setParam(spec, 'cx', 4));
  closeVec(at(s, 'C'), [4, 2, 0], 'C');
  closeVec(at(s, 'D'), [0, 2, 0], 'D');
  assert.deepEqual(build(spec).controls.C, { params: ['cx', 'cy'], anchor: 'A' });
});

test('mặt cong có đường tròn để bộ xem hiện tại vẽ được', () => {
  assert.equal(build({ k: 'cone', r: 3, h: 4 }).circles!.length, 1);
  assert.equal(build({ k: 'cylinder', r: 3, h: 4 }).circles!.length, 2);
  assert.equal(build({ k: 'sphere', r: 3 }).circles!.length, 2);
});
