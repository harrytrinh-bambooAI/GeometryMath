/** Phần không đụng DOM của bảng "Đặt theo đề" (H2-08): đọc số học sinh gõ, đổi vật đang chọn thành số đo, gọi bộ giải. */
import { GIVEN_HINT, solveGiven, type Fact, type FootRule, type GivenMeas, type GivenOptions } from './given.ts';
import { buildSolid, type SolidSpec } from './solids.ts';

export type Picked =
  | { kind: 'point'; id: string }
  | { kind: 'line'; ends: [string, string] }
  | { kind: 'face'; names: string[] };

/** "a√3", "2a", "a√2/2", "2,5"; góc "60°" hoặc "60". null: không đọc được. */
export function parseValue(text: string, angle: boolean): number | null {
  const m = /^(\d+(?:[.,]\d+)?)?(a)?(?:√(\d+(?:[.,]\d+)?))?(?:\/(\d+(?:[.,]\d+)?))?(°|độ)?$/.exec(text.replace(/\s/g, ''));
  if (!m) return null;
  const [, times, a, root, over, unit] = m;
  if ((!times && !a && !root) || (angle ? a : unit)) return null;
  const n = (t: string | undefined) => (t ? Number(t.replace(',', '.')) : 1);
  const v = (n(times) * Math.sqrt(n(root))) / n(over);
  return Number.isFinite(v) ? v : null;
}

export function measOf(picked: readonly Picked[]): { meas: GivenMeas; label: string } | null {
  const [x, y, z] = picked;
  const name = (p: Picked) => (p.kind === 'point' ? p.id : p.kind === 'line' ? p.ends.join('') : `(${p.names.join('')})`);
  if (picked.length === 1 && x?.kind === 'line') return { meas: { kind: 'len', a: x.ends[0], b: x.ends[1] }, label: name(x) };
  if (picked.length === 3 && x?.kind === 'point' && y?.kind === 'point' && z?.kind === 'point')
    return { meas: { kind: 'ang3', a: x.id, o: y.id, b: z.id }, label: `góc ${x.id}${y.id}${z.id}` };
  if (picked.length !== 2 || !x || !y) return null;
  if (x.kind === 'point' && y.kind === 'point') return { meas: { kind: 'len', a: x.id, b: y.id }, label: x.id + y.id };
  if (x.kind === 'line' && y.kind === 'line') return { meas: { kind: 'dll', l1: x.ends, l2: y.ends }, label: `d(${name(x)}, ${name(y)})` };
  if (x.kind === 'face' && y.kind === 'face') {
    // chung một cạnh thì là góc nhị diện (0…180°), không chung thì góc giữa hai mặt phẳng
    const edge = x.names.filter((n) => y.names.includes(n));
    const [p, q] = [x, y].map((f) => f.names.find((n) => !edge.includes(n)));
    if (edge.length === 2 && p && q) return { meas: { kind: 'dihedral', p, edge: edge as [string, string], q }, label: `nhị diện [${p}, ${edge.join('')}, ${q}]` };
  }
  if (x.kind === 'face' && y.kind === 'face') return { meas: { kind: 'planePlane', p1: x.names, p2: y.names }, label: `góc (${name(x)}, ${name(y)})` };
  const [other, face] = x.kind === 'face' ? [y, x] : [x, y];
  if (face.kind !== 'face') return null;
  if (other.kind === 'line') return { meas: { kind: 'linePlane', line: other.ends, plane: face.names }, label: `góc (${name(other)}, ${name(face)})` };
  if (other.kind === 'point') return { meas: { kind: 'dpp', p: other.id, plane: face.names }, label: `d(${other.id}, ${name(face)})` };
  return null;
}

export interface GivenState {
  facts: Fact[];
  message: string;
  /** Hình cần đổi sang; không có: giữ nguyên. */
  spec?: SolidSpec;
  /** Hình khác cũng thỏa. */
  others: SolidSpec[];
}

