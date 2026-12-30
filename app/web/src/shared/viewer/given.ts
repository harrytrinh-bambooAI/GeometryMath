/**
 * "Đặt theo đề" (H2-07; TECH mục 4.3): mỗi dữ kiện là một số đo có giá trị đích, các tham số chưa biết của khối được
 * giải số trên `buildSolid` (bình phương tối thiểu có chặn, nhiều điểm xuất phát, số bước có trần). Thuần: không DOM.
 * Khi còn khoá, dữ kiện trùng đại lượng đề hỏi bị từ chối TRƯỚC khi nhìn tới số nhập vào, và chỉ xét trên hình của đề.
 */
import { dihedralAngle } from './angles.ts';
import { concealmentOf, decide, givenLengths } from './conceal.ts';
import { centroid, cross, dist, dot, lineLineDistance, norm, planeFrom3, polygonPlane, signedDist, sub, type Vec3 } from './geometry.ts';
import { resolveMeasure, sameMeasure, type GeoMeasure } from './measures.ts';
import { buildSolid, setParam, type BuiltSolid, type P2, type SolidSpec } from './solids.ts';
import { triPoint, type TriCenter } from './triangle.ts';
import type { MeasureRef, ViewerSolid } from './types.ts';

export type GivenMeas =
  | { kind: 'len'; a: string; b: string }
  | { kind: 'ang3'; a: string; o: string; b: string }
  | { kind: 'linePlane'; line: [string, string]; plane: string[] }
  | { kind: 'planePlane'; p1: string[]; p2: string[] }
  | { kind: 'dihedral'; p: string; edge: [string, string]; q: string }
  | { kind: 'dpp'; p: string; plane: string[] }
  | { kind: 'dll'; l1: [string, string]; l2: [string, string] };
/** `value`: độ dài theo đơn vị của đề (a = 1) hoặc góc tính bằng độ. `label`: chữ học sinh thấy. */
export interface Fact {
  meas: GivenMeas;
  value: number;
  label: string;
}
/** Chân đường cao đặt theo tên. `center`: tâm đáy (điểm O). `free`: chưa biết, `footX` và `footY` là ẩn. */
export type FootRule =
  | { at: 'center' }
  | { at: 'free' }
  | { at: 'vertex'; v: string }
  | { at: 'mid'; of: [string, string] }
  | { at: TriCenter; of: [string, string, string] };

export type GivenCode =
  | 'solved'
  | 'redundant'
  | 'multiple'
  | 'missing'
  | 'conflict'
  | 'no-solution'
  | 'locked'
  | 'bad-value'
  | 'unknown-object'
  | 'too-many';

export type GivenResult =
  | {
      ok: true;
      code: 'solved' | 'redundant' | 'multiple';
      spec: SolidSpec;
      /** Dữ kiện thừa nhưng khớp. */
      extra: Fact[];
      /** Các hình khác cũng thoả, gần hình đang có trước. */
      others: SolidSpec[];
      /** Tham số vừa suy ra; `null`: thuộc đại lượng đang ẩn, không đưa số ra màn. */
      derived: Array<{ key: string; value: number | null }>;
      /** Mọi tham số của khối không được hiện số (thanh trượt, câu báo). */
      hiddenParams: string[];
    }
  /** `spec`: phần đã biết được đặt, phần còn lại giữ gần hình đang hiện. */
  | { ok: false; why: 'missing'; free: string[]; spec?: SolidSpec; hiddenParams: string[] }
  | { ok: false; why: 'conflict' | 'no-solution' | 'locked' | 'bad-value' | 'unknown-object'; fact: Fact }
  | { ok: false; why: 'too-many' };

