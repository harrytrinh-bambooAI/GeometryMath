/**
 * Luật ẩn đáp số khi lời giải còn khóa (TECH-HINH-3D mục 5.3; BR-GEO-155, 156; PO-56). Thuần: không DOM.
 * Mọi điều xét trên HÌNH CỦA ĐỀ; `model.ts` dựng các bản thử (điểm tự do ở vị trí khác, ở đầu mút) rồi hỏi `decide`.
 *  R1 cùng vật · R2 cùng giá trị hoặc cùng chữ, góc thêm góc phụ và góc bù ·
 *  R3 theo cách dựng, không theo vị trí: có MỘT vị trí có ý nghĩa của các điểm trượt cho ra R1 hoặc R2 thì ẩn suốt
 *  (đầu mút; điểm tự do thêm trung điểm, 1/3, 2/3, 1/4, 3/4 và chỗ số đo nhỏ nhất, lớn nhất) ·
 *  R4 cùng nhóm (V; Sxq với Stp; cầu: R, 2R, S, V) · R5 không xét được thì ẩn nếu cùng loại ·
 *  Đại lượng đề đã cho (thẻ dữ kiện) thì hiện, trừ khi chính nó là đại lượng đề hỏi.
 */
import { formatAngle, formatLength, type LengthUnit } from './format.ts';
import { centroid, cross, dist, dot, polygonNormal, scale, sub, unit as unitVec, type Vec3 } from './geometry.ts';
import { measureClass, measureValue, resolveMeasure, sameMeasure, valueTolerance, type GeoMeasure } from './measures.ts';
import type { Surface } from './solids.ts';
import type { HiddenRef } from './types.ts';

export type MeasureClass = 'length' | 'angle';
export interface Concealment {
  /** Không biết đề hỏi gì (mục không đọc được, trỏ tới điểm không có): ẩn mọi số. */
  all: boolean;
  geo: GeoMeasure[];
  values: Array<{ cls: MeasureClass; value: number }>;
  volume: boolean;
  /** Diện tích xung quanh và toàn phần. */
  area: boolean;
  radius: boolean;
}
export interface Sample {
  cls: MeasureClass;
  geo: GeoMeasure | null;
  value: number;
}

type Pos = (name: string) => Vec3 | undefined;

/** `O`, `O′` là tâm hai đáy của hộp, lăng trụ theo quy ước đề, kể cả khi hình không gửi hai điểm đó. */
function withCentres(pos: Pos, faces: readonly string[][]): Pos {
  return (name) => {
    const given = pos(name);
    if (given || (name !== 'O' && name !== 'O′')) return given;
    const primed = name === 'O′';
    const face = faces.find((f) => f.every((n) => n.endsWith('′') === primed && pos(n)));
    const paired = faces.some((f) => f.every((n) => n.endsWith('′')));
    return face && paired ? centroid(face.map((n) => pos(n)!)) : undefined;
  };
}

