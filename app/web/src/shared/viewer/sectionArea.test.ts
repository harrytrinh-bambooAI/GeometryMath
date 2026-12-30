import assert from 'node:assert/strict';
import { test } from 'node:test';
import { randomSurface } from './fixtures/randomSurfaces.ts';
import { worlds } from './fixtures/randomShapes.ts';
import { add, cross, dot, norm, scale, sub, unit, type Plane, type Vec3 } from './geometry.ts';
import { sectionInfo } from './sectionArea.ts';
import type { Surface } from './solids.ts';

const cone: Surface = { kind: 'cone', center: [0, 0, 0], radius: 3, axis: [0, 0, 1], apex: [0, 0, 4] };
const cyl: Surface = { kind: 'cylinder', center: [0, 0, 0], radius: 3, axis: [0, 0, 1], height: 4 };
const ball: Surface = { kind: 'sphere', center: [0, 0, 0], radius: 5 };
const must = <T>(r: { ok: true; v: T } | { ok: false; why: string }): T => {
  assert.ok(r.ok, r.ok ? '' : r.why);
  return r.v;
};
const why = (r: { ok: boolean; why?: string }) => (r.ok ? 'ok' : r.why);
const plane = (n: Vec3, p: Vec3): Plane => ({ n: unit(n), d: dot(unit(n), p) });
const is = (pl: Plane, s: Surface, kind: string, area: number, truncated: boolean) => {
  const t = must(sectionInfo(pl, s));
  assert.equal(t.kind, kind);
  assert.equal(t.truncated, truncated, `${kind} bị chặn`);
  assert.ok(Math.abs(t.area - area) <= 1e-9 * Math.max(1, area), `${kind}: ${t.area} != ${area}`);
  return t;
};

test('số tính tay cho từng loại', () => {
  is(plane([1, 0, 0], [3, 0, 0]), ball, 'circle', 16 * Math.PI, false);
  is(plane([1, 0, 0], [1, 0, 0]), cyl, 'rectangle', 2 * Math.sqrt(8) * 4, true);
  is(plane([1, 0, 0], [0, 0, 0]), cone, 'triangle', 12, true);
  is(plane([1, 0, 8], [0, 0, 2]), cyl, 'ellipse', (Math.PI * 9 * Math.sqrt(65)) / 8, false);
  // nghiêng 45° qua tâm đáy: nửa elip
  const half = is(plane([-1, 0, 1], [0, 0, 0]), cyl, 'ellipse', (Math.PI * 9 * Math.SQRT2) / 2, true);
  assert.equal(half.name, 'một phần elip');
  // song song đường sinh, qua tâm đáy: dây 6, cao 2,5 nên diện tích 2/3·6·2,5
  is(plane([4, 0, 3], [0, 0, 0]), cone, 'parabola', 10, true);
  assert.equal(must(sectionInfo(plane([1, 0, 0], [1, 0, 0]), cone)).kind, 'hyperbola');
  assert.equal(must(sectionInfo(plane([0, 0, 1], [0, 0, 2]), cone)).name, 'hình tròn');
});

/** Tích phân Simpson thích nghi. */
function simpson(f: (x: number) => number, a: number, b: number, tol: number, depth = 26): number {
  const step = (a: number, b: number, fa: number, fm: number, fb: number) => ((b - a) / 6) * (fa + 4 * fm + fb);
  const go = (a: number, b: number, fa: number, fm: number, fb: number, whole: number, tol: number, depth: number): number => {
    const m = (a + b) / 2;
    const fl = f((a + m) / 2);
    const fr = f((m + b) / 2);
    const left = step(a, m, fa, fl, fm);
    const right = step(m, b, fm, fr, fb);
    if (depth <= 0 || (depth < 19 && Math.abs(left + right - whole) <= 15 * tol)) return left + right + (left + right - whole) / 15;
    return go(a, m, fa, fl, fm, left, tol / 2, depth - 1) + go(m, b, fm, fr, fb, right, tol / 2, depth - 1);
  };
  const [fa, fm, fb] = [f(a), f((a + b) / 2), f(b)];
  return go(a, b, fa, fm, fb, step(a, b, fa, fm, fb), tol, depth);
}

/**
 * Diện tích đo độc lập với công thức: cắt mặt phẳng thành các dải theo phương dốc nhất, mỗi dải tìm hai đầu bằng chia
 * đôi trên phép thử "điểm có trong khối không", rồi cộng theo phương ngang.
 */
