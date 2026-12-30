/**
 * Bộ mô tả khối tính ở trình duyệt (TECH-HINH-3D mục 4.2). Thuần: không DOM, không React.
 * Toạ độ khớp `Builders.java` của máy chủ (kiểm bằng `fixtures/templates.golden.json`): A ở gốc, AB theo trục x,
 * cạnh bên theo z. Hình của đề vẫn lấy từ máy chủ; tệp này chỉ dùng khi học sinh đổi kích thước hoặc kiểu đáy.
 */
import type { Vec3 } from './geometry.ts';
import type { ViewerSolid } from './types.ts';

export type P2 = readonly [number, number];
export type NGon = 3 | 4 | 5 | 6 | 7 | 8;
export type BaseShape =
  | { k: 'triEq'; a: number }
  | { k: 'triRight'; ab: number; ac: number }
  | { k: 'triSides'; ab: number; bc: number; ca: number }
  | { k: 'square'; a: number }
  | { k: 'rect'; a: number; b: number }
  | { k: 'rhombus'; a: number; deg: number }
  | { k: 'para'; a: number; b: number; deg: number }
  /** a = AB, b = CD, h = chiều cao, dx = độ lệch của D so với A theo AB. */
  | { k: 'trapezoid'; a: number; b: number; h: number; dx: number }
  /** A, B, C, D đi ngược chiều kim đồng hồ; được đưa về A ở gốc, AB theo trục x. */
  | { k: 'quad'; pts: readonly [P2, P2, P2, P2] }
  | { k: 'ngon'; n: NGon; a: number };
export type SolidSpec =
  | { k: 'pyramid'; base: BaseShape; h: number; foot: 'center' | 'A' | P2 }
  | { k: 'prism'; base: BaseShape; h: number; shift: P2 }
  /** Chóp cụt: `h` là chiều cao phần còn lại, `ratio` = cạnh đáy trên / cạnh đáy dưới, `foot` là chân đỉnh đã bỏ. */
  | { k: 'pyramidFrustum'; base: BaseShape; h: number; ratio: number; foot: 'center' | 'A' | P2 }
  | { k: 'coneFrustum'; r: number; r2: number; h: number }
  /** Lập phương: một tham số giữ cả ba cạnh bằng nhau. */
  | { k: 'cube'; a: number }
  | { k: 'cone'; r: number; h: number }
  | { k: 'coneRl'; r: number; l: number }
  | { k: 'cylinder'; r: number; h: number }
  | { k: 'sphere'; r: number }
  | { k: 'sphereCube'; a: number };

export interface Surface {
  kind: 'cone' | 'cylinder' | 'sphere';
  center: Vec3;
  radius: number;
  axis?: Vec3;
  apex?: Vec3;
  height?: number;
  /** Nón cụt: bán kính đáy trên. Khi đó `apex` là đỉnh đã bỏ và `height` là chiều cao phần còn lại. */
  topRadius?: number;
}
export interface SolidParam {
  key: string;
  value: number;
  min: number;
  max: number;
}
/** Đỉnh điều khiển những tham số nào, và điểm nào đứng yên khi đổi chúng (TECH mục 3.2). */
export interface Control {
  params: string[];
  anchor: string;
}
export interface BuiltSolid extends ViewerSolid {
  surfaces: Surface[];
  params: SolidParam[];
  controls: Record<string, Control>;
  model: SolidSpec;
}
export type BuildResult =
  | { ok: true; solid: BuiltSolid }
  | { ok: false; why: 'degenerate' | 'contradictory'; message: string };

class BuildError extends Error {
  why: 'degenerate' | 'contradictory';
  constructor(why: 'degenerate' | 'contradictory', message: string) {
    super(message);
    this.why = why;
  }
}
function positive(...vs: number[]) {
  if (!vs.every((v) => Number.isFinite(v) && v > 0)) throw new BuildError('degenerate', 'kích thước phải lớn hơn 0');
}
function finite(...vs: number[]) {
  if (!vs.every(Number.isFinite)) throw new BuildError('degenerate', 'toạ độ không hợp lệ');
}

const LETTERS = 'ABCDEFGH';
const UP: Vec3 = [0, 0, 1];

