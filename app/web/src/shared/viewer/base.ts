/**
 * Hình gốc của bộ xem (thuần): đỉnh, cạnh, mặt kèm mã và thứ tự tên ổn định. `model.ts` xuất lại các mục này.
 */
import { add, cross, dist, scale, unit, type Vec3, type Plane } from './geometry.ts';
import { concealmentOf, type Concealment } from './conceal.ts';
import type { ViewerSolid } from './types.ts';

export interface PointObj {
  name: string;
  pos: Vec3;
  user: boolean;
  origin?: 'mid' | 'ratio' | 'free' | 'intersection';
  /** Nhãn đối tượng chứa điểm (ví dụ "SD") cho điểm trên cạnh. */
  on?: string;
}
export type LineKind = 'edge' | 'segment' | 'extended';
export interface LineObj {
  id: string;
  label: string;
  kind: LineKind;
  /** Hai đầu mút (đã sắp theo tên) của đoạn gốc. */
  ends: [string, string];
  a: Vec3;
  b: Vec3;
}
export type FaceKind = 'face' | 'plane' | 'extended';
export interface FaceObj {
  id: string;
  label: string;
  kind: FaceKind;
  names: string[];
  poly: Vec3[];
  /** Mặt dựng thêm: mặt phẳng đúng (miếng vẽ có thể chỉ là một phần nhỏ). */
  plane?: Plane;
}
export interface Base {
  points: PointObj[];
  edges: LineObj[];
  faces: FaceObj[];
  circles: NonNullable<ViewerSolid['circles']>;
  /** Mặt cong của khối (nón, trụ, cầu); mã vật là `b:s:<số thứ tự>`. */
  surfaces: NonNullable<ViewerSolid['surfaces']>;
  unit: ViewerSolid['unit'];
  unitSuffix: string;
  /** Những gì phải giấu khi lời giải còn khóa (`conceal.ts`). */
  conceal: Concealment;
  center: Vec3;
  radius: number;
  /** Thứ tự tên đỉnh để gọi tên cạnh, mặt ổn định ("Cạnh SD", "Mặt SAD", "Mặt ABCD"). */
  rank: Map<string, number>;
}

function baseLetter(n: string) {
  return n.replace(/[0-9′']/g, '');
}
function primes(n: string) {
  return (n.match(/[′']/g) ?? []).length;
}
/** Đỉnh S (đỉnh chóp) gọi trước, rồi theo chữ cái, rồi theo số dấu phẩy trên (A, B, …, A′, B′). */
export function rankNames(ns: string[]): Map<string, number> {
  const sorted = [...ns].sort((x, y) => {
    const sx = x === 'S' ? 0 : 1;
    const sy = y === 'S' ? 0 : 1;
    if (sx !== sy) return sx - sy;
    if (primes(x) !== primes(y)) return primes(x) - primes(y);
    return baseLetter(x).localeCompare(baseLetter(y)) || x.localeCompare(y);
  });
  return new Map(sorted.map((n, i) => [n, i]));
}

export function buildBase(solid: ViewerSolid): Base {
  const points: PointObj[] = solid.points.map((p) => ({ name: p.name, pos: p.pos, user: false }));
  const pos = new Map(points.map((p) => [p.name, p.pos]));
  const rank = rankNames(points.map((p) => p.name));
  const r = (n: string) => rank.get(n) ?? 1e6;
  const edges: LineObj[] = [];
  for (const [x, y] of solid.edges) {
    const a = pos.get(x);
    const b = pos.get(y);
    if (!a || !b) continue;
    const ends: [string, string] = r(x) <= r(y) ? [x, y] : [y, x];
    const id = ends.join('');
    if (edges.some((e) => e.id === id)) continue;
    edges.push({ id, label: `Cạnh ${id}`, kind: 'edge', ends, a: pos.get(ends[0])!, b: pos.get(ends[1])! });
  }
  const faces: FaceObj[] = [];
  for (const f of solid.faces) {
    if (f.length < 3 || f.some((n) => !pos.has(n))) continue;
    const names = canonicalCycle(f, r);
    const id = names.join('');
    faces.push({ id, label: `Mặt ${id}`, kind: 'face', names, poly: names.map((n) => pos.get(n)!) });
  }
  const all = [...points.map((p) => p.pos), ...(solid.circles ?? []).flatMap((c) => circleBox(c))];
  const lo: [number, number, number] = [Infinity, Infinity, Infinity];
  const hi: [number, number, number] = [-Infinity, -Infinity, -Infinity];
  for (const p of all) for (let i = 0; i < 3; i++) {
    lo[i] = Math.min(lo[i]!, p[i]!);
    hi[i] = Math.max(hi[i]!, p[i]!);
  }
  const center: Vec3 = all.length ? scale(add(lo, hi), 0.5) : [0, 0, 0];
  const radius = Math.max(1e-6, ...all.map((p) => dist(p, center)));
  const conceal = concealmentOf(solid.hiddenMeasures ?? [], (n) => pos.get(n), solid.faces, solid.surfaces, solid.chips);
  return { points, edges, faces, circles: solid.circles ?? [], surfaces: solid.surfaces ?? [], unit: solid.unit ?? null, unitSuffix: solid.unitSuffix ?? '', conceal, center, radius, rank };
}
function circleBox(c: { center: Vec3; radius: number; normal: Vec3 }): Vec3[] {
  const n = unit(c.normal);
  const u = unit(Math.abs(n[0]) < 0.9 ? cross(n, [1, 0, 0]) : cross(n, [0, 1, 0]));
  const v = cross(n, u);
  return [add(c.center, scale(u, c.radius)), add(c.center, scale(u, -c.radius)), add(c.center, scale(v, c.radius)), add(c.center, scale(v, -c.radius))];
}
/** Xoay vòng đỉnh để bắt đầu từ đỉnh có hạng nhỏ nhất, đi về phía láng giềng hạng nhỏ hơn. */
function canonicalCycle(f: string[], r: (n: string) => number): string[] {
  let k = 0;
  for (let i = 1; i < f.length; i++) if (r(f[i]!) < r(f[k]!)) k = i;
  const next = f[(k + 1) % f.length]!;
  const prev = f[(k + f.length - 1) % f.length]!;
  const out: string[] = [];
  const step = r(next) <= r(prev) ? 1 : -1;
  for (let i = 0; i < f.length; i++) out.push(f[(k + step * i + f.length * 2) % f.length]!);
  return out;
}