/** Nghiệm của hệ vuông bằng khử Gauss; hệ suy biến: null. */
function solve(m: number[][]): number[] | null {
  const n = m.length;
  for (let c = 0; c < n; c++) {
    let p = c;
    for (let r = c + 1; r < n; r++) if (Math.abs(m[r]![c]!) > Math.abs(m[p]![c]!)) p = r;
    if (Math.abs(m[p]![c]!) < 1e-9) return null;
    [m[c], m[p]] = [m[p]!, m[c]!];
    for (let r = 0; r < n; r++) {
      if (r === c) continue;
      const k = m[r]![c]! / m[c]![c]!;
      for (let j = c; j <= n; j++) m[r]![j]! -= k * m[c]![j]!;
    }
  }
  return m.map((row, i) => row[n]! / row[i]!);
}
/** Nghiệm chung của mọi phương trình (mỗi hàng: hệ số rồi vế phải), tìm từ một bộ bốn rồi kiểm các hàng còn lại. */
function common(rows: number[][], unknowns: number): number[] | null {
  const pick: number[][] = [];
  const independent = (row: number[]) => {
    // Gram–Schmidt trên phần hệ số: hàng mới phải thêm được một chiều
    let v = row.slice(0, unknowns);
    const basis: number[][] = [];
    for (const r of [...pick.map((x) => x.slice(0, unknowns)), v]) {
      v = r.slice();
      for (const b of basis) {
        const k = v.reduce((s, x, i) => s + x * b[i]!, 0);
        v = v.map((x, i) => x - k * b[i]!);
      }
      const len = Math.hypot(...v);
      if (len < 1e-7) return false;
      basis.push(v.map((x) => x / len));
    }
    return true;
  };
  for (const row of rows) if (pick.length < unknowns && independent(row)) pick.push(row);
  if (pick.length < unknowns) return null;
  const x = solve(pick.map((r) => [...r]));
  const fits = (r: number[]) => Math.abs(r.slice(0, unknowns).reduce((s, a, i) => s + a * x![i]!, 0) - r[unknowns]!) < 1e-7;
  return x && rows.every(fits) ? x : null;
}

/**
 * Bán kính mặt cong, mặt cầu ngoại tiếp và nội tiếp của hình: mọi cách "dựng tâm rồi đo" đều ra một trong số này.
 * Mặt cong và cầu ngoại tiếp kèm đường kính (đo thẳng được, chia đôi là ra); cầu nội tiếp không kèm, vì đường kính
 * của nó thường là một cạnh đã cho.
 */
function radii(pos: Pos, faces: readonly string[][], surfaces: readonly Surface[]): number[] {
  const out = surfaces.flatMap((s) => [s.radius, 2 * s.radius]);
  const names = [...new Set(faces.flat())];
  const pts = names.map(pos).filter((p): p is Vec3 => !!p);
  if (pts.length < 4) return out;
  const o = pts[0]!;
  const circum = common(
    pts.slice(1).map((p) => [...scale(sub(p, o), 2), dot(p, p) - dot(o, o)]),
    3,
  );
  if (circum) {
    const r = dist(circum as unknown as Vec3, o);
    out.push(r, 2 * r);
  }
  const mid = centroid(pts);
  const inside = common(
    faces.map((f) => {
      const q = f.map((n) => pos(n)!);
      let n = unitVec(polygonNormal(q));
      if (dot(n, sub(q[0]!, mid)) < 0) n = scale(n, -1);
      return [...n, 1, dot(n, q[0]!)];
    }),
    4,
  );
  if (inside && inside[3]! > 0) out.push(inside[3]!);
  return out;
}

/** Góc giữa đường thẳng và mặt phẳng (độ). */
function linePlaneAngle(pos: Pos, line: [string, string], plane: string[]): number | null {
  const [a, b] = line.map(pos);
  const q = plane.map(pos);
  if (!a || !b || q.some((p) => !p)) return null;
  const n = unitVec(cross(sub(q[1]!, q[0]!), sub(q[2]!, q[0]!)));
  return (Math.asin(Math.min(1, Math.abs(dot(unitVec(sub(b, a)), n)))) * 180) / Math.PI;
}

export function concealmentOf(refs: readonly HiddenRef[], pos: Pos, faces: readonly string[][], surfaces: readonly Surface[] = []): Concealment {
  const out: Concealment = { all: false, geo: [], values: [], volume: false, area: false, radius: false };
  const at = withCentres(pos, faces);
  const value = (cls: MeasureClass, v: number) => {
    if (!Number.isFinite(v)) return;
    const all = cls === 'angle' ? [v, 180 - v, 90 - v].filter((x) => x >= 0) : [v];
    for (const x of all) out.values.push({ cls, value: x });
  };
  for (const ref of refs) {
    switch (ref.kind) {
      case 'unknown':
        out.all = true;
        break;
      case 'vol':
        out.volume = true;
        break;
      case 'area':
        out.area = true;
        break;
      case 'rad':
        out.radius = true;
        for (const r of radii(at, faces, surfaces)) value('length', r);
        break;
      case 'alp': {
        const v = linePlaneAngle(at, ref.line, ref.plane);
        if (v === null) out.all = true;
        else value('angle', v);
        break;
      }
      default: {
        const g = resolveMeasure(ref, at);
        if (!g) out.all = true;
        else {
          out.geo.push(g);
          value(measureClass(g), measureValue(g));
        }
      }
    }
  }
  return out;
}

