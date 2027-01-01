import assert from 'node:assert/strict';
import { test } from 'node:test';
import { fromCoords } from './adapter.ts';
import type { Vec3 } from './geometry.ts';
import { areaLabel, formatMeasure, formatSection, measureBody, type Measures } from './solidMeasure.ts';
import { buildSolid, specOfTemplate, type BaseShape, type BuiltSolid, type NGon, type P2, type SolidSpec } from './solids.ts';
import type { LengthUnit } from './format.ts';

const build = (spec: SolidSpec): BuiltSolid => {
  const r = buildSolid(spec);
  assert.ok(r.ok, r.ok ? '' : r.message);
  return r.solid;
};
const tpl = (template: string, params: Record<string, number>) => build(specOfTemplate(template, params)!);
const of = (s: Parameters<typeof measureBody>[0], body?: Parameters<typeof measureBody>[1]): Measures => {
  const m = measureBody(s, body);
  assert.ok(m);
  return m;
};
const a1: LengthUnit = { symbol: 'a', value: 1 };
const close = (got: number | null, want: number, what: string) =>
  assert.ok(got !== null && Math.abs(got - want) <= 1e-9 * Math.max(1, Math.abs(want)), `${what}: ${got} khác ${want}`);
const vol = (v: number | null, unit: LengthUnit | null = null, suffix = '') => formatMeasure(v!, 3, unit, suffix);
const area = (v: number | null, unit: LengthUnit | null = null, suffix = '') => formatMeasure(v!, 2, unit, suffix);

test('HKG-01: chóp a = 1, SA = 1: V = a³/3, đáy a², toàn phần', () => {
  const m = of(tpl('pyramid_square_sa', { a: 1, sa: 1 }));
  assert.equal(vol(m.volume, a1), 'a³/3');
  assert.equal(area(m.baseArea, a1), 'a²');
  close(m.lateralArea, 1 + Math.SQRT2, 'xung quanh');
  close(m.totalArea, 2 + Math.SQRT2, 'toàn phần');
});

test('HKG-03: lăng trụ tam giác đều a = 4, h = 6: V = 24√3 cm³', () => {
  const m = of(tpl('prism', { a: 4, h: 6 }));
  assert.equal(vol(m.volume, null, 'cm'), '24√3 cm³');
  assert.equal(area(m.baseArea, null, 'cm'), '4√3 cm²');
  assert.equal(area(m.lateralArea, null, 'cm'), '72 cm²');
});

test('HKG-04: nón r = 3, l = 5: Sxq = 15π cm², V = 12π cm³', () => {
  const m = of(tpl('cone_rl', { r: 3, l: 5 }));
  assert.equal(area(m.lateralArea, null, 'cm'), '15π cm²');
  assert.equal(vol(m.volume, null, 'cm'), '12π cm³');
  assert.equal(area(m.baseArea, null, 'cm'), '9π cm²');
  assert.equal(area(m.totalArea, null, 'cm'), '24π cm²');
});

test('HKG-05: trụ r = 4, h = 10: Stp = 112π cm²', () => {
  const m = of(tpl('cylinder', { r: 4, h: 10 }));
  assert.equal(area(m.totalArea, null, 'cm'), '112π cm²');
  assert.equal(area(m.lateralArea, null, 'cm'), '80π cm²');
  assert.equal(area(m.baseArea, null, 'cm'), '16π cm²');
  assert.equal(vol(m.volume, null, 'cm'), '160π cm³');
});

test('HKG-06: cầu ngoại tiếp lập phương cạnh a: V = 2,7207a³, ghi √3πa³/2; lập phương là khối riêng', () => {
  const s = tpl('sphere_circum_cube', { a: 1 });
  const sphere = of(s, { surface: 0 });
  assert.ok(Math.abs(sphere.volume! - 2.7207) < 1e-4);
  assert.equal(vol(sphere.volume, a1), '√3πa³/2');
  assert.equal(area(sphere.totalArea, a1), '3πa²');
  assert.equal(sphere.baseArea, null);
  assert.equal(sphere.lateralArea, null);
  const cube = of(s);
  assert.equal(vol(cube.volume, a1), 'a³');
  assert.equal(area(cube.lateralArea, a1), '4a²');
  assert.equal(area(cube.totalArea, a1), '6a²');
});

