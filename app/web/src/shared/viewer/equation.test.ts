import assert from 'node:assert/strict';
import { test } from 'node:test';
import { parseLine, parsePlane, parseSphere } from './equation.ts';
import { type Parsed } from './expr.ts';
import { position } from './position.ts';
import { add, cross, dist, dot, norm, scale, signedDist, sub, unit, type Vec3 } from './geometry.ts';
import { worlds } from './fixtures/randomShapes.ts';

const val = <T>(r: Parsed<T>): T => {
  assert.ok(r.ok, r.ok ? '' : `${r.why} @${r.at}`);
  return r.v;
};
const why = <T>(r: Parsed<T>) => (r.ok ? 'ok' : r.why);
const close = (x: number, y: number) => assert.ok(Math.abs(x - y) <= 1e-9, `${x} khác ${y}`);
const num = (x: number) => String(x).replace('.', ',').replace('-', '−');
const int = (seed: number) => {
  let state = seed;
  return (lo: number, hi: number) => lo + ((state = (Math.imul(state, 1664525) + 1013904223) >>> 0) % (hi - lo + 1));
};

test('mặt phẳng tổng quát và đoạn chắn, thứ tự hạng tử tuỳ ý', () => {
  const same = ['2x − y + 3z − 6 = 0', '−6 + 3z − y + 2x = 0', '2x-y+3z=6', ' 2·x − y + 3*z − 6 = 0 ', '4x − 2y + 6z − 12 = 0', 'x/3 − y/6 + z/2 = 1', '2(x − 1) − (y − 2) + 3(z − 2) = 0'];
  for (const text of same) {
    const p = val(parsePlane(text)).plane;
    close(signedDist(p, [3, 0, 0]), 0);
    close(signedDist(p, [0, -6, 0]), 0);
    close(signedDist(p, [0, 0, 2]), 0);
  }
  assert.deepEqual(val(parsePlane('z = 0')).abcd, [0, 0, 1, 0]);
  close(val(parsePlane('√2x + 0,5y − 1/2 = 0')).abcd[0], Math.SQRT2);
});

test('đường thẳng tham số và chính tắc', () => {
  const texts = ['x = 1 + 2t; y = −2 − 3t; z = 4t', 'z = 4t, x = 2t + 1, y = −3t − 2', 'x=1+2t\ny=-2-3t\nz=4t', '(x − 1)/2 = (y + 2)/−3 = z/4', '(y+2)/(−3) = (x−1)/2 = z/4'];
  for (const text of texts) {
    const l = val(parseLine(text));
    close(norm(cross(sub(l.at, [1, -2, 0]), unit([2, -3, 4]))), 0);
    close(norm(cross(unit(l.dir), unit([2, -3, 4]))), 0);
  }
  close(norm(val(parseLine('x = 1; y = 2; z = t')).dir), 1);
});

test('mặt cầu tâm – bán kính và khai triển', () => {
  for (const text of ['(x − 1)² + (y + 2)² + z² = 9', 'x² + y² + z² − 2x + 4y − 4 = 0', 'x^2+y^2+z^2 = 2x - 4y + 4', '2x² + 2y² + 2z² − 4x + 8y − 8 = 0', '(x−1)^2+(y+2)^2+z^2−9=0']) {
    const s = val(parseSphere(text));
    close(dist(s.center, [1, -2, 0]), 0);
    close(s.radius, 3);
  }
});

test('≥ 300 vật ngẫu nhiên mỗi loại: gõ ra chuỗi rồi đọc lại đúng vật', () => {
  const r = int(5);
  const term = (k: number, v: string) => (k === 0 ? '' : ` ${k < 0 ? '−' : '+'} ${Math.abs(k) === 1 && v ? '' : num(Math.abs(k))}${v}`);
  for (let i = 0; i < 300; i++) {
    const [a, b, c, d] = [r(-9, 9), r(-9, 9), r(-9, 9) || 1, r(-20, 20)];
    const terms = [term(a, 'x'), term(b, 'y'), term(c, 'z'), term(d, '')].sort(() => r(0, 2) - 1);
    assert.deepEqual(val(parsePlane(`${terms.join('')} = 0`)).abcd.map((v) => v + 0), [a, b, c, d]);

    const at: Vec3 = [r(-50, 50) / 4, r(-50, 50) / 4, r(-50, 50) / 4];
    const dir: Vec3 = [r(1, 9), -r(1, 9), r(1, 9)];
    const l = val(parseLine(['x', 'y', 'z'].map((v, k) => `${v} = ${num(at[k]!)}${term(dir[k]!, 't')}`).join('; ')));
    assert.deepEqual([l.at, l.dir], [at, dir]);
    const sym = val(parseLine(['x', 'y', 'z'].map((v, k) => `(${v} ${at[k]! < 0 ? '+' : '−'} ${num(Math.abs(at[k]!))})/${num(dir[k]!)}`).join(' = ')));
    sym.at.forEach((v, k) => close(v, at[k]!));
    sym.dir.forEach((v, k) => close(v, dir[k]!));

    const centre: Vec3 = [r(-20, 20) / 2, r(-20, 20) / 2, r(-20, 20) / 2];
    const radius = r(1, 30) / 2;
    const s = val(parseSphere(`${['x', 'y', 'z'].map((v, k) => `(${v} ${centre[k]! < 0 ? '+' : '−'} ${num(Math.abs(centre[k]!))})²`).join(' + ')} = ${num(radius * radius)}`));
    close(dist(s.center, centre), 0);
    close(s.radius, radius);
  }
});