/**
 * Bài còn khóa không có "Đặt theo đề" (chốt K-GEOH3D37): thử số rồi xem khớp hay mâu thuẫn là dò ra đáp số, mà hình
 * thì đã đúng theo đề sẵn. Chặn ngay ở hàm xử lý, không chỉ giấu giao diện.
 */
const nothing = (): GivenState => ({ facts: [], message: '', others: [] });
/** Đã khóa lại mà hình đang hiện là hình do bảng này dựng: phải về hình của đề. */
export const staleSetup = (locked: boolean, base: object, solved: WeakMap<object, unknown>): boolean => locked && solved.has(base);

const isAngle = (m: GivenMeas) => m.kind !== 'len' && m.kind !== 'dpp' && m.kind !== 'dll';

/** Giải lại với danh sách dữ kiện; mọi tham số của khối đều là ẩn. */
export function solveFacts(spec: SolidSpec, facts: Fact[], options: GivenOptions): GivenState {
  if (options.lock?.locked) return nothing();
  const built = buildSolid(spec);
  const unknown = built.ok ? built.solid.params.map((p) => p.key) : [];
  if (options.foot?.at === 'free') unknown.push('footX', 'footY');
  const r = solveGiven(spec, unknown, facts, options);
  if (r.ok) return { facts, message: GIVEN_HINT[r.code], spec: r.spec, others: r.others };
  if (r.why === 'missing') return { facts, message: GIVEN_HINT.missing, spec: r.spec, others: [] };
  return { facts, message: GIVEN_HINT[r.why], others: [] };
}

/** Thêm một dữ kiện. Bị từ chối thì danh sách và hình giữ nguyên. */
export function addFact(spec: SolidSpec, facts: readonly Fact[], on: { meas: GivenMeas; label: string }, text: string, options: GivenOptions): GivenState {
  if (options.lock?.locked) return nothing();
  const value = parseValue(text, isAngle(on.meas));
  if (value === null) return { facts: [...facts], message: 'Em gõ số như a√3, 2a, 2,5 hoặc 60°.', others: [] };
  const out = solveFacts(spec, [...facts, { meas: on.meas, value, label: `${on.label} = ${text.trim()}` }], options);
  // không có hình để đổi: dữ kiện bị từ chối
  return out.spec ? out : { ...out, facts: [...facts] };
}

/** Giá trị ô "Chân đường cao" → luật đặt chân. */
export function footRule(value: string): FootRule | undefined {
  const [at, rest = ''] = value.split(':');
  const names = rest.split(' ');
  if (at === 'center' || at === 'free') return { at };
  if (at === 'v') return { at: 'vertex', v: rest };
  if (at === 'm') return { at: 'mid', of: names as [string, string] };
  if (at === 'centroid' || at === 'ortho') return { at, of: names as [string, string, string] };
  return undefined;
}

/** "Mọi cạnh bằng nhau": mỗi cạnh của khối bằng độ dài đã cho đầu tiên, chưa có thì bằng a. */
export function equalEdges(spec: SolidSpec, facts: readonly Fact[], options: GivenOptions): GivenState {
  if (options.lock?.locked) return nothing();
  const built = buildSolid(spec);
  if (!built.ok) return { facts: [...facts], message: GIVEN_HINT['unknown-object'], others: [] };
  const value = facts.find((f) => f.meas.kind === 'len')?.value ?? 1;
  const seen = new Set(facts.flatMap((f) => (f.meas.kind === 'len' ? [[f.meas.a, f.meas.b].sort().join()] : [])));
  const more: Fact[] = [];
  for (const face of built.solid.faces) {
    face.forEach((a, i) => {
      const b = face[(i + 1) % face.length]!;
      const key = [a, b].sort().join();
      if (seen.has(key)) return;
      seen.add(key);
      more.push({ meas: { kind: 'len', a, b }, value, label: `${a}${b} = ${value === 1 ? 'a' : value.toFixed(2).replace('.', ',')}` });
    });
  }
  const out = solveFacts(spec, [...facts, ...more], options);
  return out.spec ? out : { ...out, facts: [...facts] };
}