export const GIVEN_HINT: Record<GivenCode, string> = {
  solved: 'Đã đặt hình theo đề.',
  redundant: 'Đã đặt hình theo đề. Dữ kiện thừa đã suy ra được từ các dữ kiện trước.',
  multiple: 'Có nhiều hình thoả dữ kiện, đang hiện hình gần hình cũ nhất.',
  missing: 'Còn thiếu dữ kiện. Em cho thêm chiều cao, cạnh bên hoặc một góc.',
  conflict: 'Dữ kiện này không khớp với các dữ kiện trước. Em kiểm lại đề.',
  'no-solution': 'Không có hình nào thoả dữ kiện này. Em kiểm lại số đã nhập.',
  locked: 'Số đo này đang khoá cùng đại lượng đề hỏi nên chưa nhập được. Em chọn dữ kiện khác.',
  'bad-value': 'Độ dài phải lớn hơn 0, góc nằm từ 0 đến 180 độ.',
  'unknown-object': 'Hình này không có điểm hoặc kích thước em vừa chọn.',
  'too-many': 'Còn quá nhiều kích thước chưa biết. Em chọn đáy và chân đường cao trước.',
};

const MAX_UNKNOWNS = 6;
/** Trần số lần dựng khối: tìm nghiệm, rồi (nếu không có) tìm dữ kiện gây lỗi. Giữ một lần giải dưới 50 ms. */
const MAX_BUILDS = 900;
const MAX_BLAME_BUILDS = 450;
const SOLVED = 1e-8;

// ------------------------------------------------------------------ đo trên một khối
function positions(solid: ViewerSolid): Map<string, Vec3> {
  const at = new Map(solid.points.map((p) => [p.name, p.pos]));
  // tâm đáy gọi theo quy ước đề, kể cả khi hình không gửi điểm đó
  const [base, top] = solid.faces;
  if (base && !at.has('O')) at.set('O', centroid(base.map((n) => at.get(n)!)));
  if (top?.every((n) => n.endsWith('′')) && !at.has('O′')) at.set('O′', centroid(top.map((n) => at.get(n)!)));
  return at;
}
const degrees = (y: number, x: number) => (Math.atan2(y, x) * 180) / Math.PI;
const isAngle = (m: GivenMeas) => m.kind !== 'len' && m.kind !== 'dpp' && m.kind !== 'dll';
const namesOf = (m: GivenMeas): string[] => Object.entries(m).flatMap(([k, v]) => (k === 'kind' ? [] : [v as string | string[]].flat()));

function valueAt(at: ReadonlyMap<string, Vec3>, m: GivenMeas): number | null {
  if (namesOf(m).some((n) => !at.has(n))) return null;
  const P = (n: string) => at.get(n)!;
  const dir = ([a, b]: [string, string]) => sub(P(b), P(a));
  const plane = (ns: string[]) => (ns.length === 3 ? planeFrom3(P(ns[0]!), P(ns[1]!), P(ns[2]!)) : polygonPlane(ns.map(P)));
  const flat = (d: Vec3) => norm(d) <= 1e-9;
  switch (m.kind) {
    case 'len':
      return dist(P(m.a), P(m.b));
    case 'ang3': {
      const u = sub(P(m.a), P(m.o));
      const v = sub(P(m.b), P(m.o));
      return flat(u) || flat(v) ? null : degrees(norm(cross(u, v)), dot(u, v));
    }
    case 'linePlane': {
      const d = dir(m.line);
      const pl = plane(m.plane);
      return !pl || flat(d) ? null : degrees(Math.abs(dot(d, pl.n)), norm(cross(d, pl.n)));
    }
    case 'planePlane': {
      const [p, q] = [plane(m.p1), plane(m.p2)];
      return !p || !q ? null : degrees(norm(cross(p.n, q.n)), Math.abs(dot(p.n, q.n)));
    }
    case 'dihedral': {
      const g = dihedralAngle(P(m.p), { a: P(m.edge[0]), b: P(m.edge[1]) }, P(m.q));
      return g.ok ? g.v.deg : null;
    }
    case 'dpp': {
      const pl = plane(m.plane);
      return pl ? Math.abs(signedDist(pl, P(m.p))) : null;
    }
    case 'dll': {
      const [d1, d2] = [dir(m.l1), dir(m.l2)];
      return flat(d1) || flat(d2) ? null : lineLineDistance(P(m.l1[0]), d1, P(m.l2[0]), d2);
    }
  }
}
/** Giá trị của một số đo trên khối; null: thiếu điểm hoặc hình suy biến. */
export const factValue = (solid: BuiltSolid | ViewerSolid, m: GivenMeas): number | null => valueAt(positions(solid), m);

