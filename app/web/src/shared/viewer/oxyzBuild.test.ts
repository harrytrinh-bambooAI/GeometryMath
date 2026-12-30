/**
 * K-GEOH3D63: phép dựng trong Oxyz. Số chuẩn tính bằng công thức viết riêng ở đây (định thức, Heron qua Gram,
 * Cramer), KHÔNG dùng `geometry.ts`.
 */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { evaluate, remove, type Doc, type Res, type Val } from './doc.ts';
import type { Vec3 as Vec } from './geometry.ts';
import { loadSpace, saveSpace } from './oxyzDraft.ts';
import { brief, describe, emptySpace, items, SPACE, submit } from './oxyz.ts';
import { actions, apply, command, readings } from './oxyzBuild.ts';

type V = readonly [number, number, number];
const minus = (a: V, b: V): V => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const plus = (a: V, b: V): V => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const times = (a: V, k: number): V => [a[0] * k, a[1] * k, a[2] * k];
const ip = (a: V, b: V) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const det3 = (a: V, b: V, c: V) => a[0] * (b[1] * c[2] - b[2] * c[1]) - a[1] * (b[0] * c[2] - b[2] * c[0]) + a[2] * (b[0] * c[1] - b[1] * c[0]);
const len = (a: V) => Math.sqrt(ip(a, a));
const area = (a: V, b: V, c: V) => {
  const [u, v] = [minus(b, a), minus(c, a)];
  return Math.sqrt(ip(u, u) * ip(v, v) - ip(u, v) ** 2) / 2;
};
/** Pháp tuyến bằng ba định thức con, không gọi tích có hướng của app. */
const normal = (a: V, b: V, c: V): V => {
  const [u, v] = [minus(b, a), minus(c, a)];
  return [det3([1, 0, 0], u, v), det3([0, 1, 0], u, v), det3([0, 0, 1], u, v)];
};
/** Tâm cầu ngoại tiếp giải bằng Cramer. */
const centre4 = (a: V, b: V, c: V, d: V): V => {
  const rows = [b, c, d].map((p) => times(minus(p, a), 2));
  const rhs = [b, c, d].map((p) => ip(p, p) - ip(a, a));
  const whole = det3(rows[0]!, rows[1]!, rows[2]!);
  return [0, 1, 2].map((k) => {
    const m = rows.map((r, i) => r.map((x, j) => (j === k ? rhs[i]! : x)) as unknown as V);
    return det3(m[0]!, m[1]!, m[2]!) / whole;
  }) as unknown as V;
};
const close = (got: number, want: number, what: string) => assert.ok(Math.abs(got - want) <= 1e-7 * Math.max(1, Math.abs(want)), `${what}: ${got} ≠ ${want}`);
const closeV = (got: readonly number[], want: V, what: string) => want.forEach((w, i) => close(got[i]!, w, `${what}[${i}]`));

/** Bộ sinh cố định: 12 bộ nguyên, 10 bộ phân số, 10 bộ căn. */
function sets(): Array<{ kind: string; p: V[]; text: string[] }> {
  let seed = 7;
  const next = (n: number) => {
    seed = (seed * 48271) % 2147483647;
    return (seed % (2 * n + 1)) - n;
  };
  const out: Array<{ kind: string; p: V[]; text: string[] }> = [];
  const kinds: Array<[string, number, () => [number, string]]> = [
    ['nguyên', 12, () => { const k = next(6); return [k, String(k)]; }],
    ['phân số', 10, () => { const k = next(9); const q = 2 + (next(1) + 1); return [k / q, `${k}/${q}`]; }],
    ['căn', 10, () => { const k = next(3); const m = [2, 3, 5][next(1) + 1]!; return [k * Math.sqrt(m), k ? `${k}√${m}` : '0']; }],
  ];
  for (const [kind, count, one] of kinds) {
    for (let done = 0; done < count; ) {
      const raw = Array.from({ length: 4 }, () => [one(), one(), one()]);
      const p = raw.map((r) => r.map((x) => x[0]) as unknown as V);
      const [a, b, c, d] = p as [V, V, V, V];
      // bộ tổng quát: tứ diện không suy biến
      if (Math.abs(det3(minus(b, a), minus(c, a), minus(d, a))) < 0.5) continue;
      out.push({ kind, p, text: raw.map((r, i) => `${'ABCD'[i]}(${r.map((x) => x[1]).join('; ')})`) });
      done++;
    }
  }
  return out;
}

