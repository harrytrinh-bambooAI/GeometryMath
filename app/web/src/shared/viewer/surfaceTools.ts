/**
 * Nút bấm cho mặt cắt (đợt 3) và mặt cong (đợt 4), theo cùng kiểu "chọn vật trước" của `stage2Tools.ts`. Thuần: nhóm vật
 * đang chọn ra danh sách phép; mỗi phép gọi `addBuild` / `addMeasure`.
 */
import { evaluate, type Def, type Id, type Val } from './doc.ts';
import { addBuild, addMeasure, cutInfo, pointPos, type FigureState, type Outcome } from './model.ts';
import { concealsAnything } from './conceal.ts';
import { dot, norm, scale, sub as diff, unit } from './geometry.ts';
import type { Surface } from './solids.ts';
import { baseSolid } from './doc.ts';
import { guard, type Entry, type Item } from './stage2Tools.ts';
import { cutFrameOf, cutRange, cutRefs, type CutAt } from './stage4.ts';
import { vMax } from './surfacePoint.ts';

const build = (def: Def) => (s: FigureState): Outcome => addBuild(s, def);

/** Mặt cắt mới. Không đi qua các điểm đã chọn (`middle`) thì đặt giữa khối để thấy ngay thiết diện. */
const cut = (at: CutAt, middle: boolean) => (s: FigureState): Outcome => {
  const flat = { offset: 0, tiltU: 0, tiltV: 0 };
  let offset = 0;
  if (middle) {
    const res = evaluate(s.doc, s.given);
    const own = new Map<Id, Val>();
    for (const [kind, ids] of Object.entries(s.ids))
      for (const [name, id] of ids) {
        if (!id.startsWith('b:')) continue;
        if (kind === 'point') own.set(id, { kind: 'point', pos: s.base.points.find((p) => p.name === name)!.pos });
        if (kind === 'line') {
          const e = s.base.edges.find((x) => x.id === name)!;
          own.set(id, { kind: 'line', a: e.a, b: e.b, ext: 'segment' });
        }
        if (kind === 'face') {
          const poly = s.base.faces.find((x) => x.id === name)!.poly;
          own.set(id, { kind: 'plane', plane: { n: [0, 0, 1], d: 0 }, poly, bounded: true });
        }
      }
    const vals = cutRefs(at).map((r) => {
      const v = res.get(r);
      return v?.ok ? v.v : own.get(r);
    });
    const frame = vals.every((v) => v) ? cutFrameOf(at, vals as Val[]) : null;
    if (frame?.ok) {
      const [lo, hi] = cutRange(frame.v, flat, baseSolid(s.doc.base, s.given));
      offset = (lo + hi) / 2;
    }
  }
  return addBuild(s, { t: 'cut', at, ...flat, offset });
};

/** Độ dời ứng với vị trí `percent` (0…100) của thanh kéo: chỉ giao diện biết hai đầu, không ghi ra DOM. */
export function cutOffset(s: FigureState, id: Id, percent: number): number | null {
  const info = cutInfo(s, id);
  return info && info.range[0] + (percent / 100) * (info.range[1] - info.range[0]);
}

/** Điểm mới trên mặt cong `id`: mỗi lần một chỗ khác, nằm ở mặt xung quanh. */
const pointOn = (id: Id) => (s: FigureState): Outcome => {
  const surface = baseSolid(s.doc.base, s.given).surfaces?.[Number(/^b:s:(\d+)$/.exec(id)?.[1] ?? 0)];
  const n = s.doc.steps.filter((x) => x.def.t === 'onSurface').length;
  const v = !surface || surface.kind === 'sphere' || !id.startsWith('b:') ? 0.65 - 0.13 * (n % 3) : vMax(surface) === 2 ? 1.45 : 1.5;
  return addBuild(s, { t: 'onSurface', s: id, uv: [(0.12 + 0.19 * n) % 1, v] });
};

/** Dựng đường tròn `def` (đã có thì dùng lại) rồi đo cung ngắn AB trên nó. */
const arcOn = (def: Def, a: Id, b: Id) => (s: FigureState): Outcome => {
  const made = addBuild(s, def);
  if (made.made === undefined) return made;
  const measured = addMeasure(made.state, { kind: 'arc', on: made.made, a, b });
  return measured.state === made.state ? made : { ...measured, op: 'length' };
};

/** Điểm mới trên đường tròn đáy của nón, trụ (v = 1 là vành đáy), mỗi lần một chỗ khác. */
const rimPoint = (id: Id) => (s: FigureState): Outcome => {
  const n = s.doc.steps.filter((x) => x.def.t === 'onSurface').length;
  return addBuild(s, { t: 'onSurface', s: id, uv: [(0.62 + 0.23 * n) % 1, 1], rim: true });
};

