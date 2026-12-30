/**
 * K-GEOH3D64: hai đường, đường–cầu, điểm–hai đường, đường tròn giao. Số chuẩn tính bằng công thức viết riêng ở đây
 * (định thức, Cramer, phương trình bậc hai), KHÔNG dùng `geometry.ts`.
 */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { evaluate, type Doc, type Val } from './doc.ts';
import { brief, describe, emptySpace, items, SPACE } from './oxyz.ts';
import { loadSpace, saveSpace } from './oxyzDraft.ts';
import { actions, apply, readings } from './oxyzBuild.ts';
import { submit } from './oxyz.ts';

type V = [number, number, number];
const minus = (a: V, b: V): V => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const plus = (a: V, b: V): V => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const times = (a: V, k: number): V => [a[0] * k, a[1] * k, a[2] * k];
const ip = (a: V, b: V) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const det3 = (a: V, b: V, c: V) => a[0] * (b[1] * c[2] - b[2] * c[1]) - a[1] * (b[0] * c[2] - b[2] * c[0]) + a[2] * (b[0] * c[1] - b[1] * c[0]);
const xp = (u: V, v: V): V => [det3([1, 0, 0], u, v), det3([0, 1, 0], u, v), det3([0, 0, 1], u, v)];
const len = (a: V) => Math.sqrt(ip(a, a));
const close = (got: number, want: number, what: string) => assert.ok(Math.abs(got - want) <= 1e-7 * Math.max(1, Math.abs(want)), `${what}: ${got} ≠ ${want}`);
const onLine = (p: V, a: V, d: V, what: string) => close(len(xp(minus(p, a), d)) / len(d), 0, what);
const parallel = (u: V, v: V, what: string) => close(len(xp(u, v)) / len(u) / len(v), 0, what);

// ---------------------------------------------------------------- 24 bộ số: nguyên, phân số, căn
let seed = 7;
const rnd = () => (seed = (seed * 48271) % 2147483647) % 9 - 4;
const scaleOf = [1, 1 / 3, Math.SQRT2, Math.sqrt(3) / 2];
const SETS = Array.from({ length: 24 }, (_, i) => {
  const k = scaleOf[i % 4]!;
  const vec = (): V => times([rnd(), rnd(), rnd()], k);
  for (;;) {
    const s = { p: vec(), u: vec(), q: vec(), v: vec(), m: vec(), c: vec() };
    // hai đường chéo nhau, điểm m ở vị trí chung
    const n = xp(s.u, s.v);
    if (len(n) > 0.1 && Math.abs(det3(s.u, s.v, minus(s.q, s.p))) > 0.1 && len(xp(minus(s.m, s.p), s.u)) > 0.1 && len(xp(minus(s.m, s.q), s.v)) > 0.1) return s;
  }
});

// ---------------------------------------------------------------- dựng tài liệu
const line = (doc: Doc, name: string, at: V, dir: V): Doc => ({ ...doc, nextId: doc.nextId + 1, steps: [...doc.steps, { id: `u:${doc.nextId}`, name, def: { t: 'lineEq', at, dir } }] });
const point = (doc: Doc, name: string, at: V): Doc => ({ ...doc, nextId: doc.nextId + 1, steps: [...doc.steps, { id: `u:${doc.nextId}`, name, def: { t: 'xyz', at } }] });
const ball = (doc: Doc, name: string, c: V, r: number): Doc => {
  const d = point(doc, `T${doc.nextId}`, c);
  return { ...d, nextId: d.nextId + 1, steps: [...d.steps, { id: `u:${d.nextId}`, name, def: { t: 'sphere', c: `u:${doc.nextId}`, by: { r } } }] };
};
const id = (doc: Doc, label: string) => items(doc).find((i) => i.label === label)!.id;
const ids = (doc: Doc, labels: string[]) => labels.map((l) => id(doc, l));
function run(doc: Doc, labels: string[], key: string) {
  const r = apply(doc, ids(doc, labels), key, 'open');
  assert.ok(r.ok, `${key} ${labels}: ${r.ok ? '' : r.message}`);
  const all = items(r.doc);
  return { doc: r.doc, fresh: all.slice(items(doc).length), sel: all.find((i) => i.id === r.select)! };
}
function refused(doc: Doc, labels: string[], key: string, re: RegExp) {
  const r = apply(doc, ids(doc, labels), key, 'open');
  assert.ok(!r.ok, `${key} ${labels} phải từ chối`);
  assert.match(r.message, re);
}
const of = <K extends Val['kind']>(it: { val: Val | null }, kind: K) => {
  assert.equal(it.val?.kind, kind);
  return it.val as Extract<Val, { kind: K }>;
};
const posOf = (it: { val: Val | null }) => of(it, 'point').pos as V;
const planeHas = (it: { val: Val | null }, ps: V[], dirs: V[], what: string) => {
  const { n, d } = of(it, 'plane').plane;
  for (const p of ps) close(ip(n as V, p) - d, 0, `${what} chứa điểm`);
  for (const u of dirs) close(ip(n as V, u) / len(u), 0, `${what} song song`);
};

