/**
 * Mặt cắt kéo được (H3-01): khung gốc bám vào điểm, cạnh hoặc song song mặt; dời theo pháp tuyến và nghiêng quanh hai
 * trục; thiết diện của đa diện lồi với tên đỉnh giữ ổn định khi kéo. Thuần: không DOM.
 * Khối cong: dùng `sectionInfo` (`sectionArea.ts`) với mặt phẳng do `cutPlane` trả về.
 */
import { cut, uncut, type Cut, type CutNote, type CutWhy } from './cutWhy.ts';
import { add, centroid, cross, dot, lerp, norm, polygonArea, polygonNormal, scale, signedDist, sub, unit, type Plane, type Vec3 } from './geometry.ts';

export type CutAnchor =
  | { k: 'three'; p: readonly [Vec3, Vec3, Vec3] }
  | { k: 'point'; at: Vec3; normal: Vec3 }
  /** Chứa cạnh a–b, ban đầu đi qua `toward`; nghiêng theo u thì cạnh vẫn nằm trong mặt. */
  | { k: 'edge'; a: Vec3; b: Vec3; toward: Vec3 }
  /** Song song mặt `face`, ban đầu qua `through` (không có thì trùng mặt). */
  | { k: 'face'; face: readonly Vec3[]; through?: Vec3 };

export interface CutFrame {
  /** Tâm xoay. */
  pivot: Vec3;
  n: Vec3;
  u: Vec3;
  v: Vec3;
}
export interface CutMove {
  /** Dời dọc pháp tuyến đã nghiêng, cùng đơn vị với hình. */
  offset: number;
  /** Độ, quanh trục u rồi quanh trục v. */
  tiltU: number;
  tiltV: number;
}

function frame(pivot: Vec3, normal: Vec3, along: Vec3): Cut<CutFrame> {
  const size = norm(normal);
  if (!(size > 0) || !Number.isFinite(size)) return uncut('bad-anchor');
  const n = unit(normal);
  const flat = sub(along, scale(n, dot(along, n)));
  const u = norm(flat) > 1e-9 * norm(along) ? unit(flat) : unit(cross(Math.abs(n[0]) < 0.9 ? [1, 0, 0] : [0, 1, 0], n));
  return cut({ pivot, n, u, v: cross(n, u) });
}
const spans = (a: Vec3, b: Vec3, c: Vec3) => norm(cross(sub(b, a), sub(c, a))) > 1e-9 * norm(sub(b, a)) * norm(sub(c, a));

export function cutFrame(anchor: CutAnchor): Cut<CutFrame> {
  switch (anchor.k) {
    case 'three': {
      const [a, b, c] = anchor.p;
      return spans(a, b, c) ? frame(centroid(anchor.p), cross(sub(b, a), sub(c, a)), sub(b, a)) : uncut('bad-anchor');
    }
    case 'point': {
      const size = norm(anchor.normal);
      return frame(anchor.at, anchor.normal, size && Math.abs(anchor.normal[2]) < 0.9 * size ? cross([0, 0, 1], anchor.normal) : [1, 0, 0]);
    }
    case 'edge': {
      const { a, b, toward } = anchor;
      return spans(a, b, toward) ? frame(scale(add(a, b), 0.5), cross(sub(b, a), sub(toward, a)), sub(b, a)) : uncut('bad-anchor');
    }
    case 'face': {
      const [a, b] = anchor.face;
      if (anchor.face.length < 3) return uncut('bad-anchor');
      return frame(anchor.through ?? centroid(anchor.face), polygonNormal(anchor.face), sub(b!, a!));
    }
  }
}

/** Quay `p` quanh trục đơn vị `axis`. */
function rotate(p: Vec3, axis: Vec3, deg: number): Vec3 {
  const a = (deg * Math.PI) / 180;
  return add(add(scale(p, Math.cos(a)), scale(cross(axis, p), Math.sin(a))), scale(axis, dot(axis, p) * (1 - Math.cos(a))));
}
const tilted = (f: CutFrame, m: CutMove): Vec3 => unit(rotate(rotate(f.n, f.u, m.tiltU), rotate(f.v, f.u, m.tiltU), m.tiltV));

