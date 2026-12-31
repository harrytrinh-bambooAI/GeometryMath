/**
 * Luật ẩn số đo khi lời giải còn khoá (TECH-HINH-3D 5.5b; BR-GEO-155, 156; PO-56). Thuần: không DOM.
 * Ẩn hay hiện CHỈ theo thứ học sinh đã biết (loại đại lượng đề hỏi, thẻ dữ kiện), không bao giờ theo giá trị đáp số:
 * số đo nào so với đáp số thì chính ổ khoá mách đáp số (L8).
 *  - cùng loại với một đại lượng đề hỏi (góc; độ dài, khoảng cách, bán kính, cung): ẩn;
 *  - ngoại lệ: dữ kiện ghi trên thẻ, đúng vật đó, trên hình của đề, không phải đại lượng được hỏi: hiện;
 *  - khác loại: hiện, trừ đúng vật máy chủ ghi ẩn (số nói thẳng ra đáp số, ví dụ đường sinh khi hỏi Sxq).
 * Diện tích, thể tích: `concealsQuantity`.
 */
import { add, centroid, cross, dist, dot, footOnPlane, norm, samePoint, scale, signedDist, sub, unit as unitVec, type Vec3 } from './geometry.ts';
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
  /** Đề góc đường–đường: khoá MỌI phép vuông góc, bất kể vật nào (TECH 5.5b). */
  noPerp: boolean;
  /** Đề góc đường–mặt có ghi tay `ang:`, `[a, o, b]`: khoá phép vuông góc trên đúng cặp oa, ob (`revealsRight`). */
  pairs: Array<[string, string, string]>;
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
  const out: Concealment = { all: false, angle: false, length: false, noPerp: false, pairs: [], geo: [], stated: statedOn(chips, at), volume: false, area: false, radius: false };
  // đề hỏi đại lượng cả khối thì đoạn máy chủ ghi kèm chỉ là vật phải giấu, không làm cả loại độ dài thành đại lượng hỏi;
  // đoạn thẻ đã ghi (HKN-74, 75: OM) thì không giấu
  const whole = refs.some((r) => r.kind === 'vol' || r.kind === 'area' || r.kind === 'rad');
  // theo loại đề, không theo đáp số. Góc đường–mặt cũng ghi tay `ang:` nhưng luôn kèm `alp:`
  const plane = refs.some((r) => r.kind === 'alp');
  out.noPerp = !plane && refs.some((r) => r.kind === 'ang');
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
      case 'len':
      case 'ang':
      case 'dpp':
      case 'dpl':
      case 'dll':
      case 'dff': {
        const g = resolveMeasure(ref, at);
        if (!g) out.all = true;
        else if (!(whole && out.stated.some((s) => sameMeasure(s, g)))) {
          out.geo.push(g);
          if (ref.kind === 'ang' && plane) out.pairs.push([ref.a, ref.o, ref.b]);
          if (g.kind === 'ang') out.angle = true;
          else if (!whole) out.length = true;
        }
        break;
      }
      // loại mục mới chưa khai thì không biên dịch được; lỡ gặp thì ẩn hết
      default: {
        const undeclared: never = ref;
        out.all = !!undeclared || true;
      }
    }
  }
  // thẻ chưa ghi bán kính thì bán kính là thứ em phải tìm (hỏi R, hoặc S, V của mặt cầu ngoại tiếp)
  if (out.radius && !radiusStated(out.stated, surfaces)) out.length = true;
  return out;
}

/** Phần hình học của một phép dựng có thể cho biết hai đường có vuông góc hay không. */
export type Probe =
  /** Hạ vuông góc (hình chiếu, đường cao, đối xứng, khoảng cách) từ `p` xuống đường qua `a`, chỉ phương `d`. */
  | { k: 'drop'; p: Vec3; a: Vec3; d: Vec3 }
  /** Đường, mặt, mặt cắt dựng vuông góc với phương `d`. */
  | { k: 'perp'; d: Vec3 }
  /** Trực tâm, tâm ngoại tiếp: rơi vào đỉnh, trung điểm cạnh khi và chỉ khi tam giác vuông. */
  | { k: 'tri'; p: readonly Vec3[] };

const flat = (u: Vec3, v: Vec3) => norm(cross(u, v)) <= 1e-6 * norm(u) * norm(v);

/**
 * L10: đề hỏi góc giữa oa và ob (vuông hay không đều như nhau) thì không dùng được phép vuông góc trên đúng cặp đó,
 * kể cả đi vòng: đường song song với một trong hai cạnh, điểm ngoài hai cạnh mà cùng mặt phẳng (trung điểm AC).
 * Chỉ xét phương và vị trí của vật, không đọc số đo góc. Chân xuống MẶT PHẲNG không vào đây: bước làm bài chuẩn của
 * góc đường–mặt.
 */
export function revealsRight(c: Concealment, pos: Pos, faces: readonly string[][], probe: Probe): boolean {
  const at = withCentres(pos, faces);
  return c.pairs.some(([a, o, b]) => {
    const [pa, po, pb] = [at(a), at(o), at(b)];
    if (!pa || !po || !pb) return false;
    const [u, v] = [sub(pa, po), sub(pb, po)];
    const along = (d: Vec3) => norm(d) > 1e-9 && (flat(d, u) || flat(d, v));
    if (probe.k === 'perp') return along(probe.d);
    if (probe.k === 'tri') {
      const edges = probe.p.map((p, i) => sub(probe.p[(i + 1) % probe.p.length]!, p)).filter((e) => norm(e) > 1e-9);
      return edges.some((e) => flat(e, u)) && edges.some((e) => flat(e, v));
    }
    const w = sub(probe.p, probe.a);
    // điểm nằm sẵn trên đường thì chân là chính nó, không nói gì
    // sai số so theo cỡ đường, không theo |w|: điểm dựng trùng đầu mút lệch vài bit thì w bé tí, hướng ngẫu nhiên
    const eps = 1e-6 * norm(probe.d);
    return along(probe.d) && norm(cross(w, probe.d)) > eps * norm(probe.d) && Math.abs(dot(cross(u, v), w)) <= eps * norm(cross(u, v));
  });
}

