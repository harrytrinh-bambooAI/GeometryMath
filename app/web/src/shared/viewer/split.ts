/**
 * Tách khối làm hai phần kín bởi một mặt phẳng, và thứ tự vẽ hai phần đó bằng SVG (H3-02, BẢN THỬ). Thuần: không DOM.
 * Đa diện lồi: cắt từng mặt. Khối cong: dựng lưới đa diện khớp đúng các điểm của `sectionOf` rồi cắt cùng một lối;
 * lưới chỉ để vẽ, thể tích và diện tích đúng ở `partMeasure.ts`.
 */
import { classify, edgeKey, sides, type Polyhedron } from './cutPlane.ts';
import { cut, uncut, type Cut } from './cutWhy.ts';
import { add, centroid, cross, dot, lerp, polygonNormal, scale, sub, type Plane, type Vec3 } from './geometry.ts';
import { circleAt, frameOf, radiusAt, sectionOf, toWorld, turn, type Frame } from './quadric.ts';
import type { Surface } from './solids.ts';

export interface Part {
  points: Array<{ name: string; pos: Vec3 }>;
  edges: Array<[string, string]>;
  /** Đi ngược chiều kim đồng hồ khi nhìn từ ngoài; mặt cắt là mặt cuối. */
  faces: string[][];
  cap: string[];
}
/** [phần n·x ≤ d, phần n·x ≥ d]. */
export type Parts = [Part, Part];

/** Đảo các mặt của khối lồi để mọi pháp tuyến quay ra ngoài. */
function outward(faces: readonly (readonly string[])[], pos: ReadonlyMap<string, Vec3>, middle: Vec3): string[][] {
  return faces.map((f) => {
    const q = f.map((n) => pos.get(n)!);
    return dot(polygonNormal(q), sub(centroid(q), middle)) < 0 ? [...f].reverse() : [...f];
  });
}

/** `sharp`: khối đa diện, liệt kê cạnh để vẽ; lưới của mặt cong không có cạnh thật. */
function asPart(faces: string[][], cap: string[], pos: ReadonlyMap<string, Vec3>, sharp = false): Part {
  const edges = new Map<string, [string, string]>();
  if (sharp) for (const f of faces) f.forEach((a, i) => edges.set(edgeKey(a, f[(i + 1) % f.length]!), [a, f[(i + 1) % f.length]!]));
  return { points: [...new Set(faces.flat())].map((name) => ({ name, pos: pos.get(name)! })), edges: [...edges.values()], faces, cap };
}

export function splitSolid(body: Polyhedron, plane: Plane, sharp = true): Cut<Parts> {
  const side = sides(body, plane);
  const why = classify(body, side);
  if (why) return uncut(why);
  const pos = new Map(body.points.map((p) => [p.name, p.pos]));
  const corners = [...new Set(body.faces.flat())];
  const faces = outward(body.faces, pos, centroid(corners.map((n) => pos.get(n)!)));
  // điểm cắt tính một lần cho mỗi cạnh, hai mặt kề dùng chung nên hai phần khép kín
  const crossing = (a: string, b: string): string => {
    const key = edgeKey(a, b);
    if (!pos.has(key)) {
      const [x, y] = a < b ? [a, b] : [b, a];
      const [sx, sy] = [side.get(x)!, side.get(y)!];
      pos.set(key, lerp(pos.get(x)!, pos.get(y)!, sx / (sx - sy)));
    }
    return key;
  };
  const part = (keep: -1 | 1): Part => {
    const on = new Set<string>();
    const out: string[][] = [];
    for (const f of faces) {
      const poly: string[] = [];
      f.forEach((a, i) => {
        const b = f[(i + 1) % f.length]!;
        const [sa, sb] = [side.get(a)! * keep, side.get(b)! * keep];
        if (sa >= 0) poly.push(a);
        if (sa === 0) on.add(a);
        if (sa * sb < 0) {
          const x = crossing(a, b);
          poly.push(x);
          on.add(x);
        }
      });
      // mặt chỉ chạm mặt cắt ở một đỉnh hay một cạnh thì không thuộc phần này
      if (poly.length >= 3 && f.some((n) => side.get(n)! * keep > 0)) out.push(poly);
    }
    // pháp tuyến mặt cắt quay ra khỏi phần giữ lại
    const normal = scale(plane.n, -keep);
    // không dùng `planarHull`: nó gộp điểm sát nhau, làm mặt cắt hụt đỉnh so với các mặt bên
    const middle = centroid([...on].map((n) => pos.get(n)!));
    const x = sub(pos.get([...on][0]!)!, middle);
    const y = cross(normal, x);
    const angle = (n: string) => Math.atan2(dot(sub(pos.get(n)!, middle), y), dot(sub(pos.get(n)!, middle), x));
    const cap = [...on].sort((a, b) => angle(a) - angle(b));
    out.push(cap);
    return asPart(out, cap, pos, sharp);
  };
  return cut([part(-1), part(1)]);
}

/** Số đường sinh của lưới, bằng số mẫu của `sectionOf` để viền mặt cắt trùng nhau. */
const AROUND = 96;
/** Số dải vĩ độ của lưới mặt cầu. */
const BANDS = 12;

interface Mesh {
  points: Array<{ name: string; pos: Vec3 }>;
  faces: string[][];
}