test('hai đường cắt nhau: giao điểm, mặt chứa cả hai', () => {
  for (const s of SETS) {
    const meet = plus(s.p, times(s.u, 2));
    const doc = line(line(emptySpace(), 'd', s.p, s.u), 'Δ', minus(meet, times(s.v, 3)), s.v);
    closeAll(posOf(run(doc, ['d', 'Δ'], 'meet').sel), meet);
    planeHas(run(doc, ['d', 'Δ'], 'planeLL').sel, [s.p, meet, plus(meet, s.v)], [s.u, s.v], 'mặt (d, Δ)');
    assert.ok(readings(doc, ids(doc, ['d', 'Δ']), 'open').some((r) => r.label === 'Giao điểm'));
  }
});
function closeAll(got: V, want: V) {
  want.forEach((w, i) => close(got[i]!, w, `[${i}]`));
}

test('hai đường song song: mặt chứa cả hai; không giao, không vuông góc chung', () => {
  for (const s of SETS) {
    const q = plus(s.p, s.v);
    if (len(xp(s.u, s.v)) < 0.1) continue;
    const doc = line(line(emptySpace(), 'd', s.p, s.u), 'Δ', q, times(s.u, -2));
    planeHas(run(doc, ['d', 'Δ'], 'planeLL').sel, [s.p, q, plus(q, s.u)], [], 'mặt hai đường song song');
    refused(doc, ['d', 'Δ'], 'meet', /song song nên không cắt nhau/);
    refused(doc, ['d', 'Δ'], 'commonPerp', /song song.*vô số/);
    refused(doc, ['d', 'Δ'], 'parA', /song song.*vô số/);
  }
});

test('hai đường chéo nhau: đường vuông góc chung, hai chân, mặt chứa đường này song song đường kia', () => {
  for (const s of SETS) {
    const doc = line(line(emptySpace(), 'd', s.p, s.u), 'Δ', s.q, s.v);
    // Cramer cho p + t·u − (q + k·v) vuông góc u và v
    const w = minus(s.q, s.p);
    const [a, b, c, e, f] = [ip(s.u, s.u), ip(s.u, s.v), ip(s.v, s.v), ip(w, s.u), ip(w, s.v)];
    const det = -a * c + b * b;
    const t = (-e * c + b * f) / det;
    const k = (a * f - b * e) / det;
    const [m, n] = [plus(s.p, times(s.u, t)), plus(s.q, times(s.v, k))];
    const made = run(doc, ['d', 'Δ'], 'commonPerp');
    const [M, N, seg] = made.fresh;
    closeAll(posOf(M!), m);
    closeAll(posOf(N!), n);
    const g = of(seg!, 'line');
    parallel(minus(g.b as V, g.a as V), xp(s.u, s.v), 'vuông góc chung');
    close(len(minus(m, n)), Math.abs(det3(s.u, s.v, w)) / len(xp(s.u, s.v)), 'độ dài = khoảng cách');
    planeHas(run(doc, ['d', 'Δ'], 'parA').sel, [s.p, plus(s.p, s.u)], [s.v], 'chứa d song song Δ');
    planeHas(run(doc, ['d', 'Δ'], 'parB').sel, [s.q, plus(s.q, s.v)], [s.u], 'chứa Δ song song d');
    refused(doc, ['d', 'Δ'], 'meet', /chéo nhau nên không cắt nhau/);
    refused(doc, ['d', 'Δ'], 'planeLL', /chéo nhau nên không có mặt phẳng nào/);
  }
});

