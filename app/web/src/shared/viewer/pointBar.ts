/** Điểm chạy: chỗ đang đứng trên đường của nó và dời bằng thanh "Vị trí" (cùng phép đổi `u` như kéo ở `drag.ts`). */
import { setDef, type Id } from './doc.ts';
import { allPoints, withDoc, type FigureState, type Notice } from './model.ts';
import { dist } from './geometry.ts';

export interface FreePoint {
  step: Id;
  /** Tên đường đang hiện. */
  line: string;
  u: number;
}

export function freePoint(s: FigureState, name: string): FreePoint | null {
  const step = s.doc.steps.find((x) => x.id === s.ids.point.get(name));
  if (step?.def.t !== 'onLine' || step.def.src !== 'free') return null;
  const on = step.def.line;
  const line = [...s.ids.line].find(([, id]) => id === on)?.[0];
  return line === undefined ? null : { step: step.id, line, u: step.def.u };
}

export function slideTo(s: FigureState, id: Id, u: number): FigureState {
  const def = s.doc.steps.find((x) => x.id === id)?.def;
  return def?.t === 'onLine' ? withDoc(s, setDef(s.doc, id, { ...def, u: Math.min(1, Math.max(0, u)) })) : s;
}

/** Chỗ xa đầu mút nhất mà điểm chạy còn được đặt khi người dùng kéo nó trùng đỉnh. */
const NEAR_END = 0.04;

/**
 * Thả điểm chạy trùng một đỉnh: đưa nó vào lại trong đoạn và nói dùng thẳng đỉnh đó (không để hai điểm đè nhau; không
 * xoá điểm vì có thể đã có vật dựng từ nó). Không có điểm nào như vậy: null.
 */
export function keepOffVertex(s: FigureState): { state: FigureState; notice: Notice } | null {
  for (const step of s.doc.steps) {
    const def = step.def;
    if (def.t !== 'onLine' || def.src !== 'free' || (def.u > 1e-6 && def.u < 1 - 1e-6)) continue;
    const name = [...s.ids.point].find(([, id]) => id === step.id)?.[0];
    const at = allPoints(s).find((p) => p.name === name);
    if (!name || !at) continue;
    const vertex = allPoints(s).find((p) => p.name !== name && dist(p.pos, at.pos) <= 0.01 * Math.max(1, s.base.radius));
    const next = slideTo(s, step.id, def.u < 0.5 ? NEAR_END : 1 - NEAR_END);
    const where = vertex?.name ?? 'đầu đoạn';
    return { state: next, notice: { kind: 'toast', code: '26', text: `Điểm này đã có trên hình, đó là ${where}: em dùng ${where}, ${name} được đặt cạnh đó.` } };
  }
  return null;
}
