/** Ký hiệu góc vuông ở chân đường vuông góc, và hình bình hành quanh một thiết diện (thuần: không DOM). */
import { add, centroid, cross, dist, dot, footOnLine, footOnPlane, norm, polygonPlane, scale, sub, unit, type Vec3 } from './geometry.ts';
import { commonPerpendicular } from './meets.ts';
import { allFaces, allLines, pointPos, type FigureState } from './model.ts';
import type { Id } from './doc.ts';

/** Ba đỉnh còn lại của ô vuông nhỏ tại `at`, hai cạnh theo hướng `to` và `side` (phần vuông góc với `to`). */
function square(at: Vec3, to: Vec3, side: Vec3, size: number): Vec3[] | null {
  if (norm(to) < 1e-9) return null;
  const u = unit(to);
  const flat = sub(side, scale(u, dot(side, u)));
  if (norm(flat) < 1e-9) return null;
  const s = Math.min(size, norm(to) / 2);
  const a = add(at, scale(u, s));
  const w = scale(unit(flat), s);
  return [a, add(a, w), add(at, w)];
}

/** Diện tích trên màn của ô vuông `q` đặt tại `at` (càng lớn càng dễ thấy). */
function open(see: (p: Vec3) => { x: number; y: number }, at: Vec3, q: readonly Vec3[]): number {
  const o = see(at);
  const [a, b] = [see(q[0]!), see(q[2]!)];
  return Math.abs((a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x));
}

/** Một vec-tơ bất kỳ không song song với `u`, ưu tiên hướng `want`. */
const sideOf = (u: Vec3, ...want: Vec3[]): Vec3 => want.find((w) => norm(cross(u, w)) > 1e-6 * norm(u) * norm(w)) ?? [0, 0, 0];