/** Nón (cả cụt), trụ: đường sinh ở đúng 96 phương vị của `sectionOf`, thêm hai đầu dây cung trên mỗi đáy. */
function lateralMesh(f: Frame, plane: Plane, s: Surface): Mesh {
  const n = turn(f, plane.n);
  const d = plane.d - dot(plane.n, s.center);
  const flat = Math.hypot(n[0], n[1]);
  const start = Math.atan2(n[1], n[0]);
  const angles = Array.from({ length: AROUND }, (_, i) => (2 * Math.PI * i) / AROUND);
  for (const z of [0, f.height]) {
    const r = radiusAt(f, z);
    const c = (d - n[2] * z) / flat;
    if (r <= 0 || !(Math.abs(c) < r)) continue;
    const half = Math.acos(c / r);
    for (const a of [half, 2 * Math.PI - half]) if (angles.every((x) => Math.abs(x - a) > 1e-9)) angles.push(a);
  }
  angles.sort((a, b) => a - b);
  const points: Mesh['points'] = [];
  const ring = (z: number, mark: string): string[] => {
    const r = radiusAt(f, z);
    if (r <= 1e-12 * f.radius) {
      points.push({ name: mark, pos: toWorld(f, [0, 0, z]) });
      return [mark];
    }
    return angles.map((a, i) => {
      const name = `${mark}${i}`;
      points.push({ name, pos: toWorld(f, [r * Math.cos(start + a), r * Math.sin(start + a), z]) });
      return name;
    });
  };
  const low = ring(0, 'a');
  const high = ring(f.height, 'b');
  const faces = low.map((a, i) => {
    const j = (i + 1) % low.length;
    return high.length === 1 ? [a, low[j]!, high[0]!] : [a, low[j]!, high[j]!, high[i]!];
  });
  faces.push(low);
  if (high.length > 1) faces.push(high);
  return { points, faces };
}

/**
 * Cầu: lưới tròn xoay quanh pháp tuyến mặt cắt, có một vĩ tuyến đúng tại mặt cắt nên hai phần ghép thẳng từ các dải,
 * không phải cắt từng mặt.
 */
function sphereParts(plane: Plane, s: Surface): Parts {
  const at = plane.d - dot(plane.n, s.center);
  const R = s.radius;
  const heights = Array.from({ length: BANDS - 1 }, (_, i) => R * Math.sin(Math.PI * ((i + 1) / BANDS - 0.5)));
  const pos = new Map<string, Vec3>([
    ['a', add(s.center, scale(plane.n, -R))],
    ['b', add(s.center, scale(plane.n, R))],
  ]);
  const ring = (h: number, mark: string): string[] => {
    const circle = circleAt(add(s.center, scale(plane.n, h)), Math.sqrt((R - h) * (R + h)), plane.n);
    return Array.from({ length: AROUND }, (_, i) => {
      pos.set(`${mark}.${i}`, circle(i / AROUND));
      return `${mark}.${i}`;
    });
  };
  const rim = ring(at, 'c');
  const next = (i: number) => (i + 1) % AROUND;
  // các vĩ tuyến xếp từ cực dưới lên; mặt đi ngược chiều kim đồng hồ khi nhìn từ ngoài
  const side = (rings: string[][], below: boolean): Part => {
    const first = rings[0]!;
    const last = rings[rings.length - 1]!;
    const faces = rings.slice(1).flatMap((up, k) => up.map((_, i) => [rings[k]![i]!, rings[k]![next(i)]!, up[next(i)]!, up[i]!]));
    const cap = below ? [...rim] : [...rim].reverse();
    faces.push(...(below ? first.map((a, i) => ['a', first[next(i)]!, a]) : last.map((a, i) => [a, last[next(i)]!, 'b'])), cap);
    return asPart(faces, cap, pos);
  };
  const kept = heights.map((h, k) => ({ h, k })).filter((x) => Math.abs(x.h - at) > 1e-6 * R);
  const under = kept.filter((x) => x.h < at).map((x) => ring(x.h, `r${x.k}`));
  const over = kept.filter((x) => x.h > at).map((x) => ring(x.h, `r${x.k}`));
  return [side([...under, rim], true), side([rim, ...over], false)];
}

export function splitSurface(s: Surface, plane: Plane): Cut<Parts> {
  const section = sectionOf(plane, s);
  if (section.kind === 'none') return uncut('no-section');
  if (section.kind === 'tangent') return uncut(section.points.length > 1 ? 'touch-line' : 'one-point');
  return s.kind === 'sphere' ? cut(sphereParts(plane, s)) : splitSolid(lateralMesh(frameOf(s), plane, s), plane, false);
}

export interface Painted {
  part: 0 | 1;
  /** Chỉ số trong `faces` của phần đó. */
  face: number;
  /** Mặt quay về phía mắt. */
  front: boolean;
}

/**
 * Thứ tự vẽ cho SVG: phần ở phía xa mắt của mặt cắt trước; trong một phần, mặt quay lưng trước rồi mặt quay về mắt.
 * Đúng cho hai khối lồi nằm về hai phía của một mặt phẳng (kể cả đã tách xa theo pháp tuyến): mặt trước của khối lồi
 * không che nhau nên không phải sắp theo độ sâu. `eye`: hướng từ hình về mắt.
 */
export function paintOrder(parts: Parts, plane: Plane, eye: Vec3): Painted[] {
  const near = dot(plane.n, eye) > 0 ? 1 : 0;
  return ([1 - near, near] as Array<0 | 1>).flatMap((k) => {
    const part = parts[k]!;
    const pos = new Map(part.points.map((p) => [p.name, p.pos]));
    const list = part.faces.map((f, face) => ({ part: k, face, front: dot(polygonNormal(f.map((n) => pos.get(n)!)), eye) > 0 }));
    return [...list.filter((x) => !x.front), ...list.filter((x) => x.front)];
  });
}