// ------------------------------------------------------------------ tham số
type Numbers = Record<string, number>;
const poly = (spec: SolidSpec): spec is Extract<SolidSpec, { k: 'pyramid' | 'prism' }> => spec.k === 'pyramid' || spec.k === 'prism';

/** Đặt một tham số, không chặn theo khoảng của thanh trượt (bộ giải tự chặn). */
function write(spec: SolidSpec, key: string, v: number): SolidSpec {
  if (spec.k === 'pyramid' && (key === 'footX' || key === 'footY')) {
    const foot = spec.foot as P2;
    return { ...spec, foot: key === 'footX' ? [v, foot[1]] : [foot[0], v] };
  }
  if (!poly(spec)) return { ...spec, [key]: v } as SolidSpec;
  if (key === 'h') return { ...spec, h: v };
  if (spec.base.k === 'quad') return setParam(spec, key, v);
  return { ...spec, base: { ...spec.base, [key === 'h0' ? 'h' : key]: v } } as SolidSpec;
}

/** Đặt chân đường cao theo tên, tính lại mỗi khi đáy đổi. */
function place(spec: SolidSpec, rule: FootRule | undefined): SolidSpec | null {
  if (spec.k !== 'pyramid' || !rule || rule.at === 'free') return spec;
  if (rule.at === 'center') return { ...spec, foot: 'center' };
  if (rule.at === 'vertex' && rule.v === 'A') return { ...spec, foot: 'A' };
  const r = buildSolid({ ...spec, foot: 'center', h: 1 });
  if (!r.ok) return null;
  const at = positions(r.solid);
  const names = rule.at === 'vertex' ? [rule.v] : rule.of;
  if (names.some((n) => !at.has(n))) return null;
  const ps = names.map((n) => at.get(n)!);
  let p = centroid(ps);
  if (rule.at !== 'vertex' && rule.at !== 'mid') {
    const c = triPoint(ps[0]!, ps[1]!, ps[2]!, rule.at);
    if (!c.ok) return null;
    p = c.v;
  }
  return { ...spec, foot: [p[0], p[1]] };
}

function limits(key: string): [number, number] {
  if (key === 'deg') return [1, 179];
  return /^(footX|footY|bx|cx|cy|dx|dy)$/.test(key) ? [-1e4, 1e4] : [1e-3, 1e4];
}

// ------------------------------------------------------------------ bộ giải
interface Problem {
  keys: string[];
  /** Cỡ của từng ẩn: bộ giải làm việc với x / scale. */
  scale: number[];
  specAt(x: number[]): SolidSpec | null;
  budget: number;
}
function residuals(pb: Problem, facts: readonly Fact[], x: number[]): number[] | null {
  if (pb.budget-- <= 0) return null;
  const spec = pb.specAt(x);
  if (!spec) return null;
  const r = buildSolid(spec);
  if (!r.ok) return null;
  const at = positions(r.solid);
  const out: number[] = [];
  for (const f of facts) {
    const v = valueAt(at, f.meas);
    if (v === null || !Number.isFinite(v)) return null;
    out.push(isAngle(f.meas) ? ((v - f.value) * Math.PI) / 180 : (v - f.value) / f.value);
  }
  return out;
}
const worst = (r: number[]) => r.reduce((m, v) => Math.max(m, Math.abs(v)), 0);
const cost = (r: number[]) => r.reduce((s, v) => s + v * v, 0);

function jacobian(pb: Problem, facts: readonly Fact[], x: number[], r: number[]): number[][] {
  const J = r.map(() => x.map(() => 0));
  x.forEach((v, j) => {
    const nudge = (h: number) => residuals(pb, facts, x.map((w, k) => (k === j ? v + h : w)));
    let h = 1e-7 * pb.scale[j]!;
    let next = nudge(h);
    // sát biên không dựng được khối thì thử bước lùi
    if (!next) next = nudge((h = -h));
    next?.forEach((n, i) => (J[i]![j] = ((n - r[i]!) / h) * pb.scale[j]!));
  });
  return J;
}

