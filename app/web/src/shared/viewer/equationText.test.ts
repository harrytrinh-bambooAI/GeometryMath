import assert from 'node:assert/strict';
import { test } from 'node:test';
import { lineText, numberText, planeText, pointText, sphereText, type Written } from './equationText.ts';
import { parseLine, parsePlane, parseSphere } from './equation.ts';
import { parseCoords, parseNumber } from './coords.ts';
import { add, cross, dist, dot, norm, planeFrom3, scale, sub, unit, type Vec3 } from './geometry.ts';

const ok = <T>(r: { ok: true; v: T } | { ok: false; why: string }, text: string): T => {
  assert.ok(r.ok, r.ok ? '' : `${r.why}: ${text}`);
  return r.v;
};
let state = 11;
const rnd = () => (state = (Math.imul(state, 1664525) + 1013904223) >>> 0) / 2 ** 32;
const int = (lo: number, hi: number) => lo + Math.floor(rnd() * (hi - lo + 1));
/** Số "đẹp" như trong sách (nguyên, phân số, căn), hoặc số thực bất kỳ. */
const pick = (i: number): number => {
  const kind = i % 4;
  if (kind === 0) return int(-12, 12);
  if (kind === 1) return int(-30, 30) / int(1, 12);
  if (kind === 2) return (int(-5, 5) * Math.sqrt([2, 3, 5, 6][int(0, 3)]!)) / int(1, 4);
  return (rnd() - 0.5) * 10 ** int(-1, 3);
};
const near = (x: number, y: number, what: string, size = 1) => assert.ok(Math.abs(x - y) <= 1e-8 * Math.max(1, size), `${what}: ${x} khác ${y}`);
const vec = (p: Vec3, q: Vec3, what: string) => near(dist(p, q), 0, what, norm(q));
/** `full` luôn đọc lại đúng; `exact` thì chuỗi hiện ra cũng đúng. */
const texts = (w: Written) => (w.exact ? [w.text, w.full] : [w.full]);

test('viết tay: hệ số nguyên gọn, hạng tử đầu dương', () => {
  assert.equal(planeText([4, -2, 6, -12]).text, '2x − y + 3z − 6 = 0');
  assert.equal(planeText([-1, 0, 0, 3]).text, 'x − 3 = 0');
  assert.equal(planeText([1 / 2, 1 / 3, -1, 0]).text, '3x + 2y − 6z = 0');
  assert.equal(planeText([1, 1, Math.SQRT2, -3]).text, 'x + y + √2z − 3 = 0');
  assert.equal(planeText([1000, 1, 0, 0]).text, '1000x + y = 0');
  const rounded = planeText([1, Math.PI, 0, 0]);
  assert.deepEqual([rounded.text, rounded.exact], ['x + 3,14y = 0', false]);
  const line = lineText([1, -2, 0], [4, -6, 8]);
  assert.equal(line.param.text, 'x = 1 + 2t; y = −2 − 3t; z = 4t');
  assert.equal(line.symmetric!.text, '(x − 1)/2 = (y + 2)/(−3) = z/4');
  assert.equal(lineText([0, 0, 0], [0, 0, 5]).symmetric, null);
  const ball = sphereText([1, -2, 0], 3);
  assert.equal(ball.standard.text, '(x − 1)² + (y + 2)² + z² = 9');
  assert.equal(ball.expanded.text, 'x² + y² + z² − 2x + 4y − 4 = 0');
  assert.equal(sphereText([0, 0, 0], Math.sqrt(3) / 2).standard.text, 'x² + y² + z² = 3/4');
  assert.equal(pointText('A', [1, -0.5, (2 * Math.sqrt(3)) / 3]).text, 'A(1; −1/2; 2√3/3)');
  assert.equal(numberText(-0).text, '0');
});

test('≥ 300 số, điểm ngẫu nhiên: đọc lại đúng', () => {
  for (let i = 0; i < 400; i++) {
    const x = pick(i);
    for (const t of texts(numberText(x))) near(ok(parseNumber(t), t), x, t, Math.abs(x));
    const p: Vec3 = [pick(i), pick(i + 1), pick(i + 2)];
    for (const t of texts(pointText('M', p))) vec(ok(parseCoords(t), t).p, p, t);
  }
});

test('≥ 300 mặt phẳng: đọc lại đúng mặt cũ', () => {
  let exact = 0;
  for (let i = 0; i < 400; i++) {
    let abcd = [pick(i), pick(i + (i % 3 ? 0 : 1)), pick(i), pick(i + 2)] as [number, number, number, number];
    if (Math.hypot(abcd[0], abcd[1], abcd[2]) < 1e-3) continue;
    if (i % 5 === 0) {
      // mặt qua ba điểm, như mặt đang có trên hình
      const pl = planeFrom3([int(-5, 5), int(-5, 5), int(-5, 5)], [int(-5, 5), 7, int(-5, 5)], [8, int(-5, 5), int(-5, 5)])!;
      abcd = [pl.n[0], pl.n[1], pl.n[2], -pl.d];
    }
    const written = planeText(abcd);
    exact += written.exact ? 1 : 0;
    const n: Vec3 = [abcd[0], abcd[1], abcd[2]];
    for (const t of texts(written)) {
      const got = ok(parsePlane(t), t).abcd;
      const m: Vec3 = [got[0], got[1], got[2]];
      near(norm(cross(unit(m), unit(n))), 0, t);
      const k = dot(m, n) / dot(n, n);
      near(got[3], k * abcd[3], t, Math.abs(got[3]));
    }
  }
  assert.ok(exact > 150, `${exact} mặt viết gọn được`);
});

test('≥ 300 đường thẳng và mặt cầu: đọc lại đúng', () => {
  for (let i = 0; i < 400; i++) {
    const at: Vec3 = [pick(i), pick(i + 1), pick(i)];
    const dir: Vec3 = [pick(i) || 1, pick(i + (i % 2)), pick(i)];
    const line = lineText(at, dir);
    for (const w of [line.param, ...(line.symmetric ? [line.symmetric] : [])]) {
      for (const t of texts(w)) {
        const got = ok(parseLine(t), t);
        near(norm(cross(unit(got.dir), unit(dir))), 0, t);
        near(norm(cross(sub(got.at, at), unit(dir))), 0, t, norm(at));
      }
    }
    const centre: Vec3 = [pick(i), pick(i + 3), pick(i + 1)];
    const radius = Math.abs(pick(i)) || 2;
    const ball = sphereText(centre, radius);
    for (const w of [ball.standard, ball.expanded]) {
      for (const t of texts(w)) {
        const got = ok(parseSphere(t), t);
        vec(got.center, centre, t);
        // khai triển: R² = |I|² − d, sai số theo cỡ của |I|²
        near(got.radius ** 2, radius ** 2, t, dot(centre, centre) + radius ** 2);
      }
    }
  }
  assert.ok(add([0, 0, 0], scale([1, 1, 1], 1)));
});