/** Đại lượng cả khối (công cụ thể tích, diện tích của thẻ sau) có bị ẩn không. */
export function concealsQuantity(c: Concealment, q: 'volume' | 'base' | 'lateral' | 'total' | 'radius'): boolean {
  if (c.all) return true;
  switch (q) {
    case 'volume':
      return c.volume || c.radius;
    case 'radius':
      return c.radius;
    case 'total':
      return c.area || c.radius;
    case 'lateral':
      return c.area;
    case 'base':
      return false;
    default: {
      const undeclared: never = q;
      return !!undeclared || true;
    }
  }
}

/** Có đại lượng độ dài hoặc góc nào cần giấu không. */
export const concealsAnything = (c: Concealment): boolean => c.all || c.angle || c.length || c.geo.length > 0;

/**
 * Đường sinh của hình nón: nối đỉnh với một điểm trên đường tròn đáy. Mọi đường sinh là một vật. `part`: cả đoạn nằm
 * trên một đường sinh (nửa đường sinh, đoạn chia) cũng tính, vì nhân lên là ra đường sinh (L9).
 */
function slant(g: GeoMeasure, surfaces: readonly Surface[], part = false): boolean {
  if (g.kind !== 'len') return false;
  return surfaces.some((s) => {
    if (s.kind !== 'cone') return false;
    const axis = unitVec(s.axis ?? [0, 0, 1]);
    const apex = s.apex ?? add(s.center, scale(axis, s.height ?? 0));
    const rim = (p: Vec3) => Math.abs(dist(p, s.center) - s.radius) < 1e-6 && Math.abs(dot(sub(p, s.center), axis)) < 1e-6;
    if (!part) return (samePoint(g.a, apex) && rim(g.b)) || (samePoint(g.b, apex) && rim(g.a));
    // điểm trên đường sinh: đi từ đỉnh t phần chiều cao thì cách trục t lần bán kính
    const ray = (p: Vec3) => {
      const v = sub(p, apex);
      const t = -dot(v, axis) / dist(apex, s.center);
      return t > -1e-6 && t < 1 + 1e-6 && Math.abs(norm(add(v, scale(axis, -dot(v, axis)))) - t * s.radius) < 1e-6 ? v : null;
    };
    const [u, v] = [ray(g.a), ray(g.b)];
    return !!u && !!v && !samePoint(g.a, g.b) && norm(cross(u, v)) < 1e-6 && dot(u, v) > -1e-9;
  });
}

/**
 * Đoạn mà một số đo độ dài đi theo, dạng vectơ: chính đoạn đó, hoặc đoạn vuông góc của một khoảng cách. Góc, hai thứ
 * cắt nhau: null.
 */
function span(g: GeoMeasure): Vec3 | null {
  const across = (w: Vec3, d: Vec3) => sub(w, scale(d, dot(w, d)));
  const to = (p: Vec3, pl: { n: Vec3; d: number }) => scale(pl.n, signedDist(pl, p));
  switch (g.kind) {
    case 'len':
      return sub(g.b, g.a);
    case 'dpp':
      return to(g.p, g.plane);
    case 'dpl':
      return across(sub(g.p, g.line.p), g.line.d);
    case 'dll': {
      const w = sub(g.l2.p, g.l1.p);
      const n = cross(g.l1.d, g.l2.d);
      if (norm(n) < 1e-9) return across(w, g.l1.d);
      return scale(unitVec(n), dot(w, unitVec(n)));
    }
    case 'dff':
      // hai mặt cắt nhau thì không có khoảng cách
      return norm(cross(g.f1.n, g.f2.n)) < 1e-9 ? to(footOnPlane(g.f1, [0, 0, 0]), g.f2) : null;
    case 'ang':
      return null;
  }
}

/**
 * B06, PO-89: khoảng cách điểm–mặt, mặt–mặt, đường–mặt, đường–đường, hay một đoạn khác, đi ĐÚNG đoạn đang giấu (cùng
 * độ dài và cùng phương, dời song song) thì là cùng một số. Xét hình học, không so số suông: cạnh khác phương mà tình
 * cờ bằng nhau vẫn hiện, giấu nó mới là mách (L8).
 */
function alongHidden(g: GeoMeasure, hidden: readonly GeoMeasure[]): boolean {
  const v = span(g);
  return !!v && hidden.some((h) => {
    const u = span(h);
    if (!u || norm(u) < 1e-9) return false;
    const tol = 1e-6 * Math.max(1, norm(u));
    return norm(sub(v, u)) < tol || norm(add(v, u)) < tol;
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
    !!g && c.geo.some((h) => sameMeasure(h, g) || (slant(h, surfaces.home) && slant(g, at, true)));
  if (hit(geo, surfaces.now) || hit(home, surfaces.home)) return 'asked';
  if (onGiven && geo && c.stated.some((s) => sameMeasure(s, geo))) return false;
  if (cls === 'length' && [geo, home].some((g) => !!g && alongHidden(g, c.geo))) return 'asked';
  return c[cls] && 'kind';
}