function normalizedQuad(pts: readonly P2[]): P2[] {
  finite(...pts.flat());
  const [ox, oy] = pts[0]!;
  const len = Math.hypot(pts[1]![0] - ox, pts[1]![1] - oy);
  positive(len);
  const c = (pts[1]![0] - ox) / len;
  const s = (pts[1]![1] - oy) / len;
  return pts.map(([x, y]) => [(x - ox) * c + (y - oy) * s, (y - oy) * c - (x - ox) * s]);
}
/** Đa giác phải lồi, đi ngược chiều kim đồng hồ, diện tích lớn hơn 1e-3 lần bình phương cỡ hình (mục 3.3). */
function assertConvex(q: readonly P2[]) {
  const size2 = Math.max(...q.map(([x, y]) => x * x + y * y));
  let area = 0;
  for (let i = 0; i < q.length; i++) {
    const a = q[i]!;
    const b = q[(i + 1) % q.length]!;
    const c = q[(i + 2) % q.length]!;
    area += (a[0] * b[1] - b[0] * a[1]) / 2;
    if ((b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]) <= 1e-9 * size2) {
      throw new BuildError('degenerate', 'đáy phải là đa giác lồi');
    }
  }
  if (area <= 1e-3 * size2) throw new BuildError('degenerate', 'đáy quá dẹt');
}

function basePoints(b: BaseShape): P2[] {
  switch (b.k) {
    case 'triEq':
      positive(b.a);
      return [[0, 0], [b.a, 0], [b.a / 2, (b.a * Math.sqrt(3)) / 2]];
    case 'triRight':
      positive(b.ab, b.ac);
      return [[0, 0], [b.ab, 0], [0, b.ac]];
    case 'triSides': {
      const { ab, bc, ca } = b;
      positive(ab, bc, ca);
      const max = Math.max(ab, bc, ca);
      if (ab + bc + ca - max <= max * (1 + 1e-9)) {
        throw new BuildError('contradictory', 'ba cạnh đáy không tạo thành tam giác (vi phạm bất đẳng thức)');
      }
      const x = (ab * ab + ca * ca - bc * bc) / (2 * ab);
      return [[0, 0], [ab, 0], [x, Math.sqrt(ca * ca - x * x)]];
    }
    case 'square':
      positive(b.a);
      return [[0, 0], [b.a, 0], [b.a, b.a], [0, b.a]];
    case 'rect':
      positive(b.a, b.b);
      return [[0, 0], [b.a, 0], [b.a, b.b], [0, b.b]];
    case 'rhombus':
    case 'para': {
      const side = b.k === 'para' ? b.b : b.a;
      positive(b.a, side, b.deg, 180 - b.deg);
      const t = (b.deg * Math.PI) / 180;
      const x = side * Math.cos(t);
      const y = side * Math.sin(t);
      return [[0, 0], [b.a, 0], [b.a + x, y], [x, y]];
    }
    case 'trapezoid':
      positive(b.a, b.b, b.h);
      finite(b.dx);
      return [[0, 0], [b.a, 0], [b.dx + b.b, b.h], [b.dx, b.h]];
    case 'quad': {
      const q = normalizedQuad(b.pts);
      assertConvex(q);
      return q;
    }
    case 'ngon': {
      positive(b.a);
      const out: P2[] = [[0, 0]];
      for (let k = 0; k < b.n - 1; k++) {
        const [x, y] = out[k]!;
        const t = (2 * Math.PI * k) / b.n;
        out.push([x + b.a * Math.cos(t), y + b.a * Math.sin(t)]);
      }
      return out;
    }
  }
}