/** Đại lượng cả khối (công cụ thể tích, diện tích của thẻ sau) có bị ẩn không. */
export function concealsQuantity(c: Concealment, q: 'volume' | 'base' | 'lateral' | 'total' | 'radius'): boolean {
  if (c.all) return true;
  if (q === 'volume') return c.volume || c.radius;
  if (q === 'radius') return c.radius;
  if (q === 'total') return c.area || c.radius;
  return q === 'lateral' && c.area;
}

/** Có đại lượng độ dài hoặc góc nào cần giấu không (không thì khỏi dựng bản thử). */
export const concealsAnything = (c: Concealment): boolean => c.all || c.values.length > 0 || c.geo.length > 0;

const sameObject = (c: Concealment, s: Sample) => !!s.geo && c.geo.some((h) => sameMeasure(h, s.geo!));
function sameValue(c: Concealment, s: Sample, unit: LengthUnit | null | undefined): boolean {
  const text = (v: number) => (s.cls === 'angle' ? formatAngle(v) : formatLength(v, unit));
  return c.values.some((h) => h.cls === s.cls && (Math.abs(s.value - h.value) <= valueTolerance(h.value) || text(s.value) === text(h.value)));
}

/** Sát đầu mút: đúng đầu mút thì vật suy biến (đoạn dài 0, hai điểm trùng nhau). Phải lớn hơn dung sai trùng điểm 1e-6. */
const NUDGE = 1e-5;
const ENDS = [NUDGE, 1 - NUDGE];
const SPECIAL = [1 / 2, 1 / 3, 2 / 3, 1 / 4, 3 / 4];
/** Trần số tổ hợp: quá thì bớt vị trí giữa (chỉ còn trung điểm), rồi chỉ còn đầu mút. */
const MAX_GRID = 1000;
/** Quá số điểm trượt này thì không xét hết tổ hợp được (R5: ẩn nếu cùng loại). */
const MAX_SLIDING = 8;
/** Dò cực trị chỉ với tối đa ba điểm tự do. */
const MAX_SEARCH = 3;

const product = (axes: readonly number[][]): number[][] =>
  axes.reduce<number[][]>((out, axis) => out.flatMap((u) => axis.map((v) => [...u, v])), [[]]);

/** Dò tiếp từ `u`: đi theo trục và đường chéo hai trục tới khi `score` hết giảm, rồi chia đôi bước. */
function descend(u: number[], score: (u: number[]) => number, dims: readonly number[]): number[] {
  const moves = dims.flatMap((i, k) => [
    [[i, 1]],
    [[i, -1]],
    ...dims.slice(k + 1).flatMap((j) => [[[i, 1], [j, 1]], [[i, 1], [j, -1]], [[i, -1], [j, 1]], [[i, -1], [j, -1]]]),
  ]);
  let best = u;
  let low = score(u);
  for (let h = 1 / 8; h > 5e-4; h /= 2) {
    // trần số bước cho mỗi cỡ: hàm trơn thì chỉ cần vài bước
    for (let n = 0, moved = true; moved && n < 16; n++) {
      moved = false;
      for (const move of moves) {
        const next = best.slice();
        for (const [i, sign] of move) next[i!] = Math.min(1 - NUDGE, Math.max(NUDGE, next[i!]! + sign! * h));
        const v = score(next);
        if (v < low - 1e-12) {
          best = next;
          low = v;
          moved = true;
          break;
        }
      }
    }
  }
  return best;
}