test('đúng cú pháp nhưng không phải vật: mã riêng', () => {
  assert.equal(why(parsePlane('0x + 0y + 0z = 5')), 'zero-normal');
  assert.equal(why(parsePlane('x − x + 1 = 0')), 'zero-normal');
  assert.equal(why(parsePlane('x² + y = 0')), 'not-plane');
  assert.equal(why(parsePlane('x + t = 0')), 'not-plane');
  assert.equal(why(parsePlane('x + y + z')), 'no-equals');
  assert.equal(why(parsePlane('x = y = z')), 'syntax');
  assert.equal(why(parsePlane('x/0 + y = 1')), 'divide');
  assert.equal(why(parseLine('x = 1; y = 2; z = 3')), 'zero-direction');
  assert.equal(why(parseLine('x = t; y = 2t')), 'not-line');
  assert.equal(why(parseLine('x = t; x = 2t; z = 1')), 'not-line');
  assert.equal(why(parseLine('x = t²; y = 1; z = 1')), 'not-line');
  assert.equal(why(parseLine('x/1 = y/2')), 'not-line');
  assert.equal(why(parseLine('x/1 = y/2 = 3')), 'not-line');
  assert.equal(why(parseLine('(x+y)/1 = y/2 = z')), 'not-line');
  assert.equal(why(parseSphere('x² + y² + z² + 3 = 0')), 'bad-radius');
  assert.equal(why(parseSphere('x² + y² + z² = 0')), 'bad-radius');
  assert.equal(why(parseSphere('x² + 2y² + z² = 1')), 'not-sphere');
  assert.equal(why(parseSphere('x² + y² + z² + xy = 1')), 'not-sphere');
  assert.equal(why(parseSphere('x + y + z = 1')), 'not-sphere');
});

test('sai cú pháp: chỉ đúng vị trí trong chuỗi gốc, kể cả ở phần thứ hai, thứ ba', () => {
  const at = <T>(r: Parsed<T>) => (r.ok ? -1 : r.at);
  assert.equal(at(parsePlane('2x + * y = 0')), 5);
  assert.equal(at(parsePlane('2x + y = ')), 9);
  assert.equal(at(parseLine('x = t; y = 2 +; z = 1')), 14);
  assert.equal(at(parseLine('x/1 = y/2 = z/')), 14);
  assert.equal(at(parseSphere('x² + y² + z² = 4)')), 16);
});

test('vị trí tương đối, khoảng cách, góc giữa các vật đã nhập', () => {
  const plane = (t: string) => ({ t: 'plane' as const, plane: val(parsePlane(t)).plane });
  const line = (t: string) => {
    const l = val(parseLine(t));
    return { t: 'line' as const, line: { a: l.at, b: add(l.at, l.dir) } };
  };
  const ball = { t: 'sphere' as const, ...val(parseSphere('x² + y² + z² = 9')) };
  const Ox = line('x = t; y = 0; z = 0');
  assert.deepEqual(position(plane('z = 0'), plane('z = 2')), { rel: 'parallel', distance: 2 });
  assert.deepEqual(position(plane('z = 0'), plane('2z = 0')), { rel: 'same', distance: 0 });
  assert.equal(position(plane('z = 0'), plane('y + z = 0')).rel, 'intersect');
  close(position(plane('z = 0'), plane('y + z = 0')).angle!, 45);
  assert.deepEqual(position(Ox, plane('z = 3')), { rel: 'parallel', distance: 3 });
  assert.equal(position(Ox, plane('y = 0')).rel, 'contains');
  close(position(Ox, plane('x = z')).angle!, 45);
  const skew = position(Ox, line('x = 0; y = t; z = 4'));
  assert.deepEqual([skew.rel, skew.distance, skew.angle], ['skew', 4, 90]);
  assert.equal(position(Ox, line('x = 0; y = t; z = 0')).rel, 'intersect');
  assert.deepEqual(position(ball, plane('z = 3')), { rel: 'tangent', distance: 3 });
  assert.equal(position(plane('z = 1'), ball).rel, 'intersect');
  assert.equal(position(ball, plane('z = 4')).rel, 'apart');
  assert.equal(position(ball, Ox).rel, 'intersect');
  assert.equal(position(ball, line('x = t; y = 3; z = 0')).rel, 'tangent');
  assert.deepEqual(position({ t: 'point', p: [0, 0, 5] }, plane('z = 0')), { rel: 'apart', distance: 5 });
  assert.equal(position({ t: 'point', p: [1, 0, 0] }, Ox).rel, 'contains');
  worlds(62, (w) => {
    const l = w.line();
    const pl = w.plane();
    const p = w.point();
    w.zero(position({ t: 'point', p }, { t: 'plane', plane: pl }).distance! - Math.abs(signedDist(pl, p)), 'điểm–mặt');
    const h = position({ t: 'point', p }, { t: 'line', line: l }).distance!;
    w.zero(h - norm(cross(sub(p, l.a), unit(sub(l.b, l.a)))), 'điểm–đường');
    const m = { a: p, b: add(p, scale(w.dir(), w.s)) };
    const r = position({ t: 'line', line: l }, { t: 'line', line: m });
    if (r.rel !== 'skew') return;
    assert.ok(r.distance! <= dist(l.a, m.a) * (1 + 1e-9));
    w.zero(position({ t: 'line', line: m }, { t: 'line', line: l }).distance! - r.distance!, 'đối xứng');
    assert.ok(Math.abs(dot(unit(sub(l.b, l.a)), unit(sub(m.b, m.a)))) <= 1);
  });
});
