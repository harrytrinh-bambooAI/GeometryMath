/** Chỗ đặt nhãn điểm (thuần): mặc định hướng ra ngoài tâm hình; chạm nhãn hoặc chấm khác thì xoay quanh điểm. */
export interface Offset {
  dx: number;
  dy: number;
}

const TURNS = [0, 45, -45, 90, -90, 135, -135, 180];

export function labelOffsets(points: ReadonlyArray<{ name: string; x: number; y: number }>, center: { x: number; y: number }): Offset[] {
  const boxes: Array<{ x: number; y: number; w: number; h: number }> = [];
  return points.map((p, i) => {
    const out = Math.atan2(p.y - center.y, p.x - center.x);
    const w = 10 * p.name.length + 4;
    const tries = [16, 24].flatMap((r) =>
      TURNS.map((turn) => {
        const a = out + (turn * Math.PI) / 180;
        const offset = { dx: Math.cos(a) * r, dy: Math.sin(a) * r };
        return { offset, box: { x: p.x + offset.dx - w / 2, y: p.y + offset.dy - 9, w, h: 18 } };
      }),
    );
    const free = tries.find(
      ({ box: a }) =>
        boxes.every((b) => a.x >= b.x + b.w || b.x >= a.x + a.w || a.y >= b.y + b.h || b.y >= a.y + a.h) &&
        points.every((q, k) => k === i || q.x < a.x - 4 || q.x > a.x + a.w + 4 || q.y < a.y - 4 || q.y > a.y + a.h + 4),
    );
    const best = free ?? tries[0]!;
    boxes.push(best.box);
    return best.offset;
  });
}
