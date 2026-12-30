import assert from 'node:assert/strict';
import { test } from 'node:test';
import { dist, dot, planeFrom3, polygonArea, signedDist, type Plane, type Vec3 } from './geometry.ts';
import { eyeDir } from './camera.ts';
import { circleAt, curveRuns, hitSurface, isHiddenBySurfaces, occludingSurfaces, sectionOf, silhouette, surfaceRuns, type Section } from './quadric.ts';
import type { Surface } from './solids.ts';

const near = (a: number, b: number, tol = 1e-6) => assert.ok(Math.abs(a - b) <= tol, `${a} != ${b}`);
const cone: Surface = { kind: 'cone', center: [0, 0, 0], radius: 3, axis: [0, 0, 1], apex: [0, 0, 4] };
const cyl: Surface = { kind: 'cylinder', center: [0, 0, 0], radius: 3, axis: [0, 0, 1], height: 4 };
const ball: Surface = { kind: 'sphere', center: [0, 0, 0], radius: 3 };
const S: Vec3 = [0, 0, 4];
const O: Vec3 = [0, 0, 0];
const M: Vec3 = [3, 0, 0];

function filled(s: Section) {
  assert.ok(s.kind !== 'none' && s.kind !== 'tangent', `thiết diện rỗng: ${s.kind}`);
  return s;
}
/** Mặt z = z0 + slope·x. */
const tilted = (z0: number, slope: number): Plane => {
  const l = Math.hypot(slope, 1);
  return { n: [-slope / l, 0, 1 / l], d: z0 / l };
};

test('nón r = 3, h = 4, ngẩng 20°: hai đường sinh biên tại ±105,84° so với phương vị mắt', () => {
  for (const yaw of [30, -140]) {
    const { lines, circle } = silhouette(cone, eyeDir({ yaw, pitch: 20 }));
    assert.equal(circle, null);
    assert.equal(lines.length, 2);
    const rel = lines.map(([a, b]) => {
      near(dist(b, S), 0);
      near(Math.hypot(a[0], a[1]), 3);
      return ((((Math.atan2(a[1], a[0]) * 180) / Math.PI - yaw + 540) % 360) - 180);
    });
    rel.sort((x, y) => x - y);
    near(rel[0]!, -105.84, 0.005);
    near(rel[1]!, 105.84, 0.005);
  }
});

test('nón: còn đường biên ở 53°, hết từ 54°', () => {
  assert.equal(silhouette(cone, eyeDir({ yaw: 30, pitch: 53 })).lines.length, 2);
  assert.equal(silhouette(cone, eyeDir({ yaw: 30, pitch: 54 })).lines.length, 0);
});

test('trụ: hai đường sinh theo ± (trục × mắt); nhìn dọc trục thì không có; cầu: đường tròn bán kính R', () => {
  const eye = eyeDir({ yaw: 30, pitch: 20 });
  const { lines } = silhouette(cyl, eye);
  assert.equal(lines.length, 2);
  for (const [a, b] of lines) {
    near(b[2] - a[2], 4);
    near(dot(a, eye), 0);
  }
  assert.equal(silhouette(cyl, [0, 0, 1]).lines.length, 0);
  const c = silhouette(ball, eye).circle!;
  near(c.radius, 3);
  near(dist(c.normal, eye), 0);
});

test('đường biên không bị chính khối đó che', () => {
  for (const s of [cone, cyl]) {
    for (const pitch of [-60, -20, 0, 20, 50]) {
      const eye = eyeDir({ yaw: 30, pitch });
      for (const [a, b] of silhouette(s, eye).lines) assert.deepEqual(surfaceRuns(a, b, eye, [s]), [{ from: 0, to: 1, hidden: false }], `${s.kind} ${pitch}`);
    }
  }
});

test('nón: SO khuất, đường tròn đáy nửa sau khuất theo đúng góc đường biên', () => {
  const eye = eyeDir({ yaw: 30, pitch: 20 });
  assert.deepEqual(surfaceRuns(S, O, eye, [cone]), [{ from: 0, to: 1, hidden: true }]);
  const runs = curveRuns(circleAt(O, 3, [0, 0, 1]), eye, [cone]);
  const hidden = runs.reduce((s, r) => s + (r.hidden ? r.to - r.from : 0), 0);
  near(hidden, 1 - (2 * 105.84) / 360, 1e-4);
});

test('cầu: xích đạo khuất đúng một nửa; mặt cong không che khi hình có mặt phẳng', () => {
  const eye = eyeDir({ yaw: 30, pitch: 20 });
  const runs = curveRuns(circleAt(O, 3, [0, 0, 1]), eye, [ball]);
  near(runs.reduce((s, r) => s + (r.hidden ? r.to - r.from : 0), 0), 0.5, 1e-4);
  assert.equal(occludingSurfaces([ball], 0).length, 1);
  assert.equal(occludingSurfaces([ball], 6).length, 0);
  assert.equal(isHiddenBySurfaces(O, eye, []), false);
});

