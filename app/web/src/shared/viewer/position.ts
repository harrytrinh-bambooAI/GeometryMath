/**
 * Vị trí tương đối, khoảng cách, góc giữa hai vật đã biết (điểm, đường, mặt, cầu): chỉ chia trường hợp rồi gọi các hàm
 * đã có. Với mặt cầu, `distance` là khoảng cách từ tâm (để so với R).
 */
import { linePlaneAngle, lineLineAngle, planePlaneAngle } from './angles.ts';
import { dirOf, relationOf, type Seg } from './construct.ts';
import { dist, distPointLine, scale, signedDist, type Plane, type Vec3 } from './geometry.ts';
import { meetLinePlane } from './meets.ts';
import { sectionOf } from './quadric.ts';

export type Obj =
  | { t: 'point'; p: Vec3 }
  | { t: 'line'; line: Seg }
  | { t: 'plane'; plane: Plane }
  | { t: 'sphere'; center: Vec3; radius: number };
export type Rel = 'same' | 'parallel' | 'intersect' | 'skew' | 'contains' | 'apart' | 'tangent' | 'inside';
export interface Position {
  rel: Rel;
  distance?: number;
  /** Độ, 0…90: chỉ khi hai đường / mặt không song song. */
  angle?: number;
}

const RANK = { point: 0, line: 1, plane: 2, sphere: 3 };
const near = (x: number, size: number) => Math.abs(x) <= 1e-7 * Math.max(1e-9, Math.abs(size));
const sized = (rel: Rel, distance: number, angle?: number): Position => (angle === undefined ? { rel, distance } : { rel, distance, angle });
const degrees = (r: { ok: true; v: { deg: number } } | { ok: false }) => (r.ok ? r.v.deg : undefined);
const against = (d: number, r: number): Rel => (near(d - r, r) ? 'tangent' : d < r ? 'intersect' : 'apart');

export function position(x: Obj, y: Obj): Position {
  if (RANK[x.t] > RANK[y.t]) return position(y, x);
  switch (x.t) {
    case 'point': {
      if (y.t === 'sphere') {
        const d = dist(x.p, y.center);
        return sized(near(d - y.radius, y.radius) ? 'contains' : d < y.radius ? 'inside' : 'apart', d);
      }
      const d = y.t === 'point' ? dist(x.p, y.p) : y.t === 'line' ? distPointLine(x.p, y.line.a, dirOf(y.line)) : Math.abs(signedDist(y.plane, x.p));
      return sized(near(d, Math.hypot(...x.p) + 1) ? (y.t === 'point' ? 'same' : 'contains') : 'apart', d);
    }
    case 'line': {
      if (y.t === 'line') {
        const r = relationOf(x.line, y.line);
        const d = r.kind === 'skew' || r.kind === 'parallel' ? r.distance : 0;
        return sized(r.kind, d, degrees(lineLineAngle(x.line, y.line)));
      }
      if (y.t === 'plane') {
        const m = meetLinePlane(x.line, y.plane);
        if (m.ok) return sized('intersect', 0, degrees(linePlaneAngle(x.line, y.plane)));
        return m.why === 'in-plane' ? sized('contains', 0, 0) : sized('parallel', Math.abs(signedDist(y.plane, x.line.a)));
      }
      if (y.t !== 'sphere') break;
      const d = distPointLine(y.center, x.line.a, dirOf(x.line));
      return sized(against(d, y.radius), d);
    }
    case 'plane': {
      if (y.t === 'plane') {
        const g = planePlaneAngle(x.plane, y.plane);
        if (g.ok) return sized('intersect', 0, g.v.deg);
        return g.why === 'same' ? sized('same', 0) : sized('parallel', Math.abs(signedDist(y.plane, scale(x.plane.n, x.plane.d))));
      }
      if (y.t !== 'sphere') break;
      const cut = sectionOf(x.plane, { kind: 'sphere', center: y.center, radius: y.radius });
      return sized(cut.kind === 'none' ? 'apart' : cut.kind === 'tangent' ? 'tangent' : 'intersect', Math.abs(signedDist(x.plane, y.center)));
    }
    case 'sphere': {
      if (y.t !== 'sphere') break;
      const d = dist(x.center, y.center);
      const [sum, diff] = [x.radius + y.radius, Math.abs(x.radius - y.radius)];
      if (near(d, sum) && near(x.radius - y.radius, sum)) return sized('same', d);
      return sized(near(d - sum, sum) || near(d - diff, sum) ? 'tangent' : d > sum ? 'apart' : d < diff ? 'inside' : 'intersect', d);
    }
  }
  throw new Error('cặp vật không xét được');
}
