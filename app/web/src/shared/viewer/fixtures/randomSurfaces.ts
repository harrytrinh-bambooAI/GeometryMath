/** Mặt cong ngẫu nhiên đặt nghiêng bất kì, dựng trên "thế giới" của `randomShapes.ts`. */
import { add, scale, type Vec3 } from '../geometry.ts';
import type { Surface } from '../solids.ts';
import type { World } from './randomShapes.ts';

export const KINDS = ['cone', 'cylinder', 'sphere'] as const;

export function randomSurface(w: World, kind: Surface['kind']): Surface & { h: number; axisDir: Vec3 } {
  const r = w.dir();
  const radius = w.s * (0.3 + Math.abs(r[0]));
  const h = w.s * (0.4 + Math.abs(r[1]));
  const center = w.point();
  const axisDir = w.dir();
  const base = { center, radius, h, axisDir };
  if (kind === 'sphere') return { ...base, kind };
  if (kind === 'cylinder') return { ...base, kind, axis: axisDir, height: h };
  const apex = add(center, scale(axisDir, h));
  return { ...base, kind, axis: axisDir, apex };
}