/** Tham số của đáy và đỉnh đáy nào điều khiển tham số nào. `q` là toạ độ đáy đã dựng. */
function baseControls(b: BaseShape, q: readonly P2[]): { values: Array<[string, number]>; controls: Record<string, Control> } {
  const c = (anchor: string, ...params: string[]): Control => ({ params, anchor });
  switch (b.k) {
    case 'triEq':
      return { values: [['a', b.a]], controls: { A: c('B', 'a'), B: c('A', 'a'), C: c('A', 'a') } };
    case 'triRight':
      return { values: [['ab', b.ab], ['ac', b.ac]], controls: { A: c('C', 'ab', 'ac'), B: c('A', 'ab'), C: c('A', 'ac') } };
    case 'triSides':
      return { values: [['ab', b.ab], ['bc', b.bc], ['ca', b.ca]], controls: { A: c('C', 'ab', 'ca'), B: c('A', 'ab'), C: c('A', 'bc', 'ca') } };
    case 'square':
      return { values: [['a', b.a]], controls: { A: c('C', 'a'), B: c('A', 'a'), C: c('A', 'a'), D: c('A', 'a') } };
    case 'rect':
      return { values: [['a', b.a], ['b', b.b]], controls: { A: c('C', 'a', 'b'), B: c('A', 'a'), C: c('A', 'a', 'b'), D: c('A', 'b') } };
    case 'rhombus':
      return { values: [['a', b.a], ['deg', b.deg]], controls: { A: c('C', 'a'), B: c('A', 'a'), C: c('A', 'a', 'deg'), D: c('A', 'deg') } };
    case 'para':
      return { values: [['a', b.a], ['b', b.b], ['deg', b.deg]], controls: { A: c('C', 'a', 'b'), B: c('A', 'a'), C: c('A', 'a', 'b'), D: c('A', 'b', 'deg') } };
    case 'trapezoid':
      return { values: [['a', b.a], ['b', b.b], ['h0', b.h], ['dx', b.dx]], controls: { A: c('C', 'a'), B: c('A', 'a'), C: c('A', 'b', 'h0'), D: c('A', 'h0', 'dx') } };
    case 'quad':
      return {
        values: [['bx', q[1]![0]], ['cx', q[2]![0]], ['cy', q[2]![1]], ['dx', q[3]![0]], ['dy', q[3]![1]]],
        controls: { B: c('A', 'bx'), C: c('A', 'cx', 'cy'), D: c('A', 'dx', 'dy') },
      };
    case 'ngon':
      return {
        values: [['a', b.a]],
        controls: Object.fromEntries(q.map((_, i) => [LETTERS[i]!, c(i === 0 ? 'B' : 'A', 'a')])),
      };
  }
}

const COORD_KEYS = new Set(['dx', 'cx', 'cy', 'dy']);
function limits(key: string): [number, number] {
  if (key === 'deg') return [1, 179];
  if (key === 'ratio') return [0.05, 0.95];
  return COORD_KEYS.has(key) ? [-1000, 1000] : [0.1, 1000];
}
const toParams = (values: Array<[string, number]>): SolidParam[] =>
  values.map(([key, value]) => {
    const [min, max] = limits(key);
    return { key, value, min, max };
  });

type Body = Omit<BuiltSolid, 'model' | 'params'> & { values: Array<[string, number]> };

interface Poly {
  points: BuiltSolid['points'];
  edges: Array<[string, string]>;
  faces: string[][];
  names: string[];
}
/** Đáy (và đáy trên nếu có `top`): tên, cạnh, mặt theo đúng thứ tự của máy chủ. */
function polyhedron(q: readonly P2[], top?: { h: number; shift: P2 }): Poly {
  const names = q.map((_, i) => LETTERS[i]!);
  const next = (i: number) => (i + 1) % names.length;
  const points: BuiltSolid['points'] = q.map(([x, y], i) => ({ name: names[i]!, pos: [x, y, 0] }));
  const edges: Array<[string, string]> = names.map((n, i) => [n, names[next(i)]!]);
  const faces: string[][] = [names];
  if (top) {
    const up = names.map((n) => `${n}′`);
    q.forEach(([x, y], i) => points.push({ name: up[i]!, pos: [x + top.shift[0], y + top.shift[1], top.h] }));
    up.forEach((n, i) => edges.push([n, up[next(i)]!]));
    names.forEach((n, i) => edges.push([n, up[i]!]));
    faces.push(up, ...names.map((n, i) => [n, names[next(i)]!, up[next(i)]!, up[i]!]));
  }
  return { points, edges, faces, names };
}

