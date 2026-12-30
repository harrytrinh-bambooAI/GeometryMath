/**
 * Phép vét đường lách của mặt cong và mặt cắt (đợt 3, 4): trên đề kho, dựng điểm, đường, mặt trên mặt cong và các mặt
 * cắt ở vị trí đặc biệt rồi đo. Số đọc được tính riêng ở đây từ toạ độ; chỗ nào ra đúng chữ đáp số thì dựng đúng số đo
 * đó trong bộ xem và phải thấy bị ẩn. Thanh kéo mặt cắt: khi khoá không có số của đại lượng đề hỏi.
 * `GEO_SWEEP=full` đo mọi chỗ trúng.
 */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { parseHidden } from './adapter.ts';
import { add, emptyDoc, evaluate, type Def, type Doc, type Id, type Meas } from './doc.ts';
import { formatAngle, formatLength } from './format.ts';
import { cross, dist, dot, norm, signedDist, sub, unit, type Plane, type Vec3 } from './geometry.ts';
import { addMeasure, cutInfo, initialState, withDoc, type FigureState } from './model.ts';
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
    else if (/volume$|^volume_/.test(kind) && !kind.startsWith('sphere')) hidden.add('vol:*');
    else if (/_lateral$|_total_area$/.test(kind)) ['area:lat', 'area:tot'].forEach((x) => hidden.add(x));
    else if (kind.startsWith('sphere_')) ['rad:*', 'vol:*', 'area:tot'].forEach((x) => hidden.add(x));
    else hidden.add('ask:unknown');
  }
  return {
    ...r.solid,
    unit: d.unit === 'a' ? { symbol: 'a', value: 1 } : null,
    unitSuffix: d.unit === 'cm' ? 'cm' : '',
    chips: d.chips.map((c) => c.text),
    hiddenMeasures: parseHidden([...hidden]),
  };
}

/** Phép dựng kèm các bước cần trước; mã trong `def` trỏ `#0`, `#1`… tới các bước đó. */
interface Made {
  def: Def;
  first: Made[];
}
const made = (def: Def, ...first: Made[]): Made => ({ def, first });

function operations(s: FigureState): Made[] {
  const out: Made[] = [];
  const pts = s.base.points.map((p) => `b:${p.name}`);
  if (s.base.surfaces.length) {
    const sphere = s.base.surfaces[0]!.kind === 'sphere';
    const spots: Made[] = [];
    for (const u of [0, 0.25, 0.5]) for (const v of sphere ? [0, 0.25, 0.5, 0.75, 1] : [0, 0.5, 1, 1.5, 2, 2.5]) spots.push(made({ t: 'onSurface', s: 'b:s:0', uv: [u, v] }));
    out.push(...spots);
    for (const q of spots) {
      for (const t of ['generator', 'parallel'] as const) out.push(made({ t, s: 'b:s:0', p: '#0' }, q));
      out.push(made({ t: 'tangentPlane', s: 'b:s:0', at: '#0' }, q), made({ t: 'tangentLine', s: 'b:s:0', at: '#0', turn: 0 }, q), made({ t: 'tangentLine', s: 'b:s:0', at: '#0', turn: 90 }, q));
      // điểm ngoài: ảnh của một điểm gốc qua điểm trên mặt
      for (const p of pts) {
        const far = made({ t: 'mirror', p, over: '#0' }, q);
        out.push(far, made({ t: 'touchFrom', s: 'b:s:0', p: '#0' }, far), made({ t: 'touchCircle', s: 'b:s:0', p: '#0' }, far));
        for (const pick of [0, 1] as const) out.push(made({ t: 'tangentThrough', s: 'b:s:0', through: '#0', pick }, far));
      }
    }
    for (const [i, a] of spots.entries()) for (const b of spots.slice(i + 1, i + 4)) out.push(made({ t: 'greatCircle', s: 'b:s:0', p: ['#0', '#1'] }, a, b));
    for (const at of pts) for (const offset of [0, 0.5, 1, 1.5, 2, -1]) out.push(made({ t: 'cut', at: { k: 'point', at }, offset: offset * s.base.surfaces[0]!.radius * 0.5, tiltU: 0, tiltV: 0 }));
  }
  if (s.base.faces.length) {
    for (const f of s.base.faces) for (const through of pts) out.push(made({ t: 'cut', at: { k: 'face', face: `b:f:${f.id}`, through }, offset: 0, tiltU: 0, tiltV: 0 }));
    for (const e of s.base.edges) for (const toward of pts) out.push(made({ t: 'cut', at: { k: 'edge', e: `b:e:${e.id}`, toward }, offset: 0, tiltU: 0, tiltV: 0 }));
    // mặt cắt qua trung điểm: dời mặt đáy tới giữa khối
    for (const f of s.base.faces) {
      const c = s.base.center;
      const n = unit(cross(sub(f.poly[1]!, f.poly[0]!), sub(f.poly[2]!, f.poly[0]!)));
      const depth = dot(n, sub(c, f.poly[0]!));
      for (const k of [1, 0.5, 1.5]) out.push(made({ t: 'cut', at: { k: 'face', face: `b:f:${f.id}` }, offset: Math.abs(depth) * k * Math.sign(depth), tiltU: 0, tiltV: 0 }));
    }
  }
  return out;
}