test('hai đường trùng nhau: báo lời ở mọi phép', () => {
  const doc = line(line(emptySpace(), 'd', [1, 2, 3], [1, 1, 0]), 'Δ', [3, 4, 3], [-2, -2, 0]);
  for (const key of ['meet', 'planeLL', 'commonPerp', 'parA', 'parB']) refused(doc, ['d', 'Δ'], key, /trùng nhau/);
  const cut = line(line(emptySpace(), 'd', [0, 0, 0], [1, 0, 0]), 'Δ', [0, 0, 0], [0, 1, 0]);
  refused(cut, ['d', 'Δ'], 'commonPerp', /cắt nhau/);
  refused(cut, ['d', 'Δ'], 'parA', /cắt nhau/);
});

test('đường và mặt cầu: 0, 1, 2 giao điểm', () => {
  for (const s of SETS) {
    const foot = plus(s.p, times(s.u, -ip(minus(s.p, s.c), s.u) / ip(s.u, s.u)));
    const h = len(minus(foot, s.c));
    const r = h + 1.5;
    const doc = ball(line(emptySpace(), 'd', s.p, s.u), 'S', s.c, r);
    const w = minus(s.p, s.c);
    const [a, b, c] = [ip(s.u, s.u), 2 * ip(w, s.u), ip(w, w) - r * r];
    const roots = [-1, 1].map((sign) => plus(s.p, times(s.u, (-b + sign * Math.sqrt(b * b - 4 * a * c)) / (2 * a))));
    const made = run(doc, ['d', '(S)'], 'meet');
    assert.equal(made.fresh.length, 2);
    closeAll(posOf(made.fresh[0]!), roots[0]!);
    closeAll(posOf(made.fresh[1]!), roots[1]!);
    assert.equal(readings(doc, ids(doc, ['d', '(S)']), 'open').filter((x) => x.label.startsWith('Giao điểm')).length, 2);
    if (h > 0.1) {
      const touch = run(ball(line(emptySpace(), 'd', s.p, s.u), 'S', s.c, h), ['d', '(S)'], 'meet');
      assert.equal(touch.fresh.length, 1);
      closeAll(posOf(touch.sel), foot);
      refused(ball(line(emptySpace(), 'd', s.p, s.u), 'S', s.c, h / 2), ['d', '(S)'], 'meet', /không cắt mặt cầu/);
    }
  }
});

test('điểm và đường: mặt chứa cả hai', () => {
  for (const s of SETS) {
    const doc = point(line(emptySpace(), 'd', s.p, s.u), 'A', s.m);
    planeHas(run(doc, ['A', 'd'], 'both').sel, [s.m, s.p, plus(s.p, s.u)], [], 'mặt (A, d)');
    refused(point(line(emptySpace(), 'd', s.p, s.u), 'A', plus(s.p, s.u)), ['A', 'd'], 'both', /nằm trên d.*vô số/);
  }
});

test('điểm và hai đường: đường qua điểm cắt cả hai; mặt qua điểm song song cả hai', () => {
  let built = 0;
  for (const s of SETS) {
    const doc = point(line(line(emptySpace(), 'd', s.p, s.u), 'Δ', s.q, s.v), 'A', s.m);
    planeHas(run(doc, ['A', 'd', 'Δ'], 'parBoth').sel, [s.m], [s.u, s.v], 'mặt qua A');
    // pháp tuyến hai mặt (A, d), (A, Δ) → phương đường cần dựng
    const g = xp(xp(s.u, minus(s.m, s.p)), xp(s.v, minus(s.m, s.q)));
    if (len(xp(g, s.u)) < 1e-6 || len(xp(g, s.v)) < 1e-6 || len(g) < 1e-6) {
      refused(doc, ['A', 'd', 'Δ'], 'cross', /không có đường|vô số/);
      continue;
    }
    const l = of(run(doc, ['A', 'd', 'Δ'], 'cross').sel, 'line');
    const dir = minus(l.b as V, l.a as V);
    onLine(s.m, l.a as V, dir, 'qua A');
    parallel(dir, g, 'phương');
    for (const [p, u] of [[s.p, s.u], [s.q, s.v]] as const) close(det3(dir, u, minus(p, s.m)) / len(dir) / len(u), 0, 'đồng phẳng nên cắt');
    built++;
  }
  assert.ok(built >= 20, `chỉ ${built} bộ`);
  const bad = point(line(line(emptySpace(), 'd', [0, 0, 0], [1, 0, 0]), 'Δ', [0, 0, 1], [0, 1, 0]), 'A', [2, 0, 0]);
  refused(bad, ['A', 'd', 'Δ'], 'cross', /vô số/);
  const none = point(line(line(emptySpace(), 'd', [0, 0, 0], [1, 0, 0]), 'Δ', [0, 0, 1], [0, 1, 0]), 'A', [0, 5, 0]);
  refused(none, ['A', 'd', 'Δ'], 'cross', /không có đường/);
});

