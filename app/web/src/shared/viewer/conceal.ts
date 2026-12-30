/**
 * Luật ẩn số đo khi lời giải còn khoá (TECH-HINH-3D 5.5b; BR-GEO-155, 156; PO-56). Thuần: không DOM.
 * Ẩn hay hiện CHỈ theo thứ học sinh đã biết (loại đại lượng đề hỏi, thẻ dữ kiện), không bao giờ theo giá trị đáp số:
 * số đo nào so với đáp số thì chính ổ khoá mách đáp số (L8).
 *  - cùng loại với một đại lượng đề hỏi (góc; độ dài, khoảng cách, bán kính, cung): ẩn;
 *  - ngoại lệ: dữ kiện ghi trên thẻ, đúng vật đó, trên hình của đề, không phải đại lượng được hỏi: hiện;
 *  - khác loại: hiện, trừ đúng vật máy chủ ghi ẩn (số nói thẳng ra đáp số, ví dụ đường sinh khi hỏi Sxq).
 * Diện tích, thể tích: `concealsQuantity`.
 */
import { add, centroid, dist, dot, samePoint, scale, sub, unit as unitVec, type Vec3 } from './geometry.ts';
import { resolveMeasure, sameMeasure, type GeoMeasure } from './measures.ts';
import type { Surface } from './solids.ts';
import type { HiddenRef } from './types.ts';

export type MeasureClass = 'length' | 'angle';
export interface Concealment {
  /** Không biết đề hỏi gì (mục không đọc được, trỏ tới điểm không có): ẩn mọi số. */
  all: boolean;
  /** Đề hỏi một góc, một độ dài: ẩn mọi số đo cùng loại. */
  angle: boolean;
  length: boolean;
  /** Đúng vật bị ẩn, kể cả khi loại của nó không bị hỏi. */
  geo: GeoMeasure[];
  /** Dữ kiện độ dài, góc ghi trên thẻ, đo trên hình của đề. */
  stated: GeoMeasure[];
  volume: boolean;
  /** Diện tích xung quanh và toàn phần. */
  area: boolean;
  radius: boolean;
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

/** Đoạn ghi trên thẻ: "SA = a√2", "∠SAO = 60°". */
function statedOn(chips: readonly string[], pos: Pos): GeoMeasure[] {
  return chips.flatMap((text) => {
    const [, a, b] = /^\s*([A-Z][0-9]*′*)([A-Z][0-9]*′*)\s*=/.exec(text) ?? [];
    const [, x, o, y] = /^\s*∠([A-Z]′*)([A-Z]′*)([A-Z]′*)\s*=/.exec(text) ?? [];
    const g = a && b ? resolveMeasure({ kind: 'len', a, b }, pos) : x && o && y ? resolveMeasure({ kind: 'ang', a: x, o, b: y }, pos) : null;
    return g ? [g] : [];
  });
}

/** Thẻ đã ghi bán kính của một mặt cong: đoạn từ tâm ra đúng mặt đó (so với hình đang vẽ, không với đáp số). */
const radiusStated = (stated: readonly GeoMeasure[], surfaces: readonly Surface[]) =>
  stated.some((g) => g.kind === 'len' && surfaces.some((s) => [g.a, g.b].some((p) => samePoint(p, s.center)) && Math.abs(dist(g.a, g.b) - s.radius) < 1e-6));

export function concealmentOf(
  refs: readonly HiddenRef[],
  pos: Pos,
  faces: readonly string[][],
  surfaces: readonly Surface[] = [],
  chips: readonly string[] = [],
): Concealment {
  const at = withCentres(pos, faces);
  const out: Concealment = { all: false, angle: false, length: false, geo: [], stated: statedOn(chips, at), volume: false, area: false, radius: false };
  // đề hỏi đại lượng cả khối thì đoạn máy chủ ghi kèm chỉ là vật phải giấu, không làm cả loại độ dài thành đại lượng hỏi;
  // đoạn thẻ đã ghi (HKN-74, 75: OM) thì không giấu
  const whole = refs.some((r) => r.kind === 'vol' || r.kind === 'area' || r.kind === 'rad');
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
        break;
      case 'alp':
        out.angle = true;
        if ([...ref.line, ...ref.plane].some((n) => !at(n))) out.all = true;
        break;
      default: {
        const g = resolveMeasure(ref, at);
        if (!g) out.all = true;
        else if (!(whole && out.stated.some((s) => sameMeasure(s, g)))) {
          out.geo.push(g);
          if (g.kind === 'ang') out.angle = true;
          else if (!whole) out.length = true;
        }
      }
    }
  }
  // thẻ chưa ghi bán kính thì bán kính là thứ em phải tìm (hỏi R, hoặc S, V của mặt cầu ngoại tiếp)
  if (out.radius && !radiusStated(out.stated, surfaces)) out.length = true;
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

/** Có đại lượng độ dài hoặc góc nào cần giấu không. */
export const concealsAnything = (c: Concealment): boolean => c.all || c.angle || c.length || c.geo.length > 0;

/** Đường sinh của hình nón: nối đỉnh với một điểm trên đường tròn đáy. Mọi đường sinh là một vật. */
function slant(g: GeoMeasure, surfaces: readonly Surface[]): boolean {
  if (g.kind !== 'len') return false;
  return surfaces.some((s) => {
    if (s.kind !== 'cone') return false;
    const axis = unitVec(s.axis ?? [0, 0, 1]);
    const apex = s.apex ?? add(s.center, scale(axis, s.height ?? 0));
    const rim = (p: Vec3) => Math.abs(dist(p, s.center) - s.radius) < 1e-6 && Math.abs(dot(sub(p, s.center), axis)) < 1e-6;
    return (samePoint(g.a, apex) && rim(g.b)) || (samePoint(g.b, apex) && rim(g.a));
  });
}

/**
 * Vì sao một số đo bị ẩn (false: hiện): 'asked' đúng vật máy chủ ghi ẩn, 'kind' cùng loại với đại lượng đề hỏi.
 * `geo`: số đo trên hình đang vẽ; `home`: cùng tên đỉnh trên hình của đề (vẫn giấu khi em đổi hình).
 */
export function lockReason(
  c: Concealment,
  cls: MeasureClass,
  geo: GeoMeasure | null,
  home: GeoMeasure | null,
  surfaces: { now: readonly Surface[]; home: readonly Surface[] },
  onGiven: boolean,
): false | 'asked' | 'kind' {
  if (c.all) return 'asked';
  const hit = (g: GeoMeasure | null, at: readonly Surface[]) =>
    !!g && c.geo.some((h) => sameMeasure(h, g) || (slant(h, surfaces.home) && slant(g, at)));
  if (hit(geo, surfaces.now) || hit(home, surfaces.home)) return 'asked';
  if (onGiven && geo && c.stated.some((s) => sameMeasure(s, geo))) return false;
  return c[cls] && 'kind';
}
