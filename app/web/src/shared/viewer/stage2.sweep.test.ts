/**
 * Phép vét đường lách của phép dựng đợt 2 (H2-09): trên mọi đề kho có đại lượng đo được, dựng từng phép từ các đỉnh,
 * cạnh, mặt sẵn có rồi đo mọi cặp. Số đọc được tính RIÊNG ở đây từ toạ độ; chỗ nào ra đúng chữ đáp số (hoặc gấp đôi,
 * với điểm và ảnh đối xứng của nó) thì dựng đúng số đo đó trong bộ xem và phải thấy bị ẩn.
 * `GEO_SWEEP=full` đo mọi chỗ trúng và đếm tỉ lệ ẩn; mặc định mỗi (đề, loại phép, loại số đo) một chỗ.
 */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { parseHidden } from './adapter.ts';
import { add, emptyDoc, evaluate, type Def, type Doc, type Id, type Meas, type Val } from './doc.ts';
import { formatAngle, formatLength } from './format.ts';
import { cross, dist, dot, footOnLine, norm, scale, signedDist, sub, unit, type Plane, type Vec3 } from './geometry.ts';
import { addMeasure, initialState, withDoc, type FigureState } from './model.ts';
import { buildSolid, specOfTemplate } from './solids.ts';
import type { ViewerSolid } from './types.ts';

const FULL = process.env.GEO_SWEEP === 'full';
interface Spec {
  template: string;
  params: Record<string, number | string>;
  unit: string;
  chips: Array<{ text: string }>;
  asked: Array<{ kind: string; points: string[] }>;
  hidden: string[];
}
const BANK = JSON.parse(readFileSync(new URL('../../../../server/src/main/resources/geometry/problem-specs.json', import.meta.url), 'utf8')) as Record<string, Spec>;
const KINDS = ['length', 'angle', 'dist_lines', 'dist_point_plane', 'angle_line_plane', 'sphere_radius'];

function bank(id: string): ViewerSolid {
  const d = BANK[id]!;
  const value = (e: number | string) =>
    typeof e === 'number' ? e : (Function(`return ${e.replace(/√(\d+)/g, '*Math.sqrt($1)').replace(/^\*/, '').replace(/(\d)a/g, '$1*a').replace(/a/g, '1').replace(/M1th/g, 'Math')}`)() as number);
  const r = buildSolid(specOfTemplate(d.template, Object.fromEntries(Object.entries(d.params).map(([k, v]) => [k, value(v)])))!);
  assert.ok(r.ok, id);
  const hidden = new Set(d.hidden);
  for (const { kind, points: p } of d.asked) {
    const j = (xs: string[]) => xs.join('-');
    if (kind === 'length') hidden.add(`len:${j(p)}`);
    else if (kind === 'angle') hidden.add(`ang:${j(p)}`);
    else if (kind === 'dist_lines') hidden.add(`dll:${j(p.slice(0, 2))}|${j(p.slice(2))}`);
    else if (kind === 'dist_point_plane') hidden.add(`dpp:${p[0]}|${j(p.slice(1))}`);
    else if (kind === 'angle_line_plane') hidden.add(`alp:${j(p.slice(0, 2))}|${j(p.slice(2))}`);
    else if (kind === 'sphere_radius') ['rad:*', 'vol:*', 'area:tot'].forEach((x) => hidden.add(x));
  }
  return {
    ...r.solid,
    unit: d.unit === 'a' ? { symbol: 'a', value: 1 } : null,
    unitSuffix: d.unit === 'cm' ? 'cm' : '',
    chips: d.chips.map((c) => c.text),
    hiddenMeasures: parseHidden([...hidden]),
  };
}