const type = (doc: Doc, text: string): Doc => {
  const c = command(doc, text, 'open');
  const r = c ?? submit(doc, text, 'open');
  assert.ok(r.ok, `${text}: ${r.ok ? '' : r.message}`);
  return r.doc;
};
const build = (...lines: string[]) => lines.reduce(type, emptySpace());
const id = (doc: Doc, name: string) => {
  const it = items(doc).find((x) => x.name === name);
  assert.ok(it, `không có ${name} trong ${items(doc).map((x) => x.name)}`);
  return it.id;
};
const run = (doc: Doc, names: string[], key: string) => {
  const r = apply(doc, names.map((n) => id(doc, n)), key, 'open');
  assert.ok(r.ok, `${key} ${names}: ${r.ok ? '' : r.message}`);
  return { doc: r.doc, val: evaluate(r.doc, SPACE).get(r.select)!, select: r.select };
};
const refused = (doc: Doc, names: string[], key: string) => {
  const r = apply(doc, names.map((n) => id(doc, n)), key, 'open');
  assert.ok(!r.ok, `${key} ${names} phải từ chối`);
  return r.message;
};
const val = <K extends Val['kind']>(r: { val: Res }, kind: K) => {
  assert.ok(r.val.ok && r.val.v.kind === kind, `cần ${kind}, được ${JSON.stringify(r.val)}`);
  return r.val.v as Extract<Val, { kind: K }>;
};
/** Mặt cầu của một giá trị `surface`. */
const ballOf = (r: { val: Res }) => val(r, 'surface').surface as { center: Vec; radius: number };
const onPlane = (pl: { n: readonly number[]; d: number }, p: V, what: string) => close(ip(pl.n as V, p) - pl.d, 0, what);
const read = (doc: Doc, names: string[]) => Object.fromEntries(readings(doc, names.map((n) => id(doc, n)), 'open').map((r) => [r.label, r.text]));