/** Chép chuỗi phép dựng vào tài liệu; trả mã bước cuối. */
function place(doc: Doc, m: Made, seen: Map<Made, Id>): { doc: Doc; id: Id } {
  const known = seen.get(m);
  if (known) return { doc, id: known };
  const ids: Id[] = [];
  let cur = doc;
  for (const f of m.first) {
    const x = place(cur, f, seen);
    cur = x.doc;
    ids.push(x.id);
  }
  const def = JSON.parse(JSON.stringify(m.def).replace(/"#(\d)"/g, (_, i) => `"${ids[Number(i)]}"`)) as Def;
  const out = add(cur, def);
  seen.set(m, out.id);
  return out;
}

/** Vật đọc được và chuỗi phép dựng ra nó (không có: vật của hình gốc). `sub`: đỉnh thiết diện. */
interface Thing {
  ref: Id;
  of?: Made;
  sub?: string;
}
type Point = Thing & { pos: Vec3 };
type Line = Thing & { p: Vec3; d: Vec3 };
type Flat = Thing & { plane: Plane };
interface Reading {
  cls: 'length' | 'angle';
  v: number;
  uses: Thing[];
  meas: (ids: Id[]) => Meas;
}

function* readings(s: FigureState, ops: Made[]): Generator<Reading> {
  const seen = new Map<Made, Id>();
  let doc: Doc = emptyDoc();
  const owners = new Map<Id, Made>();
  for (const m of ops) {
    const x = place(doc, m, seen);
    doc = x.doc;
  }
  for (const [m, id] of seen) owners.set(id, m);
  const points = new Map<string, Point>();
  const lines: Line[] = [];
  const planes = new Map<string, Flat>();
  const rounds: Array<Thing & { radius: number }> = [];
  const segments: Array<Thing & { length: number }> = [];
  const key = (xs: readonly number[]) => xs.map((x) => (Math.abs(x) < 5e-7 ? 0 : x).toFixed(6)).join();
  for (const [id, r] of evaluate(doc, s.given)) {
    if (!r.ok) continue;
    const [step, vertex] = id.split('/');
    const thing: Thing = { ref: id.startsWith('b:') ? id : step!, ...(owners.has(step!) ? { of: owners.get(step!)! } : {}), ...(vertex ? { sub: vertex } : {}) };
    const v = r.v;
    if (v.kind === 'point') {
      if (!points.has(key(v.pos))) points.set(key(v.pos), { ...thing, pos: v.pos });
    } else if (v.kind === 'line') {
      lines.push({ ...thing, p: v.a, d: unit(sub(v.b, v.a)) });
      if (v.ext === 'segment' && thing.of) segments.push({ ...thing, length: dist(v.a, v.b) });
    } else if (v.kind === 'plane') {
      if (!planes.has(key([...v.plane.n, v.plane.d]))) planes.set(key([...v.plane.n, v.plane.d]), { ...thing, plane: v.plane });
    } else if (v.kind === 'circle') rounds.push({ ...thing, radius: v.circle.radius });
  }
  const len = (v: number, uses: Thing[], meas: Reading['meas']): Reading => ({ cls: 'length', v, uses, meas });
  const two: Reading['meas'] = ([a, b]) => ({ kind: 'dist', x: a!, y: b! });
  for (const c of rounds) yield len(c.radius, [c], ([of]) => ({ kind: 'rad', of: of! }));
  for (const g of segments) yield len(g.length, [g], ([of]) => ({ kind: 'size', of: of! }));
  const all = [...points.values()];
  for (const [i, a] of all.entries()) {
    for (const b of all.slice(i + 1)) if (a.of || b.of) yield len(dist(a.pos, b.pos), [a, b], ([x, y]) => ({ kind: 'len', a: x!, b: y! }));
    for (const l of lines) if (a.of || l.of) yield len(norm(cross(sub(a.pos, l.p), l.d)), [a, l], two);
    for (const q of planes.values()) if (a.of || q.of) yield len(Math.abs(signedDist(q.plane, a.pos)), [a, q], two);
  }
  const angle: Reading['meas'] = ([x, y]) => ({ kind: 'angle', x: x!, y: y! });
  const deg = (c: number) => (Math.acos(Math.max(-1, Math.min(1, c))) * 180) / Math.PI;
  const flats = [...planes.values()];
  for (const a of lines) for (const q of flats) if (a.of || q.of) yield { cls: 'angle', v: 90 - deg(Math.abs(dot(a.d, q.plane.n))), uses: [a, q], meas: angle };
  for (const [i, a] of flats.entries()) for (const b of flats.slice(i + 1)) if (a.of || b.of) yield { cls: 'angle', v: deg(Math.abs(dot(a.plane.n, b.plane.n))), uses: [a, b], meas: angle };
}