function measured(pl: Plane, s: Surface & { h: number; axisDir: Vec3 }): number {
  const R = s.radius;
  const size = R + s.h;
  const across = unit(cross(pl.n, s.axisDir));
  const along = cross(across, pl.n);
  const origin = add(s.center, scale(pl.n, pl.d - dot(pl.n, s.center)));
  /** ≤ 0 khi ở trong khối; lồi theo (k, t). */
  const out = (k: number, t: number) => {
    const p = sub(add(origin, add(scale(across, k), scale(along, t))), s.center);
    const z = dot(p, s.axisDir);
    const rho = norm(sub(p, scale(s.axisDir, z)));
    return Math.max(rho - (s.kind === 'cone' ? R * (1 - z / s.h) : R), -z, z - s.h);
  };
  const lowest = (k: number) => {
    let [a, b] = [-4 * size, 4 * size];
    for (let i = 0; i < 40; i++) {
      const [x, y] = [a + (b - a) / 3, b - (b - a) / 3];
      if (out(k, x) < out(k, y)) b = y;
      else a = x;
    }
    return (a + b) / 2;
  };
  const length = (k: number) => {
    const mid = lowest(k);
    if (out(k, mid) >= 0) return 0;
    const edge = (end: number) => {
      let [a, b] = [mid, end];
      for (let i = 0; i < 36; i++) {
        const m = (a + b) / 2;
        if (out(k, m) <= 0) a = m;
        else b = m;
      }
      return a;
    };
    return edge(4 * size) - edge(-4 * size);
  };
  const reach = (end: number) => {
    let [a, b] = [0, end];
    for (let i = 0; i < 36; i++) {
      const m = (a + b) / 2;
      if (length(m) > 0) a = m;
      else b = m;
    }
    return a;
  };
  const [lo, hi] = [reach(-2 * R), reach(2 * R)];
  // k = giữa − nửa·cos θ làm mượt hai đầu
  const [c, r] = [(lo + hi) / 2, (hi - lo) / 2];
  return simpson((q) => length(c - r * Math.cos(q)) * r * Math.sin(q), 0, Math.PI, 1e-8 * size * size);
}

/** Phép đo độc lập đắt: bộ kiểm chung chạy mẫu nhỏ, `GEO_HEAVY=1` chạy 300 hình mỗi loại. */
const INDEPENDENT = process.env.GEO_HEAVY ? 300 : 20;

test('diện tích khớp tích phân số độc lập, cả khi bị đáy chặn (mẫu nhỏ, đủ mọi loại)', () => {
  const seen = new Map<string, number>();
  for (const kind of ['cone', 'cylinder'] as const) {
    worlds(
      51,
      (w, i) => {
        const s = randomSurface(w, kind);
        const inner = add(s.center, add(scale(s.axisDir, s.h * Math.abs(w.dir()[0]) * 0.7), scale(w.dir(), 0.3 * s.radius)));
        let n = w.dir();
        // chen các mặt cắt đặc biệt: chứa trục, song song trục
        if (i % 5 === 0) n = unit(cross(s.axisDir, n));
        let through = inner;
        // song song một đường sinh (parabol); đi qua đỉnh (tam giác)
        const radial = unit(cross(s.axisDir, w.dir()));
        if (kind === 'cone' && i % 5 === 1) n = unit(add(scale(radial, s.h), scale(s.axisDir, s.radius)));
        if (kind === 'cone' && i % 5 === 2) {
          through = s.apex!;
          n = unit(add(radial, scale(s.axisDir, 0.3 * w.dir()[0])));
        }
        const pl = plane(n, through);
        const r = sectionInfo(pl, s);
        if (!r.ok) return;
        seen.set(r.v.kind, (seen.get(r.v.kind) ?? 0) + 1);
        const m = measured(pl, s);
        assert.ok(Math.abs(r.v.area - m) <= 1e-6 * (s.radius + s.h) ** 2, `${kind} ${i} ${r.v.kind}: ${r.v.area} != ${m}`);
      },
      INDEPENDENT,
    );
  }
  for (const k of ['ellipse', 'parabola', 'hyperbola', 'rectangle', 'triangle']) assert.ok((seen.get(k) ?? 0) > 1, `${k}: ${[...seen]}`);
});

test('300 mặt cầu: π(R² − d²)', () => {
  worlds(52, (w) => {
    const s = randomSurface(w, 'sphere');
    const n = w.dir();
    const d = 0.95 * s.radius * w.dir()[0];
    const t = must(sectionInfo({ n, d: dot(n, s.center) + d }, s));
    w.zero(t.area - Math.PI * (s.radius ** 2 - d * d), 'diện tích', 2);
    assert.equal(t.kind, 'circle');
  });
});

test('suy biến trả mã', () => {
  assert.equal(why(sectionInfo(plane([1, 0, 0], [9, 0, 0]), ball)), 'no-section');
  assert.equal(why(sectionInfo(plane([1, 0, 0], [5, 0, 0]), ball)), 'one-point');
  assert.equal(why(sectionInfo(plane([0, 0, 1], [0, 0, 4]), cone)), 'one-point');
  assert.equal(why(sectionInfo(plane([1, 0, 0], [3, 0, 0]), cyl)), 'touch-line');
  assert.equal(why(sectionInfo(plane([0, 0, 1], [0, 0, 7]), cyl)), 'no-section');
});

test('kéo mặt cắt 500 bước qua vùng bị đáy chặn: diện tích đổi liên tục', () => {
  let last: number | undefined;
  for (let i = 0; i <= 500; i++) {
    const a = 0.02 + (i / 500) * 1.5;
    const r = must(sectionInfo(plane([Math.sin(a), 0, Math.cos(a)], [0, 0, 1.5]), cyl));
    if (last !== undefined) assert.ok(Math.abs(r.area - last) < 0.5, `bước ${i}: ${last} → ${r.area}`);
    last = r.area;
  }
});
