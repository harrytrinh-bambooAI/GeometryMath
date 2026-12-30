/**
 * Điểm trên mặt nón, trụ, cầu và kéo nó trượt trên mặt (H4-01). Thuần: không DOM.
 *
 * Tham số `uv`: u là phương vị quanh trục, tính bằng vòng (0…1). v đi dọc kinh tuyến từ đáy lên, liên tục qua vành:
 * nón 0 tâm đáy → 1 vành → 2 đỉnh; trụ và nón cụt 0 tâm đáy dưới → 1 vành → 2 vành trên → 3 tâm đáy trên; cầu 0 cực dưới → 1 cực trên.
 * Đổi kích thước khối thì điểm giữ nguyên tỉ lệ.
 */
import { add, dist, dot, scale, sub, unit, type Vec3 } from './geometry.ts';
import { frameOf, hitSurface, radiusAt, toLocal, toWorld, type Frame } from './quadric.ts';
import type { Surface } from './solids.ts';

export type UV = readonly [number, number];
export type SurfacePart = 'lateral' | 'base' | 'top' | 'rim' | 'apex';

/** Nón nhọn: kinh tuyến kết thúc ở đỉnh; trụ và nón cụt còn đáy trên. */
const pointed = (s: Surface): boolean => s.kind === 'cone' && s.topRadius === undefined;
export const vMax = (s: Surface): number => (s.kind === 'sphere' ? 1 : pointed(s) ? 2 : 3);
/** Cỡ của khối, để đặt ngưỡng. */
export const sizeOf = (f: Frame): number => Math.max(f.radius, f.height);

/** Đường gấp khúc (ρ, z) mà v đi theo (nón, trụ). */
function meridian(f: Frame): Array<[number, number]> {
  const { radius: r, height: h } = f;
  if (f.kind === 'cone' && f.height === f.full) return [[0, 0], [r, 0], [0, h]];
  const top = radiusAt(f, h);
  return [[0, 0], [r, 0], [top, h], [0, h]];
}
const clampV = (s: Surface, v: number) => Math.min(vMax(s), Math.max(0, v));

export function pointOnSurface(s: Surface, [u, v]: UV): Vec3 {
  const f = frameOf(s);
  let rho: number;
  let z: number;
  if (f.kind === 'sphere') {
    const lat = Math.PI * (clampV(s, v) - 0.5);
    [rho, z] = [f.radius * Math.cos(lat), f.radius * Math.sin(lat)];
  } else {
    const line = meridian(f);
    const t = clampV(s, v);
    const i = Math.min(line.length - 2, Math.floor(t));
    const [a, b] = [line[i]!, line[i + 1]!];
    [rho, z] = [a[0] + (b[0] - a[0]) * (t - i), a[1] + (b[1] - a[1]) * (t - i)];
  }
  const angle = 2 * Math.PI * u;
  return toWorld(f, [rho * Math.cos(angle), rho * Math.sin(angle), z]);
}

export function partAt(s: Surface, [, v]: UV): SurfacePart {
  if (s.kind === 'sphere') return 'lateral';
  const t = clampV(s, v);
  const at = (k: number) => Math.abs(t - k) <= 1e-9;
  if (pointed(s)) return at(1) ? 'rim' : at(2) ? 'apex' : t < 1 ? 'base' : 'lateral';
  return at(1) || at(2) ? 'rim' : t < 1 ? 'base' : t > 2 ? 'top' : 'lateral';
}

/** Tham số của điểm trên mặt gần `p` nhất. Ở trên trục (cực, đỉnh, tâm đáy) u không có nghĩa và bằng 0. */
export function uvOf(s: Surface, p: Vec3): [number, number] {
  const f = frameOf(s);
  const [x, y, z] = toLocal(f, p);
  const rho = Math.hypot(x, y);
  const u = rho <= 1e-12 * sizeOf(f) ? 0 : (Math.atan2(y, x) / (2 * Math.PI) + 1) % 1;
  if (f.kind === 'sphere') return [u, Math.atan2(z, rho) / Math.PI + 0.5];
  const line = meridian(f);
  let best = 0;
  let gap = Infinity;
  for (let i = 0; i + 1 < line.length; i++) {
    const [ax, az] = line[i]!;
    const [dx, dz] = [line[i + 1]![0] - ax, line[i + 1]![1] - az];
    const t = Math.min(1, Math.max(0, ((rho - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz)));
    const d = Math.hypot(ax + t * dx - rho, az + t * dz - z);
    if (d < gap) [best, gap] = [i + t, d];
  }
  return [u, best];
}

/** Điểm của mặt gần đường `ray + t·e` nhất, khi đường đó không chạm khối. */
function nearestToRay(s: Surface, ray: Vec3, e: Vec3): Vec3 {
  const flat = (p: Vec3) => sub(p, scale(e, dot(p, e)));
  const from = flat(ray);
  if (s.kind === 'sphere') {
    const towards = sub(from, flat(s.center));
    return add(s.center, scale(unit(towards), s.radius));
  }
  // đường biên của nón, trụ nằm trên các đường sinh (kể cả hai đầu là vành)
  const along = (u: number): { point: Vec3; gap: number } => {
    const a = pointOnSurface(s, [u, 1]);
    const b = pointOnSurface(s, [u, 2]);
    const d = sub(flat(b), flat(a));
    const len = dot(d, d);
    const t = len === 0 ? 0 : Math.min(1, Math.max(0, dot(sub(from, flat(a)), d) / len));
    const point = add(a, scale(sub(b, a), t));
    return { point, gap: dist(flat(point), from) };
  };
  const N = 128;
  let best = 0;
  for (let i = 1; i < N; i++) if (along(i / N).gap < along(best / N).gap) best = i;
  // đáy trũng phẳng: so giá trị chỉ chính xác ~1e-8, nên chia đôi theo dấu của độ dốc
  let [lo, hi] = [(best - 1) / N, (best + 1) / N];
  for (let k = 0; k < 50; k++) {
    const m = (lo + hi) / 2;
    if (along(m + 1e-5).gap > along(m - 1e-5).gap) hi = m;
    else lo = m;
  }
  return along((lo + hi) / 2).point;
}

/**
 * Kéo điểm trên mặt: `ray` là điểm bất kì trên tia nhìn, `eye` hướng đơn vị về mắt, `prev` là vị trí trước đó.
 * Tia chạm khối ở hai chỗ thì lấy chỗ gần `prev` (đang kéo mặt sau thì ở lại mặt sau), chưa có `prev` thì lấy chỗ gần
 * mắt. Tia trượt ra ngoài thì điểm bám đường biên.
 */
export function dragOnSurface(s: Surface, ray: Vec3, eye: Vec3, prev?: Vec3): { uv: [number, number]; point: Vec3 } {
  const e = unit(eye);
  const front = hitSurface(ray, e, s);
  let point: Vec3;
  if (front) {
    const back = prev ? hitSurface(ray, scale(e, -1), s) : null;
    point = back && dist(back.point, prev!) < dist(front.point, prev!) ? back.point : front.point;
  } else point = nearestToRay(s, ray, e);
  const uv = uvOf(s, point);
  return { uv, point: pointOnSurface(s, uv) };
}