function pyramid(spec: Extract<SolidSpec, { k: 'pyramid' }>): Body {
  positive(spec.h);
  const q = basePoints(spec.base);
  const { points, edges, faces, names } = polyhedron(q);
  const mean: P2 = [q.reduce((s, p) => s + p[0], 0) / q.length, q.reduce((s, p) => s + p[1], 0) / q.length];
  const foot: P2 = spec.foot === 'center' ? mean : spec.foot === 'A' ? q[0]! : spec.foot;
  finite(...foot);
  points.push({ name: 'S', pos: [foot[0], foot[1], spec.h] });
  names.forEach((n, i) => {
    edges.push(['S', n]);
    faces.push(['S', n, names[(i + 1) % names.length]!]);
  });
  // chân đường cao trùng một đỉnh thì cạnh bên đó là đường cao; không thì thêm O (tâm) hoặc H và đoạn S–chân
  if (!q.some((p) => Math.hypot(p[0] - foot[0], p[1] - foot[1]) < 1e-9)) {
    const name = spec.foot === 'center' ? 'O' : names.includes('H') ? 'K' : 'H';
    points.push({ name, pos: [foot[0], foot[1], 0] });
    edges.push(['S', name]);
  }
  const base = baseControls(spec.base, q);
  return {
    points,
    edges,
    faces,
    surfaces: [],
    values: [...base.values, ['h', spec.h]],
    controls: { ...base.controls, S: { params: ['h'], anchor: 'A' } },
  };
}

function prism(spec: Extract<SolidSpec, { k: 'prism' }>): Body {
  positive(spec.h);
  finite(...spec.shift);
  const q = basePoints(spec.base);
  const { points, edges, faces, names } = polyhedron(q, { h: spec.h, shift: spec.shift });
  const base = baseControls(spec.base, q);
  const controls = { ...base.controls };
  for (const n of names) controls[`${n}′`] = { params: ['h'], anchor: n };
  return { points, edges, faces, surfaces: [], values: [...base.values, ['h', spec.h]], controls };
}

function pyramidFrustum(spec: Extract<SolidSpec, { k: 'pyramidFrustum' }>): Body {
  positive(spec.h, spec.ratio);
  if (spec.ratio >= 1 - 1e-9) throw new BuildError('contradictory', 'đáy trên phải nhỏ hơn đáy dưới');
  const q = basePoints(spec.base);
  const mean: P2 = [q.reduce((s, p) => s + p[0], 0) / q.length, q.reduce((s, p) => s + p[1], 0) / q.length];
  const [fx, fy] = spec.foot === 'center' ? mean : spec.foot === 'A' ? q[0]! : spec.foot;
  finite(fx, fy);
  const k = spec.ratio;
  const { points, edges, faces, names } = polyhedron(q, { h: spec.h, shift: [0, 0] });
  q.forEach(([x, y], i) => (points[q.length + i]!.pos = [fx + k * (x - fx), fy + k * (y - fy), spec.h]));
  const base = baseControls(spec.base, q);
  const controls = { ...base.controls };
  for (const n of names) controls[`${n}′`] = { params: ['h', 'ratio'], anchor: n };
  return { points, edges, faces, surfaces: [], values: [...base.values, ['h', spec.h], ['ratio', k]], controls };
}

function coneFrustum({ r, r2, h }: Extract<SolidSpec, { k: 'coneFrustum' }>): Body {
  positive(r, r2, h);
  if (r2 >= r * (1 - 1e-9)) throw new BuildError('contradictory', 'bán kính đáy trên phải nhỏ hơn đáy dưới');
  return {
    points: [{ name: 'O', pos: [0, 0, 0] }, { name: 'O′', pos: [0, 0, h] }, { name: 'M', pos: [r, 0, 0] }, { name: 'M′', pos: [r2, 0, h] }],
    edges: [['O', 'O′'], ['O', 'M'], ['O′', 'M′'], ['M', 'M′']],
    faces: [],
    surfaces: [{ kind: 'cone', center: [0, 0, 0], radius: r, axis: UP, apex: [0, 0, (h * r) / (r - r2)], height: h, topRadius: r2 }],
    values: [['r', r], ['r2', r2], ['h', h]],
    controls: {
      M: { params: ['r'], anchor: 'O' },
      'M′': { params: ['r2', 'h'], anchor: 'O' },
      'O′': { params: ['h'], anchor: 'O' },
    },
  };
}

function cube(a: number, sphere: boolean): Body {
  positive(a);
  const { points, edges, faces } = polyhedron(basePoints({ k: 'square', a }), { h: a, shift: [0, 0] });
  const controls: Record<string, Control> = Object.fromEntries(points.map((p) => [p.name, { params: ['a'], anchor: 'A' }]));
  controls.A = { params: ['a'], anchor: 'C′' };
  const surfaces: Surface[] = [];
  if (sphere) {
    const center: Vec3 = [a / 2, a / 2, a / 2];
    points.push({ name: 'I', pos: center });
    surfaces.push({ kind: 'sphere', center, radius: (a * Math.sqrt(3)) / 2 });
  }
  return { points, edges, faces, surfaces, values: [['a', a]], controls };
}