test('mặt cong lấy từ cảnh máy chủ (nón không có height) và thân không có', () => {
  const cone = { points: [], edges: [], faces: [], surfaces: [{ kind: 'cone' as const, center: [0, 0, 0] as Vec3, radius: 3, apex: [0, 0, 4] as Vec3 }] };
  close(of(cone).volume, 12 * Math.PI, 'V nón');
  assert.equal(measureBody({ points: [], edges: [], faces: [] }), null);
  assert.equal(measureBody(cone, { surface: 1 }), null);
});

test('hình chỉ có toạ độ (không có mô tả khối) vẫn đo được; hình hở thì không có thể tích', () => {
  const s = fromCoords('pyramid', { A: [0, 0, 0], B: [1, 0, 0], C: [1, 1, 0], D: [0, 1, 0], S: [0, 0, 1] });
  close(of(s).volume, 1 / 3, 'V');
  close(of(s).baseArea, 1, 'đáy');
  const open = of({ ...s, faces: s.faces.slice(1) });
  assert.equal(open.volume, null);
  assert.equal(open.totalArea, null);
});

test('đáy lõm chữ L và chiều đi vòng của mặt lộn xộn: vẫn đúng thể tích', () => {
  const L: P2[] = [[0, 0], [3, 0], [3, 1], [1, 1], [1, 3], [0, 3]];
  const names = 'ABCDEF'.split('');
  const points = [
    ...L.map(([x, y], i) => ({ name: names[i]!, pos: [x, y, 0] as Vec3 })),
    ...L.map(([x, y], i) => ({ name: `${names[i]}′`, pos: [x, y, 2] as Vec3 })),
  ];
  const sides = names.map((n, i) => [n, names[(i + 1) % 6]!, `${names[(i + 1) % 6]}′`, `${n}′`]);
  const faces = [names, names.map((n) => `${n}′`), ...sides.map((f, i) => (i % 2 ? [...f].reverse() : f))];
  const m = of({ points, edges: [], faces });
  close(m.volume, 10, 'V');
  close(m.baseArea, 5, 'đáy');
  close(m.lateralArea, 24, 'xung quanh');
});

test('đối chiếu cách tính thứ hai trên hơn 100 khối ngẫu nhiên có hạt giống', () => {
  let seed = 20261230;
  const rnd = (lo: number, hi: number) => {
    seed = (seed * 48271) % 2147483647;
    return lo + (seed / 2147483647) * (hi - lo);
  };
  const shape = (i: number): BaseShape => {
    switch (i % 4) {
      case 0:
        return { k: 'ngon', n: (3 + (i % 6)) as NGon, a: rnd(0.3, 5) };
      case 1:
        return { k: 'trapezoid', a: rnd(1, 6), b: rnd(0.5, 6), h: rnd(0.5, 4), dx: rnd(-3, 3) };
      case 2:
        return { k: 'para', a: rnd(0.5, 6), b: rnd(0.5, 6), deg: rnd(15, 165) };
      default: {
        const R = rnd(1, 8);
        const t = [0, 1, 2, 3].map((q) => ((q + rnd(0.15, 0.85)) * Math.PI) / 2);
        return { k: 'quad', pts: t.map((x) => [R * Math.cos(x), R * Math.sin(x)]) as unknown as [P2, P2, P2, P2] };
      }
    }
  };
  // xoay và dời khối để phép tính không dựa vào trục
  const moved = (s: BuiltSolid): BuiltSolid => {
    const [u, v] = [rnd(0, 6), rnd(0, 6)];
    const d = [rnd(-9, 9), rnd(-9, 9), rnd(-9, 9)] as const;
    const turn = ([x, y, z]: Vec3): Vec3 => {
      const [x1, y1] = [x * Math.cos(u) - y * Math.sin(u), x * Math.sin(u) + y * Math.cos(u)];
      return [x1 + d[0], y1 * Math.cos(v) - z * Math.sin(v) + d[1], y1 * Math.sin(v) + z * Math.cos(v) + d[2]];
    };
    return { ...s, points: s.points.map((p) => ({ name: p.name, pos: turn(p.pos) })) };
  };
  let done = 0;
  for (let i = 0; i < 240; i++) {
    const prism = i % 8 >= 4;
    const h = rnd(0.3, 7);
    const offset: P2 = [rnd(-3, 3), rnd(-3, 3)];
    const spec: SolidSpec = prism
      ? { k: 'prism', base: shape(i), h, shift: offset }
      : { k: 'pyramid', base: shape(i), h, foot: offset };
    const r = buildSolid(spec);
    if (!r.ok) continue;
    const s = r.solid;
    // cách thứ hai: công thức sách (đáy tính bằng dây giày trên mặt z = 0)
    const q = s.faces[0]!.map((n) => s.points.find((p) => p.name === n)!.pos);
    const edges = q.map((p, j) => [p, q[(j + 1) % q.length]!] as const);
    const base = Math.abs(edges.reduce((sum, [p, n]) => sum + p[0] * n[1] - n[0] * p[1], 0)) / 2;
    const lateral = edges.reduce((sum, [p, n]) => {
      const [ex, ey] = [n[0] - p[0], n[1] - p[1]];
      const len = Math.hypot(ex, ey);
      if (prism) {
        // hình bình hành dựng trên cạnh đáy và cạnh bên (shift, h)
        return sum + Math.hypot(ey * h, ex * h, ex * offset[1] - ey * offset[0]);
      }
      const d = (ex * (offset[1] - p[1]) - ey * (offset[0] - p[0])) / len;
      return sum + (len * Math.hypot(d, h)) / 2;
    }, 0);
    const m = of(moved(s));
    close(m.volume, prism ? base * h : (base * h) / 3, `V #${i}`);
    close(m.baseArea, base, `đáy #${i}`);
    close(m.lateralArea, lateral, `xung quanh #${i}`);
    close(m.totalArea, lateral + base * (prism ? 2 : 1), `toàn phần #${i}`);
    done++;
  }
  assert.ok(done >= 100, `chỉ có ${done} khối`);
});

