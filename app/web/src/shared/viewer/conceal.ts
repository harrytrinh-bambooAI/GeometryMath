/**
 * Luật ẩn đáp số khi lời giải còn khóa (TECH-HINH-3D mục 5.3; BR-GEO-155, 156; PO-56). Thuần: không DOM.
 * Mọi điều xét trên HÌNH CỦA ĐỀ; `model.ts` dựng các bản thử (điểm tự do ở vị trí khác, ở đầu mút) rồi hỏi `decide`.
 *  R1 cùng vật · R2 cùng giá trị hoặc cùng chữ, góc thêm góc phụ và góc bù · R3 điểm tự do, đầu mút ·
 *  R4 cùng nhóm (V; Sxq với Stp; cầu: R, S, V) · R5 không xét được thì ẩn nếu cùng loại.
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

/** Bán kính mặt cong, mặt cầu ngoại tiếp và nội tiếp của hình: mọi cách "dựng tâm rồi đo" đều ra một trong số này. */
function radii(pos: Pos, faces: readonly string[][], surfaces: readonly Surface[]): number[] {
  const out = surfaces.map((s) => s.radius);
  const names = [...new Set(faces.flat())];
  const pts = names.map(pos).filter((p): p is Vec3 => !!p);
  if (pts.length < 4) return out;
  const o = pts[0]!;
  const circum = common(
    pts.slice(1).map((p) => [...scale(sub(p, o), 2), dot(p, p) - dot(o, o)]),
    3,
  );
  if (circum) out.push(dist(circum as unknown as Vec3, o));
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

/**
 * `home`: số đo trên hình của đề (null: có vật không tồn tại ở đó). `free`: cùng số đo khi điểm tự do ở vị trí khác —
 * trùng ở mọi vị trí mới là trùng do cách dựng. `ends`: khi một điểm chạy tới đầu mút.
 */
export function decide(
  c: Concealment,
  cls: MeasureClass,
  { home, free, ends }: { home: Sample | null; free: Array<Sample | null>; ends: Array<Sample | null> },
  unit?: LengthUnit | null,
): boolean {
  if (c.all) return true;
  if (!home) return c.values.some((h) => h.cls === cls);
  if (sameObject(c, home)) return true;
  const moved = free.filter((s): s is Sample => !!s);
  if (moved.length ? moved.every((s) => sameObject(c, s) || sameValue(c, s, unit)) : sameValue(c, home, unit)) return true;
  return ends.some((s) => !!s && sameObject(c, s));
}
