/**
 * Hình ngẫu nhiên có hạt giống cố định cho test tính chất (H2-01…03). Mỗi "thế giới" có cỡ `s` từ 0,01 đến 1000 và gốc
 * lệch khỏi 0, nên sai số luôn so theo cỡ hình. Hình quá dẹt bị loại: ở đó chính bài toán đã mất ổn định.
 */
import { add, cross, norm, scale, sub, unit, type Vec3 } from '../geometry.ts';

export const RUNS = 300;

export interface World {
  s: number;
  point(): Vec3;
  dir(): Vec3;
  triangle(): [Vec3, Vec3, Vec3];
  line(): { a: Vec3; b: Vec3 };
  plane(): { n: Vec3; d: number };
  /** `x` bằng 0 trong sai số 1e-9 theo tỉ lệ hình; `power` là bậc của đại lượng (2: tích vô hướng hai đoạn). */
  zero(x: number, what: string, power?: number): void;
  near(p: Vec3, q: Vec3, what: string): void;
}

export function worlds(seed: number, body: (w: World, i: number) => void, runs = RUNS) {
  let state = seed >>> 0;
  const rnd = () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 2 ** 32;
  };
  for (let i = 0; i < runs; i++) {
    const s = 10 ** (rnd() * 5 - 2);
    const origin: Vec3 = [(rnd() - 0.5) * 4 * s, (rnd() - 0.5) * 4 * s, (rnd() - 0.5) * 4 * s];
    const cube = (): Vec3 => [rnd() * 2 - 1, rnd() * 2 - 1, rnd() * 2 - 1];
    const point = (): Vec3 => add(origin, scale(cube(), s));
    const dir = (): Vec3 => {
      for (;;) {
        const v = cube();
        if (norm(v) > 0.2 && norm(v) <= 1) return unit(v);
      }
    };
    const zero = (x: number, what: string, power = 1) => {
      // viết `!(… <= …)` để NaN cũng bị bắt
      if (!(Math.abs(x) <= 1e-9 * s ** power)) throw new Error(`${what}: ${x} (cỡ ${s}, hình thứ ${i}, hạt ${seed})`);
    };
    body(
      {
        s,
        point,
        dir,
        triangle: () => {
          for (;;) {
            const [a, b, c] = [point(), point(), point()];
            const u = sub(b, a);
            const v = sub(c, a);
            const w = sub(c, b);
            const area = norm(cross(u, v));
            // góc nào cũng không dưới ~11°
            const worst = Math.min(area / (norm(u) * norm(v)), area / (norm(u) * norm(w)), area / (norm(v) * norm(w)));
            if (worst > 0.2 && Math.min(norm(u), norm(v), norm(w)) > 0.2 * s) return [a, b, c];
          }
        },
        line: () => {
          const a = point();
          return { a, b: add(a, scale(dir(), s * (0.3 + rnd()))) };
        },
        plane: () => {
          const n = dir();
          const p = point();
          return { n, d: n[0] * p[0] + n[1] * p[1] + n[2] * p[2] };
        },
        zero,
        near: (p, q, what) => zero(norm(sub(p, q)), what),
      },
      i,
    );
  }
}
