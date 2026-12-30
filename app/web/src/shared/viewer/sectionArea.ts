/**
 * Tên loại và diện tích đúng của thiết diện mặt cong, kể cả khi mặt cắt bị đáy chặn (H4-05). Thuần: không DOM.
 * `sectionOf` của `quadric.ts` cho loại và đường viền; diện tích của nón, trụ tính lại bằng tích phân ở đây vì viền
 * là đa giác 96 điểm.
 */
import { dot, type Plane } from './geometry.ts';
import { frameOf, sectionOf, turn, type Section } from './quadric.ts';
import type { Surface } from './solids.ts';
import { got, no, type OnSurface } from './surfaceWhy.ts';

export type SectionKind = 'circle' | 'ellipse' | 'parabola' | 'hyperbola' | 'rectangle' | 'triangle' | 'trapezoid';

export interface SectionInfo {
  kind: SectionKind;
  /** Tên cho học sinh; bị đáy chặn thì thêm "một phần". */
  name: string;
  area: number;
  /** Mặt cắt đi qua đáy: viền có đoạn thẳng trên đáy. */
  truncated: boolean;
  /** Viền để vẽ. */
  points: Extract<Section, { points: unknown }>['points'];
}

const NAMES: Record<SectionKind, string> = {
  circle: 'hình tròn',
  ellipse: 'elip',
  parabola: 'parabol',
  hyperbola: 'hypebol',
  rectangle: 'hình chữ nhật',
  triangle: 'tam giác',
  trapezoid: 'hình thang',
};

/** Nút và trọng số Gauss–Legendre 64 điểm trên [-1, 1]. */
export const GAUSS: ReadonlyArray<readonly [number, number]> = Array.from({ length: 64 }, (_, i) => {
  const n = 64;
  let x = Math.cos((Math.PI * (i + 0.75)) / (n + 0.5));
  let slope = 0;
  for (let k = 0; k < 8; k++) {
    let [a, b] = [1, 0];
    for (let j = 1; j <= n; j++) [a, b] = [((2 * j - 1) * x * a - (j - 1) * b) / j, a];
    slope = (n * (x * a - b)) / (x * x - 1);
    x -= a / slope;
  }
  return [x, 2 / ((1 - x * x) * slope * slope)] as const;
});

/**
 * Diện tích thiết diện của nón, trụ. Trong mặt cắt lấy trục toạ độ t theo phương dốc nhất và k nằm ngang: độ cao z và
 * khoảng cách c tới trục theo phương ngang của pháp tuyến đều bậc nhất theo t, nên bề rộng là 2√((ρ − c)(ρ + c)) và
 * miền của t là giao của bốn bất phương trình bậc nhất. Không chia cho độ dốc nên mặt ngang hay đứng đều chung một lối.
 */
function lateralSectionArea(s: Surface, plane: Plane): number {
  const f = frameOf(s);
  const n = turn(f, plane.n);
  const d = plane.d - dot(plane.n, s.center);
  const flat = Math.hypot(n[0], n[1]);
  const [c0, z0] = [d * flat, d * n[2]];
  const taper = f.kind === 'cone' ? f.radius / f.full : 0;
  const z = (t: number) => z0 + flat * t;
  const c = (t: number) => c0 - n[2] * t;
  const rho = (t: number) => f.radius - taper * z(t);
  const tol = 1e-12 * Math.max(f.radius, f.height);
  let [lo, hi] = [-Infinity, Infinity];
  // mỗi điều kiện α + β·t ≥ 0
  for (const [alpha, beta] of [
    [z0, flat],
    [f.height - z0, -flat],
    [f.radius - taper * z0 - c0, -taper * flat + n[2]],
    [f.radius - taper * z0 + c0, -taper * flat - n[2]],
  ] as const) {
    if (Math.abs(beta) <= 1e-12) {
      if (alpha < -tol) return 0;
    } else if (beta > 0) lo = Math.max(lo, -alpha / beta);
    else hi = Math.min(hi, -alpha / beta);
  }
  if (!(hi > lo)) return 0;
  const [mid, half] = [(lo + hi) / 2, (hi - lo) / 2];
  let sum = 0;
  // t = giữa − nửa·cos θ: hết điểm kì dị của căn ở hai đầu
  for (const [x, weight] of GAUSS) {
    const angle = (Math.PI / 2) * (x + 1);
    const t = mid - half * Math.cos(angle);
    const chord = 2 * Math.sqrt(Math.max(0, rho(t) - c(t)) * Math.max(0, rho(t) + c(t)));
    sum += weight * chord * half * Math.sin(angle);
  }
  return (sum * Math.PI) / 2;
}

export function sectionInfo(plane: Plane, s: Surface): OnSurface<SectionInfo> {
  const cut = sectionOf(plane, s);
  if (cut.kind === 'none') return no('no-section');
  if (cut.kind === 'tangent') return no(cut.points.length > 1 ? 'touch-line' : 'one-point');
  // đa giác của nón là mặt qua đỉnh (tam giác; nón cụt thì hình thang), của trụ là mặt song song trục (chữ nhật)
  const polygon: SectionKind = s.kind !== 'cone' ? 'rectangle' : s.topRadius === undefined ? 'triangle' : 'trapezoid';
  const kind: SectionKind = cut.kind === 'polygon' ? polygon : cut.kind;
  const { truncated } = cut;
  const area = s.kind === 'sphere' ? cut.area : lateralSectionArea(s, plane);
  return got({ kind, name: truncated && kind === 'ellipse' ? `một phần ${NAMES[kind]}` : NAMES[kind], area, truncated, points: cut.points });
}