/** Mọi phép đợt 2 dựng được chỉ từ vật của hình gốc. */
function operations(s: FigureState): Def[] {
  const pts = s.base.points.map((p) => `b:${p.name}`);
  const edges = s.base.edges.map((e) => `b:e:${e.id}`);
  const faces = s.base.faces.map((f) => `b:f:${f.id}`);
  const pairs = pts.flatMap((a, i) => pts.slice(i + 1).map((b) => [a, b] as const));
  const triples = pairs.flatMap(([a, b]) => pts.slice(pts.indexOf(b) + 1).map((c) => [a, b, c] as [Id, Id, Id]));
  const out: Def[] = [];
  for (const p of triples) {
    for (const what of ['centroid', 'ortho', 'in', 'circum'] as const) out.push({ t: 'triPoint', p, what });
    for (const what of ['in', 'circum'] as const) out.push({ t: 'circleOf', p, what });
  }
  for (const at of pts) for (const [b, c] of pairs) if (at !== b && at !== c) for (const what of ['alt', 'med', 'bis', 'bisExt'] as const) out.push({ t: 'triFoot', at, b, c, what });
  for (const p of pts) {
    for (const on of [...edges, ...faces]) out.push({ t: 'foot', p, on });
    for (const on of faces) for (const along of edges) out.push({ t: 'foot', p, on, along });
    for (const over of [...pts, ...edges, ...faces]) if (over !== p) out.push({ t: 'mirror', p, over });
    for (const to of [...edges, ...faces]) for (const rel of ['par', 'perp'] as const) out.push({ t: 'lineThrough', p, rel, to });
    for (const to of edges) out.push({ t: 'planeThrough', p, rel: 'perp', to: [to] });
    for (const to of faces) out.push({ t: 'planeThrough', p, rel: 'par', to: [to] });
    for (const q of pts) if (p !== q) out.push({ t: 'sphere', c: p, by: { through: q } });
    for (const tangent of faces) out.push({ t: 'sphere', c: p, by: { tangent } });
  }
  for (const l of edges) for (const p of faces) out.push({ t: 'meetLP', l, p });
  for (const [i, l1] of edges.entries()) for (const l2 of edges.slice(i + 1)) for (const end of [0, 1] as const) out.push({ t: 'commonPerp', l1, l2, end });
  for (const [i, p1] of faces.entries()) for (const p2 of faces.slice(i + 1)) out.push({ t: 'meetPP', p1, p2 });
  for (const of of faces) {
    out.push({ t: 'centerOf', of });
    const face = s.base.faces.find((f) => `b:f:${f.id}` === of)!;
    for (const what of ['in', 'circum'] as const) out.push({ t: 'circleOf', p: face.names.map((n) => `b:${n}`), what });
  }
  for (const [a, b] of pairs) {
    out.push({ t: 'bisector', a, b });
    for (const plane of faces) out.push({ t: 'bisector', a, b, plane });
  }
  out.push({ t: 'centroid', of: pts }, { t: 'sphereOf', of: pts, what: 'circum' }, { t: 'sphereOf', of: faces, what: 'in' });
  return out;
}

/** Vật đọc được: `def` là phép dựng ra nó (không có: vật của hình gốc). */
interface Thing {
  ref: Id;
  def?: Def;
  from?: Vec3;
}
type Point = Thing & { pos: Vec3 };
type Line = Thing & { p: Vec3; d: Vec3 };
type Flat = Thing & { plane: Plane };