/** Hai điểm cùng nằm trên một đường tròn đáy (đáy dưới, hoặc đáy trên của trụ). */
function onSameRim(s: FigureState, surface: Surface, a: Id, b: Id): boolean {
  const axis = unit(surface.apex ? diff(surface.apex, surface.center) : (surface.axis ?? [0, 0, 1]));
  const eps = 1e-6 * surface.radius;
  const at = (id: Id): number | null => {
    const name = [...s.ids.point].find(([, v]) => v === id)?.[0];
    const p = name === undefined ? undefined : pointPos(s, name);
    if (!p) return null;
    const d = diff(p, surface.center);
    const h = dot(d, axis);
    const top = surface.kind === 'cylinder' && Math.abs(h - surface.height!) <= eps;
    return (Math.abs(h) <= eps || top) && Math.abs(norm(diff(d, scale(axis, h))) - surface.radius) <= eps ? h : null;
  };
  const [ha, hb] = [at(a), at(b)];
  return ha !== null && hb !== null && Math.abs(ha - hb) <= eps;
}

/** Điểm nằm trong mặt phẳng đáy (đáy có tâm `surface.center`). */
function atFoot(s: FigureState, surface: Surface, p: Id): boolean {
  const name = [...s.ids.point].find(([, v]) => v === p)?.[0];
  const pos = name === undefined ? undefined : pointPos(s, name);
  const axis = unit(surface.apex ? diff(surface.apex, surface.center) : (surface.axis ?? [0, 0, 1]));
  return !!pos && Math.abs(dot(diff(pos, surface.center), axis)) <= 1e-6 * surface.radius;
}
interface Round {
  id: Id;
  kind: 'cone' | 'cylinder' | 'sphere';
}
/** Phép của một điểm với một mặt cong. */
function pointOps(s: FigureState, round: Round, p: Id): Entry[] {
  const at = { s: round.id };
  const ball = round.kind === 'sphere';
  const surface = baseSolid(s.doc.base, s.given).surfaces?.[Number(round.id.slice(4))];
  // điểm đã ở đường tròn đáy: "đường tròn song song đáy" trùng đúng đường đó
  const onBase = !ball && !!surface && onSameRim(s, surface, p, p) && atFoot(s, surface, p);
  return [
    ...(ball
      ? []
      : [
          { id: 'generator', label: 'Đường sinh', run: build({ t: 'generator', ...at, p }) },
          ...(onBase ? [] : [{ id: 'parallel-circle', label: 'Đường tròn song song đáy', run: build({ t: 'parallel', ...at, p }) }]),
        ]),
    { id: 'tangent-line', label: 'Tiếp tuyến tại điểm', run: build({ t: 'tangentLine', ...at, at: p, turn: 30 }) },
    { id: 'tangent-plane', label: 'Mặt tiếp xúc', run: build({ t: 'tangentPlane', ...at, at: p }) },
    ...(ball && round.id === 'b:s:0' && s.ids.point.has('O')
      ? [{ id: 'outside', label: 'Điểm ngoài cầu', run: build({ t: 'mirror', p: s.ids.point.get('O')!, over: p }) }]
      : []),
  ];
}
/** Phép của một điểm ngoài với mặt cong (tiếp tuyến, tiếp diện kẻ từ điểm). */
function outsideOps(round: Round, p: Id): Entry[] {
  const s = round.id;
  if (round.kind === 'sphere')
    return [
      { id: 'touch-from', label: 'Tiếp tuyến từ điểm', run: build({ t: 'touchFrom', s, p }) },
      { id: 'touch-circle', label: 'Đường tròn tiếp điểm', run: build({ t: 'touchCircle', s, p }) },
    ];
  return [{
    id: 'tangent-through', label: 'Mặt tiếp xúc qua điểm', ask: 'Mặt tiếp xúc nào?',
    choices: ([0, 1] as const).map((pick) => ({ label: `Mặt thứ ${pick + 1}`, run: build({ t: 'tangentThrough', s, through: p, pick }) })),
  }];
}

export const moreEntries = (s: FigureState, items: readonly Item[]): Entry[] => guard(listFor(s, items));