export function cutPlane(f: CutFrame, move: CutMove): Plane {
  const n = tilted(f, move);
  return { n, d: dot(n, f.pivot) + move.offset };
}

/** Miền của `offset` mà mặt còn đụng các điểm đã cho: hai đầu thanh kéo. */
export function offsetRange(f: CutFrame, move: CutMove, points: readonly Vec3[]): [number, number] {
  const n = tilted(f, move);
  const at = points.map((p) => dot(n, sub(p, f.pivot)));
  return [Math.min(...at), Math.max(...at)];
}

// ------------------------------------------------------------------ thiết diện
export interface Polyhedron {
  points: ReadonlyArray<{ name: string; pos: Vec3 }>;
  faces: readonly (readonly string[])[];
}
export interface CutVertex {
  /** Đỉnh khối "A", hoặc cạnh bị cắt "A|B": không đổi chừng nào mặt còn cắt đúng chỗ đó. */
  key: string;
  name: string;
  pos: Vec3;
  /** Mã cạnh bị cắt ra đúng chỗ này nên không có đỉnh riêng; bước dựng trên mã đó vẫn phải tìm được điểm (K-GEOEX80). */
  also?: string[];
}
export interface CutSection {
  /** Theo thứ tự quanh pháp tuyến của mặt cắt. */
  vertices: CutVertex[];
  area: number;
  notes: CutNote[];
}

export const edgeKey = (a: string, b: string): string => (a < b ? `${a}|${b}` : `${b}|${a}`);

/** Khoảng cách có dấu của từng đỉnh, đỉnh nằm trên mặt trong sai số được ghi đúng 0. */
export function sides(body: Polyhedron, plane: Plane): Map<string, number> {
  const first = body.points[0]!.pos;
  const size = Math.max(...body.points.map((p) => norm(sub(p.pos, first))));
  return new Map(
    body.points.map((p) => {
      const s = signedDist(plane, p.pos);
      return [p.name, Math.abs(s) <= 1e-9 * size ? 0 : s];
    }),
  );
}

/** Mặt phẳng có tách được khối không; không thì vì sao. Chỉ xét đỉnh thuộc mặt (tâm, chân đường cao không tính). */
export function classify(body: Polyhedron, side: ReadonlyMap<string, number>): CutWhy | null {
  const corners = new Set(body.faces.flat());
  let [below, above, on] = [0, 0, 0];
  for (const n of corners) {
    const s = side.get(n)!;
    if (s < 0) below++;
    else if (s > 0) above++;
    else on++;
  }
  if (below && above) return null;
  return on === 0 ? 'no-section' : on === 1 ? 'one-point' : on === 2 ? 'touch-line' : 'on-face';
}

/** Sai số "cùng một chỗ", theo cỡ khối. */
const samePlace = (body: Polyhedron): number => 1e-6 * Math.max(...body.points.map((p) => norm(sub(p.pos, body.points[0]!.pos))));

const LETTERS = 'MNPQRTUVXYZKLEFGH';
/** Tên mới chưa dùng: M, N, P…, hết thì M1, N1… */
function nextName(taken: Set<string>): string {
  for (let round = 0; ; round++) {
    for (const c of LETTERS) {
      const name = round ? `${c}${round}` : c;
      if (!taken.has(name)) return name;
    }
  }
}

/**
 * Đặt tên: đỉnh trùng điểm đã có (góc khối, trung điểm đề cho, điểm em dựng) mang tên điểm đó (K-GEOEX76); đỉnh giữ
 * khoá thì giữ tên; đỉnh vừa trượt qua một góc khối sang cạnh khác nhận tên của đỉnh vừa mất có chung đầu mút; còn lại
 * lấy chữ chưa dùng. Tên của điểm đã có không được truyền sang chỗ khác.
 */