test('32 bộ toạ độ: mọi phép khớp công thức tự tính', () => {
  const all = sets();
  assert.equal(all.length, 32);
  for (const [n, s] of all.entries()) {
    const [a, b, c, d] = s.p as [V, V, V, V];
    const w = `bộ ${n} ${s.kind} ${s.text.join(' ')}`;
    const doc = build(...s.text);

    const mid = times(plus(a, b), 0.5);
    closeV(val(run(doc, ['A', 'B'], 'mid'), 'point').pos, mid, `${w} trung điểm`);
    const seg = val(run(doc, ['A', 'B'], 'seg'), 'line');
    closeV(seg.a, a, `${w} đoạn`);
    closeV(seg.b, b, `${w} đoạn`);
    const line = val(run(doc, ['A', 'B'], 'line'), 'line');
    closeV(line.b, b, `${w} đường`);
    const vec = val(run(doc, ['A', 'B'], 'vec'), 'vector');
    closeV(minus(vec.to, vec.from), minus(b, a), `${w} vectơ`);
    const bis = val(run(doc, ['A', 'B'], 'bisector'), 'plane').plane;
    onPlane(bis, mid, `${w} trung trực`);
    close(Math.abs(ip(bis.n, minus(b, a))), len(minus(b, a)), `${w} trung trực ⊥`);
    const dia = ballOf(run(doc, ['A', 'B'], 'diameter'));
    closeV(dia.center, mid, `${w} cầu đường kính tâm`);
    close(dia.radius, len(minus(b, a)) / 2, `${w} cầu đường kính R`);
    closeV(val(run(doc, ['A', 'B'], 'mirror'), 'point').pos, minus(times(b, 2), a), `${w} đối xứng qua điểm`);

    const abc = run(doc, ['A', 'B', 'C'], 'plane');
    const pl = val(abc, 'plane').plane;
    for (const p of [a, b, c]) onPlane(pl, p, `${w} (ABC)`);
    closeV(val(run(doc, ['A', 'B', 'C'], 'centroid'), 'point').pos, times(plus(plus(a, b), c), 1 / 3), `${w} trọng tâm`);
    const s4 = ballOf(run(doc, ['A', 'B', 'C', 'D'], 'sphere'));
    const I = centre4(a, b, c, d);
    closeV(s4.center, I, `${w} cầu ngoại tiếp tâm`);
    close(s4.radius, len(minus(a, I)), `${w} cầu ngoại tiếp R`);

    // D với (ABC)
    const nn = normal(a, b, c);
    const k = ip(minus(d, a), nn) / ip(nn, nn);
    const H = minus(d, times(nn, k));
    const P = abc.doc;
    closeV(val(run(P, ['D', '(ABC)'], 'foot'), 'point').pos, H, `${w} hình chiếu mặt`);
    closeV(val(run(P, ['D', '(ABC)'], 'mirror'), 'point').pos, minus(times(H, 2), d), `${w} đối xứng mặt`);
    const par = val(run(P, ['D', '(ABC)'], 'parallel'), 'plane').plane;
    onPlane(par, d, `${w} mặt ∥`);
    close(Math.abs(ip(par.n, nn)), len(nn), `${w} mặt ∥ pháp tuyến`);
    const perp = val(run(P, ['D', '(ABC)'], 'perp'), 'line');
    closeV(perp.a, d, `${w} đường ⊥ mặt`);
    close(Math.abs(ip(minus(perp.b, perp.a), nn)), len(minus(perp.b, perp.a)) * len(nn), `${w} đường ⊥ mặt hướng`);

    // C với đường AB
    const L = run(doc, ['A', 'B'], 'line').doc;
    const u = minus(b, a);
    const F = plus(a, times(u, ip(minus(c, a), u) / ip(u, u)));
    closeV(val(run(L, ['C', 'd'], 'foot'), 'point').pos, F, `${w} hình chiếu đường`);
    closeV(val(run(L, ['C', 'd'], 'mirror'), 'point').pos, minus(times(F, 2), c), `${w} đối xứng đường`);
    const pl1 = val(run(L, ['C', 'd'], 'parallel'), 'line');
    close(Math.abs(ip(minus(pl1.b, pl1.a), u)), len(minus(pl1.b, pl1.a)) * len(u), `${w} đường ∥`);
    const pp = val(run(L, ['C', 'd'], 'perpPlane'), 'plane').plane;
    onPlane(pp, c, `${w} mặt ⊥ đường`);
    close(Math.abs(ip(pp.n, u)), len(u), `${w} mặt ⊥ đường hướng`);
    const pl2 = val(run(L, ['C', 'd'], 'perp'), 'line');
    closeV(pl2.b, F, `${w} đường ⊥ cắt d`);

    // giao tuyến (ABC) ∩ (ABD) chứa A, B; giao điểm CD ∩ trung trực CD là trung điểm
    const two = run(P, ['A', 'B', 'D'], 'plane').doc;
    const g = val(run(two, ['(ABC)', '(ABD)'], 'meet'), 'line');
    for (const q of [g.a, g.b] as V[]) close(len(normal(a, b, q)) / len(u), 0, `${w} giao tuyến`);
    let e = run(doc, ['C', 'D'], 'line').doc;
    e = run(e, ['C', 'D'], 'bisector').doc;
    const plane = items(e).find((i) => i.kind === 'plane')!.name;
    closeV(val(run(e, ['d', plane], 'meet'), 'point').pos, times(plus(c, d), 0.5), `${w} giao điểm`);

    // tiếp diện tại A của cầu đường kính AB; đường tròn do (ABC) cắt cầu ngoại tiếp
    const S = run(doc, ['A', 'B'], 'diameter').doc;
    const t = val(run(S, ['A', '(S)'], 'tangent'), 'plane').plane;
    onPlane(t, a, `${w} tiếp diện`);
    close(Math.abs(ip(t.n, u)), len(u), `${w} tiếp diện ⊥ bán kính`);
    const both = run(P, ['A', 'B', 'C', 'D'], 'sphere').doc;
    const centre = val(run(both, ['(ABC)', '(S)'], 'circle'), 'point').pos;
    const Hc = minus(I, times(nn, ip(minus(I, a), nn) / ip(nn, nn)));
    closeV(centre, Hc, `${w} tâm đường tròn`);

    // số đọc
    const r3 = read(doc, ['A', 'B', 'C']);
    assert.ok(r3['Diện tích ABC'] && r3['Góc A'] && r3['Trọng tâm'] && r3['Mặt phẳng (ABC)'], `${w}: ${Object.keys(r3)}`);
    const r4 = read(doc, ['A', 'B', 'C', 'D']);
    assert.equal(r4['Đồng phẳng'], 'Không', w);
    const shown = (text: string) => {
      const m = /^(≈ )?(−)?(\d+(?:,\d+)?)?(√(\d+))?(?:\/(\d+))?/.exec(text)!;
      return { approx: !!m[1], x: (m[2] ? -1 : 1) * Number((m[3] ?? '1').replace(',', '.')) * Math.sqrt(Number(m[5] ?? 1)) / Number(m[6] ?? 1) };
    };
    for (const [text, want] of [[r3['Diện tích ABC']!, area(a, b, c)], [r4['Thể tích ABCD']!, Math.abs(det3(minus(b, a), minus(c, a), minus(d, a))) / 6], [r4['Bán kính R']!, len(minus(a, I))]] as const) {
      const got = shown(text);
      assert.ok(Math.abs(got.x - want) <= (got.approx ? 0.0051 : 1e-7 * Math.max(1, want)), `${w}: ${text} ≠ ${want}`);
    }
  }
});

