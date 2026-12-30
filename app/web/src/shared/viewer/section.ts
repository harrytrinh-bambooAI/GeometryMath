/**
 * Miếng vẽ của một mặt phẳng dựng thêm và giao tuyến của nó với hình (thuần). `through`: các điểm mặt phẳng đi qua.
 * Có mặt phẳng (đa diện): đa giác thiết diện và giao tuyến trên từng mặt. Chỉ có mặt cong: thiết diện của mặt cong,
 * không cắt thì miếng chữ nhật quanh các điểm. Có cả hai: đa giác của đa diện, đường cong của mặt cong là giao tuyến.
 */
import type { Base, FaceObj } from './base.ts';
import {
  add,
  centroid,
  collinear,
  cross,
  dist,
  dot,
  planarHull,
  planePolygonTrace,
  planeSegment,
  pointInPolygon3D,
  polygonPlane,
  samePlane,
  samePoint,
  scale,
  sub,
  unit,
  type Plane,
  type Vec3,
} from './geometry.ts';
import { sectionOf } from './quadric.ts';
import type { Surface } from './solids.ts';

export type SectionSolid = Pick<Base, 'faces' | 'edges' | 'radius'> & { surfaces?: readonly Surface[] };
export interface Shape {
  poly: Vec3[];
  /** `on`: mã mặt của khối, hoặc `b:s:<n>:<đoạn>` với đường cong. */
  traces: Array<{ on: string; a: Vec3; b: Vec3 }>;
}

export function planeShape(pl: Plane, through: Vec3[], solid: SectionSolid): Shape {
  const traces: Shape['traces'] = [];
  for (const f of solid.faces) {
    const fp = faceplane(f);
    if (!fp || samePlane(fp, pl)) continue;
    for (const [a, b] of planePolygonTrace(pl, f.poly)) traces.push({ on: f.id, a, b });
  }
  const curves = (solid.surfaces ?? []).map((s) => {
    const cut = sectionOf(pl, s);
    return cut.kind === 'none' || cut.kind === 'tangent' ? [] : cut.points;
  });
  // không có mô tả mặt cong thì giữ cách cũ: bao lồi các điểm và giao điểm với cạnh
  if (!curves.length || solid.faces.length) {
    curves.forEach((c, s) => c.forEach((a, i) => traces.push({ on: `b:s:${s}:${i}`, a, b: c[(i + 1) % c.length]! })));
    return { poly: sectionPolygon(solid, pl, through), traces };
  }
  return { poly: curves.find((c) => c.length) ?? patch(pl, through), traces };
}

const faceplane = (f: FaceObj) => polygonPlane(f.poly);

/** Miếng chữ nhật trong mặt phẳng, rộng hơn khung của các điểm một phần tư. */
function patch(pl: Plane, through: Vec3[]): Vec3[] {
  const c = centroid(through);
  const u = unit(sub(through[1]!, through[0]!));
  const v = cross(pl.n, u);
  const range = (axis: Vec3): [number, number] => {
    const t = through.map((p) => dot(sub(p, c), axis));
    const [lo, hi] = [Math.min(...t), Math.max(...t)];
    const pad = (hi - lo) / 8;
    return [lo - pad, hi + pad];
  };
  const [u0, u1] = range(u);
  const [v0, v1] = range(v);
  const at = (x: number, y: number) => add(c, add(scale(u, x), scale(v, y)));
  return [at(u0, v0), at(u1, v0), at(u1, v1), at(u0, v1)];
}

/**
 * Thiết diện của hình với mặt phẳng `pl` (soát E3 #8): nối các đoạn giao tuyến với từng mặt thành một vòng kín, nên đúng
 * cả với thiết diện lõm (lăng trụ đáy chữ L). Không nối được thành đúng một vòng (mặt phẳng chỉ chạm cạnh/đỉnh, hình
 * không kín, nhiều mảnh) hoặc vòng không chứa ba điểm đã chọn thì dùng bao lồi như trước (thiết diện hình lồi là lồi).
 */
function sectionPolygon(solid: SectionSolid, pl: Plane, through: Vec3[]): Vec3[] {
  const hull = () => {
    const cut = [...through];
    for (const e of solid.edges) {
      const x = planeSegment(pl, e.a, e.b);
      if (x) cut.push(x);
    }
    return planarHull(cut, pl.n);
  };
  const tol = 1e-7 * Math.max(1, solid.radius);
  const segs: Array<[Vec3, Vec3]> = [];
  for (const f of solid.faces) {
    const fp = faceplane(f);
    if (!fp) continue;
    if (samePlane(fp, pl)) return hull();
    for (const sg of planePolygonTrace(pl, f.poly)) {
      if (dist(sg[0], sg[1]) <= tol) continue;
      // cạnh chung của hai mặt nằm trong mặt phẳng: chỉ lấy một lần
      if (segs.some((o) => (samePoint(o[0], sg[0], tol) && samePoint(o[1], sg[1], tol)) || (samePoint(o[0], sg[1], tol) && samePoint(o[1], sg[0], tol)))) continue;
      segs.push(sg);
    }
  }
  const loop = chainLoop(segs, tol);
  if (!loop || loop.length < 3) return hull();
  const inLoop = (p: Vec3) =>
    pointInPolygon3D(p, loop) || loop.some((q, i) => distPointSegment(p, q, loop[(i + 1) % loop.length]!) <= tol * 10);
  return through.every(inLoop) ? loop : hull();
}
/** Nối các đoạn thành một vòng kín duy nhất (mỗi đầu mút dùng đúng hai lần); bỏ đỉnh thẳng hàng. Không được: null. */
function chainLoop(segs: Array<[Vec3, Vec3]>, tol: number): Vec3[] | null {
  if (segs.length < 3) return null;
  const rest = segs.slice(1);
  const loop: Vec3[] = [segs[0]![0], segs[0]![1]];
  while (rest.length) {
    const tail = loop[loop.length - 1]!;
    const i = rest.findIndex((sg) => samePoint(sg[0], tail, tol) || samePoint(sg[1], tail, tol));
    if (i < 0) return null;
    const [sg] = rest.splice(i, 1);
    loop.push(samePoint(sg![0], tail, tol) ? sg![1] : sg![0]);
  }
  if (!samePoint(loop[0]!, loop[loop.length - 1]!, tol)) return null;
  loop.pop();
  for (let i = 0; i < loop.length; i++) for (let j = i + 1; j < loop.length; j++) if (samePoint(loop[i]!, loop[j]!, tol)) return null;
  const out = loop.filter((p, i) => {
    const prev = loop[(i + loop.length - 1) % loop.length]!;
    const next = loop[(i + 1) % loop.length]!;
    return !collinear(prev, p, next);
  });
  return out.length >= 3 ? out : null;
}
function distPointSegment(p: Vec3, a: Vec3, b: Vec3): number {
  const d = sub(b, a);
  const t = Math.max(0, Math.min(1, dot(sub(p, a), d) / Math.max(dot(d, d), 1e-30)));
  return dist(p, add(a, scale(d, t)));
}
