import assert from 'node:assert/strict';
import { test } from 'node:test';
import { CUT_HINT } from './cutWhy.ts';
import { cutFrame, cutPlane, cutSection, offsetRange, type CutSection } from './cutPlane.ts';
import { inner, placed, randomSpec } from './fixtures/randomSolids.ts';
import { worlds } from './fixtures/randomShapes.ts';
import { add, dist, dot, norm, planarHull, polygonArea, scale, signedDist, unit, type Plane, type Vec3 } from './geometry.ts';
import { buildSolid } from './solids.ts';

const must = <T>(r: { ok: true; v: T } | { ok: false; why: string }): T => {
  assert.ok(r.ok, r.ok ? '' : r.why);
  return r.v;
};
const why = (r: { ok: boolean; why?: string }) => (r.ok ? 'ok' : r.why);
const solid = (() => {
  const r = buildSolid({ k: 'cube', a: 2 });
  assert.ok(r.ok);
  return r.solid;
})();
const at = (n: string): Vec3 => solid.points.find((p) => p.name === n)!.pos;
const flat = (n: Vec3, d: number): Plane => ({ n: unit(n), d: d / norm(n) });
const names = (s: CutSection) => s.vertices.map((v) => v.name).sort();

test('số tính tay trên lập phương cạnh 2: hình vuông, lục giác đều, tam giác', () => {
  const square = must(cutSection(solid, flat([0, 0, 1], 1)));
  assert.equal(square.vertices.length, 4);
  assert.ok(Math.abs(square.area - 4) < 1e-9);
  assert.deepEqual(square.notes, []);
  const hex = must(cutSection(solid, flat([1, 1, 1], 3)));
  assert.equal(hex.vertices.length, 6);
  assert.ok(Math.abs(hex.area - 3 * Math.sqrt(3)) < 1e-9);
  const tri = must(cutSection(solid, flat([1, 1, 1], 2)));
  assert.equal(tri.vertices.length, 3);
  assert.deepEqual(tri.notes, ['through-vertex']);
  const diagonal = must(cutSection(solid, flat([1, -1, 0], 0)));
  assert.deepEqual(diagonal.notes, ['through-vertex', 'through-edge']);
  assert.ok(Math.abs(diagonal.area - 4 * Math.SQRT2) < 1e-9);
});

test('suy biến trả mã và có câu cho học sinh', () => {
  assert.equal(why(cutSection(solid, flat([0, 0, 1], 5))), 'no-section');
  assert.equal(why(cutSection(solid, flat([1, 1, 1], 0))), 'one-point');
  assert.equal(why(cutSection(solid, flat([1, 1, 0], 0))), 'touch-line');
  assert.equal(why(cutSection(solid, flat([0, 0, 1], 2))), 'on-face');
  assert.equal(why(cutFrame({ k: 'three', p: [[0, 0, 0], [1, 0, 0], [2, 0, 0]] })), 'bad-anchor');
  assert.equal(why(cutFrame({ k: 'edge', a: at('A'), b: at('B'), toward: [5, 0, 0] })), 'bad-anchor');
  assert.equal(why(cutFrame({ k: 'point', at: [0, 0, 0], normal: [0, 0, 0] })), 'bad-anchor');
  for (const [code, text] of Object.entries(CUT_HINT)) assert.ok(text.length > 10 && !/NaN|null|undefined/.test(text), code);
});

test('bám vào điểm, cạnh, song song mặt: mặt gốc và khi dời, nghiêng', () => {
  worlds(61, (w) => {
    const [a, b, c] = w.triangle();
    for (const anchor of [
      { k: 'three', p: [a, b, c] },
      { k: 'edge', a, b, toward: c },
      { k: 'face', face: [a, b, c], through: c },
      { k: 'point', at: a, normal: w.dir() },
    ] as const) {
      const f = must(cutFrame(anchor));
      for (const [x, y] of [[f.n, f.u], [f.u, f.v], [f.v, f.n]] as const) w.zero(dot(x, y), 'khung trực giao', 0);
      const base = cutPlane(f, { offset: 0, tiltU: 0, tiltV: 0 });
      w.zero(signedDist(base, f.pivot), 'qua tâm xoay');
      const turned = cutPlane(f, { offset: 0, tiltU: 35, tiltV: 0 });
      w.zero(dot(turned.n, f.u), 'trục u nằm trong mặt', 0);
      w.zero(Math.abs(dot(turned.n, base.n)) - Math.cos((35 * Math.PI) / 180), 'nghiêng đúng góc', 0);
      const moved = cutPlane(f, { offset: 0.4 * w.s, tiltU: 20, tiltV: -30 });
      w.zero(signedDist(moved, f.pivot) + 0.4 * w.s, 'dời theo pháp tuyến');
      w.zero(norm(moved.n) - 1, 'đơn vị', 0);
      if (anchor.k === 'edge') {
        w.zero(signedDist(turned, a), 'giữ cạnh: A');
        w.zero(signedDist(turned, b), 'giữ cạnh: B');
      }
    }
  });
});

