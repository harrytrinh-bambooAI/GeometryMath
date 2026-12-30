import assert from 'node:assert/strict';
import { test } from 'node:test';
import { type Built } from './construct.ts';
import { combine, crossVector, dotValue, relateVectors, vectorAngle, vectorLength, vectorOf, type Vector } from './vectors.ts';
import { dist, type Vec3 } from './geometry.ts';
import { worlds } from './fixtures/randomShapes.ts';

const val = <T>(r: Built<T>): T => {
  assert.ok(r.ok, r.ok ? '' : r.why);
  return r.v;
};
const why = <T>(r: Built<T>) => (r.ok ? 'ok' : r.why);
const u: Vector = { from: [0, 0, 0], to: [1, 2, 2] };
const v: Vector = { from: [1, 1, 1], to: [3, 0, 3] };

test('tính tay: u = (1; 2; 2), v = (2; −1; 2)', () => {
  assert.deepEqual(vectorOf(v), [2, -1, 2]);
  assert.equal(dotValue(u, v), 4);
  assert.equal(vectorLength(u), 3);
  assert.deepEqual(vectorOf(val(crossVector(u, v))), [6, 2, -5]);
  assert.ok(Math.abs(val(vectorAngle(u, v)) - (Math.acos(4 / 9) * 180) / Math.PI) < 1e-9);
  assert.deepEqual(vectorOf(combine(u, v, 1, 1)), [3, 1, 4]);
  assert.deepEqual(vectorOf(combine(u, v, 1, -1)), [-1, 3, 0]);
  assert.deepEqual(vectorOf(combine(u, v, 2, 0)), [2, 4, 4]);
  // tổng đặt ở gốc của vectơ thứ nhất
  assert.deepEqual(combine(v, u, 1, 1).from, [1, 1, 1]);
});

test('tính chất: phân phối, tích có hướng vuông góc hai vectơ, Lagrange, góc', () => {
  worlds(63, (w) => {
    const make = (): Vector => ({ from: w.point(), to: w.point() });
    const [a, b, c] = [make(), make(), make()];
    const sum = combine(a, b, 1, 1);
    w.zero(dotValue(sum, c) - dotValue(a, c) - dotValue(b, c), 'phân phối', 2);
    w.near(vectorOf(combine(sum, b, 1, -1)) as Vec3, vectorOf(a), '(a + b) − b = a');
    w.zero(vectorLength(combine(a, b, -3, 0)) - 3 * vectorLength(a), 'nhân số');
    const n = val(crossVector(a, b));
    w.zero(dotValue(n, a), 'n ⊥ a', 3);
    w.zero(dotValue(n, b), 'n ⊥ b', 3);
    w.zero(vectorLength(n) ** 2 + dotValue(a, b) ** 2 - (vectorLength(a) * vectorLength(b)) ** 2, 'Lagrange', 4);
    const deg = val(vectorAngle(a, b));
    w.zero(Math.cos((deg * Math.PI) / 180) * vectorLength(a) * vectorLength(b) - dotValue(a, b), 'góc', 2);
    assert.ok(dist(a.from, sum.from) === 0);
  });
});

test('cùng phương, cùng hướng, vuông góc; vectơ không', () => {
  const zero: Vector = { from: [1, 1, 1], to: [1, 1, 1] };
  assert.equal(relateVectors(u, combine(u, u, 2, 0)), 'same-direction');
  assert.equal(relateVectors(u, combine(u, u, -1, 0)), 'opposite');
  assert.equal(relateVectors(u, { from: [0, 0, 0], to: [2, -1, 0] }), 'orthogonal');
  assert.equal(relateVectors(u, v), 'none');
  assert.equal(relateVectors(u, zero), 'zero');
  assert.equal(why(vectorAngle(u, zero)), 'same');
  assert.equal(why(crossVector(u, combine(u, u, 2, 0))), 'parallel');
  assert.equal(why(crossVector(u, zero)), 'same');
});
