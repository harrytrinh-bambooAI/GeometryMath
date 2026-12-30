import assert from 'node:assert/strict';
import { test } from 'node:test';
import { dot, norm, sub, type Vec3 } from './geometry.ts';
import { labelOffsets } from './labels.ts';
import { rightMarks } from './marks.ts';
import { addBuild, addMeasure, allFaces, extendTap, initialState, pointPos, withDoc, type FigureState, type Outcome } from './model.ts';
import type { Def, Id } from './doc.ts';
import { loadDraft, restoreFigure, saveDraft } from './figureDraft.ts';
import { buildSolid } from './solids.ts';

const built = buildSolid({ k: 'pyramid', base: { k: 'square', a: 1 }, h: 1, foot: 'center' });
assert.ok(built.ok);
const open = initialState({ ...built.solid, unit: { symbol: 'a', value: 1 } }, 'open');
const id = (s: FigureState, kind: 'point' | 'line' | 'face', name: string): Id => s.ids[kind].get(name)!;
const face = (s: FigureState, names: string): Id =>
  s.ids.face.get(s.base.faces.find((f) => f.names.length === names.length && [...names].every((n) => f.names.includes(n)))!.id)!;
const near = (a: Vec3, b: Vec3, why = '') => assert.ok(norm(sub(a, b)) < 1e-7, `${why} ${a} khác ${b}`);
const at = (s: FigureState, n: string) => pointPos(s, n)!;
const mid = (a: Vec3, b: Vec3): Vec3 => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2];
const angleDraw = (s: FigureState) => {
  const d = s.measures.at(-1)!.draw;
  assert.equal(d.kind, 'angle');
  return d as Extract<typeof d, { kind: 'angle' }>;
};

test('nhị diện: hai tia cùng gốc trên cạnh, vuông góc cạnh, không còn đoạn lệch gốc', () => {
  const s = addMeasure(open, { kind: 'dihedral', p: id(open, 'point', 'A'), edge: id(open, 'line', 'BC'), q: id(open, 'point', 'S') }).state;
  const d = angleDraw(s);
  near(d.o, mid(at(s, 'B'), at(s, 'C')), 'gốc');
  const e = sub(at(s, 'C'), at(s, 'B'));
  assert.ok(Math.abs(dot(sub(d.a, d.o), e)) < 1e-7 && Math.abs(dot(sub(d.b, d.o), e)) < 1e-7);
  near(d.a, mid(at(s, 'A'), at(s, 'D')), 'tia thứ nhất: từ gốc, song song BA');
  near(d.b, at(s, 'S'), 'tia thứ hai tới S');
  assert.equal(d.rays, true);
  assert.deepEqual(d.aux, []);
});

test('góc hai mặt: gốc là trung điểm cạnh chung, hai tia đi vào hai mặt', () => {
  const s = addMeasure(open, { kind: 'angle', x: face(open, 'ABCD'), y: face(open, 'SBC') }).state;
  const d = angleDraw(s);
  near(d.o, mid(at(s, 'B'), at(s, 'C')), 'gốc');
  near(d.a, mid(at(s, 'A'), at(s, 'D')), 'tia trong đáy');
  near(d.b, at(s, 'S'), 'tia trong mặt bên');
  assert.equal(d.rays, true);
});

test('góc đường với mặt: tia là đường và hình chiếu, có ký hiệu vuông góc ở chân', () => {
  const s = addMeasure(open, { kind: 'angle', x: id(open, 'line', 'SC'), y: face(open, 'ABCD') }).state;
  const d = angleDraw(s);
  near(d.o, at(s, 'C'));
  near(d.a, at(s, 'S'));
  near(d.b, at(s, 'O'));
  assert.equal(d.rays, true);
  assert.ok(rightMarks(s).some((m) => norm(sub(m[1]!, at(s, 'O'))) < 0.2));
});

