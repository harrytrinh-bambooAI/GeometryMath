/** Chỗ đặt nhãn điểm (thuần): mặc định hướng ra ngoài tâm hình; chạm nhãn hoặc chấm khác thì xoay quanh điểm. */
export interface Offset {
  dx: number;
  dy: number;
}

const TURNS = [0, 45, -45, 90, -90, 135, -135, 180];

/** Vòng tròn của điểm kéo được (bán kính 11) cộng nét: chữ không được lấn vào. */
const RING = 13;

export function labelOffsets(
  points: ReadonlyArray<{ name: string; x: number; y: number }>,
  center: { x: number; y: number },
  /** Tên các điểm có vòng tròn kéo được. */
  rings: ReadonlySet<string> = new Set(),
): Offset[] {
  const boxes: Array<{ x: number; y: number; w: number; h: number }> = [];
  return points.map((p) => {
    const out = Math.atan2(p.y - center.y, p.x - center.x);
    const w = 10 * p.name.length + 4;
    const tries = [16, 22, 28].flatMap((r) =>
      TURNS.map((turn) => {
        const a = out + (turn * Math.PI) / 180;
        const offset = { dx: Math.cos(a) * r, dy: Math.sin(a) * r };
        return { offset, box: { x: p.x + offset.dx - w / 2, y: p.y + offset.dy - 9, w, h: 18 } };
      }),
    );
    // số nhãn bị đè, số điểm khác bị lấn, số vòng tròn (kể cả của chính nó) bị lấn
    const clashes = ({ box: a }: (typeof tries)[number]) =>
      boxes.filter((b) => !(a.x >= b.x + b.w || b.x >= a.x + a.w || a.y >= b.y + b.h || b.y >= a.y + a.h)).length +
      points.filter((q) =>
        rings.has(q.name)
          ? Math.hypot(Math.max(a.x - q.x, 0, q.x - a.x - a.w), Math.max(a.y + 2 - q.y, 0, q.y - a.y - a.h + 2)) < RING
          : q !== p && !(q.x < a.x - 4 || q.x > a.x + a.w + 4 || q.y < a.y - 4 || q.y > a.y + a.h + 4),
      ).length;
    const best = tries.find((t) => !clashes(t)) ?? tries.reduce((a, b) => (clashes(b) < clashes(a) ? b : a));
    boxes.push(best.box);
    return best.offset;
  });
}