function things(s: FigureState, ops: Def[]) {
  const doc: Doc = { ...emptyDoc(), steps: ops.map((def, i) => ({ id: `u:${i + 1}`, def })), nextId: ops.length + 1 };
  const res = evaluate(doc, s.given);
  const points = new Map<string, Point>();
  const lines = new Map<string, Line>();
  const planes = new Map<string, Flat>();
  const rounds: Array<Thing & { radius: number }> = [];
  const mirrors: Array<[Point, Point]> = [];
  const key = (xs: readonly number[]) => xs.map((x) => (Math.abs(x) < 5e-7 ? 0 : x).toFixed(6)).join();
  const put = <T extends Thing>(map: Map<string, T>, k: string, v: T) => void (map.has(k) || map.set(k, v));
  const read = (v: Val, thing: Thing) => {
    if (v.kind === 'point') put(points, key(v.pos), { ...thing, pos: v.pos });
    else if (v.kind === 'line') {
      let d = unit(sub(v.b, v.a));
      if (d.find((x) => Math.abs(x) > 1e-7)! < 0) d = scale(d, -1);
      put(lines, key([...d, ...footOnLine([0, 0, 0], v.a, d)]), { ...thing, p: v.a, d });
    } else if (v.kind === 'plane') {
      const flip = v.plane.n.find((x) => Math.abs(x) > 1e-7)! < 0 ? -1 : 1;
      put(planes, key([...scale(v.plane.n, flip), flip * v.plane.d]), { ...thing, plane: v.plane });
    } else if (v.kind === 'circle') rounds.push({ ...thing, radius: v.circle.radius });
    else if (v.kind === 'surface') rounds.push({ ...thing, radius: v.surface.radius });
  };
  for (const [id, r] of res) if (r.ok && id.startsWith('b:')) read(r.v, { ref: id });
  for (const step of doc.steps) {
    const r = res.get(step.id)!;
    if (!r.ok) continue;
    read(r.v, { ref: step.id, def: step.def });
    if (step.def.t === 'mirror' && r.v.kind === 'point') {
      const from = res.get(step.def.p)!;
      if (from.ok && from.v.kind === 'point' && dist(from.v.pos, r.v.pos) > 1e-6) mirrors.push([{ ref: step.def.p, pos: from.v.pos }, { ref: step.id, def: step.def, pos: r.v.pos }]);
    }
  }
  return { points: [...points.values()], lines: [...lines.values()], planes: [...planes.values()], rounds, mirrors };
}

const deg = (c: number) => (Math.acos(Math.max(-1, Math.min(1, c))) * 180) / Math.PI;
interface Reading {
  cls: 'length' | 'angle';
  v: number;
  uses: Thing[];
  meas: (ids: Id[]) => Meas;
}

function* readings(all: ReturnType<typeof things>): Generator<Reading> {
  const { points, lines, planes, rounds, mirrors } = all;
  const len = (v: number, uses: Thing[], meas: Reading['meas']): Reading => ({ cls: 'length', v, uses, meas });
  const ang = (v: number, uses: Thing[], meas: Reading['meas']): Reading => ({ cls: 'angle', v, uses, meas });
  const vertices = points.filter((p) => !p.def);
  const two: Reading['meas'] = ([a, b]) => ({ kind: 'dist', x: a!, y: b! });
  const angle: Reading['meas'] = ([x, y]) => ({ kind: 'angle', x: x!, y: y! });
  // trước hết: nửa đoạn điểm – ảnh đối xứng
  for (const [a, b] of mirrors) yield len(dist(a.pos, b.pos) / 2, [a, b], ([x, y]) => ({ kind: 'len', a: x!, b: y! }));
  for (const c of rounds) yield len(c.radius, [c], ([of]) => ({ kind: 'rad', of: of! }));
  for (const [i, a] of points.entries()) {
    for (const b of points.slice(i + 1)) yield len(dist(a.pos, b.pos), [a, b], ([x, y]) => ({ kind: 'len', a: x!, b: y! }));
    for (const l of lines) yield len(norm(cross(sub(a.pos, l.p), l.d)), [a, l], two);
    for (const p of planes) yield len(Math.abs(signedDist(p.plane, a.pos)), [a, p], two);
  }
  for (const [i, a] of lines.entries()) {
    for (const b of lines.slice(i + 1)) if (a.def || b.def) yield ang(deg(Math.abs(dot(a.d, b.d))), [a, b], angle);
    for (const p of planes) if (a.def || p.def) yield ang(90 - deg(Math.abs(dot(a.d, p.plane.n))), [a, p], angle);
  }
  for (const [i, a] of planes.entries()) for (const b of planes.slice(i + 1)) if (a.def || b.def) yield ang(deg(Math.abs(dot(a.plane.n, b.plane.n))), [a, b], angle);
  for (const o of points.filter((p) => p.def)) {
    for (const [i, a] of vertices.entries())
      for (const b of vertices.slice(i + 1)) {
        const tri = (x: Point, y: Point, z: Point) => ang(deg(dot(unit(sub(x.pos, y.pos)), unit(sub(z.pos, y.pos)))), [x, y, z], ([p, q, r]) => ({ kind: 'ang3', a: p!, o: q!, b: r! }));
        if (dist(o.pos, a.pos) < 1e-6 || dist(o.pos, b.pos) < 1e-6) continue;
        yield tri(a, o, b);
        yield tri(o, a, b);
        yield tri(o, b, a);
      }
  }
}

