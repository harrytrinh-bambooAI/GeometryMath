/**
 * Thể tích, diện tích từng phần khi cắt khối, và tỉ số (H3-03). Thuần: không DOM.
 * Đa diện: đo trên hai phần của `splitSolid`. Cầu: công thức chỏm. Nón, trụ: tích phân diện tích viên phân theo chiều cao.
 */
import { formatDecimal } from './format.ts';
import { dot, polygonArea, type Plane } from './geometry.ts';
import { frameOf, radiusAt, sectionOf, turn } from './quadric.ts';
import { GAUSS, sectionInfo } from './sectionArea.ts';
import { measureBody } from './solidMeasure.ts';
import type { Surface } from './solids.ts';
import { cut, uncut, type Cut } from './cutWhy.ts';
import type { Polyhedron } from './cutPlane.ts';
import { splitSolid } from './split.ts';

export interface PartMeasure {
  volume: number;
  /** Gồm cả mặt cắt. */
  totalArea: number;
  /** Phần mặt cong còn lại; đa diện: null. */
  lateralArea: number | null;
}
export interface PartsMeasure {
  /** [phần n·x ≤ d, phần n·x ≥ d]. */
  parts: [PartMeasure, PartMeasure];
  cutArea: number;
  /** V phần 0 chia V phần 1. */
  ratio: number;
  ratioText: string;
}

/** "p/q" khi gọn (q ≤ 100, p ≤ 1000), không thì hai chữ số thập phân. */
export function asFraction(x: number): string {
  for (let q = 1; q <= 100; q++) {
    const p = Math.round(x * q);
    if (p > 0 && p <= 1000 && Math.abs(x * q - p) <= 1e-9 * p) return `${p}/${q}`;
  }
  return formatDecimal(x);
}

/** Diện tích phần x ≤ c của đĩa tâm O bán kính r. */
function segment(r: number, c: number): number {
  if (c >= r) return Math.PI * r * r;
  if (c <= -r) return 0;
  return r * r * (Math.PI - Math.acos(c / r)) + c * Math.sqrt((r - c) * (r + c));
}

function lateralParts(s: Surface, plane: Plane, cutArea: number): [PartMeasure, PartMeasure] {
  const f = frameOf(s);
  const n = turn(f, plane.n);
  const d = plane.d - dot(plane.n, s.center);
  const flat = Math.max(Math.hypot(n[0], n[1]), 1e-300);
  const top = radiusAt(f, f.height);
  const taper = (f.radius - top) / f.height;
  /** Khoảng cách có dấu từ trục tới giao tuyến của mặt cắt với mặt ngang ở độ cao z. */
  const c = (z: number) => (d - n[2] * z) / flat;
  // chỗ giao tuyến bắt đầu / thôi cắt đường tròn: c = ±r, không chia cho độ dốc
  const breaks = [-1, 1]
    .map((side) => (d - side * flat * f.radius) / (n[2] - side * flat * taper))
    .filter((z) => z > 0 && z < f.height);
  const zs = [0, ...breaks.sort((a, b) => a - b), f.height];
  // khoảng cách từ tâm đáy tới mặt phẳng tiếp xúc của mặt xung quanh, như nhau dọc mọi đường sinh
  const reach = f.radius / Math.hypot(1, taper);

  const part = (keep: 1 | -1): PartMeasure => {
    const at = (z: number) => segment(radiusAt(f, z), keep * c(z));
    let volume = 0;
    for (let i = 0; i + 1 < zs.length; i++) {
      const [mid, half] = [(zs[i]! + zs[i + 1]!) / 2, (zs[i + 1]! - zs[i]!) / 2];
      for (const [x, weight] of GAUSS) {
        const angle = (Math.PI / 2) * (x + 1);
        volume += (weight * (Math.PI / 2) * at(mid - half * Math.cos(angle)) * half * Math.sin(angle));
      }
    }
    const low = at(0);
    const high = top > 0 ? at(f.height) : 0;
    // 3V = tổng (khoảng cách từ tâm đáy tới mặt) × diện tích, qua mọi mặt bao quanh phần này
    const lateral = (3 * volume - f.height * high - keep * d * cutArea) / reach;
    return { volume, lateralArea: lateral, totalArea: lateral + low + high + cutArea };
  };
  return [part(1), part(-1)];
}

function sphereParts(s: Surface, plane: Plane, cutArea: number): [PartMeasure, PartMeasure] {
  const R = s.radius;
  const d = plane.d - dot(plane.n, s.center);
  const cap = (h: number): PartMeasure => {
    const lateral = 2 * Math.PI * R * h;
    return { volume: (Math.PI * h * h * (3 * R - h)) / 3, lateralArea: lateral, totalArea: lateral + cutArea };
  };
  return [cap(R + d), cap(R - d)];
}

const done = (parts: [PartMeasure, PartMeasure], cutArea: number): Cut<PartsMeasure> => {
  const ratio = parts[0].volume / parts[1].volume;
  return cut({ parts, cutArea, ratio, ratioText: asFraction(ratio) });
};

export function measureParts(body: Polyhedron & { surfaces?: readonly Surface[] }, plane: Plane): Cut<PartsMeasure> {
  if (body.faces.length) {
    const split = splitSolid(body, plane);
    if (!split.ok) return split;
    const one = (k: 0 | 1): PartMeasure => {
      const m = measureBody(split.v[k])!;
      return { volume: m.volume!, totalArea: m.totalArea!, lateralArea: null };
    };
    const at = new Map(split.v[0].points.map((p) => [p.name, p.pos]));
    return done([one(0), one(1)], polygonArea(split.v[0].cap.map((n) => at.get(n)!)));
  }
  const s = body.surfaces![0]!;
  const section = sectionOf(plane, s);
  if (section.kind === 'none') return uncut('no-section');
  if (section.kind === 'tangent') return uncut(section.points.length > 1 ? 'touch-line' : 'one-point');
  const info = sectionInfo(plane, s);
  const cutArea = info.ok ? info.v.area : section.area;
  const parts = s.kind === 'sphere' ? sphereParts(s, plane, cutArea) : lateralParts(s, plane, cutArea);
  // mặt cắt trùng đáy: một phần rỗng
  if (parts.some((p) => p.volume <= 1e-12 * (parts[0].volume + parts[1].volume))) return uncut('on-face');
  return done(parts, cutArea);
}