function listFor(s: FigureState, items: readonly Item[]): Entry[] {
  const surfaces = baseSolid(s.doc.base, s.given).surfaces ?? [];
  const roundOf = (x: Item): Round | null => {
    if (x.t === 'sphere') return { id: x.id, kind: 'sphere' };
    if (x.t !== 'surface') return null;
    const own = surfaces[Number(x.id.slice(4))];
    return own ? { id: x.id, kind: own.kind } : null;
  };
  /** Mặt cong duy nhất của khối tròn xoay: điểm đã nằm trên nó thì không cần chạm lại mặt. */
  const only: Round | null = !s.base.faces.length && surfaces.length === 1 ? { id: 'b:s:0', kind: surfaces[0]!.kind } : null;
  const stepOf = (id: Id) => s.doc.steps.find((x) => x.id === id)?.def;
  const points = items.filter((x) => x.t === 'point');
  const kinds = items.map((x) => x.t).sort().join('+');
  const [first] = items;
  const round = items.map(roundOf).find((r) => r) ?? null;
  const out: Entry[] = [];

  if (!items.length) {
    const corner = s.base.points[0];
    if (corner) out.push({ id: 'cut', label: 'Cắt khối', run: cut({ k: 'point', at: `b:${corner.name}` }, true) });
    if (only) out.push({ id: 'on-surface', label: 'Điểm trên mặt', run: pointOn(only.id) });
    return out;
  }
  if (round && items.length === 1) {
    if (s.base.points[0]) out.push({ id: 'cut-across', label: 'Cắt ngang khối', run: cut({ k: 'point', at: `b:${s.base.points[0].name}` }, true) });
    out.push({ id: 'on-surface', label: 'Điểm trên mặt', run: pointOn(round.id) });
    if (round.kind !== 'sphere') out.push({ id: 'rim-point', label: 'Điểm trên đường tròn đáy', run: rimPoint(round.id) });
    return out;
  }
  if (round && items.length === 2 && points.length === 1) {
    const p = points[0]!.id;
    const def = stepOf(p);
    // điểm dựng ngoài mặt (đối xứng, giao điểm): các phép "từ điểm"; điểm trên mặt: các phép "tại điểm"
    const outside = !!def && def.t !== 'onSurface';
    return outside ? outsideOps(round, p) : [...pointOps(s, round, p), ...(def ? [] : outsideOps(round, p))];
  }
  if (round && kinds.split('+').includes('line') && items.length === 2) {
    const line = items.find((x) => x.t === 'line')!.id;
    return [{
      id: 'tangent-along', label: 'Mặt tiếp xúc chứa đường', ask: 'Mặt tiếp xúc nào?',
      choices: ([0, 1] as const).map((pick) => ({ label: `Mặt thứ ${pick + 1}`, run: build({ t: 'tangentThrough', s: round.id, through: line, pick }) })),
    }];
  }
  if (kinds === 'point') {
    const def = stepOf(first!.id);
    if (def?.t === 'onSurface') {
      const kind = def.s === 'b:s:0' ? surfaces[0]?.kind : 'sphere';
      return kind ? pointOps(s, { id: def.s, kind }, first!.id) : [];
    }
    return [];
  }
  if (kinds === 'point+point' && only && only.kind !== 'sphere' && onSameRim(s, surfaces[0]!, points[0]!.id, points[1]!.id)) {
    const [a, b] = [points[0]!.id, points[1]!.id];
    // bài còn khoá có đại lượng ẩn: cung = bán kính × góc ở tâm, không cho đo để khỏi mách
    if (s.lock === 'locked' && concealsAnything(s.base.conceal)) return out;
    return [{ id: 'base-arc', label: 'Đo cung', run: arcOn({ t: 'parallel', s: only.id, p: a }, a, b) }];
  }
  if (kinds === 'point+point' && only?.kind === 'sphere') {
    const [a, b] = [points[0]!.id, points[1]!.id];
    const great: Def = { t: 'greatCircle', s: only.id, p: [a, b] };
    return [
      { id: 'great-circle', label: 'Đường tròn lớn', run: build(great) },
      { id: 'great-arc', label: 'Đo cung lớn', run: arcOn(great, a, b) },
    ];
  }
  if (kinds === 'point+point+point') {
    const p = points.map((x) => x.id) as [Id, Id, Id];
    return [{ id: 'cut-three', label: 'Mặt cắt', run: cut({ k: 'three', p }, false) }];
  }
  if (kinds === 'line' && stepOf(first!.id)?.t === 'generator') {
    return [{ id: 'generator-length', label: 'Đo đường sinh', run: (now) => ({ ...addMeasure(now, { kind: 'size', of: first!.id }), op: 'length' }) }];
  }
  if (kinds === 'face') {
    if (first!.id.startsWith('b:f:')) return [{ id: 'cut-parallel', label: 'Cắt song song', run: cut({ k: 'face', face: first!.id }, true) }];
    // mặt phẳng đã dựng mà mặt cắt diễn lại được: qua ba điểm, song song một mặt, vuông góc một đường
    const def = stepOf(first!.id);
    const at: CutAt | null =
      def?.t === 'by3'
        ? { k: 'three', p: def.p }
        : def?.t === 'planeThrough' && def.p !== undefined && def.to.length === 1
          ? def.rel === 'par' && def.to[0]!.startsWith('b:f:')
            ? { k: 'face', face: def.to[0]!, through: def.p }
            : def.rel === 'perp'
              ? { k: 'point', at: def.p, along: def.to[0]! }
              : null
          : null;
    return at ? [{ id: 'cut-this', label: 'Cắt theo mặt này', run: cut(at, false) }] : [];
  }
  const face = items.find((x) => x.t === 'face');
  const line = items.find((x) => x.t === 'line');
  if (kinds === 'face+point' && face!.id.startsWith('b:f:'))
    return [{ id: 'cut-through', label: 'Cắt qua điểm', run: cut({ k: 'face', face: face!.id, through: points[0]!.id }, false) }];
  if (kinds === 'line+point')
    return [{ id: 'cut-perp', label: 'Cắt vuông góc', run: cut({ k: 'point', at: points[0]!.id, along: line!.id }, false) }];
  return out;
}