test('đường tròn giao của mặt phẳng và mặt cầu, của hai mặt cầu: vật vẽ được, đọc tâm, bán kính', () => {
  for (const s of SETS) {
    const n = s.u;
    const h = 0.75;
    const R = 2.5;
    const d = ip(n, s.c) + h * len(n);
    const withPlane: Doc = (() => {
      const b = ball(emptySpace(), 'S', s.c, R);
      return { ...b, nextId: b.nextId + 1, steps: [...b.steps, { id: `u:${b.nextId}`, name: 'P', def: { t: 'planeEq', abcd: [n[0], n[1], n[2], -d] } }] };
    })();
    const a = run(withPlane, ['(P)', '(S)'], 'ring');
    const ring = of(a.sel, 'circle').circle;
    closeAll(ring.center as V, plus(s.c, times(n, h / len(n))));
    close(ring.radius, Math.sqrt(R * R - h * h), 'r');
    assert.equal(a.sel.kind, 'circle');
    assert.deepEqual(describe(a.doc, a.sel.id, 'open').rows.map((x) => x.label), ['Tâm', 'Bán kính', 'Nằm trên mặt phẳng']);
    assert.notEqual(brief(a.sel, 'open'), '');
    assert.equal(brief(a.sel, 'locked'), '');
    assert.deepEqual(describe(a.doc, a.sel.id, 'locked').rows, []);

    const R2 = 2;
    const gap = 3;
    const c2 = plus(s.c, times(n, gap / len(n)));
    const two = ball(ball(emptySpace(), 'S', s.c, R), 'S1', c2, R2);
    const b = of(run(two, ['(S)', '(S1)'], 'ring').sel, 'circle').circle;
    const along = (gap * gap + R * R - R2 * R2) / (2 * gap);
    closeAll(b.center as V, plus(s.c, times(n, along / len(n))));
    close(b.radius, Math.sqrt(R * R - along * along), 'r2');
    assert.ok(readings(two, ids(two, ['(S)', '(S1)']), 'open').some((x) => x.label === 'Bán kính đường tròn'));
    refused(ball(ball(emptySpace(), 'S', s.c, 1), 'S1', c2, 1), ['(S)', '(S1)'], 'ring', /không cắt .* theo đường tròn/);
  }
});

test('khoá: không phép nào; nháp giữ được phép mới', () => {
  let doc = line(line(emptySpace(), 'd', [0, 0, 0], [1, 0, 0]), 'Δ', [0, 1, 1], [0, 1, 0]);
  const added = submit(point(doc, 'A', [1, 2, 3]), '(x − 0)² + y² + z² = 4', 'open');
  assert.ok(added.ok);
  doc = added.doc;
  assert.deepEqual(actions(doc, ids(doc, ['d', 'Δ']), 'locked'), []);
  doc = run(doc, ['d', 'Δ'], 'commonPerp').doc;
  doc = run(doc, ['d', 'Δ'], 'parA').doc;
  doc = run(doc, ['A', 'd', 'Δ'], 'cross').doc;
  doc = run(doc, ['A', 'd'], 'both').doc;
  doc = run(doc, ['d', '(S)'], 'meet').doc;
  doc = run(doc, ['(P)', '(S)'], 'ring').doc;
  const store = new Map<string, string>();
  const storage = { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => void store.set(k, v), removeItem: (k: string) => void store.delete(k), key: () => null, length: 0 };
  assert.ok(saveSpace('u1', doc, storage));
  const back = loadSpace('u1', storage)!;
  assert.deepEqual(back.steps, doc.steps);
  assert.ok([...evaluate(back, SPACE).values()].every((r) => r.ok));
});