function cone(r: number, h: number, values: Array<[string, number]>, apexParam: string): Body {
  positive(r, h);
  const apex: Vec3 = [0, 0, h];
  return {
    points: [{ name: 'S', pos: apex }, { name: 'O', pos: [0, 0, 0] }, { name: 'M', pos: [r, 0, 0] }],
    edges: [['S', 'O'], ['O', 'M'], ['S', 'M']],
    faces: [],
    surfaces: [{ kind: 'cone', center: [0, 0, 0], radius: r, axis: UP, apex }],
    values,
    controls: { S: { params: [apexParam], anchor: 'O' }, M: { params: ['r'], anchor: 'O' } },
  };
}

function body(spec: SolidSpec): Body {
  switch (spec.k) {
    case 'pyramid':
      return pyramid(spec);
    case 'prism':
      return prism(spec);
    case 'pyramidFrustum':
      return pyramidFrustum(spec);
    case 'coneFrustum':
      return coneFrustum(spec);
    case 'cube':
      return cube(spec.a, false);
    case 'sphereCube':
      return cube(spec.a, true);
    case 'cone':
      return cone(spec.r, spec.h, [['r', spec.r], ['h', spec.h]], 'h');
    case 'coneRl': {
      positive(spec.r, spec.l);
      if (spec.l <= spec.r * (1 + 1e-9)) throw new BuildError('contradictory', 'đường sinh phải dài hơn bán kính đáy');
      return cone(spec.r, Math.sqrt(spec.l * spec.l - spec.r * spec.r), [['r', spec.r], ['l', spec.l]], 'l');
    }
    case 'cylinder': {
      const { r, h } = spec;
      positive(r, h);
      return {
        points: [{ name: 'O', pos: [0, 0, 0] }, { name: 'O′', pos: [0, 0, h] }, { name: 'M', pos: [r, 0, 0] }, { name: 'M′', pos: [r, 0, h] }],
        edges: [['O', 'O′'], ['O', 'M'], ['O′', 'M′'], ['M', 'M′']],
        faces: [],
        surfaces: [{ kind: 'cylinder', center: [0, 0, 0], radius: r, axis: UP, height: h }],
        values: [['r', r], ['h', h]],
        controls: {
          M: { params: ['r'], anchor: 'O' },
          'M′': { params: ['r', 'h'], anchor: 'O' },
          'O′': { params: ['h'], anchor: 'O' },
        },
      };
    }
    case 'sphere':
      positive(spec.r);
      return {
        points: [{ name: 'O', pos: [0, 0, 0] }, { name: 'M', pos: [spec.r, 0, 0] }],
        edges: [['O', 'M']],
        faces: [],
        surfaces: [{ kind: 'sphere', center: [0, 0, 0], radius: spec.r }],
        values: [['r', spec.r]],
        controls: { M: { params: ['r'], anchor: 'O' } },
      };
  }
}

/** Đường tròn cho bộ vẽ hiện tại (cùng quy ước mã với `adapter.fromScene`). */
function circlesOf(surfaces: readonly Surface[]): NonNullable<ViewerSolid['circles']> {
  return surfaces.flatMap((s, i) => {
    const { center, radius } = s;
    if (s.kind === 'cone' && s.topRadius === undefined) return [{ id: `đáy-${i}`, center, radius, normal: UP }];
    if (s.kind !== 'sphere') {
      return [
        { id: `đáy-dưới-${i}`, center, radius, normal: UP },
        { id: `đáy-trên-${i}`, center: [center[0], center[1], center[2] + s.height!] as Vec3, radius: s.topRadius ?? radius, normal: UP },
      ];
    }
    return [
      { id: `xích-đạo-${i}`, center, radius, normal: UP },
      { id: `kinh-tuyến-${i}`, center, radius, normal: [0, 1, 0] as Vec3 },
    ];
  });
}

