import assert from 'node:assert/strict';
import { test } from 'node:test';
import { polygonPlane, type Vec3 } from './geometry.ts';
import { cutCircle, clipToSphere, dragStep, placeLabels, planePatch, silhouette, strokes, visibleRuns, type Occlusion } from './oxyzDraw.ts';

const UP: Vec3 = [0, 0, 1];
const square: Vec3[] = [[-2, -2, 0], [2, -2, 0], [2, 2, 0], [-2, 2, 0]];
const under: Occlusion = { planes: [{ poly: square, plane: polygonPlane(square)! }], balls: [] };
const ball: Occlusion = { planes: [], balls: [{ center: [0, 0, 0], radius: 1 }] };
const none: Occlusion = { planes: [], balls: [] };
const states = (a: Vec3, b: Vec3, o: Occlusion, eye = UP) => visibleRuns(a, b, eye, o).map((r) => r.hidden);

test('mặt phẳng che phần đường nằm phía sau, không che phần nằm trên nó', () => {
  assert.deepEqual(states([0, 0, -3], [0, 0.1, 3], under), [true, false]);
  assert.deepEqual(states([-4, 0, -1], [4, 0, -1], under), [false, true, false]);
  assert.deepEqual(states([-1, 0, 0], [1, 0, 0], under), [false]);
});

test('mặt cầu che phần ở trong và ở sau, phần trước và ngoài thì thấy', () => {
  assert.deepEqual(states([-3, 0, -5], [3, 0, -5], ball), [false, true, false]);
  assert.deepEqual(states([-3, 0, 0], [3, 0, 0], ball), [false, true, false]);
  assert.deepEqual(states([-3, 0, 5], [3, 0, 5], ball), [false]);
  assert.deepEqual(states([-3, 2, 0], [3, 2, 0], ball), [false]);
});

test('đường tròn trên mặt cầu: nửa trước liền, nửa sau đứt', () => {
  const ring = Array.from({ length: 65 }, (_, i): Vec3 => [Math.cos((i * Math.PI) / 32), Math.sin((i * Math.PI) / 32), 0]);
  const eye: Vec3 = [Math.cos(0.4), 0, Math.sin(0.4)];
  const hidden = ring.slice(1).map((b, i) => visibleRuns(ring[i]!, b, eye, ball).every((r) => r.hidden));
  assert.ok(Math.abs(hidden.filter(Boolean).length - 32) <= 2, String(hidden.filter(Boolean).length));
  assert.equal(hidden[0], false);
  assert.equal(hidden[32], true);
});

test('nét vẽ tách thành hai đường svg: thấy và khuất', () => {
  const screen = (p: Vec3) => ({ x: p[0], y: p[1] });
  const s = strokes([[-4, 0, -1], [4, 0, -1]], UP, under, screen);
  assert.equal((s.solid.match(/M/g) ?? []).length, 2);
  assert.equal((s.dashed.match(/M/g) ?? []).length, 1);
  assert.equal(strokes([[0, 0, 1], [1, 0, 1], [2, 0, 1]], UP, none, screen).solid, 'M0 0L1 0L2 0');
});

test('đường tròn giao của mặt phẳng và mặt cầu', () => {
  const ring = cutCircle({ n: [0, 0, 1], d: 1 }, [0, 0, 0], 2);
  assert.ok(ring.length > 32);
  for (const p of ring) {
    assert.ok(Math.abs(p[2] - 1) < 1e-9);
    assert.ok(Math.abs(Math.hypot(...p) - 2) < 1e-9);
  }
  assert.deepEqual(cutCircle({ n: [0, 0, 1], d: 3 }, [0, 0, 0], 2), []);
});

test('viền cầu vuông góc hướng nhìn', () => {
  for (const p of silhouette([1, 0, 0], 2, UP)) assert.ok(Math.abs(p[2]) < 1e-9 && Math.abs(Math.hypot(p[0] - 1, p[1]) - 2) < 1e-9);
});

test('mảng mặt phẳng: bốn đỉnh trên mặt, gọn trong khung', () => {
  const frame = { center: [0, 0, 0] as Vec3, radius: 3 };
  for (const [n, d] of [[[0, 0, 1], 0], [[1, 0, 0], 2], [[2 / 3, -1 / 3, 2 / 3], 5 / 3], [[0, 0, 1], 3]] as Array<[Vec3, number]>) {
    const poly = planePatch({ n, d }, frame);
    assert.equal(poly.length, 4);
    for (const p of poly) {
      assert.ok(Math.abs(n[0] * p[0] + n[1] * p[1] + n[2] * p[2] - d) < 1e-9);
      assert.ok(Math.hypot(...p) <= 3.6 + 1e-9, `${n} ${d}: ${Math.hypot(...p)}`);
    }
  }
  assert.deepEqual(planePatch({ n: [0, 0, 1], d: 50 }, frame), []);
});

test('đoạn cắt theo quả cầu khung: trục không lòi quá khung', () => {
  const [a, b] = clipToSphere([0, 0, 0], [0, 0, 1], { center: [1, 1, 0], radius: 3 })!;
  for (const p of [a, b]) assert.ok(Math.abs(Math.hypot(p[0] - 1, p[1] - 1, p[2]) - 3.6) < 1e-9);
  assert.equal(clipToSphere([0, 0, 9], [1, 0, 0], { center: [0, 0, 0], radius: 3 }), null);
});

test('nhãn: nằm trong khung, không đè nhau, không đè nút', () => {
  const box = { w: 300, h: 200 };
  const avoid = [{ x: 244, y: 0, w: 56, h: 100 }];
  const out = placeLabels(
    [{ key: 'u', x: 150, y: 100, w: 12 }, { key: '(S)', x: 150, y: 100, w: 24 }, { key: 'z', x: 150, y: 2, w: 10 }, { key: 'y', x: 299, y: 150, w: 10 }, { key: 'A', x: 270, y: 30, w: 12 }],
    box,
    avoid,
  );
  const rects = [...out.values()].map((p) => ({ x: p.x, y: p.y - 13, w: p.w, h: 16 }));
  const hit = (a: (typeof rects)[number], b: (typeof rects)[number]) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
  for (const [i, r] of rects.entries()) {
    assert.ok(r.x >= 0 && r.y >= 0 && r.x + r.w <= box.w && r.y + r.h <= box.h, JSON.stringify(r));
    for (const o of avoid) assert.ok(!hit(r, o), JSON.stringify(r));
    for (const s of rects.slice(i + 1)) assert.ok(!hit(r, s), JSON.stringify([r, s]));
  }
});

test('bước kéo theo độ phóng: 0,5 khi nhìn xa, 0,1 khi phóng to', () => {
  assert.equal(dragStep(30), 0.5);
  assert.equal(dragStep(80), 0.1);
});
