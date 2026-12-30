/** Điểm chạy: chỗ đang đứng trên đường của nó và dời bằng thanh "Vị trí" (cùng phép đổi `u` như kéo ở `drag.ts`). */
import { setDef, type Id } from './doc.ts';
import { withDoc, type FigureState } from './model.ts';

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
