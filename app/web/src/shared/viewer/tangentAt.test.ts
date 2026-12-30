import assert from 'node:assert/strict';
import { test } from 'node:test';
import { randomSurface, KINDS } from './fixtures/randomSurfaces.ts';
import { worlds } from './fixtures/randomShapes.ts';
import { dist, dot, norm, signedDist, sub, unit, add, scale, type Vec3 } from './geometry.ts';
import { pointOnSurface, vMax } from './surfacePoint.ts';
import { tangentLineAt, tangentPlaneAt, turnToward } from './tangentAt.ts';
import type { Surface } from './solids.ts';

const cone: Surface = { kind: 'cone', center: [0, 0, 0], radius: 3, axis: [0, 0, 1], apex: [0, 0, 4] };
const cyl: Surface = { kind: 'cylinder', center: [0, 0, 0], radius: 3, axis: [0, 0, 1], height: 4 };
const ball: Surface = { kind: 'sphere', center: [0, 0, 0], radius: 3 };
const must = <T>(r: { ok: true; v: T } | { ok: false; why: string }): T => {
  assert.ok(r.ok, r.ok ? '' : r.why);
  return r.v;
};
const why = (r: { ok: boolean; why?: string }) => (r.ok ? 'ok' : r.why);

test('số tính tay: tiếp diện nón 3-4-5 và trụ', () => {
  const t = must(tangentPlaneAt(cone, [1.5, 0, 2]));
  assert.ok(dist(t.plane.n, [0.8, 0, 0.6]) < 1e-9 && Math.abs(t.plane.d - 2.4) < 1e-9);
  const c = must(tangentPlaneAt(cyl, [0, 3, 1]));
  assert.ok(dist(c.plane.n, [0, 1, 0]) < 1e-9 && Math.abs(c.plane.d - 3) < 1e-9);
  const l = must(tangentLineAt(ball, [3, 0, 0], 90, 2));
  assert.ok(dist(l.b, [3, 0, 2]) < 1e-9, `${l.b}`);
});

/** Điểm ngẫu nhiên trên mặt xung quanh, xa đỉnh và đáy. */
const lateral = (s: Surface, u: number, v: number) => pointOnSurface(s, [u, s.kind === 'sphere' ? 0.02 + 0.96 * v : 1.02 + 0.9 * v]);

test('tiếp diện chứa tiếp điểm, khối nằm về một phía; nón trụ chứa đường sinh và chỉ chạm dọc đó', () => {
  for (const kind of KINDS) {
    worlds(31, (w) => {
      const s = randomSurface(w, kind);
      const p = lateral(s, Math.abs(w.dir()[0]), Math.abs(w.dir()[1]));
      const t = must(tangentPlaneAt(s, p));
      w.zero(signedDist(t.plane, p), 'qua tiếp điểm');
      w.zero(norm(t.plane.n) - 1, 'pháp tuyến đơn vị', 0);
      if (kind === 'sphere') {
        // tiếp diện vuông góc bán kính
        w.zero(dist(unit(sub(p, s.center)), t.plane.n), 'OT ∥ n', 0);
        w.zero(Math.abs(signedDist(t.plane, s.center)) - s.radius, 'cách tâm R');
        assert.equal(t.along, undefined);
      } else {
        const g = t.along!;
        w.zero(signedDist(t.plane, g.a), 'đầu đường sinh');
        w.zero(signedDist(t.plane, g.b), 'đầu đường sinh kia');
      }
      for (let i = 0; i <= 24; i++) {
        for (let j = 0; j <= 12; j++) {
          const q = pointOnSurface(s, [i / 24, (j / 12) * vMax(s)]);
          const gap = signedDist(t.plane, q);
          assert.ok(gap <= 1e-9 * w.s, `khối vượt tiếp diện ${gap}`);
          if (Math.abs(gap) <= 1e-9 * w.s) {
            const from = t.along ? sub(t.along.b, t.along.a) : null;
            const off = from ? norm(sub(sub(q, t.along!.a), scale(from, dot(sub(q, t.along!.a), from) / dot(from, from)))) : dist(q, p);
            w.zero(off, 'chỉ chạm tại đường sinh hoặc tiếp điểm');
          }
        }
      }
    });
  }
});

test('tiếp tuyến theo góc xoay: nằm trong tiếp diện; với cầu vuông góc bán kính', () => {
  for (const kind of KINDS) {
    worlds(32, (w) => {
      const s = randomSurface(w, kind);
      const p = lateral(s, Math.abs(w.dir()[0]), Math.abs(w.dir()[1]));
      const turn = w.dir()[0] * 180;
      const l = must(tangentLineAt(s, p, turn, w.s));
      w.near(l.a, p, 'từ tiếp điểm');
      w.zero(dist(l.a, l.b) - w.s, 'độ dài');
      w.zero(signedDist(must(tangentPlaneAt(s, p)).plane, l.b), 'trong tiếp diện');
      if (kind === 'sphere') w.zero(dot(sub(l.b, p), sub(p, s.center)), 'vuông góc bán kính', 2);
      const back = must(turnToward(s, p, l.b));
      w.near(must(tangentLineAt(s, p, back, w.s)).b, l.b, 'đọc lại góc');
    });
  }
});

test('suy biến trả mã; cực cầu và vành vẫn có tiếp diện', () => {
  assert.equal(why(tangentPlaneAt(cone, [0, 0, 4])), 'apex');
  assert.equal(why(tangentPlaneAt(cone, [1, 0, 0])), 'on-base');
  assert.equal(why(tangentPlaneAt(cyl, [1, 0, 4])), 'on-base');
  assert.equal(why(tangentPlaneAt(ball, [1, 0, 0])), 'off-surface');
  assert.equal(why(tangentLineAt(cone, [0, 0, 4], 0, 1)), 'apex');
  assert.equal(why(turnToward(ball, [3, 0, 0], [5, 0, 0])), 'not-unique');
  assert.ok(tangentPlaneAt(ball, [0, 0, 3]).ok);
  assert.ok(tangentPlaneAt(cyl, [3, 0, 0]).ok);
});

test('kéo tiếp điểm 500 bước: tiếp tuyến không lật', () => {
  const eye: Vec3 = [1, 0, 0];
  for (const s of [cone, cyl, ball]) {
    let last: Vec3 | undefined;
    for (let i = 0; i <= 500; i++) {
      const p = pointOnSurface(s, [i / 500, s.kind === 'sphere' ? 0.5 + 0.3 * Math.sin(i / 40) : 1.5 + 0.3 * Math.sin(i / 40)]);
      const l = must(tangentLineAt(s, p, 30, 1));
      const d = sub(l.b, l.a);
      if (last) assert.ok(dist(add(d, eye), add(last, eye)) < 0.1, `${s.kind} bước ${i}`);
      last = d;
    }
  }
});