/** `see`: phép chiếu lên màn, để chọn phía đặt ô vuông nhìn rõ nhất. */
export function rightMarks(s: FigureState, see?: (p: Vec3) => { x: number; y: number }): Vec3[][] {
  const size = s.base.radius * 0.09;
  const out: Vec3[][] = [];
  const put = (m: Vec3[] | null) => m && out.push(m);
  const nameOf = (kind: 'point' | 'line' | 'face', id: Id) => [...s.ids[kind]].find(([, v]) => v === id)?.[0];
  const point = (id: Id) => {
    const n = nameOf('point', id);
    return n === undefined ? undefined : pointPos(s, n);
  };
  const line = (id: Id) => {
    const n = nameOf('line', id);
    return allLines(s).find((l) => l.id === n);
  };
  const face = (id: Id) => {
    const n = nameOf('face', id);
    const f = allFaces(s).find((x) => x.id === n);
    const plane = f && polygonPlane(f.poly);
    return f && plane ? { plane, poly: f.poly } : undefined;
  };
  const live = s.doc.steps.filter((x) => !x.hiddenByUser && !s.broken.some((b) => b.id === x.id));
  for (const { id, def } of live) {
    if (def.t === 'foot' && def.along === undefined) {
      const p = point(def.p);
      const f = face(def.on);
      const l = line(def.on);
      if (!p || (!f && !l)) continue;
      const H = f ? footOnPlane(f.plane, p) : footOnLine(p, l!.a, sub(l!.b, l!.a));
      const to = sub(p, H);
      const along = f ? [sub(centroid(f.poly), H), sub(f.poly[0]!, H), sub(f.poly[1]!, H)] : [sub(dist(l!.a, H) > dist(l!.b, H) ? l!.a : l!.b, H)];
      put(square(H, to, sideOf(to, ...along), size));
    } else if (def.t === 'rightAt') {
      const [p, at] = [point(def.p), point(def.at)];
      const f = face(def.on);
      const l = line(def.on);
      if (!p || !at || (!f && !l)) continue;
      const to = sub(p, at);
      const along = f ? f.poly.map((q) => sub(q, at)) : [sub(dist(l!.a, at) > dist(l!.b, at) ? l!.a : l!.b, at)];
      // chân trùng điểm sẵn có: chấm và tên điểm đã ở đó nên ô to hơn, và đặt về phía mở rộng nhất trên màn
      const ways = [...along, ...along.map((v) => scale(v, -1))].filter((v) => norm(cross(to, v)) > 1e-6 * norm(to) * norm(v));
      const squares = ways.flatMap((v) => square(at, to, v, size * 1.5) ?? []);
      const boxes = Array.from({ length: squares.length / 3 }, (_, i) => squares.slice(3 * i, 3 * i + 3));
      put(boxes.reduce<Vec3[] | null>((best, q) => (!best || (see && open(see, at, q) > open(see, at, best)) ? q : best), null));
    } else if (def.t === 'triFoot' && def.what === 'alt') {
      const [p, b, c] = [def.at, def.b, def.c].map(point);
      if (!p || !b || !c) continue;
      const H = footOnLine(p, b, sub(c, b));
      put(square(H, sub(p, H), sub(dist(b, H) > dist(c, H) ? b : c, H), size));
    } else if (def.t === 'commonPerp' && def.end === 0) {
      const [l1, l2] = [line(def.l1), line(def.l2)];
      if (!l1 || !l2) continue;
      const got = commonPerpendicular({ a: l1.a, b: l1.b }, { a: l2.a, b: l2.b });
      if (!got.ok) continue;
      const [h, k] = [got.v.a, got.v.b];
      put(square(h, sub(k, h), sub(l1.b, l1.a), size));
      put(square(k, sub(h, k), sub(l2.b, l2.a), size));
    } else if (def.t === 'lineThrough' && def.rel === 'perp') {
      const own = s.lines.find((x) => x.step === id);
      const p = point(def.p);
      const f = face(def.to);
      const l = line(def.to);
      if (!own || !p || (!f && !l)) continue;
      const H = f ? footOnPlane(f.plane, p) : footOnLine(p, l!.a, sub(l!.b, l!.a));
      const d = sub(own.b, own.a);
      const far = dist(own.a, H) > dist(own.b, H) ? own.a : own.b;
      const to = sub(far, H);
      const along = f ? [sub(centroid(f.poly), H), sub(f.poly[0]!, H), sub(f.poly[1]!, H)] : [sub(l!.b, l!.a)];
      put(square(H, norm(to) > 1e-9 ? to : d, sideOf(d, ...along), size));
    } else if (def.t === 'planeThrough' && def.rel === 'perp' && def.p !== undefined) {
      const own = s.planes.find((x) => x.id === nameOf('face', id));
      const l = line(def.to[0]!);
      if (!own || !l) continue;
      const d = sub(l.b, l.a);
      const t = dot(own.plane.n, sub(own.poly[0]!, l.a)) / (dot(own.plane.n, d) || 1);
      const H = add(l.a, scale(d, t));
      const to = sub(dist(l.a, H) > dist(l.b, H) ? l.a : l.b, H);
      put(square(H, to, sideOf(to, sub(centroid(own.poly), H), sub(own.poly[0]!, H), sub(own.poly[1]!, H)), size));
    }
  }
  for (const { draw } of s.measures) {
    if (draw.kind === 'perp' && draw.side) put(square(draw.foot, sub(draw.from, draw.foot), sub(draw.side, draw.foot), size));
    // góc đường với mặt: đoạn phụ nối hai đầu tia, chân ở đầu tia hình chiếu
    if (draw.kind === 'angle' && draw.rays && draw.aux?.[0] && dist(draw.aux[0][0], draw.a) < 1e-9 && dist(draw.aux[0][1], draw.b) < 1e-9)
      put(square(draw.b, sub(draw.a, draw.b), sub(draw.o, draw.b), size));
  }
  return out;
}

/** Hình bình hành nằm trong mặt của `poly`, bao trọn đa giác: cạnh đáy theo cạnh dài nhất, hai cạnh bên xiên. */
export function parallelogramAround(poly: readonly Vec3[], n: Vec3): Vec3[] {
  const edges = poly.map((p, i) => sub(poly[(i + 1) % poly.length]!, p));
  const u = unit(edges.reduce((a, b) => (norm(b) > norm(a) + 1e-9 ? b : a)));
  const w = unit(cross(n, u));
  const c = centroid([...poly]);
  const span = (axis: Vec3) => {
    const t = poly.map((p) => dot(sub(p, c), axis));
    return [Math.min(...t), Math.max(...t)] as const;
  };
  const [u0, u1] = span(u);
  const [w0, w1] = span(w);
  const padU = (u1 - u0) * 0.12;
  const padW = (w1 - w0) * 0.15;
  const skew = (w1 - w0) * 0.45;
  const at = (x: number, y: number) => add(c, add(scale(u, x), scale(w, y)));
  const [lo, hi, bottom, top] = [u0 - padU, u1 + padU, w0 - padW, w1 + padW];
  return [at(lo - skew, bottom), at(hi, bottom), at(hi + skew, top), at(lo, top)];
}