function named(found: ReadonlyArray<{ key: string; pos: Vec3; also?: string[] }>, body: Polyhedron, prev?: CutSection): CutVertex[] {
  const theirs = new Set(body.points.map((p) => p.name));
  const tol = samePlace(body);
  const names = new Map<string, string>();
  for (const v of found) {
    const at = v.key.includes('|') ? body.points.find((p) => norm(sub(p.pos, v.pos)) <= tol)?.name : v.key;
    if (at !== undefined) names.set(v.key, at);
  }
  const before = (prev?.vertices ?? []).filter((v) => !theirs.has(v.name));
  const keys = new Set(found.map((v) => v.key));
  for (const v of before) if (keys.has(v.key) && !names.has(v.key)) names.set(v.key, v.name);
  const gone = before.filter((v) => !keys.has(v.key));
  for (const v of found) {
    if (names.has(v.key)) continue;
    const ends = v.key.split('|');
    let best = -1;
    gone.forEach((g, i) => {
      if (g.key.split('|').some((e) => ends.includes(e)) && (best < 0 || norm(sub(g.pos, v.pos)) < norm(sub(gone[best]!.pos, v.pos)))) best = i;
    });
    if (best >= 0) names.set(v.key, gone.splice(best, 1)[0]!.name);
  }
  const taken = new Set([...theirs, ...names.values()]);
  return found.map((v) => {
    let name = names.get(v.key);
    if (!name) taken.add((name = nextName(taken)));
    return { key: v.key, name, pos: v.pos, ...(v.also && { also: v.also }) };
  });
}

/** Thiết diện của đa diện lồi; `prev`: thiết diện ở khung trước, để giữ tên đỉnh. */
export function cutSection(body: Polyhedron, plane: Plane, prev?: CutSection): Cut<CutSection> {
  const side = sides(body, plane);
  const why = classify(body, side);
  if (why) return uncut(why);
  const pos = new Map(body.points.map((p) => [p.name, p.pos]));
  const found = new Map<string, Vec3>();
  const edges = new Set<string>();
  for (const face of body.faces) {
    face.forEach((a, i) => {
      const b = face[(i + 1) % face.length]!;
      const [sa, sb] = [side.get(a)!, side.get(b)!];
      if (sa === 0) found.set(a, pos.get(a)!);
      if (sa === 0 && sb === 0) edges.add(edgeKey(a, b));
      if (sa * sb < 0) {
        const [x, y] = a < b ? [a, b] : [b, a];
        const [sx, sy] = [side.get(x)!, side.get(y)!];
        found.set(edgeKey(a, b), lerp(pos.get(x)!, pos.get(y)!, sx / (sx - sy)));
      }
    });
  }
  // Một chỗ chỉ một đỉnh: hình AI dựng có mặt đi qua trung điểm thì cạnh bị cắt ra đúng điểm đó lần nữa; giữ điểm đề cho.
  const tol = samePlace(body);
  const all = [...found].map(([key, p]) => ({ key, pos: p })).sort((a, b) => Number(a.key.includes('|')) - Number(b.key.includes('|')));
  const list: Array<{ key: string; pos: Vec3; also?: string[] }> = [];
  for (const x of all) {
    const kept = list.find((k) => norm(sub(x.pos, k.pos)) <= tol);
    if (kept) (kept.also ??= []).push(x.key);
    else list.push(x);
  }
  const c = centroid(list.map((v) => v.pos));
  const u = unit(sub(list[0]!.pos, c));
  const v = cross(plane.n, u);
  list.sort((a, b) => Math.atan2(dot(sub(a.pos, c), v), dot(sub(a.pos, c), u)) - Math.atan2(dot(sub(b.pos, c), v), dot(sub(b.pos, c), u)));
  const notes: CutNote[] = [];
  if (list.some((x) => !x.key.includes('|'))) notes.push('through-vertex');
  if (edges.size) notes.push('through-edge');
  return cut({ vertices: named(list, body, prev), area: polygonArea(list.map((x) => x.pos)), notes });
}