function gauss(m: number[][]): number[] | null {
  const n = m.length;
  for (let c = 0; c < n; c++) {
    let p = c;
    for (let i = c + 1; i < n; i++) if (Math.abs(m[i]![c]!) > Math.abs(m[p]![c]!)) p = i;
    if (!(Math.abs(m[p]![c]!) > 1e-300)) return null;
    [m[c], m[p]] = [m[p]!, m[c]!];
    for (let i = 0; i < n; i++) {
      if (i === c) continue;
      const k = m[i]![c]! / m[c]![c]!;
      for (let j = c; j <= n; j++) m[i]![j]! -= k * m[c]![j]!;
    }
  }
  return m.map((row, i) => row[n]! / row[i]!);
}

/** Levenberg–Marquardt từ một điểm xuất phát, có chặn. Trả điểm dừng và sai số lớn nhất ở đó. */
function descend(pb: Problem, facts: readonly Fact[], start: number[]): { x: number[]; err: number } | null {
  let x = start;
  let r = residuals(pb, facts, x);
  if (!r) return null;
  let lambda = 1e-3;
  for (let iter = 0; iter < 30 && worst(r) > 1e-11 && lambda < 1e9; iter++) {
    const J = jacobian(pb, facts, x, r);
    let moved = false;
    while (!moved && lambda < 1e9) {
      const m = x.map((_, i) => [
        ...x.map((__, j) => J.reduce((s, row) => s + row[i]! * row[j]!, 0) + (i === j ? lambda : 0)),
        -J.reduce((s, row, k) => s + row[i]! * r![k]!, 0),
      ]);
      const step = gauss(m);
      if (!step) return { x, err: worst(r) };
      const next = x.map((v, j) => {
        const [lo, hi] = limits(pb.keys[j]!);
        return Math.min(hi, Math.max(lo, v + step[j]! * pb.scale[j]!));
      });
      const rn = residuals(pb, facts, next);
      if (rn && cost(rn) < cost(r)) {
        // tiến quá chậm: coi như đã tới đáy
        const stalled = cost(rn) > cost(r) * 0.999 && worst(rn) > SOLVED;
        [x, r, moved] = [next, rn, true];
        lambda = stalled ? 1e9 : Math.max(1e-9, lambda / 8);
      } else {
        if (pb.budget <= 0) return { x, err: worst(r) };
        lambda *= 10;
      }
    }
  }
  return { x, err: worst(r) };
}

/** Dãy Halton: điểm xuất phát trải đều, lần nào cũng như nhau. */
function halton(i: number, base: number): number {
  let f = 1;
  let out = 0;
  for (let k = i; k > 0; k = Math.floor(k / base)) {
    f /= base;
    out += f * (k % base);
  }
  return out;
}

const apart = (pb: Problem, x: number[], y: number[]) => x.some((v, j) => Math.abs(v - y[j]!) > 1e-4 * pb.scale[j]!);
const gap = (pb: Problem, x: number[], y: number[]) => x.reduce((s, v, j) => s + ((v - y[j]!) / pb.scale[j]!) ** 2, 0);

/** Các nghiệm khác nhau, gần `x0` trước. `first`: nghiệm đi từ đúng hình đang có. */
function search(pb: Problem, facts: readonly Fact[], x0: number[], starts: number, length: number, one = false) {
  const found: number[][] = [];
  const PRIMES = [2, 3, 5, 7, 11, 13];
  const run = (start: number[]) => {
    if (one && found.length) return null;
    const end = pb.budget > 0 ? descend(pb, facts, start) : null;
    if (!end || end.err > SOLVED) return null;
    if (found.every((f) => apart(pb, f, end.x))) found.push(end.x);
    return end.x;
  };
  const first = run(x0);
  // hình thứ hai thường chỉ khác ở một kích thước, và xuất phát ngẫu nhiên hay ra khối không dựng được
  const around = first ?? x0;
  pb.keys.forEach((_, j) => {
    for (const k of [0.3, 2.5]) run(around.map((v, i) => (i === j ? v * k : v)));
  });
  for (let i = 1; i <= starts; i++) {
    run(
      pb.keys.map((key, j) => {
        const t = halton(i, PRIMES[j]!);
        if (key === 'deg') return 20 + 140 * t;
        if (key === 'footX' || key === 'footY') return x0[j]! + (2 * t - 1) * length;
        return length * 4 ** (2 * t - 1);
      }),
    );
  }
  found.sort((a, b) => gap(pb, a, x0) - gap(pb, b, x0));
  return { found, first };
}

