/**
 * Thể tích, diện tích của khối và cách ghi theo dạng căn (TECH-HINH-3D mục 5.2). Thuần: không DOM, không React.
 * Đa diện: tính từ đỉnh và mặt. Mặt cong: công thức đóng. Luật ẩn đáp số không nằm ở đây (H1-08).
 */
import { formatDecimal, type LengthUnit } from './format.ts';
import { cross, dist, dot, polygonArea, sub, type Vec3 } from './geometry.ts';
import type { Surface } from './solids.ts';
import type { ViewerSolid } from './types.ts';

/** null: khối không có đại lượng đó (cầu không có đáy) hoặc không tính được (mặt không khép kín). */
export interface Measures {
  volume: number | null;
  baseArea: number | null;
  lateralArea: number | null;
  totalArea: number | null;
}
/** `solid`: đa diện (hoặc mặt cong nếu hình không có mặt phẳng); `surface`: mặt cong thứ n. */
export type BodyRef = 'solid' | { surface: number };

/**
 * Đổi chiều đi vòng cho các mặt khớp nhau: hai mặt chung cạnh đi cạnh đó ngược chiều. Không phụ thuộc thứ tự đỉnh
 * máy chủ gửi, đúng cả khối lõm. Mặt không khép kín thành một khối: null.
 */
function oriented(faces: readonly string[][]): string[][] | null {
  const edges = new Map<string, Array<{ face: number; from: string }>>();
  faces.forEach((f, i) =>
    f.forEach((u, j) => {
      const v = f[(j + 1) % f.length]!;
      const key = u < v ? `${u}|${v}` : `${v}|${u}`;
      edges.set(key, [...(edges.get(key) ?? []), { face: i, from: u }]);
    }),
  );
  if ([...edges.values()].some((e) => e.length !== 2)) return null;
  const flip: Array<boolean | undefined> = [false];
  const queue = [0];
  while (queue.length) {
    const i = queue.pop()!;
    for (const [a, b] of edges.values()) {
      const [me, other] = a!.face === i ? [a!, b!] : [b!, a!];
      if (me.face !== i || flip[other.face] !== undefined) continue;
      flip[other.face] = me.from === other.from ? !flip[i] : flip[i];
      queue.push(other.face);
    }
  }
  if (faces.some((_, i) => flip[i] === undefined)) return null;
  return faces.map((f, i) => (flip[i] ? [...f].reverse() : f));
}

/** Đáy: lăng trụ, hộp là hai mặt toàn đỉnh cùng có hoặc cùng không có dấu phẩy trên; chóp là mặt không chứa S. */
function baseFaces(faces: readonly string[][]): number[] {
  const primed = faces.flatMap((f, i) => (f.every((n) => n.endsWith('′')) ? [i] : []));
  if (primed.length === 1) {
    const top = new Set(faces[primed[0]!]!);
    const bottom = faces.findIndex((f) => f.length === top.size && f.every((n) => top.has(`${n}′`)));
    return bottom < 0 ? [] : [bottom, primed[0]!];
  }
  const noApex = faces.flatMap((f, i) => (f.includes('S') ? [] : [i]));
  return noApex.length === 1 && noApex.length < faces.length ? noApex : [];
}

function polyhedron(solid: ViewerSolid): Measures {
  const pos = new Map(solid.points.map((p) => [p.name, p.pos]));
  const at = (f: readonly string[]) => f.map((n) => pos.get(n)!);
  const areas = solid.faces.map((f) => polygonArea(at(f)));
  const total = areas.reduce((s, a) => s + a, 0);
  const bases = baseFaces(solid.faces);
  const closed = oriented(solid.faces);
  let volume: number | null = null;
  if (closed) {
    const o = pos.get(closed[0]![0]!)!;
    let six = 0;
    for (const f of closed) {
      const [a, ...rest] = at(f).map((p) => sub(p, o)) as [Vec3, ...Vec3[]];
      for (let i = 0; i + 1 < rest.length; i++) six += dot(a, cross(rest[i]!, rest[i + 1]!));
    }
    volume = Math.abs(six) / 6;
  }
  return {
    volume,
    baseArea: bases.length ? areas[bases[0]!]! : null,
    lateralArea: bases.length && closed ? total - bases.reduce((s, i) => s + areas[i]!, 0) : null,
    totalArea: closed ? total : null,
  };
}

function curved({ kind, center, radius: r, apex, height, topRadius }: Surface): Measures {
  const base = Math.PI * r * r;
  if (kind === 'sphere') {
    return { volume: (4 / 3) * base * r, baseArea: null, lateralArea: null, totalArea: 4 * base };
  }
  // cảnh máy chủ gửi nón kèm đỉnh, không kèm chiều cao
  const h = height ?? dist(center, apex!);
  if (topRadius !== undefined) {
    const top = Math.PI * topRadius * topRadius;
    const lateral = Math.PI * (r + topRadius) * Math.hypot(r - topRadius, h);
    // baseArea là đáy lớn
    return { volume: (h * (base + Math.sqrt(base * top) + top)) / 3, baseArea: base, lateralArea: lateral, totalArea: lateral + base + top };
  }
  if (kind === 'cone') {
    const lateral = Math.PI * r * Math.hypot(r, h);
    return { volume: (base * h) / 3, baseArea: base, lateralArea: lateral, totalArea: lateral + base };
  }
  const lateral = 2 * Math.PI * r * h;
  return { volume: base * h, baseArea: base, lateralArea: lateral, totalArea: lateral + 2 * base };
}

