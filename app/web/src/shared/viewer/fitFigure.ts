/** Đổi một `FigureState` thành đầu vào của `fitView`: điểm bao của hình và khung chữ của nhãn đỉnh, ở zoom 1. */
import { fitView, type FitLabel, type Rect, type ViewState } from './camera.ts';
import type { FigureState } from './model.ts';
import { buildRender, type P2 } from './render.ts';

export function fitFigure(fig: FigureState, view: ViewState, w: number, h: number, obstacles: readonly Rect[]): ViewState {
  const rm = buildRender(fig, { ...view, zoom: 1, panX: 0, panY: 0 }, w, h);
  const rel = (p: P2) => ({ x: p.x - w / 2, y: p.y - h / 2 });
  const balls = rm.surfaces.flatMap((s) => (s.ball ? [s.ball] : []));
  const shape = [
    ...rm.points,
    ...rm.surfaces.flatMap((s) => s.body),
    ...rm.circles.flatMap((c) => c.pts),
    ...balls.flatMap((b) => [{ x: b.x - b.r, y: b.y - b.r }, { x: b.x + b.r, y: b.y + b.r }]),
  ].map(rel);
  // nhãn đặt cách điểm 22px (đủ thoát vòng tròn kéo), hướng ra ngoài tâm hình (như lớp vẽ)
  const c = rm.proj.project(fig.base.center);
  const labels = rm.points.map((p): FitLabel => {
    const l = Math.hypot(p.x - c.x, p.y - c.y) || 1;
    return { at: rel(p), dx: ((p.x - c.x) / l) * 22, dy: ((p.y - c.y) / l) * 22, w: 12 * p.name.length + 6, h: 22 };
  });
  return fitView(shape, labels, obstacles, w, h, view);
}

/**
 * Thả tay sau khi kéo đỉnh: còn đỉnh nào ngoài khung (hoặc sát mép, không chạm được) thì căn lại, không thì giữ nguyên
 * khung nhìn của em. Đang kéo thì không gọi.
 */
export function keepInside(fig: FigureState, view: ViewState, w: number, h: number, obstacles: readonly Rect[]): ViewState {
  const out = buildRender(fig, view, w, h).points.some((p) => p.x < EDGE || p.y < EDGE || p.x > w - EDGE || p.y > h - EDGE);
  return out ? fitFigure(fig, view, w, h, obstacles) : view;
}
const EDGE = 12;