/** Trị riêng và vectơ riêng của ma trận đối xứng nhỏ (Jacobi). */
function eigen(A: number[][]): { values: number[]; vectors: number[][] } {
  const n = A.length;
  const a = A.map((r) => [...r]);
  const v = a.map((_, i) => a.map((__, j) => (i === j ? 1 : 0)));
  for (let sweep = 0; sweep < 12; sweep++) {
    for (let p = 0; p < n; p++) {
      for (let q = p + 1; q < n; q++) {
        if (Math.abs(a[p]![q]!) < 1e-18) continue;
        const t = 0.5 * Math.atan2(2 * a[p]![q]!, a[q]![q]! - a[p]![p]!);
        const [c, s] = [Math.cos(t), Math.sin(t)];
        for (const m of [a, v]) {
          for (const row of m) [row[p], row[q]] = [c * row[p]! - s * row[q]!, s * row[p]! + c * row[q]!];
        }
        for (let k = 0; k < n; k++) [a[p]![k], a[q]![k]] = [c * a[p]![k]! - s * a[q]![k]!, s * a[p]![k]! + c * a[q]![k]!];
      }
    }
  }
  return { values: a.map((r, i) => r[i]!), vectors: a.map((_, i) => v.map((row) => row[i]!)) };
}
/** Hạng của hệ tại x và những ẩn còn trôi được. */
function rankAt(pb: Problem, facts: readonly Fact[], x: number[]): { rank: number; free: string[] } {
  pb.budget = Math.max(pb.budget, x.length * 2 + 1); // phép đo hạng luôn được chạy, dù đã hết trần
  const r = facts.length ? residuals(pb, facts, x) : null;
  if (!r) return { rank: 0, free: [...pb.keys] };
  const J = jacobian(pb, facts, x, r);
  const { values, vectors } = eigen(x.map((_, i) => x.map((__, j) => J.reduce((s, row) => s + row[i]! * row[j]!, 0))));
  const floor = 1e-10 * Math.max(1, ...values);
  const free = pb.keys.filter((_, j) => values.some((value, k) => value <= floor && Math.abs(vectors[k]![j]!) > 0.1));
  return { rank: values.filter((value) => value > floor).length, free };
}

// ------------------------------------------------------------------ luật khi khoá
/** Số đo của `given.ts` viết theo kiểu so được với danh sách ẩn; góc đường–mặt, mặt–mặt, nhị diện chỉ so giá trị. */
function refOf(m: GivenMeas): MeasureRef | null {
  switch (m.kind) {
    case 'len':
      return { kind: 'len', a: m.a, b: m.b };
    case 'ang3':
      return { kind: 'ang', a: m.a, o: m.o, b: m.b };
    case 'dpp':
      return { kind: 'dpp', p: m.p, plane: m.plane };
    case 'dll':
      return { kind: 'dll', l1: m.l1, l2: m.l2 };
    default:
      return null;
  }
}

