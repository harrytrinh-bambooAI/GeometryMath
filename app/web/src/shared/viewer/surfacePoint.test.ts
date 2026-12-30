import assert from 'node:assert/strict';
import { test } from 'node:test';
import { randomSurface, KINDS } from './fixtures/randomSurfaces.ts';
import { worlds } from './fixtures/randomShapes.ts';
import { add, cross, dist, dot, scale, sub, unit, type Vec3 } from './geometry.ts';
import { dragOnSurface, partAt, pointOnSurface, uvOf, vMax } from './surfacePoint.ts';
import { SURFACE_HINT } from './surfaceWhy.ts';
import type { Surface } from './solids.ts';

const cone: Surface = { kind: 'cone', center: [0, 0, 0], radius: 3, axis: [0, 0, 1], apex: [0, 0, 4] };
const cyl: Surface = { kind: 'cylinder', center: [0, 0, 0], radius: 3, axis: [0, 0, 1], height: 4 };
const ball: Surface = { kind: 'sphere', center: [0, 0, 0], radius: 3 };
const close = (p: Vec3, q: Vec3) => assert.ok(dist(p, q) <= 1e-9, `${p} != ${q}`);

test('số tính tay: tham số đi từ tâm đáy qua vành tới đỉnh hoặc tâm đáy trên', () => {
  assert.deepEqual([vMax(cone), vMax(cyl), vMax(ball)], [2, 3, 1]);
  close(pointOnSurface(cone, [0, 0]), [0, 0, 0]);
  close(pointOnSurface(cone, [0, 2]), [0, 0, 4]);
  close(pointOnSurface(cyl, [0, 3]), [0, 0, 4]);
  const rim = pointOnSurface(cone, [0.25, 1]);
  assert.ok(Math.abs(Math.hypot(rim[0], rim[1]) - 3) < 1e-9 && Math.abs(rim[2]) < 1e-9);
  const mid = pointOnSurface(cone, [0.25, 1.5]);
  assert.ok(Math.abs(Math.hypot(mid[0], mid[1]) - 1.5) < 1e-9 && Math.abs(mid[2] - 2) < 1e-9);
  assert.deepEqual(
    [0, 0.5, 1, 1.5, 2].map((v) => partAt(cone, [0, v])),
    ['base', 'base', 'rim', 'lateral', 'apex'],
  );
  assert.deepEqual(
    [0.5, 1, 1.5, 2, 2.5].map((v) => partAt(cyl, [0, v])),
    ['base', 'rim', 'lateral', 'rim', 'top'],
  );
});

test('mọi tham số cho điểm trên mặt; uvOf đọc lại đúng điểm đó', () => {
  for (const kind of KINDS) {
    worlds(11, (w) => {
      const s = randomSurface(w, kind);
      const uv: [number, number] = [Math.abs(w.dir()[0]), Math.abs(w.dir()[1]) * vMax(s)];
      const p = pointOnSurface(s, uv);
      w.near(pointOnSurface(s, uvOf(s, p)), p, `đọc lại ${kind}`);
      if (kind === 'sphere') w.zero(dist(p, s.center) - s.radius, 'trên mặt cầu');
      else {
        const z = dot(sub(p, s.center), s.axisDir);
        const rho = dist(p, add(s.center, scale(s.axisDir, z)));
        const limit = kind === 'cone' ? s.radius * (1 - z / s.h) : s.radius;
        w.zero(Math.max(0, -z, z - s.h, rho - limit), 'trong khối');
        const onFace = Math.min(Math.abs(rho - limit), Math.abs(z), kind === 'cylinder' ? Math.abs(z - s.h) : Infinity);
        w.zero(onFace, 'trên biên');
      }
    });
  }
});

test('kéo trúng mặt: điểm nằm đúng trên tia chạm; trượt ra ngoài thì bám đường biên', () => {
  for (const kind of KINDS) {
    worlds(12, (w) => {
      const s = randomSurface(w, kind);
      const eye = w.dir();
      const target = pointOnSurface(s, [Math.abs(w.dir()[0]), Math.abs(w.dir()[1]) * vMax(s)]);
      const got = dragOnSurface(s, add(target, scale(eye, 3 * w.s)), eye, target);
      w.near(got.point, target, `giữ điểm ${kind}`);
      w.near(pointOnSurface(s, got.uv), got.point, 'uv khớp điểm');
      // tia rất xa khối: điểm vẫn trên mặt và hữu hạn
      const far = add(s.center, scale(unit(cross(eye, w.dir())), 20 * w.s));
      const out = dragOnSurface(s, far, eye);
      assert.ok(out.point.every(Number.isFinite) && out.uv.every(Number.isFinite));
      w.near(pointOnSurface(s, out.uv), out.point, 'biên trên mặt');
    });
  }
});

test('tia ngoài cầu: điểm là chỗ cầu gần tia nhất', () => {
  const eye: Vec3 = [0, 0, 1];
  close(dragOnSurface(ball, [7, 0, 9], eye).point, [3, 0, 0]);
  close(dragOnSurface(cyl, [0, -10, 2], [1, 0, 0]).point, [0, -3, 2]);
});

test('đường kéo 500 bước đi qua đáy, vành, thân rồi ra ngoài hình: điểm không nhảy', () => {
  const eye = unit([1, -2, 1.3]);
  const side = unit(cross(eye, [0, 0, 1]));
  const up = cross(side, eye);
  for (const s of [cone, cyl, ball]) {
    let prev: Vec3 | undefined;
    for (let i = 0; i <= 500; i++) {
      const a = (2 * Math.PI * i) / 500;
      const ray = add([0, 0, 1.5], add(scale(side, 2.4 * Math.sin(2 * a)), scale(up, 4 * Math.sin(a))));
      const { point } = dragOnSurface(s, ray, eye, prev);
      if (prev) assert.ok(dist(point, prev) < 1.2, `${s.kind} bước ${i}: nhảy ${dist(point, prev)}`);
      prev = point;
    }
  }
});

test('câu cho học sinh đủ và sạch', () => {
  for (const [code, text] of Object.entries(SURFACE_HINT)) assert.ok(text.length > 10 && !/NaN|null|undefined/.test(text), code);
});
