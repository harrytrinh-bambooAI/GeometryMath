import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  DEFAULT_VIEW, eyeDir, faceView, flipView, makeProjector, presetView, rightDir, rotateBy, twoFinger, upDir, VIEW_PRESETS,
  type ViewState,
} from './camera.ts';
import { cross, dot, norm, sub, unit, type Vec3 } from './geometry.ts';

const close = (a: readonly number[], b: readonly number[], eps = 1e-9) =>
  a.every((x, i) => Math.abs(x - b[i]!) < eps) || assert.fail(`${a.join()} khác ${b.join()}`);

test('sáu hướng nhìn: eyeDir đúng ± từng trục', () => {
  const want: Record<keyof typeof VIEW_PRESETS, Vec3> = {
    front: [0, -1, 0], back: [0, 1, 0], left: [-1, 0, 0], right: [1, 0, 0], top: [0, 0, 1], bottom: [0, 0, -1],
  };
  assert.deepEqual(Object.keys(VIEW_PRESETS).sort(), Object.keys(want).sort());
  for (const k of Object.keys(want) as Array<keyof typeof want>) close(eyeDir(presetView(DEFAULT_VIEW, k)), want[k]);
});

test('chọn một hướng thì bỏ lật, giữ thu phóng', () => {
  const v = presetView(flipView({ ...DEFAULT_VIEW, zoom: 2 }), 'front');
  assert.equal(v.roll, undefined);
  assert.equal(v.zoom, 2);
});

test('lật úp: hình quay 180° quanh giữa khung; lật hai lần về như cũ', () => {
  const v0: ViewState = { ...DEFAULT_VIEW, zoom: 1.5, panX: 30, panY: -12 };
  const v1 = flipView(v0);
  const p: Vec3 = [0.7, 0.2, 0.9];
  const a = makeProjector(v0, 800, 600, [0, 0, 0], 1).project(p);
  const b = makeProjector(v1, 800, 600, [0, 0, 0], 1).project(p);
  close([b.x, b.y, b.depth], [800 - a.x, 600 - a.y, a.depth], 1e-6);
  close(upDir(v1), upDir(v0).map((x) => -x));
  close(rightDir(v1), rightDir(v0).map((x) => -x));
  assert.deepEqual(flipView(v1), v0);
  assert.deepEqual(Object.keys(flipView(v1)), Object.keys(v0));
});

test('kéo để xoay: hình đang lật thì đảo chiều để vẫn đi theo ngón tay', () => {
  const a = rotateBy(DEFAULT_VIEW, 10, 10);
  assert.deepEqual([a.yaw, a.pitch], [26, 24]);
  const b = rotateBy(flipView(DEFAULT_VIEW), 10, 10);
  assert.deepEqual([b.yaw, b.pitch], [34, 16]);
});

test('dời khung 50 px rồi phóng 2 lần: điểm giữa hai ngón đứng yên trong 0,01 px', () => {
  const C: Vec3 = [0, 0, 0];
  const p: Vec3 = [0.4, -0.3, 0.5];
  for (const v0 of [DEFAULT_VIEW, flipView(DEFAULT_VIEW)]) {
    const at = (v: ViewState) => makeProjector(v, 800, 600, C, 1).project(p);
    const s0 = at(v0);
    const v1 = twoFinger(v0, s0, { x: s0.x + 50, y: s0.y }, 1, 800, 600);
    const s1 = at(v1);
    assert.ok(Math.hypot(s1.x - s0.x - 50, s1.y - s0.y) < 0.01);
    const v2 = twoFinger(v1, s1, s1, 2, 800, 600);
    assert.equal(v2.zoom, 2);
    const s2 = at(v2);
    assert.ok(Math.hypot(s2.x - s1.x, s2.y - s1.y) < 0.01);
    // một lần vừa dời vừa phóng: điểm dưới giữa hai ngón đi theo giữa hai ngón
    const s3 = at(twoFinger(v0, s0, { x: s0.x + 50, y: s0.y + 20 }, 2, 800, 600));
    assert.ok(Math.hypot(s3.x - s0.x - 50, s3.y - s0.y - 20) < 0.01);
  }
});

test('nhìn thẳng một mặt: pháp tuyến mặt trùng hướng nhìn, quay về phía ngoài khối', () => {
  const faces: Vec3[][] = [
    [[0, 0, 1], [1, 0, 0], [1, 1, 0]], // mặt bên SBC
    [[0, 0, 0], [1, 0, 0], [1, 1, 0], [0, 1, 0]], // đáy: nhìn từ dưới lên
    [[0, 0, 1], [0, 1, 0], [0, 0, 0]],
  ];
  const center: Vec3 = [0.4, 0.4, 0.25];
  for (const poly of faces) {
    const v = faceView(flipView({ ...DEFAULT_VIEW, panX: 40 }), poly, center);
    const n = unit(cross(sub(poly[1]!, poly[0]!), sub(poly[2]!, poly[0]!)));
    assert.ok(norm(cross(eyeDir(v), n)) < 1e-9);
    assert.ok(dot(eyeDir(v), sub(poly[0]!, center)) > 0);
    assert.deepEqual([v.panX, v.panY, v.roll], [0, 0, undefined]);
  }
});

test('mặt phẳng đi qua tâm: nhìn từ phía đang đứng', () => {
  const poly: Vec3[] = [[0, 0, 0], [0, 1, 0], [0, 1, 1], [0, 0, 1]];
  close(eyeDir(faceView({ ...DEFAULT_VIEW, yaw: 10 }, poly, [0, 0.5, 0.5])), [1, 0, 0]);
  close(eyeDir(faceView({ ...DEFAULT_VIEW, yaw: 170 }, poly, [0, 0.5, 0.5])), [-1, 0, 0]);
});