/** Đúng phép dựng của các vật tham gia, rồi đo như học sinh. */
function measure(s0: FigureState, r: Reading) {
  let doc = s0.doc;
  const ids = r.uses.map((u) => {
    if (!u.def) return u.ref;
    const made = add(doc, u.def);
    doc = made.doc;
    return made.id;
  });
  const s = withDoc(s0, doc);
  const out = addMeasure(s, r.meas(ids)).state;
  return out === s ? null : out.measures.at(-1)!;
}

test('vét phép dựng đợt 2 trên mọi đề kho: không số đo nào đọc ra đáp số', { timeout: FULL ? 0 : 60_000 }, () => {
  const leaks: string[] = [];
  let hits = 0;
  let problems = 0;
  let sampled = 0;
  let sampledHidden = 0;
  let sampledAnswer = 0;
  const cpu = process.cpuUsage();
  for (const id of Object.keys(BANK)) {
    const kind = BANK[id]!.asked?.[0]?.kind ?? '';
    if (!KINDS.includes(kind)) continue;
    problems++;
    const s0 = initialState(bank(id), 'locked');
    const unit_ = s0.base.unit;
    const values = s0.base.conceal.values;
    const radius = Math.max(0, ...values.map((v) => v.value)) / 2;
    const answers = kind === 'sphere_radius' ? [radius, 2 * radius] : [values[0]!.value];
    const cls = kind.startsWith('angle') ? 'angle' : 'length';
    const text = (v: number) => (cls === 'angle' ? formatAngle(v) : `${formatLength(v, unit_)}${unit_ ? '' : ' cm'}`);
    const given = BANK[id]!.chips.map((x) => x.text.split('=')[1]!.trim());
    const want = answers.map((v) => ({ v, t: text(v) })).filter((w) => !given.includes(w.t));
    const reads = (v: number) => want.some((w) => Math.abs(v - w.v) <= 0.06 && text(v) === w.t);
    const all = things(s0, operations(s0));
    const done = new Set<string>();
    let n = 0;
    for (const r of readings(all)) {
      const made = r.uses.flatMap((u) => (u.def ? [u.def.t] : []));
      // lấy mẫu đều để đếm tỉ lệ ẩn của số đo có vật đợt 2
      if (FULL && made.length && n++ % 997 === 0) {
        const m = measure(s0, r);
        if (m) {
          sampled++;
          if (m.hidden) sampledHidden++;
          if (r.cls === cls && reads(r.v)) sampledAnswer++;
        }
      }
      if (r.cls !== cls || !made.length || !reads(r.v)) continue;
      const group = `${made.join()}|${r.meas(r.uses.map(() => '')).kind}|${r.uses.map((u) => u.ref.slice(0, 3)).join()}`;
      if (!FULL && done.has(group)) continue;
      done.add(group);
      hits++;
      const m = measure(s0, r);
      // nửa đoạn tới ảnh đối xứng: số hiện ra là gấp đôi, cũng phải ẩn
      if (m && !m.hidden) leaks.push(`${id} ${JSON.stringify(r.uses.map((u) => u.def ?? u.ref))} -> ${m.label} = ${m.text}`);
    }
  }
  const used = process.cpuUsage(cpu);
  console.log(`vét đợt 2: ${problems} đề, ${hits} chỗ đạt đáp số, ${new Set(leaks.map((l) => l.split(' ')[0])).size} đề lộ (${leaks.length} chỗ), CPU ${((used.user + used.system) / 1e6).toFixed(1)} s`);
  if (FULL) console.log(`số đo có vật đợt 2 (mẫu ${sampled}): ẩn ${sampledHidden} (${((100 * sampledHidden) / sampled).toFixed(1)} %), trong đó mẫu đọc ra đáp số ${sampledAnswer}`);
  assert.ok(problems > 40 && hits > 300, `chỉ ${problems} đề, ${hits} chỗ`);
  assert.deepEqual([...new Set(leaks.map((l) => l.split(' ')[0]))], [], leaks.slice(0, 8).join('\n'));
});