/** Cách tính độc lập: đi từng bước nhỏ theo tia về phía mắt và hỏi "điểm này có nằm trong khối không". */
function mulberry32(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
/** Âm khi ở trong khối; đổi không nhanh hơn khoảng cách (1-Lipschitz). */
const inside: Record<Surface['kind'], (x: number, y: number, z: number) => number> = {
  cone: (x, y, z) => Math.max((Math.hypot(x, y) - 0.75 * (4 - z)) / 1.25, -z, z - 4),
  cylinder: (x, y, z) => Math.max(Math.hypot(x, y) - 3, -z, z - 4),
  sphere: (x, y, z) => Math.hypot(x, y, z) - 3,
};
const STEP = 0.002;
/** true / false = khuất / thấy; null = tia sượt sát mặt, lấy mẫu không phân giải được. */
function march(kind: Surface['kind'], p: Vec3, e: Vec3): boolean | null {
  const g = inside[kind];
  let min = Infinity;
  let v: number;
  // ngoài khối thì nhảy được đúng bằng khoảng còn lại (không thể bỏ qua điểm trong khối), sát mặt thì đi từng bước nhỏ
  for (let t = STEP; t < 16; t += Math.max(STEP, v)) {
    v = g(p[0] + t * e[0], p[1] + t * e[1], p[2] + t * e[2]);
    if (v < -STEP) return true;
    if (v < min) min = v;
  }
  return min > STEP ? false : null;
}

test('1.200 đoạn ngẫu nhiên (hạt giống cố định): 0 điểm lệch so với lấy mẫu dày', (t) => {
  const rnd = mulberry32(20261230);
  const point = (): Vec3 => [rnd() * 10 - 5, rnd() * 10 - 5, rnd() * 9 - 3];
  let checked = 0;
  let skipped = 0;
  let hiddenCount = 0;
  const wrong: string[] = [];
  for (let i = 0; i < 1200; i++) {
    const s = [cone, cyl, ball][i % 3]!;
    const eye = eyeDir({ yaw: rnd() * 360 - 180, pitch: i % 10 === 0 ? 0 : rnd() * 178 - 89 });
    const a = point();
    const b = point();
    const runs = surfaceRuns(a, b, eye, [s]);
    assert.equal(runs[0]!.from, 0);
    assert.equal(runs.at(-1)!.to, 1);
    for (let k = 0; k < 15; k++) {
      const u = (k + rnd()) / 15;
      const run = runs.find((r) => u <= r.to)!;
      // sát điểm chuyển thì lấy mẫu không phân giải được
      if (runs.length > 1 && (u - run.from < 2e-3 || run.to - u < 2e-3)) {
        skipped++;
        continue;
      }
      const truth = march(s.kind, [a[0] + u * (b[0] - a[0]), a[1] + u * (b[1] - a[1]), a[2] + u * (b[2] - a[2])], eye);
      if (truth === null) {
        skipped++;
        continue;
      }
      checked++;
      if (truth) hiddenCount++;
      if (truth !== run.hidden) wrong.push(`#${i} ${s.kind} u=${u} mẫu=${truth}`);
    }
  }
  t.diagnostic(`điểm kiểm ${checked}, bỏ qua ${skipped}, khuất ${hiddenCount}, lệch ${wrong.length}`);
  assert.deepEqual(wrong.slice(0, 5), []);
  assert.ok(checked > 17000, `${checked}`);
  assert.ok(hiddenCount > 1000, `${hiddenCount}`);
});

test('tia qua tâm cầu R = 3 chạm cách tâm 3, phía gần mắt; tia trượt trả null', () => {
  const eye = eyeDir({ yaw: 30, pitch: 20 });
  const hit = hitSurface([0, 0, 0], eye, ball)!;
  near(dist(hit.point, O), 3);
  near(dot(hit.point, eye), 3);
  assert.equal(hit.part, 'lateral');
  assert.equal(hitSurface([0, 0, 10], [1, 0, 0], ball), null);
});

test('tia chạm nón và trụ: thân, đáy trên', () => {
  const side = hitSurface([0, 0, 2], [1, 0, 0], cone)!;
  near(dist(side.point, [1.5, 0, 2]), 0);
  assert.equal(side.part, 'lateral');
  const top = hitSurface([1, 0, 0], [0, 0, 1], cyl)!;
  near(dist(top.point, [1, 0, 4]), 0);
  assert.equal(top.part, 'top');
  assert.equal(hitSurface([1, 0, 0], [0, 0, -1], cyl)!.part, 'base');
});

test('thiết diện qua trục: nón r = 3, h = 4 diện tích 12; trụ diện tích 24', () => {
  const som = filled(sectionOf(planeFrom3(S, O, M)!, cone));
  assert.equal(som.kind, 'polygon');
  assert.equal(som.points.length, 3);
  near(som.area, 12);
  const omm = filled(sectionOf(planeFrom3(O, M, [3, 0, 4])!, cyl));
  assert.equal(omm.kind, 'polygon');
  assert.equal(omm.points.length, 4);
  near(omm.area, 24);
});

test('cắt ngang ra đường tròn (nón, trụ, cầu)', () => {
  for (const [s, z, r] of [[cone, 2, 1.5], [cyl, 2, 3], [cyl, 0, 3], [ball, 1, Math.sqrt(8)]] as const) {
    const c = filled(sectionOf({ n: [0, 0, 1], d: z }, s));
    assert.equal(c.kind, 'circle');
    near(c.radius!, r);
    near(c.area, Math.PI * r * r);
    for (const p of c.points) near(Math.hypot(p[0] - c.center![0], p[1] - c.center![1], p[2] - c.center![2]), r);
  }
});

test('cắt nghiêng ra elip, diện tích theo công thức đóng', () => {
  for (const [s, plane] of [[cone, tilted(1.5, 0.4)], [cyl, tilted(2, 0.5)]] as const) {
    const e = filled(sectionOf(plane, s));
    assert.equal(e.kind, 'ellipse');
    assert.equal(e.truncated, false);
    for (const p of e.points) near(signedDist(plane, p), 0);
    near(polygonArea(e.points) / e.area, 1, 2e-3);
  }
  near(filled(sectionOf(tilted(2, 0.5), cyl)).area, Math.PI * 9 * Math.hypot(1, 0.5));
});

test('cắt chạm đáy, parabol, hypebol', () => {
  const cut = filled(sectionOf(tilted(0.5, 0.5), cyl));
  assert.equal(cut.kind, 'ellipse');
  assert.equal(cut.truncated, true);
  near(cut.area, polygonArea(cut.points));
  assert.equal(filled(sectionOf(tilted(1, 4 / 3), cone)).kind, 'parabola');
  assert.equal(filled(sectionOf({ n: [1, 0, 0], d: 1 }, cone)).kind, 'hyperbola');
});

test('mặt phẳng tiếp xúc hoặc không cắt trả kết quả rõ ràng', () => {
  for (const s of [cone, cyl, ball]) assert.deepEqual(sectionOf({ n: [1, 0, 0], d: 7 }, s), { kind: 'none' });
  assert.deepEqual(sectionOf({ n: [0, 0, 1], d: 5 }, cone), { kind: 'none' });
  assert.deepEqual(sectionOf(tilted(20, 0.3), cyl), { kind: 'none' });
  const touch = (p: Plane, s: Surface, want: Vec3[]) => {
    const r = sectionOf(p, s);
    assert.equal(r.kind, 'tangent', `${s.kind} ${JSON.stringify(p)} → ${r.kind}`);
    if (r.kind !== 'tangent') return;
    assert.equal(r.points.length, want.length);
    for (const w of want) assert.ok(r.points.some((q) => dist(q, w) < 1e-6), JSON.stringify(r.points));
  };
  touch({ n: [1, 0, 0], d: 3 }, ball, [[3, 0, 0]]);
  touch({ n: [-1, 0, 0], d: 3 }, cyl, [[-3, 0, 0], [-3, 0, 4]]);
  touch(planeFrom3(M, S, [3, 1, 0])!, cone, [M, S]);
  touch({ n: [0, 0, 1], d: 4 }, cone, [S]);
});

test('trục nghiêng bất kỳ: thiết diện qua trục vẫn đúng', () => {
  const lying: Surface = { kind: 'cylinder', center: [1, 2, 3], radius: 3, axis: [1, 0, 0], height: 4 };
  near(filled(sectionOf(planeFrom3([1, 2, 3], [5, 2, 3], [1, 5, 3])!, lying)).area, 24);
});

test('thời gian một khung: 16 đường cong 64 khúc, 64 đoạn thẳng và đường biên', (t) => {
  const curves = Array.from({ length: 16 }, (_, i) => circleAt([0, 0, i / 5], 1 + i / 8, [0, i % 3, 1]));
  const times: number[] = [];
  const ends = Array.from({ length: 64 }, (_, i): [Vec3, Vec3] => [[Math.cos(i), Math.sin(i), 0], [Math.cos(i * 2), Math.sin(i * 3), 4]]);
  for (let f = 0; f < 260; f++) {
    const eye = eyeDir({ yaw: f * 6, pitch: 20 });
    const start = performance.now();
    silhouette(cone, eye);
    for (const c of curves) curveRuns(c, eye, [cone]);
    for (const [a, b] of ends) surfaceRuns(a, b, eye, [cone]);
    if (f >= 60) times.push(performance.now() - start); // 60 khung đầu để máy ảo nóng
  }
  times.sort((a, b) => a - b);
  t.diagnostic(`ms mỗi khung: trung vị ${times[100]!.toFixed(3)}, p95 ${times[190]!.toFixed(3)}`);
  assert.ok(times[100]! < 16, `${times[100]}`);
});