test('số ghi theo lối sách: thể tích, diện tích, góc, phương trình, giao tuyến', () => {
  const doc = build('A(1;0;0)', 'B(0;2;0)', 'C(0;0;3)', 'D(0;0;0)');
  assert.equal(read(doc, ['A', 'B', 'C'])['Diện tích ABC'], '7/2');
  assert.equal(read(doc, ['A', 'B', 'C'])['Mặt phẳng (ABC)'], '6x + 3y + 2z − 6 = 0');
  assert.equal(read(doc, ['A', 'B', 'C', 'D'])['Thể tích ABCD'], '1');
  assert.equal(read(doc, ['D', 'A', 'B'])['Góc D'], '90°');
  assert.equal(read(doc, ['A', 'B'])['Trung điểm'], '(1/2; 1; 0)');
  const two = type(type(doc, 'z = 0'), 'x = 0');
  assert.match(read(two, ['(P)', '(Q)'])['Giao tuyến']!, /x = 0; y = /);
  const ball = build('(x−1)² + y² + z² = 25', 'z = 3');
  const cut = read(ball, ['(S)', '(P)']);
  assert.equal(cut['Tâm đường tròn'], '(1; 0; 3)');
  assert.equal(cut['Bán kính đường tròn'], '4');
});

test('trường hợp đặc biệt báo lời dễ hiểu', () => {
  const line = build('A(0;0;0)', 'B(1;1;1)', 'C(2;2;2)', 'D(1;0;0)', 'E(0;0;0)');
  assert.match(refused(line, ['A', 'B', 'C'], 'plane'), /thẳng hàng/);
  assert.match(read(line, ['A', 'B', 'C'])['Lưu ý']!, /thẳng hàng/);
  assert.match(refused(line, ['A', 'E'], 'mid'), /A và E trùng nhau/);
  assert.match(refused(line, ['A', 'E'], 'bisector'), /trùng nhau/);
  const flat = build('A(0;0;0)', 'B(1;0;0)', 'C(0;1;0)', 'D(1;1;0)');
  assert.equal(read(flat, ['A', 'B', 'C', 'D'])['Đồng phẳng'], 'Có');
  assert.match(refused(flat, ['A', 'B', 'C', 'D'], 'sphere'), /đồng phẳng/);
  const par = build('z = 0', 'z = 2', 'A(0;0;0)', 'x = t; y = 0; z = 1', '(x−1)² + y² + z² = 25', 'M(9;9;9)');
  assert.match(refused(par, ['(P)', '(Q)'], 'meet'), /song song/);
  assert.match(refused(par, ['d', '(P)'], 'meet'), /song song/);
  assert.match(refused(par, ['A', '(P)'], 'foot'), /thuộc|trùng/);
  assert.match(refused(par, ['A', '(P)'], 'parallel'), /thuộc|trùng/);
  assert.match(refused(par, ['M', '(S)'], 'tangent'), /không nằm trên/);
});

