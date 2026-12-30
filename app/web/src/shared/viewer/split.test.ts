import assert from 'node:assert/strict';
import { test } from 'node:test';
import { inner, placed, randomSpec, sizeOfBody } from './fixtures/randomSolids.ts';
import { randomSurface, KINDS } from './fixtures/randomSurfaces.ts';
import { worlds } from './fixtures/randomShapes.ts';
import { add, centroid, cross, dist, dot, polygonNormal, scale, signedDist, sub, unit, type Plane, type Vec3 } from './geometry.ts';
import { sectionOf } from './quadric.ts';
import { measureBody } from './solidMeasure.ts';
import { paintOrder, splitSolid, splitSurface, type Part, type Parts } from './split.ts';
import { buildSolid } from './solids.ts';

const must = <T>(r: { ok: true; v: T } | { ok: false; why: string }): T => {
  assert.ok(r.ok, r.ok ? '' : r.why);
  return r.v;
};
const why = (r: { ok: boolean; why?: string }) => (r.ok ? 'ok' : r.why);
const at = (p: Part, n: string): Vec3 => p.points.find((x) => x.name === n)!.pos;

/** Khối kín, mặt quay ra ngoài: mỗi cạnh có hướng xuất hiện đúng một lần và có đúng một cạnh ngược. */
function closed(part: Part) {
  const seen = new Set<string>();
  for (const f of part.faces) {
    assert.ok(f.length >= 3, 'mặt dưới 3 đỉnh');
    f.forEach((a, i) => {
      const key = `${a}>${f[(i + 1) % f.length]}`;
      assert.ok(!seen.has(key), `cạnh lặp ${key}`);
      seen.add(key);
    });
  }
  for (const key of seen) assert.ok(seen.has(key.split('>').reverse().join('>')), `hở tại ${key}`);
}

/** Thể tích theo định lí phân kì; âm nếu mặt quay vào trong. */
function volume(part: Part): number {
  const o = part.points[0]!.pos;
  const pos = new Map(part.points.map((p) => [p.name, p.pos]));
  let six = 0;
  for (const f of part.faces) {
    const [a, ...rest] = f.map((n) => sub(pos.get(n)!, o)) as [Vec3, ...Vec3[]];
    for (let i = 0; i + 1 < rest.length; i++) six += dot(a, cross(rest[i]!, rest[i + 1]!));
  }
  return six / 6;
}

test('tách khối đa diện: hai phần kín, tổng thể tích bằng cả khối, mặt cắt đúng phía', () => {
  let done = 0;
  worlds(71, (w, i) => {
    const body = placed(w, randomSpec(w, i));
    const pl = inner(w, body);
    const r = splitSolid(body, pl);
    if (!r.ok) return;
    done++;
    const whole = measureBody(body)!.volume!;
    const size = sizeOfBody(body);
    r.v.forEach((part, k) => {
      closed(part);
      assert.ok(volume(part) > 0);
      for (const p of part.points) assert.ok((k ? -1 : 1) * signedDist(pl, p.pos) <= 1e-8 * size, 'đúng phía');
      for (const n of part.cap) assert.ok(Math.abs(signedDist(pl, at(part, n))) <= 1e-8 * size, 'mặt cắt');
      const normal = unit(polygonNormal(part.cap.map((n) => at(part, n))));
      assert.ok(dist(normal, scale(pl.n, k ? -1 : 1)) <= 1e-6, 'mặt cắt quay ra ngoài');
    });
    assert.ok(Math.abs(volume(r.v[0]) + volume(r.v[1]) - whole) <= 1e-9 * size ** 3, `hình ${i}`);
  });
  assert.ok(done > 290, `${done}`);
});

test('mặt cắt qua đỉnh, qua cạnh vẫn tách kín; chạm hoặc không cắt trả mã', () => {
  const r = buildSolid({ k: 'cube', a: 2 });
  assert.ok(r.ok);
  const plane = (n: Vec3, d: number): Plane => ({ n: unit(n), d: d / Math.hypot(...n) });
  for (const [n, d, a, b] of [[[1, -1, 0], 0, 4, 4], [[1, 1, 1], 2, 4 / 3, 20 / 3], [[0, 0, 1], 0.5, 2, 6]] as const) {
    const parts: Parts = must(splitSolid(r.solid, plane(n as Vec3, d)));
    parts.forEach(closed);
    assert.ok(Math.abs(volume(parts[0]) - a) < 1e-9 && Math.abs(volume(parts[1]) - b) < 1e-9, `${volume(parts[0])} ${volume(parts[1])}`);
  }
  assert.equal(why(splitSolid(r.solid, plane([0, 0, 1], 2))), 'on-face');
  assert.equal(why(splitSolid(r.solid, plane([0, 0, 1], 9))), 'no-section');
  assert.equal(why(splitSolid(r.solid, plane([1, 1, 1], 0))), 'one-point');
  assert.equal(why(splitSolid(r.solid, plane([1, 1, 0], 0))), 'touch-line');
});