const run = (s: FigureState, def: Def, opt: Parameters<typeof addBuild>[2] = {}) => addBuild(s, def, opt).state;
const corner = (s: FigureState, H: Vec3) => {
  const m = rightMarks(s)[0]!;
  assert.equal(m.length, 3);
  // hai cạnh của ô vuông nhỏ: vuông góc nhau, cùng cách chân một khoảng s
  const a = sub(m[0]!, H);
  const b = sub(m[2]!, H);
  assert.ok(norm(a) > 0 && Math.abs(norm(a) - norm(b)) < 1e-7 && Math.abs(dot(a, b)) < 1e-7);
  near(m[1]!, [m[0]![0] + b[0], m[0]![1] + b[1], m[0]![2] + b[2]]);
};

test('chân đường vuông góc có ký hiệu: hình chiếu lên mặt, lên đường, đường cao, vuông góc chung', () => {
  const foot = run(open, { t: 'foot', p: id(open, 'point', 'A'), on: face(open, 'SBC') }, { join: id(open, 'point', 'A') });
  corner(foot, at(foot, 'H'));
  const line = run(open, { t: 'foot', p: id(open, 'point', 'A'), on: id(open, 'line', 'SB') });
  corner(line, at(line, 'H'));
  const alt = run(open, { t: 'triFoot', at: id(open, 'point', 'A'), b: id(open, 'point', 'S'), c: id(open, 'point', 'B'), what: 'alt' });
  corner(alt, at(alt, 'H'));
  const common = run(open, { t: 'commonPerp', l1: id(open, 'line', 'SA'), l2: id(open, 'line', 'BC'), end: 0 });
  assert.equal(rightMarks(common).length, 2);
  assert.equal(rightMarks(run(open, { t: 'lineThrough', p: id(open, 'point', 'A'), rel: 'perp', to: face(open, 'SBC') })).length, 1);
  assert.equal(rightMarks(run(open, { t: 'planeThrough', p: id(open, 'point', 'A'), rel: 'perp', to: [id(open, 'line', 'SC')] })).length, 1);
  // chiếu song song và trung tuyến không vuông góc
  assert.equal(rightMarks(run(open, { t: 'triFoot', at: id(open, 'point', 'A'), b: id(open, 'point', 'S'), c: id(open, 'point', 'B'), what: 'med' })).length, 0);
});

/** Đỉnh miếng vẽ phải nằm trên khối (không loè ra ngoài thiết diện). */
const inside = (s: FigureState, p: Vec3) =>
  s.base.faces.every((f) => {
    const [a, b, c] = f.poly as [Vec3, Vec3, Vec3];
    const u = sub(b, a);
    const v = sub(c, a);
    let n: Vec3 = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
    if (dot(n, sub(s.base.center, a)) > 0) n = [-n[0], -n[1], -n[2]];
    return dot(n, sub(p, a)) / norm(n) < 1e-6;
  });

test('mặt phẳng dựng thêm đúng bằng thiết diện; mở rộng thành hình bình hành bao thiết diện', () => {
  const mpoint = run(open, { t: 'onLine', line: id(open, 'line', 'SA'), u: 0.5, src: 'mid' });
  const M = mpoint.ids.point.get(mpoint.userPoints[0]!.name)!;
  const cases: Array<[FigureState, Def]> = [
    [mpoint, { t: 'planeThrough', p: M, rel: 'par', to: [face(open, 'SBC')] }],
    [mpoint, { t: 'planeThrough', p: M, rel: 'perp', to: [id(open, 'line', 'SC')] }],
    [open, { t: 'bisector', a: id(open, 'point', 'S'), b: id(open, 'point', 'C') }],
    [open, { t: 'bisector', a: id(open, 'point', 'A'), b: id(open, 'point', 'C') }],
  ];
  for (const [from, def] of cases) {
    const s = run(from, def);
    const plane = s.planes[0]!;
    assert.ok(plane, `${def.t} không dựng được: ${addBuild(from, def).notice?.text}`);
    assert.ok(plane.poly.length >= 3);
    for (const p of plane.poly) assert.ok(inside(s, p), `${def.t}: ${p} ngoài khối`);
    const target = { kind: 'face' as const, id: plane.id };
    const wide = extendTap(s, target).state.extensions[0]!.poly!;
    assert.equal(wide.length, 4);
    near(sub(wide[1]!, wide[0]!), sub(wide[2]!, wide[3]!), 'cạnh đối bằng nhau');
    const n = plane.plane.n;
    for (const p of plane.poly) {
      // mọi đỉnh thiết diện nằm trong hình bình hành
      const sides = wide.map((a, i) => {
        const e = sub(wide[(i + 1) % 4]!, a);
        const v = sub(p, a);
        return dot([e[1] * v[2] - e[2] * v[1], e[2] * v[0] - e[0] * v[2], e[0] * v[1] - e[1] * v[0]], n);
      });
      assert.ok(sides.every((x) => x > 0) || sides.every((x) => x < 0));
    }
    assert.ok(allFaces(extendTap(s, target).state).length > allFaces(s).length);
  }
});