export function buildSolid(spec: SolidSpec): BuildResult {
  try {
    const { values, ...rest } = body(spec);
    return { ok: true, solid: { ...rest, circles: circlesOf(rest.surfaces), params: toParams(values), model: spec } };
  } catch (e) {
    if (e instanceof BuildError) return { ok: false, why: e.why, message: e.message };
    throw e;
  }
}

/** Đổi một tham số (khoá theo `BuiltSolid.params`), chặn trong khoảng cho phép. Khoá lạ: trả nguyên `spec`. */
export function setParam(spec: SolidSpec, key: string, value: number): SolidSpec {
  const built = buildSolid(spec);
  if (!Number.isFinite(value) || !built.ok || !built.solid.params.some((p) => p.key === key)) return spec;
  const [min, max] = limits(key);
  const v = Math.min(max, Math.max(min, value));
  if (spec.k !== 'pyramid' && spec.k !== 'prism' && spec.k !== 'pyramidFrustum') return { ...spec, [key]: v } as SolidSpec;
  if (key === 'h') return { ...spec, h: v };
  if (key === 'ratio') return { ...spec, ratio: v } as SolidSpec;
  const base = spec.base;
  if (base.k !== 'quad') return { ...spec, base: { ...base, [key === 'h0' ? 'h' : key]: v } as BaseShape };
  const pts = normalizedQuad(base.pts).map((p) => [...p]) as [number, number][];
  const [i, j] = ({ bx: [1, 0], cx: [2, 0], cy: [2, 1], dx: [3, 0], dy: [3, 1] } as Record<string, [number, number]>)[key]!;
  pts[i]![j] = v;
  return { ...spec, base: { k: 'quad', pts: pts as unknown as [P2, P2, P2, P2] } };
}

/** Bộ dựng của máy chủ (`scene.template`, `scene.params`) → mô tả khối. Mã lạ hoặc thiếu tham số: null. */
export function specOfTemplate(template: string, params: Readonly<Record<string, number>>): SolidSpec | null {
  const need = (...keys: string[]) => (keys.every((k) => typeof params[k] === 'number') ? keys.map((k) => params[k]!) : null);
  const make = <T>(keys: string[], f: (...v: number[]) => T): T | null => {
    const v = need(...keys);
    return v ? f(...v) : null;
  };
  const prismOf = (base: BaseShape, h: number): SolidSpec => ({ k: 'prism', base, h, shift: [0, 0] });
  switch (template) {
    case 'pyramid':
      return make(['a', 'h'], (a, h): SolidSpec => ({ k: 'pyramid', base: { k: 'square', a: a! }, h: h!, foot: 'center' }));
    case 'pyramid_square_sa':
      return make(['a', 'sa'], (a, sa): SolidSpec => ({ k: 'pyramid', base: { k: 'square', a: a! }, h: sa!, foot: 'A' }));
    case 'prism':
      return make(['a', 'h'], (a, h) => prismOf({ k: 'triEq', a: a! }, h!));
    case 'prism_tri_right':
      return make(['ab', 'ac', 'h'], (ab, ac, h) => prismOf({ k: 'triRight', ab: ab!, ac: ac! }, h!));
    case 'prism_tri_sides':
      return make(['ab', 'bc', 'ca', 'h'], (ab, bc, ca, h) => prismOf({ k: 'triSides', ab: ab!, bc: bc!, ca: ca! }, h!));
    case 'box':
      return make(['a', 'b', 'c'], (a, b, c) => prismOf({ k: 'rect', a: a!, b: b! }, c!));
    case 'cube':
      return make(['a'], (a): SolidSpec => ({ k: 'cube', a: a! }));
    case 'cone':
      return make(['r', 'h'], (r, h): SolidSpec => ({ k: 'cone', r: r!, h: h! }));
    case 'cone_rl':
      return make(['r', 'l'], (r, l): SolidSpec => ({ k: 'coneRl', r: r!, l: l! }));
    case 'cylinder':
      return make(['r', 'h'], (r, h): SolidSpec => ({ k: 'cylinder', r: r!, h: h! }));
    case 'sphere':
      return make(['r'], (r): SolidSpec => ({ k: 'sphere', r: r! }));
    case 'sphere_circum_cube':
      return make(['a'], (a): SolidSpec => ({ k: 'sphereCube', a: a! }));
    default:
      return null;
  }
}