export function measureBody(solid: ViewerSolid & { surfaces?: readonly Surface[] }, body: BodyRef = 'solid'): Measures | null {
  if (body === 'solid' && solid.faces.length) return polyhedron(solid);
  const surface = solid.surfaces?.[body === 'solid' ? 0 : body.surface];
  return surface ? curved(surface) : null;
}

// ------------------------------------------------------------------ cách ghi
/**
 * x = k√m/q. Chỉ nhận khi (x·q)² cách số nguyên không quá 1e-11 lần (và không quá 1e-6): sai số làm tròn của phép
 * tính thì qua, số chỉ tình cờ gần thì không. m ≤ 1000, q ≤ 12: lớn hơn không còn là dạng gọn.
 */
function exact(x: number, most = 12): { k: number; m: number; q: number } | null {
  for (let q = 1; q <= most; q++) {
    const square = (x * q) ** 2;
    const n = Math.round(square);
    if (n < 1 || n > 1e8 || Math.abs(square - n) > Math.min(1e-11 * n, 1e-6)) continue;
    let k = 1;
    let m = n;
    for (let f = 2; f * f <= m; f++) {
      while (m % (f * f) === 0) {
        m /= f * f;
        k *= f;
      }
    }
    if (m > 1000) continue;
    let [a, b] = [k, q];
    while (b) [a, b] = [b, a % b];
    return { k: k / a, m, q: q / a };
  }
  return null;
}

/**
 * Diện tích (`dim` 2) hoặc thể tích (`dim` 3): `a³/3`, `24√3 cm³`, `15π cm²`, `√3πa³/2`; không gọn thì hai chữ số
 * thập phân. Độ dài và góc vẫn dùng `format.ts`.
 */
export function formatMeasure(value: number, dim: 2 | 3, unit?: LengthUnit | null, unitSuffix = ''): string {
  if (Math.abs(value) < 1e-9) return '0';
  const power = dim === 2 ? '²' : '³';
  const symbol = unit ? `${unit.symbol}${power}` : '';
  const tail = !unit && unitSuffix ? ` ${unitSuffix}${power}` : '';
  const x = unit ? value / unit.value ** dim : value;
  const plain = exact(x);
  const s = plain ?? exact(x / Math.PI);
  const pi = plain ? '' : 'π';
  // không có tham số, phân số viết gọn được bằng thập phân (5/2) thì ghi thập phân
  if (!s || (!unit && !pi && s.m === 1 && [1, 2, 4, 5, 10].includes(s.q))) return `${formatDecimal(x)}${symbol}${tail}`;
  const coef = s.k === 1 ? '' : String(s.k);
  const root = s.m === 1 ? '' : `√${s.m}`;
  const body = (pi ? `${coef}${root}${pi}${symbol}` : `${coef}${symbol}${root}`) || '1';
  return `${body}${s.q === 1 ? '' : `/${s.q}`}${tail}`;
}

/**
 * Diện tích thiết diện. Hình tròn, elip trọn (`round`): luôn có π (`4π`, `9π/16`; không gọn: `≈ 0,44π`), số không đổi
 * kiểu khi kéo. Hình khác: gọn thì như `formatMeasure`, không thì `≈ 1,23`.
 */
export function formatSection(value: number, round: boolean, unit?: LengthUnit | null, unitSuffix = ''): string {
  if (Math.abs(value) < 1e-9) return '0';
  const x = unit ? value / unit.value ** 2 : value;
  const symbol = unit ? `${unit.symbol}²` : '';
  const tail = !unit && unitSuffix ? ` ${unitSuffix}²` : '';
  if (!round) return exact(x) ? formatMeasure(value, 2, unit, unitSuffix) : `≈ ${formatDecimal(x)}${symbol}${tail}`;
  const s = exact(x / Math.PI, 100);
  if (!s) return `≈ ${formatDecimal(x / Math.PI)}π${symbol}${tail}`;
  const coef = s.k === 1 ? '' : String(s.k);
  const root = s.m === 1 ? '' : `√${s.m}`;
  return `${coef}${root}π${symbol}${s.q === 1 ? '' : `/${s.q}`}${tail}`;
}

/** Chữ diện tích cạnh tên thiết diện: số gần đúng đã mang "≈" thì không thêm "=". */
export const areaLabel = (text: string): string => (text.startsWith('≈') ? `S ${text}` : `S = ${text}`);