test('ghi dạng căn: phân số, căn, π, có tham số và có đơn vị', () => {
  assert.equal(vol(Math.sqrt(3) / 6, a1), 'a³√3/6');
  assert.equal(area(2 * Math.sqrt(3), a1), '2a²√3');
  assert.equal(vol((9 * Math.PI) / 2, null, 'cm'), '9π/2 cm³');
  assert.equal(vol(8 / 3, null, 'cm'), '8/3 cm³');
  assert.equal(vol(2.5, null, 'cm'), '2,5 cm³');
  assert.equal(vol(0.125, null, 'cm'), '1/8 cm³');
  assert.equal(area(1000 * Math.PI, null, 'cm'), '1000π cm²');
  assert.equal(area(12), '12');
  assert.equal(area(0, a1), '0');
  assert.equal(vol(64 / 3, { symbol: 'a', value: 4 }), 'a³/3');
});

test('số chỉ gần dạng căn thì ghi thập phân, không ghi căn hay π', () => {
  for (const [x, want] of [
    [Math.SQRT2 * (1 + 1e-9), '1,41'],
    [1.41421356, '1,41'],
    [3.14159265, '3,14'],
    [355 / 113, '3,14'],
    [1 / 3 + 1e-8, '0,33'],
    [Math.sqrt(3) * (1 - 1e-10), '1,73'],
    [112 * Math.PI * (1 + 1e-9), '351,86'],
    [2.7207, '2,72'],
  ] as const) {
    assert.equal(area(x, a1), `${want}a²`);
    assert.equal(vol(x, null, 'cm'), `${want} cm³`);
  }
  // sai số làm tròn của phép tính thật vẫn ra dạng căn
  assert.equal(area(Math.SQRT2 * (1 + 1e-13)), '√2');
  // căn quá lớn không phải dạng gọn
  assert.equal(area(Math.sqrt(1009)), '31,76');
});

test('ngẫu nhiên 20.000 số bất kỳ: không số nào bị ghi thành căn hay π', () => {
  let seed = 7;
  for (let i = 0; i < 20_000; i++) {
    seed = (seed * 48271) % 2147483647;
    const x = 0.01 + (seed / 2147483647) * 500;
    assert.ok(!/[√π/]/.test(area(x)), `${x} → ${area(x)}`);
  }
});

test('thẻ thiết diện chỉ có một dấu quan hệ: "S ≈ 0,39", không phải "S = ≈ 0,39" (K-GEOEX70)', () => {
  assert.equal(areaLabel(formatSection(0.3912, false)), 'S ≈ 0,39');
  assert.equal(areaLabel(formatSection(2, false)), 'S = 2');
});