function measure(s0: FigureState, r: Reading) {
  let doc = s0.doc;
  const seen = new Map<Made, Id>();
  const ids = r.uses.map((u) => {
    if (!u.of) return u.ref;
    const x = place(doc, u.of, seen);
    doc = x.doc;
    return u.sub ? `${x.id}/${u.sub}` : x.id;
  });
  const s = withDoc(s0, doc);
  const out = addMeasure(s, r.meas(ids)).state;
  return out === s ? null : out.measures.at(-1)!;
}

test('vét mặt cong và mặt cắt trên đề kho: không số đo nào, không số nào của thanh kéo đọc ra đáp số', { timeout: FULL ? 0 : 60_000 }, () => {
  const leaks: string[] = [];
  let hits = 0;
  let problems = 0;
  let cuts = 0;
  const cpu = process.cpuUsage();
  for (const id of Object.keys(BANK)) {
    const kind = BANK[id]!.asked?.[0]?.kind ?? '';
    if (!kind) continue;
    const s0 = initialState(bank(id), 'locked');
    const curved = s0.base.surfaces.length > 0;
    const measurable = KINDS.includes(kind);
    // đề hỏi thể tích, diện tích của đa diện: không có độ dài, góc nào để giấu, chỉ xét thanh kéo (mỗi loại một đề là đủ)
    if (!curved && !measurable && !/_1$|-0?1$/.test(id)) continue;
    problems++;
    const ops = operations(s0);
    // thanh kéo: mỗi đề vài mặt cắt
    const sliders = ops.filter((m) => m.def.t === 'cut').filter((_, i) => FULL || i % 7 === 0);
    for (const m of sliders) {
      const x = place(s0.doc, m, new Map());
      const info = cutInfo(withDoc(s0, x.doc), x.id);
      if (!info) continue;
      cuts++;
      if (info.offsetText !== null) leaks.push(`${id} độ dời ${info.offsetText}`);
      if (/volume/.test(kind) && info.parts.some((q) => q.volumeText !== null)) leaks.push(`${id} thể tích từng phần`);
      if (/area|lateral|sphere/.test(kind) && (info.areaText !== null || info.parts.some((q) => q.totalText !== null))) leaks.push(`${id} diện tích ${info.areaText}`);
    }
    if (!measurable) continue;
    const unit_ = s0.base.unit;
    const values = s0.base.conceal.values;
    const radius = Math.max(0, ...values.map((v) => v.value)) / 2;
    const answers = kind === 'sphere_radius' ? [radius, 2 * radius] : [values[0]!.value];
    const cls = kind.startsWith('angle') ? 'angle' : 'length';
    const text = (v: number) => (cls === 'angle' ? formatAngle(v) : `${formatLength(v, unit_)}${unit_ ? '' : ' cm'}`);
    const given = BANK[id]!.chips.map((x) => x.text.split('=')[1]!.trim());
    const want = answers.map((v) => ({ v, t: text(v) })).filter((w) => !given.includes(w.t));
    const reads = (v: number) => want.some((w) => Math.abs(v - w.v) <= 0.06 && text(v) === w.t);
    const done = new Set<string>();
    for (const r of readings(s0, ops)) {
      if (r.cls !== cls || !reads(r.v)) continue;
      const group = `${r.uses.map((u) => u.of?.def.t ?? '-').join()}|${r.meas(r.uses.map(() => '')).kind}`;
      if (!FULL && done.has(group)) continue;
      done.add(group);
      hits++;
      const m = measure(s0, r);
      if (m && !m.hidden) leaks.push(`${id} ${JSON.stringify(r.uses.map((u) => u.of?.def ?? u.ref))} -> ${m.label} = ${m.text}`);
    }
  }
  const used = process.cpuUsage(cpu);
  console.log(`vét mặt cong, mặt cắt: ${problems} đề, ${hits} chỗ đo đạt đáp số, ${cuts} mặt cắt, ${new Set(leaks.map((l) => l.split(' ')[0])).size} đề lộ (${leaks.length} chỗ), CPU ${((used.user + used.system) / 1e6).toFixed(1)} s`);
  assert.ok(problems > 30 && hits > 100 && cuts > 100, `chỉ ${problems} đề, ${hits} chỗ, ${cuts} mặt cắt`);
  assert.deepEqual([...new Set(leaks.map((l) => l.split(' ')[0]))], [], leaks.join('\n'));
});