test('gõ tắt: (ABC), trung điểm, d(A, (P)); không hiểu thì chỉ cách gõ', () => {
  let doc = build('A(1;0;0)', 'B(0;2;0)', 'C(0;0;3)', '(ABC)', 'M là trung điểm AB', 'G là trọng tâm tam giác ABC', 'E(1;1;1)');
  assert.deepEqual(items(doc).slice(3).map((i) => i.name), ['(ABC)', 'M', 'G', 'E']);
  doc = type(doc, 'H là hình chiếu của E lên (ABC)');
  for (const [text, want] of [['d(A, (ABC))', 'd(A, (ABC)) = 0'], ['d(A,B)', 'd(A, B) = √5'], ['S(ABC)', 'S(ABC) = 7/2'], ['V(ABCG)', 'V(ABCG) = 0'], ['d(O, (ABC))', 'd(O, (ABC)) = 6/7']] as const) {
    const r = command(doc, text, 'open')!;
    assert.ok(r.ok && r.said === want, `${text}: ${JSON.stringify(r.ok ? r.said : r.message)}`);
    assert.equal(r.doc, doc);
  }
  const far = command(type(build('A(0;0;5)'), 'z = 1'), 'd(A, (P))', 'open')!;
  assert.ok(far.ok && far.said === 'd(A, (P)) = 4', JSON.stringify(far));
  assert.equal(far.ok && far.doc.steps.length, 2);
  const miss = command(doc, '(ABZ)', 'open')!;
  assert.match(miss.ok ? '' : miss.message, /Chưa có điểm Z/);
  const bad = command(doc, 'trung điểm của cạnh đó', 'open')!;
  assert.match(bad.ok ? '' : bad.message, /M là trung điểm AB/);
  assert.equal(command(doc, '(P): x + y = 1', 'open'), null);
  assert.equal(command(doc, '(1; 2; 3)', 'open'), null);
});

test('xoá vật gốc kéo theo vật phụ thuộc; nháp giữ nguyên; dựng tiếp được', () => {
  let doc = build('A(1;0;0)', 'B(0;2;0)', 'C(0;0;3)', 'D(1;1;1)', '(ABC)');
  doc = run(doc, ['D', '(ABC)'], 'foot').doc;
  const h = items(doc).at(-1)!.name;
  doc = run(doc, ['D', h], 'seg').doc;
  doc = run(doc, ['A', 'B'], 'diameter').doc;
  doc = run(doc, ['A', '(S)'], 'tangent').doc;
  doc = run(doc, ['A', 'B', 'C'], 'centroid').doc;
  const store = new Map<string, string>();
  const storage = { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => void store.set(k, v), removeItem: (k: string) => void store.delete(k) } as never;
  assert.equal(saveSpace('u1', doc, storage), true);
  assert.deepEqual(loadSpace('u1', storage), doc);
  const left = items(remove(doc, id(doc, 'A')).doc).map((i) => i.name);
  assert.deepEqual(left, ['B', 'C', 'D']);
  // dựng lại lần hai chỉ chọn vật đã có
  const again = apply(doc, [id(doc, 'A'), id(doc, 'B'), id(doc, 'C')], 'plane', 'open');
  assert.ok(again.ok && again.doc === doc);
  for (const it of items(doc)) {
    assert.ok(describe(doc, it.id, 'open').rows.length, it.name);
    assert.ok(brief(it, 'open'), it.name);
  }
});

test('khoá: không phép, không số', () => {
  const doc = build('A(1;0;0)', 'B(0;2;0)', 'C(0;0;3)');
  const ids = ['A', 'B', 'C'].map((n) => id(doc, n));
  assert.deepEqual(actions(doc, ids, 'locked'), []);
  assert.deepEqual(readings(doc, ids, 'locked'), []);
  assert.equal(apply(doc, ids, 'plane', 'locked').ok, false);
  assert.equal(command(doc, '(ABC)', 'locked')!.ok, false);
});

test('việc theo vật đang chọn', () => {
  const doc = build('A(1;0;0)', 'B(0;2;0)', 'z = 1');
  assert.deepEqual(actions(doc, [id(doc, 'A'), id(doc, 'B')], 'open').map((a) => a.key).slice(0, 3), ['mid', 'seg', 'line']);
  assert.deepEqual(actions(doc, [id(doc, '(P)'), id(doc, 'A')], 'open').map((a) => a.key), ['foot', 'mirror', 'parallel', 'perp']);
  assert.deepEqual(actions(doc, [id(doc, 'A')], 'open'), []);
});
