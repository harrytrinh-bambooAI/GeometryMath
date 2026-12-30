import assert from 'node:assert/strict';
import { test } from 'node:test';
import { fitView, needsRefit, DEFAULT_VIEW, type FitLabel, type Rect } from './camera.ts';
import { initialState } from './model.ts';
import { quantities } from './panel.ts';
import { buildSolid } from './solids.ts';

/** Vị trí trên màn sau khi căn: tâm khung + pan + zoom × toạ độ lúc zoom 1. */
const at = (p: { x: number; y: number }, v: { zoom: number; panX: number; panY: number }, w: number, h: number) => ({
  x: w / 2 + v.panX + v.zoom * p.x,
  y: h / 2 + v.panY + v.zoom * p.y,
});
const box = (l: FitLabel, v: { zoom: number; panX: number; panY: number }, w: number, h: number): Rect => {
  const p = at(l.at, v, w, h);
  return { x: p.x + l.dx - l.w / 2, y: p.y + l.dy - l.h / 2, w: l.w, h: l.h };
};
const hits = (a: Rect, b: Rect) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

test('hình to hơn khung: thu lại cho vừa phần trong lề, nằm giữa', () => {
  const shape = [{ x: -350, y: -250 }, { x: 350, y: 250 }];
  const v = fitView(shape, [], [], 360, 400, { ...DEFAULT_VIEW, panX: 90, zoom: 2 });
  const [a, b] = shape.map((p) => at(p, v, 360, 400));
  assert.ok(a!.x >= 30 - 0.5 && b!.x <= 330 + 0.5, `${a!.x} ${b!.x}`);
  assert.ok(a!.y >= 32 - 0.5 && b!.y <= 366 + 0.5);
  assert.ok(Math.abs((a!.x + b!.x) / 2 - 180) < 0.5);
  assert.equal(v.yaw, DEFAULT_VIEW.yaw);
});

test('nhãn đỉnh chạm nút góc phải hoặc mép khung: dời trái, chưa đủ thì thu nhỏ', () => {
  for (const [w, h] of [[360, 300], [390, 260], [700, 420]] as const) {
    const shape = [{ x: -200, y: -150 }, { x: 200, y: -150 }, { x: 200, y: 150 }, { x: -200, y: 150 }];
    const labels: FitLabel[] = shape.map((p) => ({ at: p, dx: Math.sign(p.x) * 16, dy: Math.sign(p.y) * 16, w: 30, h: 20 }));
    const buttons: Rect = { x: w - 60, y: 0, w: 60, h: 130 };
    const v = fitView(shape, labels, [buttons], w, h, DEFAULT_VIEW);
    assert.ok(v.zoom > 0);
    for (const l of labels) {
      const r = box(l, v, w, h);
      assert.ok(r.x >= 0 && r.y >= 0 && r.x + r.w <= w && r.y + r.h <= h, `ra ngoài khung ${w}×${h}: ${JSON.stringify(r)}`);
      assert.ok(!hits(r, buttons), `bị nút che ${w}×${h}: ${JSON.stringify(r)}`);
    }
  }
});

test('bài còn khóa: không hiện thể tích, diện tích nào, trừ đại lượng đề đã cho', () => {
  const r = buildSolid({ k: 'pyramid', base: { k: 'square', a: 1 }, h: 1, foot: 'A' });
  assert.ok(r.ok);
  const solid = { ...r.solid, unit: { symbol: 'a', value: 1 } };
  const s = initialState(solid, 'locked');
  assert.deepEqual(quantities(solid, s.base.conceal, 'locked'), []);
  assert.deepEqual(quantities(solid, s.base.conceal, 'locked', ['SA = a', 'V = a³']), [{ key: 'volume', label: 'Thể tích', text: 'a³' }]);
  assert.deepEqual(quantities(solid, s.base.conceal, 'locked', ['Sxq = 3a²']).map((q) => [q.key, q.text]), [['lateral', '3a²']]);
  assert.equal(quantities(solid, s.base.conceal, 'open').length, 4);
});

test('thanh dưới cao thêm (câu báo, nhãn số đo) thì không căn lại; xoay máy, mở bảng, thanh dưới lấn nhiều thì căn', () => {
  const at = { w: 582, h: 407, foot: 60 };
  for (const d of [15, 23, 30, 45]) assert.equal(needsRefit(at, { w: 582, h: 407 - d, foot: 60 + d }), false, `${d}`);
  assert.equal(needsRefit(at, { w: 582, h: 377, foot: 60 }), true, 'mở bảng');
  assert.equal(needsRefit(at, { w: 582, h: 347, foot: 120 }), true, 'bảng mặt cắt');
  assert.equal(needsRefit(at, { w: 300, h: 407, foot: 60 }), true, 'xoay máy');
});
