/**
 * Góc nhìn lúc mở của công cụ đợt 1: giữ góc quen (30°, 20°) nếu hình đọc được; nếu có hai đỉnh chồng nhau, đỉnh đè
 * lên cạnh hay cạnh khuất chạy qua giữa một mặt đang thấy thì lấy góc gần nhất không còn chồng. Thuần, không DOM.
 */
import { DEFAULT_VIEW, eyeDir, rightDir, upDir, type ViewState } from './camera.ts';
import { dot, sub, type Vec3 } from './geometry.ts';
import { allLines, type FigureState } from './model.ts';
import { nearestOnSegment } from './render.ts';
import { isHidden, occludersOf } from './visibility.ts';

/** Khoảng cách tối thiểu trên màn, theo phần bán kính bao của hình: đỉnh-đỉnh, đỉnh-cạnh, giữa mặt-cạnh khuất. */
const NEED = { vv: 0.14, ve: 0.085, fe: 0.05 };

/** Độ thoáng của một góc nhìn, 1 là đạt cả ba. */
function score(fig: FigureState, view: ViewState): number {
  const { base } = fig;
  const [x, y, eye] = [rightDir(view), upDir(view), eyeDir(view)];
  const flat = (p: Vec3) => ({ x: dot(sub(p, base.center), x) / base.radius, y: dot(sub(p, base.center), y) / base.radius });
  const points = base.points.map((p) => ({ name: p.name, ...flat(p.pos) }));
  const occ = occludersOf(base.faces.map((f) => f.poly));
  const edges = allLines(fig)
    .filter((l) => l.kind === 'edge')
    .map((l) => ({ ends: l.ends, a: flat(l.a), b: flat(l.b), mid: [0, 1, 2].map((i) => (l.a[i]! + l.b[i]!) / 2) as unknown as Vec3 }));
  let worst = 1;
  for (const [i, p] of points.entries()) {
    for (const q of points.slice(i + 1)) worst = Math.min(worst, Math.hypot(p.x - q.x, p.y - q.y) / NEED.vv);
    for (const e of edges) if (!e.ends.includes(p.name)) worst = Math.min(worst, nearestOnSegment(e.a, e.b, p.x, p.y).d / NEED.ve);
  }
  const hidden = edges.filter((e) => isHidden(e.mid, eye, occ, base.radius));
  for (const f of base.faces) {
    const c = [0, 1, 2].map((i) => f.poly.reduce((s, p) => s + p[i]!, 0) / f.poly.length) as unknown as Vec3;
    if (isHidden(c, eye, occ, base.radius)) continue;
    const at = flat(c);
    for (const e of hidden) worst = Math.min(worst, nearestOnSegment(e.a, e.b, at.x, at.y).d / NEED.fe);
  }
  return worst;
}

/** Các góc quanh góc quen, gần trước; ngẩng lên được ưu tiên hơn cúi xuống. */
const AROUND = Array.from({ length: 31 }, (_, i) => (i - 15) * 4)
  .flatMap((dy) => [0, 3, 6, 9, 12, 15, 18, -3, -6, -9].map((dp) => ({ dy, dp })))
  .sort((a, b) => Math.hypot(a.dy, a.dp * 1.5) - Math.hypot(b.dy, b.dp * 1.5));

export function homeView(fig: FigureState): ViewState {
  if (!fig.base.faces.length) return DEFAULT_VIEW;
  let best = { view: DEFAULT_VIEW, score: -1 };
  for (const { dy, dp } of AROUND) {
    const view = { ...DEFAULT_VIEW, yaw: DEFAULT_VIEW.yaw + dy, pitch: DEFAULT_VIEW.pitch + dp };
    const s = score(fig, view);
    if (s >= 1) return view;
    if (s > best.score) best = { view, score: s };
  }
  return best.view;
}
