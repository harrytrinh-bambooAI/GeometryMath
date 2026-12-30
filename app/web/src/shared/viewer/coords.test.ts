import assert from 'node:assert/strict';
import { test } from 'node:test';
import { dragAlongAxis, parseCoords, parseNumber } from './coords.ts';
import { EXPR_HINT, parsePoly, type Parsed } from './expr.ts';
import { add, dist, dot, scale, sub, unit, type Vec3 } from './geometry.ts';
import { worlds } from './fixtures/randomShapes.ts';

const val = <T>(r: Parsed<T>): T => {
  assert.ok(r.ok, r.ok ? '' : `${r.why} @${r.at}`);
  return r.v;
};
const close = (x: number, y: number) => assert.ok(Math.abs(x - y) <= 1e-12 * Math.max(1, Math.abs(y)), `${x} khác ${y}`);
const bad = <T>(r: Parsed<T>): [string, number] => (r.ok ? ['ok', -1] : [r.why, r.at]);

test('số: phân số, căn, dấu phẩy, dấu trừ kiểu chữ, luỹ thừa', () => {
  const cases: Array<[string, number]> = [
    ['2', 2], ['-3', -3], ['−3', -3], ['– 3', -3], ['1,5', 1.5], ['1.5', 1.5], ['3/4', 0.75], ['√2', Math.SQRT2],
    ['2√3', 2 * Math.sqrt(3)], ['−√3/2', -Math.sqrt(3) / 2], ['√(1/4)', 0.5], ['2²', 4], ['3^2', 9], ['-2²', -4], ['(1+2)·3', 9], [' 7 ', 7], ['2√3/3', (2 * Math.sqrt(3)) / 3],
  ];
  for (const [text, want] of cases) close(val(parseNumber(text)), want);
});

test('số sai: chỉ đúng chỗ, không trả NaN', () => {
  assert.deepEqual(bad(parseNumber('')), ['empty', 0]);
  assert.deepEqual(bad(parseNumber('1 + ')), ['syntax', 4]);
  assert.deepEqual(bad(parseNumber('2 3')), ['syntax', 2]);
  assert.deepEqual(bad(parseNumber('1 $ 2')), ['syntax', 2]);
  assert.deepEqual(bad(parseNumber('(1 + 2')), ['unclosed', 0]);
  assert.deepEqual(bad(parseNumber('1/0')), ['divide', 1]);
  assert.deepEqual(bad(parseNumber('√(−4)')), ['root', 0]);
  assert.deepEqual(bad(parseNumber('2 + x')), ['variable', 4]);
  assert.deepEqual(bad(parseNumber('99999999999')), ['too-big', 0]);
  assert.equal(bad(parseNumber('1+'.repeat(500)))[0], 'too-long');
  assert.equal(bad(parseNumber('('.repeat(150) + '1' + ')'.repeat(150)))[0], 'too-deep');
  assert.equal(bad(parseNumber('√'.repeat(200) + '1'))[0], 'too-deep');
  assert.equal(bad(parsePoly('x³'))[0], 'degree');
  assert.equal(bad(parsePoly('x·y·z'))[0], 'degree');
  assert.equal(bad(parsePoly('(x²+y)²'))[0], 'degree');
  for (const [code, text] of Object.entries(EXPR_HINT)) assert.ok(text.length > 8, code);
});

test('chuỗi rác bất kỳ: luôn trả lời, không ném lỗi, không NaN', () => {
  const chars = '0123456789+-−*/^²√().,;= xyzt$a';
  let state = 3;
  const rnd = (n: number) => (state = (Math.imul(state, 1664525) + 1013904223) >>> 0) % n;
  const t = process.cpuUsage();
  for (let i = 0; i < 5000; i++) {
    const text = Array.from({ length: rnd(40) }, () => chars[(rnd(1000) * chars.length) / 1000 | 0]).join('');
    const r = parseNumber(text);
    if (r.ok) assert.ok(Number.isFinite(r.v), text);
    else assert.ok(r.at >= 0 && r.at <= text.length, text);
  }
  assert.ok(process.cpuUsage(t).user / 1000 < 2000);
});

test('toạ độ điểm và vectơ', () => {
  assert.deepEqual(val(parseCoords('A(1; −2; 3)')), { name: 'A', p: [1, -2, 3] });
  assert.deepEqual(val(parseCoords('(1,5; 0; 1/2)')), { p: [1.5, 0, 0.5] });
  assert.deepEqual(val(parseCoords("M′ = (1, 2, 3)")), { name: 'M′', p: [1, 2, 3] });
  assert.deepEqual(val(parseCoords('u = (0; 0; −1)')), { name: 'u', p: [0, 0, -1] });
  assert.deepEqual(val(parseCoords('1; 2; 3')), { p: [1, 2, 3] });
  assert.deepEqual(bad(parseCoords('(1; 2)')), ['coords', 0]);
  assert.deepEqual(bad(parseCoords('(1,2,3)')), ['coords', 0]);
  assert.deepEqual(bad(parseCoords('(1; 2; 3; 4)'))[0], 'coords');
  assert.deepEqual(bad(parseCoords('(1; 2 +; 3)')), ['syntax', 7]);
  assert.equal(bad(parseCoords('(100001; 0; 0)'))[0], 'too-far');
});

test('kéo theo trục: chỉ toạ độ đó đổi, điểm đi theo con trỏ dọc trục trên màn', () => {
  worlds(61, (w, i) => {
    const p = w.point();
    const [u, v] = [w.dir(), w.dir()];
    const screen = (q: Vec3): [number, number] => [dot(q, u), dot(q, v)];
    const axis = (['x', 'y', 'z'] as const)[i % 3]!;
    const e: Vec3 = [axis === 'x' ? 1 : 0, axis === 'y' ? 1 : 0, axis === 'z' ? 1 : 0];
    const along = sub(screen(add(p, e)).concat(0) as unknown as Vec3, screen(p).concat(0) as unknown as Vec3);
    if (Math.hypot(...along) < 0.2) return;
    const k = w.s * 0.7;
    const to = val(dragAlongAxis(p, axis, screen, along[0] * k, along[1] * k));
    w.near(to, add(p, scale(e, k)), 'đi đúng k đơn vị');
    // kéo vuông góc với trục trên màn: đứng yên
    w.near(val(dragAlongAxis(p, axis, screen, -along[1] * w.s, along[0] * w.s)), p, 'vuông góc trục');
    assert.ok(dist(to, p) > 0);
  });
  const top = (q: Vec3): [number, number] => [q[0], q[1]];
  assert.equal(bad(dragAlongAxis([0, 0, 0], 'z', top, 5, 5))[0], 'axis-on-eye');
  assert.deepEqual(val(dragAlongAxis([0, 0, 0], 'x', top, 1.3, 0, 0.5)), [1.5, 0, 0]);
  assert.deepEqual(val(dragAlongAxis([0, 0, 0], 'x', top, 1e9, 0)), [100000, 0, 0]);
  assert.ok(unit([1, 0, 0]));
});