/** Đại lượng (hoặc kích thước) có bị giấu trên hình của đề không. Không nhìn tới số học sinh nhập. */
function guard(given: ViewerSolid) {
  const at = positions(given);
  const pos = (n: string) => at.get(n);
  const chips = given.chips ?? [];
  const c = concealmentOf(given.hiddenMeasures ?? [], pos, given.faces, given.surfaces);
  const stated: GeoMeasure[] = [
    ...givenLengths(chips, pos),
    ...chips.flatMap((text) => {
      const [, a, o, b] = /^\s*∠([A-Z]′*)([A-Z]′*)([A-Z]′*)\s*=/.exec(text) ?? [];
      const g = a && o && b ? resolveMeasure({ kind: 'ang', a, o, b }, pos) : null;
      return g ? [g] : [];
    }),
  ];
  return (m: GivenMeas | null): boolean => {
    const cls = m && isAngle(m) ? 'angle' : 'length';
    const value = m ? valueAt(at, m) : null;
    // không xét được trên hình của đề: giấu nếu đề đang giấu đại lượng cùng loại
    if (!m || value === null) return c.all || c.values.some((h) => h.cls === cls);
    const ref = refOf(m);
    const geo = ref ? resolveMeasure(ref, pos) : null;
    const asked = !!geo && c.geo.some((h) => sameMeasure(h, geo));
    if (!asked && geo && stated.some((s) => sameMeasure(s, geo))) return false; // đề đã cho
    return decide(c, cls, [{ cls, geo, value }], given.unit, stated);
  };
}

/** Kích thước của khối ứng với đại lượng nào; không ứng được thì null. */
function paramMeas(spec: SolidSpec, key: string): GivenMeas | null {
  const len = (a: string, b: string): GivenMeas => ({ kind: 'len', a, b });
  if (spec.k === 'cone') return key === 'r' ? len('O', 'M') : len('S', 'O');
  if (spec.k === 'coneRl') return key === 'r' ? len('O', 'M') : len('S', 'M');
  if (spec.k === 'cylinder') return key === 'r' ? len('O', 'M') : len('O', 'O′');
  if (spec.k === 'sphere') return len('O', 'M');
  if (key === 'h' && spec.k === 'pyramid') return { kind: 'dpp', p: 'S', plane: ['A', 'B', 'C'] };
  if (key === 'h' && spec.k === 'prism') return { kind: 'dpp', p: 'A′', plane: ['A', 'B', 'C'] };
  if (key === 'deg') return { kind: 'ang3', a: 'B', o: 'A', b: 'D' };
  const edge = ({ a: ['A', 'B'], ab: ['A', 'B'], ac: ['A', 'C'], bc: ['B', 'C'], ca: ['C', 'A'], b: ['A', 'D'] } as Record<string, [string, string]>)[key];
  if (spec.k === 'prism' && spec.base.k === 'trapezoid' && key === 'b') return len('C', 'D');
  return edge ? len(...edge) : null;
}

// ------------------------------------------------------------------ giải
export interface GivenOptions {
  foot?: FootRule;
  /** `given`: hình của đề (kèm `hiddenMeasures`, `chips`), không phải hình đang hiện. */
  lock?: { locked: boolean; given: ViewerSolid };
}