/**
 * Các vị trí cần xét của `count` điểm trượt (điểm chạy, điểm chia tỉ lệ; R3). `at(u)`: số đo khi điểm thứ i ở tham số `u[i]`. Bộ sinh chạy lười: trúng sớm thì phần sau không tính.
 * Chỗ cực trị chỉ đưa ra ĐIỂM CUỐI của phép dò, không đưa các vị trí đi qua.
 */
export function* meaningfulSamples(count: number, at: (u: number[]) => Sample | null): Generator<Sample | null> {
  if (count > MAX_SLIDING) return;
  const dims = Array.from({ length: count }, (_, i) => i);
  // đúng đầu mút (cùng vật) và sát đầu mút (suy biến)
  for (const d of [0, NUDGE]) {
    for (const u of product(dims.map(() => [d, 1 - d]))) yield at(u);
  }
  if (!count) return;
  const axesOf = (middle: number[]) => dims.map(() => [...ENDS, ...middle]);
  const size = (axes: number[][]) => axes.reduce((n, a) => n * a.length, 1);
  const axes = [SPECIAL, [0.5]].map(axesOf).find((a) => size(a) <= MAX_GRID);
  if (!axes) return;
  let low: { u: number[]; v: number } | null = null;
  let high: { u: number[]; v: number } | null = null;
  for (const u of product(axes)) {
    const s = at(u);
    yield s;
    if (!s) continue;
    if (!low || s.value < low.v) low = { u, v: s.value };
    if (!high || s.value > high.v) high = { u, v: s.value };
  }
  if (!low || !high || dims.length > MAX_SEARCH || high.v - low.v < 1e-9) return;
  for (const [start, sign] of [[low.u, 1], [high.u, -1]] as const) {
    yield at(descend(start, (u) => sign * (at(u)?.value ?? Infinity * sign), dims));
  }
}

/** Độ dài đề đã cho: thẻ dữ kiện dạng "SA = a√2", đo trên hình của đề. */
export function givenLengths(chips: readonly string[], pos: Pos): GeoMeasure[] {
  return chips.flatMap((text) => {
    const [, a, b] = /^\s*([A-Z][0-9]*′*)([A-Z][0-9]*′*)\s*=/.exec(text) ?? [];
    const g = a && b ? resolveMeasure({ kind: 'len', a, b }, pos) : null;
    return g ? [g] : [];
  });
}

/**
 * `samples`: số đo trên hình của đề ở mọi vị trí cần xét (null: có vật không tồn tại ở đó). Một vị trí trúng đại
 * lượng ẩn là đủ; vị trí trúng đúng một đại lượng đã cho thì không tính (trừ khi đề hỏi chính nó). Đề hỏi đại lượng
 * cả khối (thể tích, diện tích, bán kính) thì độ dài trên thẻ dữ kiện không phải đại lượng hỏi, dù máy chủ có ghi tay
 * nó vào danh sách ẩn. Đọc lần lượt và
 * dừng ở lần trúng đầu, nên nơi gọi nên đưa vào một bộ sinh.
 */
export function decide(
  c: Concealment,
  cls: MeasureClass,
  samples: Iterable<Sample | null>,
  unit?: LengthUnit | null,
  given: readonly GeoMeasure[] = [],
): boolean {
  if (c.all) return true;
  let seen = false;
  for (const s of samples) {
    if (!s) continue;
    seen = true;
    const known = given.some((g) => !!s.geo && sameMeasure(g, s.geo));
    if (sameObject(c, s) && !(known && (c.volume || c.area || c.radius))) return true;
    if (sameValue(c, s, unit) && !known) return true;
  }
  return !seen && c.values.some((h) => h.cls === cls);
}