test('phép ra điểm đã có: nói tên điểm và trả điểm đó', () => {
  const out: Outcome = addBuild(open, { t: 'centerOf', of: face(open, 'ABCD') });
  assert.equal(out.existing, 'O');
  assert.equal(out.notice?.text, 'Điểm này đã có trên hình, đó là O.');
});

test('nhãn không đè nhau và không đè lên điểm khác; không chạm thì giữ chỗ hướng ra ngoài', () => {
  const far = labelOffsets([{ name: 'A', x: 0, y: 100 }, { name: 'B', x: 200, y: 100 }], { x: 100, y: 100 });
  assert.deepEqual(far.map((o) => [Math.round(o.dx), Math.round(o.dy)]), [[-16, 0], [16, 0]]);
  const points = [{ name: 'A', x: 100, y: 130 }, { name: 'O1', x: 112, y: 132 }, { name: 'G', x: 104, y: 122 }];
  const out = labelOffsets(points, { x: 100, y: 60 });
  const box = (i: number) => {
    const p = points[i]!;
    const w = 10 * p.name.length + 4;
    return { x: p.x + out[i]!.dx - w / 2, y: p.y + out[i]!.dy - 9, w, h: 18 };
  };
  for (let i = 0; i < points.length; i++)
    for (let j = i + 1; j < points.length; j++) {
      const [a, b] = [box(i), box(j)];
      assert.ok(a.x >= b.x + b.w || b.x >= a.x + a.w || a.y >= b.y + b.h || b.y >= a.y + a.h, `${points[i]!.name} đè ${points[j]!.name}`);
    }
});

test('hạ vuông góc trúng điểm đã có: không thêm điểm, nhớ ô vuông, hình đổi cho chân rời đi thì ô mất', () => {
  const out = addBuild(open, { t: 'foot', p: id(open, 'point', 'S'), on: face(open, 'ABCD') }, { join: id(open, 'point', 'S') });
  assert.equal(out.existing, 'O');
  assert.equal(out.state.userPoints.length, open.userPoints.length);
  assert.equal(rightMarks(out.state).length, 1);
  // chân không còn trùng điểm đó (trỏ sang A): tính lại thì ô vuông mất
  const doc = { ...out.state.doc, steps: out.state.doc.steps.map((x) => (x.def.t === 'rightAt' ? { ...x, def: { ...x.def, at: id(open, 'point', 'A') } } : x)) };
  assert.equal(rightMarks(withDoc(out.state, doc)).length, 0);
  // lưu nháp rồi mở lại vẫn còn ô vuông
  const store = new Map<string, string>();
  const storage = { length: 0, key: () => null, getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => void store.set(k, v), removeItem: (k: string) => void store.delete(k) };
  assert.ok(saveDraft('u', 'l', open.given, out.state.doc, storage));
  assert.equal(rightMarks(restoreFigure(open, loadDraft('u', 'l', open.given, storage)!)).length, 1);
});