/** `unknown`: khoá tham số của `BuiltSolid.params` chưa biết (thêm `footX`, `footY` khi chân chưa biết). */
export function solveGiven(spec: SolidSpec, unknown: readonly string[], facts: readonly Fact[], options: GivenOptions = {}): GivenResult {
  if (unknown.length > MAX_UNKNOWNS) return { ok: false, why: 'too-many' };
  const bad = (why: 'locked' | 'bad-value' | 'unknown-object', fact: Fact): GivenResult => ({ ok: false, why, fact });
  const noKey = (key: string): GivenResult => bad('unknown-object', facts[0] ?? { meas: { kind: 'len', a: key, b: key }, value: 0, label: key });
  const concealed = options.lock?.locked ? guard(options.lock.given) : null;
  if (concealed) {
    const fact = facts.find((f) => concealed(f.meas));
    if (fact) return bad('locked', fact);
  }

  let from = spec;
  if (from.k === 'pyramid' && options.foot?.at === 'free' && typeof from.foot === 'string') {
    const s = buildSolid(from);
    const p = s.ok ? positions(s.solid).get('S')! : ([0, 0, 0] as Vec3);
    from = { ...from, foot: [p[0], p[1]] };
  }
  const placed = place(from, options.foot);
  const built = placed && buildSolid(placed);
  if (!placed || !built || !built.ok) return noKey('foot');
  const current: Numbers = Object.fromEntries(built.solid.params.map((p) => [p.key, p.value]));
  if (placed.k === 'pyramid' && options.foot?.at === 'free') [current.footX, current.footY] = placed.foot as P2;
  const missingKey = unknown.find((k) => current[k] === undefined);
  if (missingKey) return noKey(missingKey);
  const now = positions(built.solid);
  for (const f of facts) {
    if (namesOf(f.meas).some((n) => !now.has(n))) return bad('unknown-object', f);
    const fine = isAngle(f.meas) ? f.value >= 0 && f.value <= 180 : f.value > 0 && Number.isFinite(f.value);
    if (!fine) return bad('bad-value', f);
  }

  const lengths = facts.filter((f) => !isAngle(f.meas)).map((f) => f.value);
  const sizes = lengths.length ? lengths : Object.entries(current).flatMap(([k, v]) => (k === 'deg' || k.startsWith('foot') ? [] : [Math.abs(v)]));
  const length = sizes.reduce((s, v) => s + v, 0) / Math.max(1, sizes.length) || 1;
  const x0 = unknown.map((k) => current[k]!);
  const pb: Problem = {
    keys: [...unknown],
    scale: unknown.map((k, j) => (k === 'deg' ? 60 : Math.max(Math.abs(x0[j]!), length))),
    specAt: (x) => place(unknown.reduce((s, k, j) => write(s, k, x[j]!), placed), options.foot),
    budget: MAX_BUILDS,
  };
  const hiddenParams = concealed ? Object.keys(current).filter((k) => concealed(paramMeas(placed, k))) : [];

  if (!facts.length || !unknown.length) {
    if (!unknown.length && facts.length) {
      const off = facts.find((f) => Math.abs(residuals(pb, [f], [])?.[0] ?? Infinity) > SOLVED);
      if (off) return bad('unknown-object', off);
    } else return { ok: false, why: 'missing', free: [...unknown], spec: placed, hiddenParams };
  }

  const { found, first } = search(pb, facts, x0, unknown.length === 1 ? 6 : 10, length);
  if (!found.length) {
    // tìm dữ kiện đầu tiên làm hệ hết nghiệm
    let before = x0;
    pb.budget = MAX_BLAME_BUILDS;
    for (let k = 0; k < facts.length; k++) {
      const part = search(pb, facts.slice(0, k + 1), before, 3, length, true).found[0];
      if (part) {
        before = part;
        continue;
      }
      // không thêm được chiều nào: đại lượng ấy đã định rồi (mâu thuẫn); còn lại: không có hình như vậy
      const redundant = k > 0 && rankAt(pb, facts.slice(0, k + 1), before).rank === rankAt(pb, facts.slice(0, k), before).rank;
      return { ok: false, why: redundant ? 'conflict' : 'no-solution', fact: facts[k]! };
    }
    return { ok: false, why: 'no-solution', fact: facts.at(-1)! };
  }

  const near = first ?? found[0]!;
  const loose = rankAt(pb, facts, near);
  if (loose.rank < unknown.length) return { ok: false, why: 'missing', free: loose.free, spec: pb.specAt(near)!, hiddenParams };

  const extra: Fact[] = [];
  let rank = 0;
  for (let k = 0; k < facts.length; k++) {
    const next = rankAt(pb, facts.slice(0, k + 1), found[0]!).rank;
    if (next === rank) extra.push(facts[k]!);
    rank = next;
  }
  const [best, ...rest] = found as [number[], ...number[][]];
  return {
    ok: true,
    code: rest.length ? 'multiple' : extra.length ? 'redundant' : 'solved',
    spec: pb.specAt(best)!,
    extra,
    others: rest.map((x) => pb.specAt(x)!),
    derived: unknown.map((key, j) => {
      const secret = hiddenParams.includes(key) || (key.startsWith('foot') && !!concealed?.(null));
      return { key, value: secret ? null : best[j]! };
    }),
    hiddenParams,
  };
}