const close = (a: Vec3, b: Vec3, tol: number) => Math.abs(a[0] - b[0]) <= tol && Math.abs(a[1] - b[1]) <= tol && Math.abs(a[2] - b[2]) <= tol;

test('tách khối cong: hai phần kín, viền mặt cắt trùng sectionOf', () => {
  for (const kind of KINDS) {
    let done = 0;
    worlds(72, (w) => {
      const s = randomSurface(w, kind);
      const n = w.dir();
      const p = add(s.center, add(scale(s.axisDir, kind === 'sphere' ? 0 : s.h * Math.abs(w.dir()[0]) * 0.6), scale(w.dir(), 0.3 * s.radius)));
      const pl = { n, d: dot(n, p) };
      const r = splitSurface(s, pl);
      const section = sectionOf(pl, s);
      if (!r.ok) return;
      done++;
      assert.ok(section.kind !== 'none' && section.kind !== 'tangent');
      const size = s.radius + s.h;
      for (const part of r.v) {
        closed(part);
        assert.ok(volume(part) > 0);
        const cap = part.cap.map((name) => at(part, name));
        for (const q of section.points) assert.ok(cap.some((c) => close(c, q, 1e-8 * size)), 'thiếu điểm của sectionOf');
        for (const c of cap) assert.ok(section.points.some((q) => close(c, q, 1e-8 * size)), 'thừa điểm so với sectionOf');
      }
    });
    assert.ok(done > 250, `${kind}: ${done}`);
  }
});

test('mặt cắt đặc biệt của khối cong: qua trục, qua đỉnh nón, song song trục, song song đường sinh', () => {
  const base = { center: [0, 0, 0] as Vec3, radius: 3 };
  const cone = { ...base, kind: 'cone' as const, axis: [0, 0, 1] as Vec3, apex: [0, 0, 4] as Vec3 };
  const cyl = { ...base, kind: 'cylinder' as const, axis: [0, 0, 1] as Vec3, height: 4 };
  const cases = [
    [cone, [1, 0, 0], [0, 0, 0], (Math.PI * 9 * 4) / 6],
    [cone, [1, 0, 0.3], [0, 0, 4], null],
    [cone, [4, 0, 3], [0, 0, 0], null],
    [cyl, [1, 0, 0], [0, 0, 0], (Math.PI * 9 * 4) / 2],
    [cyl, [1, 0, 0], [1.5, 0, 0], null],
  ] as const;
  for (const [s, n, p, half] of cases) {
    const u = unit(n);
    const parts = must(splitSurface(s, { n: u, d: dot(u, p) }));
    parts.forEach(closed);
    assert.ok(volume(parts[0]) > 0 && volume(parts[1]) > 0);
    // lưới 96 đường sinh: hai nửa bằng nhau, hụt khối tròn chưa tới 0,2 %
    if (half) for (const part of parts) assert.ok(Math.abs(volume(part) - half) <= 2e-3 * half, `${volume(part)} != ${half}`);
  }
});

test('thứ tự vẽ: phần phía xa trước, trong mỗi phần mặt quay lưng trước', () => {
  let done = 0;
  worlds(73, (w, i) => {
    const body = placed(w, randomSpec(w, i));
    const pl = inner(w, body);
    const r = splitSolid(body, pl);
    if (!r.ok) return;
    done++;
    const eye = w.dir();
    const order = paintOrder(r.v, pl, eye);
    assert.equal(order.length, r.v[0].faces.length + r.v[1].faces.length);
    const near = dot(pl.n, eye) > 0 ? 1 : 0;
    assert.deepEqual([...new Set(order.map((x) => x.part))], [1 - near, near]);
    for (const k of [0, 1]) {
      const front = order.filter((x) => x.part === k).map((x) => x.front);
      assert.equal(front.lastIndexOf(false) < (front.indexOf(true) < 0 ? front.length : front.indexOf(true)), true);
    }
    // mặt quay về mắt của một khối lồi: tâm mặt không bị mặt nào khác của cùng khối che
    for (const x of order.filter((o) => o.front)) {
      const part: Part = r.v[x.part]!;
      const c = centroid(part.faces[x.face]!.map((n) => at(part, n)));
      const outside = part.faces.some((f) => {
        const q = f.map((n) => at(part, n));
        const n = unit(polygonNormal(q));
        return dot(n, eye) < -1e-9 && dot(n, sub(c, q[0]!)) > 1e-7 * sizeOfBody(body);
      });
      assert.ok(!outside);
    }
  });
  assert.ok(done > 290, `${done}`);
});

test('một khung tách nón, trụ, cầu dưới 4 ms CPU', () => {
  for (const kind of KINDS) {
    worlds(
      74,
      (w) => {
        const s = randomSurface(w, kind);
        const start = process.cpuUsage();
        for (let i = 0; i < 100; i++) splitSurface(s, { n: unit([0.2, 0.3, 1]), d: dot(unit([0.2, 0.3, 1]), s.center) + (i / 400) * s.radius });
        assert.ok(process.cpuUsage(start).user / 1000 / 100 < 4, kind);
      },
      1,
    );
  }
});