test('thiết diện của khối ngẫu nhiên: đỉnh trên mặt, đúng bao lồi, miền dời đúng', () => {
  let done = 0;
  worlds(62, (w, i) => {
    const body = placed(w, randomSpec(w, i));
    const pl = inner(w, body);
    const r = cutSection(body, pl);
    if (!r.ok) return;
    done++;
    for (const v of r.v.vertices) w.zero(signedDist(pl, v.pos), 'trên mặt cắt');
    w.zero(r.v.area - polygonArea(planarHull(r.v.vertices.map((v) => v.pos), pl.n)), 'diện tích', 2);
    assert.equal(new Set(names(r.v)).size, r.v.vertices.length, 'tên không trùng');
    assert.ok(names(r.v).every((n) => !body.points.some((p) => p.name === n)), 'tên không đè tên đỉnh');
    const f = must(cutFrame({ k: 'point', at: body.points[0]!.pos, normal: pl.n }));
    const [lo, hi] = offsetRange(f, { offset: 0, tiltU: 0, tiltV: 0 }, body.points.map((p) => p.pos));
    assert.equal(why(cutSection(body, cutPlane(f, { offset: hi + 0.01 * w.s, tiltU: 0, tiltV: 0 }))), 'no-section');
    assert.equal(why(cutSection(body, cutPlane(f, { offset: lo - 0.01 * w.s, tiltU: 0, tiltV: 0 }))), 'no-section');
  });
  assert.ok(done > 290, `${done}`);
});

test('kéo 500 bước: đỉnh còn trên cùng cạnh giữ tên, đỉnh đi qua góc được nối tên', () => {
  const f = must(cutFrame({ k: 'point', at: [1, 1, 1], normal: [0.2, 0.3, 1] }));
  let prev: CutSection | undefined;
  for (let i = 0; i <= 500; i++) {
    const t = i / 500;
    const now: CutSection = must(cutSection(solid, cutPlane(f, { offset: -0.8 + 1.6 * t, tiltU: 50 * t, tiltV: 20 * Math.sin(6 * t) }), prev));
    if (prev) {
      for (const v of now.vertices) {
        const same: CutSection['vertices'][number] | undefined = prev.vertices.find((x) => x.key === v.key);
        if (same) assert.equal(v.name, same.name, `bước ${i}: ${v.key} đổi tên`);
      }
      // điểm mang cùng tên không nhảy xa
      for (const v of now.vertices) {
        const was: CutSection['vertices'][number] | undefined = prev.vertices.find((x) => x.name === v.name);
        if (was) assert.ok(dist(was.pos, v.pos) < 0.5, `bước ${i}: ${v.name} nhảy ${dist(was.pos, v.pos)}`);
      }
      if (now.vertices.length === prev.vertices.length) assert.deepEqual(names(now), names(prev), `bước ${i}`);
    }
    prev = now;
  }
});

test('một khung kéo với khối 12 mặt dưới 4 ms CPU', () => {
  const body = decagon();
  assert.equal(body.faces.length, 12);
  let prev: CutSection | undefined;
  const start = process.cpuUsage();
  for (let i = 0; i < 500; i++) {
    const pl = flat([0.3 * Math.sin(i / 30), 0.2, 1], 1 + 0.5 * Math.sin(i / 50));
    prev = must(cutSection(body, pl, prev));
  }
  assert.ok(process.cpuUsage(start).user / 1000 / 500 < 4);
});

/** Lăng trụ 10 cạnh (12 mặt), lớn hơn mọi đáy của `solids.ts`. */
function decagon() {
  const ring = (z: number, mark: string) =>
    Array.from({ length: 10 }, (_, i) => ({ name: `A${i}${mark}`, pos: add([0, 0, z], scale([Math.cos((i * Math.PI) / 5), Math.sin((i * Math.PI) / 5), 0], 2)) }));
  const [low, high] = [ring(0, ''), ring(2, '′')];
  const n = (p: { name: string }) => p.name;
  const faces = [low.map(n), high.map(n), ...low.map((p, i) => [p.name, low[(i + 1) % 10]!.name, high[(i + 1) % 10]!.name, high[i]!.name])];
  return { points: [...low, ...high], edges: [] as Array<[string, string]>, faces };
}
