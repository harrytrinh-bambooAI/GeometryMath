/**
 * Phép dựng đợt 2 theo "chọn vật trước" (UX HINH-3D mục 3, 4; H2-10). Thuần: nhóm vật đang chọn ra danh sách phép, mỗi
 * phép gọi `addBuild` / `addMeasure`. Phép có nhiều cách (đỉnh nào, loại nào) thì có `choices`: thêm đúng một lần chạm.
 */
import { addBuild, addMeasure, allFaces, allLines, type FigureState, type Outcome, type Target } from './model.ts';
import type { Def, Id } from './doc.ts';
import { planeFrom3, signedDist } from './geometry.ts';

export type Item =
  | { t: 'point'; id: Id; name: string }
  | { t: 'line'; id: Id; name: string; ends: [Id, Id] | null }
  | { t: 'face'; id: Id; name: string; names: string[] }
  | { t: 'circle' | 'sphere' | 'surface'; id: Id; name: string };

export interface Choice {
  label: string;
  run: (s: FigureState) => Outcome;
}
export interface Entry {
  id: string;
  label: string;
  run?: (s: FigureState) => Outcome;
  choices?: Choice[];
  /** Câu hướng dẫn khi đang chờ chọn trong `choices`. */
  ask?: string;
}

/** Vật đang chọn → mã vật trong tài liệu; vật không có mã (mặt mở rộng…) thì bỏ. */
export function itemsOf(s: FigureState, picked: readonly Target[]): Item[] {
  return picked.flatMap((t): Item[] => {
    const round = s.circles.find((c) => c.id === t.id);
    if (round) return [{ t: 'circle', id: round.step, name: round.label }];
    const ball = s.spheres.find((c) => c.id === t.id);
    if (ball) return [{ t: 'sphere', id: ball.step, name: ball.label }];
    // mặt cong của khối (và đáy của nó) không nằm trong bảng mã vật: mã của nó chính là tên đang hiện
    const curved = /^b:s:\d+/.exec(t.id);
    if (curved) return [{ t: 'surface', id: curved[0], name: 'mặt cong' }];
    const id = s.ids[t.kind].get(t.id);
    if (id === undefined) return [];
    if (t.kind === 'point') return [{ t: 'point', id, name: t.id }];
    if (t.kind === 'line') {
      const l = allLines(s).find((x) => x.id === t.id);
      const ends = l?.ends.map((n) => s.ids.point.get(n));
      return [{ t: 'line', id, name: l?.ends.join('') ?? '', ends: ends?.[0] && ends[1] ? [ends[0], ends[1]] : null }];
    }
    const f = allFaces(s).find((x) => x.id === t.id);
    return f ? [{ t: 'face', id, name: f.names.join(''), names: f.names }] : [];
  });
}

const build = (def: Def, opt: Parameters<typeof addBuild>[2] = {}) => (s: FigureState) => addBuild(s, def, opt);
/** Đo không được thì nói, không im lặng. */
const measure = (ref: Parameters<typeof addMeasure>[1]) => (s: FigureState): Outcome => {
  const out = addMeasure(s, ref);
  return out.state === s && !out.notice ? { state: s, notice: { kind: 'toast', text: 'Chưa đo được: hai vật này đang trùng nhau hoặc suy biến.' } } : out;
};
/** Nhiều bước dựng gộp một thao tác; bước đầu không được thì báo lí do của nó. */
const chain = (...runs: Array<(s: FigureState) => Outcome>) => (s: FigureState): Outcome =>
  runs.reduce<Outcome>((o, run) => {
    const next = run(o.state);
    return { ...next, notice: o.notice ?? next.notice, op: next.op ?? o.op };
  }, { state: s });

/** Hình chiếu của đoạn lên mặt: hai chân (chân trùng điểm có sẵn thì dùng điểm đó) và đoạn nối chúng. */
const shadow = (ends: [Id, Id], face: Id, names: string[]) => (s: FigureState): Outcome => {
  const out = chain(build({ t: 'foot', p: ends[0], on: face }, { join: ends[0] }), build({ t: 'foot', p: ends[1], on: face }, { join: ends[1] }))(s);
  const all = [...out.state.base.points, ...out.state.userPoints];
  const at = (n: string) => all.find((p) => p.name === n)!.pos;
  const plane = planeFrom3(at(names[0]!), at(names[1]!), at(names[2]!));
  if (!plane) return out;
  const feet = ends.map((id) => {
    const from = all.find((p) => out.state.ids.point.get(p.name) === id)!.pos;
    const d = signedDist(plane, from);
    const foot = from.map((x, i) => x - d * plane.n[i]!);
    return all.find((p) => Math.hypot(...p.pos.map((x, i) => x - foot[i]!)) < 1e-6);
  });
  const [x, y] = feet;
  if (!x || !y || x === y || allLines(out.state).some((l) => l.kind !== 'extended' && l.ends.includes(x.name) && l.ends.includes(y.name))) return out;
  const joined = addBuild(out.state, { t: 'seg', a: out.state.ids.point.get(x.name)!, b: out.state.ids.point.get(y.name)! });
  return { ...joined, op: joined.op ?? out.op };
};

function triangle(p: Array<{ id: Id; name: string }>): Entry[] {
  const ids = p.map((x) => x.id) as [Id, Id, Id];
  const from = (what: 'med' | 'alt' | 'bis') =>
    p.map((v, i): Choice => {
      const [b, c] = [p[(i + 1) % 3]!, p[(i + 2) % 3]!];
      return { label: `từ ${v.name}`, run: build({ t: 'triFoot', at: v.id, b: b.id, c: c.id, what }, { join: v.id }) };
    });
  return [
    { id: 'median', label: 'Trung tuyến', ask: 'Trung tuyến kẻ từ đỉnh nào?', choices: from('med') },
    { id: 'altitude', label: 'Đường cao', ask: 'Đường cao kẻ từ đỉnh nào?', choices: from('alt') },
    { id: 'bisect', label: 'Phân giác', ask: 'Phân giác của góc ở đỉnh nào?', choices: from('bis') },
    {
      id: 'tricenter', label: 'Tâm tam giác', ask: 'Em cần tâm nào?',
      choices: [
        { label: 'Trọng tâm', run: build({ t: 'triPoint', p: ids, what: 'centroid' }) },
        { label: 'Trực tâm', run: build({ t: 'triPoint', p: ids, what: 'ortho' }) },
      ],
    },
    {
      id: 'circle', label: 'Đường tròn', ask: 'Đường tròn nào?',
      choices: [
        { label: 'Ngoại tiếp', run: build({ t: 'circleOf', p: ids, what: 'circum' }, { center: true }) },
        { label: 'Nội tiếp', run: build({ t: 'circleOf', p: ids, what: 'in' }, { center: true }) },
      ],
    },
  ];
}

export function entriesFor(s: FigureState, items: readonly Item[]): Entry[] {
  const points = items.filter((x) => x.t === 'point');
  const lines = items.filter((x) => x.t === 'line');
  const faces = items.filter((x) => x.t === 'face');
  const [p, q] = points;
  const [l, m] = lines;
  const [f, g] = faces;
  const kinds = items.map((x) => x.t).sort().join('+');
  const vertex = (name: string) => ({ id: s.ids.point.get(name)!, name });

  switch (kinds) {
    case '': {
      // chỉ đỉnh của khối: tâm đáy O cũng là điểm sẵn có nhưng không nằm trên mặt cầu ngoại tiếp
      const corners = [...new Set(s.base.faces.flatMap((x) => x.names))].map((n) => s.ids.point.get(n)!);
      const sides = s.base.faces.map((x) => s.ids.face.get(x.id)!);
      if (corners.length < 4) return [];
      return [{
        id: 'solid-sphere', label: 'Cầu của khối', ask: 'Mặt cầu nào của khối?',
        choices: [
          { label: 'Ngoại tiếp', run: build({ t: 'sphereOf', of: corners, what: 'circum' }, { center: true }) },
          { label: 'Nội tiếp', run: build({ t: 'sphereOf', of: sides, what: 'in' }, { center: true }) },
        ],
      }];
    }
    case 'point+point+point':
      return triangle(points);
    case 'point+point+point+point':
      return [{ id: 'sphere4', label: 'Mặt cầu qua 4 điểm', run: build({ t: 'sphereOf', of: points.map((x) => x.id), what: 'circum' }, { center: true }) }];
    case 'face':
      if (f!.names.length === 3) return triangle(f!.names.map(vertex));
      if (f!.names.length < 4) return [];
      return [
        { id: 'face-center', label: 'Tâm mặt', run: build({ t: 'centerOf', of: f!.id }) },
        {
          id: 'circle', label: 'Đường tròn', ask: 'Đường tròn nào?',
          choices: [
            { label: 'Ngoại tiếp', run: build({ t: 'circleOf', p: f!.names.map((n) => vertex(n).id), what: 'circum' }, { center: true }) },
            { label: 'Nội tiếp', run: build({ t: 'circleOf', p: f!.names.map((n) => vertex(n).id), what: 'in' }, { center: true }) },
          ],
        },
      ];
    case 'line':
      return l!.ends ? [{ id: 'bisector', label: 'Trung trực', run: build({ t: 'bisector', a: l!.ends[0], b: l!.ends[1] }) }] : [];
    case 'point+point':
      return [
        { id: 'bisector', label: 'Trung trực', run: build({ t: 'bisector', a: p!.id, b: q!.id }) },
        {
          id: 'mirror', label: 'Đối xứng', ask: 'Lấy điểm nào đối xứng qua điểm nào?',
          choices: [[p!, q!], [q!, p!]].map(([a, o]) => ({ label: `${a!.name} qua ${o!.name}`, run: build({ t: 'mirror', p: a!.id, over: o!.id }, { join: a!.id }) })),
        },
        {
          id: 'ball', label: 'Mặt cầu', ask: 'Tâm ở đâu?',
          choices: [[p!, q!], [q!, p!]].map(([c, a]) => ({ label: `Tâm ${c!.name}, qua ${a!.name}`, run: build({ t: 'sphere', c: c!.id, by: { through: a!.id } }) })),
        },
      ];
    case 'line+point':
      return [
        { id: 'parallel', label: 'Song song', run: build({ t: 'lineThrough', p: p!.id, rel: 'par', to: l!.id }) },
        { id: 'perp', label: 'Vuông góc', run: build({ t: 'lineThrough', p: p!.id, rel: 'perp', to: l!.id }) },
        { id: 'perp-plane', label: 'Mặt vuông góc', run: build({ t: 'planeThrough', p: p!.id, rel: 'perp', to: [l!.id] }) },
        { id: 'foot', label: 'Hình chiếu', run: build({ t: 'foot', p: p!.id, on: l!.id }, { join: p!.id }) },
        { id: 'mirror', label: 'Đối xứng', run: build({ t: 'mirror', p: p!.id, over: l!.id }, { join: p!.id }) },
      ];
    case 'face+point':
      return [
        { id: 'foot', label: 'Hình chiếu', run: build({ t: 'foot', p: p!.id, on: f!.id }, { join: p!.id }) },
        { id: 'perp', label: 'Đường vuông góc', run: build({ t: 'lineThrough', p: p!.id, rel: 'perp', to: f!.id }) },
        { id: 'parallel-plane', label: 'Mặt song song', run: build({ t: 'planeThrough', p: p!.id, rel: 'par', to: [f!.id] }) },
        { id: 'mirror', label: 'Đối xứng', run: build({ t: 'mirror', p: p!.id, over: f!.id }, { join: p!.id }) },
      ];
    case 'face+line+point':
      return [{ id: 'foot-along', label: 'Chiếu song song', run: build({ t: 'foot', p: p!.id, on: f!.id, along: l!.id }, { join: p!.id }) }];
    case 'line+line':
      return [
        { id: 'angle', label: 'Góc hai đường', run: measure({ kind: 'angle', x: l!.id, y: m!.id }) },
        { id: 'common', label: 'Vuông góc chung', run: build({ t: 'commonPerp', l1: l!.id, l2: m!.id, end: 0 }) },
      ];
    case 'face+line': {
      const ends = l!.ends;
      return [
        { id: 'meet-plane', label: 'Giao điểm', run: build({ t: 'meetLP', l: l!.id, p: f!.id }) },
        { id: 'angle', label: 'Góc với mặt', run: measure({ kind: 'angle', x: l!.id, y: f!.id }) },
        ...(ends
          ? [{ id: 'shadow', label: 'Hình chiếu lên mặt', run: shadow(ends, f!.id, f!.names) }]
          : []),
      ];
    }
    case 'face+face': {
      const edge = f!.names.filter((n) => g!.names.includes(n));
      const off = (names: string[]) => names.find((n) => !edge.includes(n));
      const [a, b] = [off(f!.names), off(g!.names)];
      const line = edge.length === 2 ? allLines(s).find((x) => x.kind !== 'extended' && edge.every((n) => x.ends.includes(n))) : undefined;
      return [
        { id: 'meet-faces', label: 'Giao tuyến', run: build({ t: 'meetPP', p1: f!.id, p2: g!.id }) },
        { id: 'angle', label: 'Góc hai mặt', run: measure({ kind: 'angle', x: f!.id, y: g!.id }) },
        ...(line && a && b ? [{ id: 'dihedral', label: 'Nhị diện', run: measure({ kind: 'dihedral', p: vertex(a).id, edge: s.ids.line.get(line.id)!, q: vertex(b).id }) }] : []),
      ];
    }
    case 'circle':
    case 'sphere':
      return [
        { id: 'radius', label: 'Đo bán kính', run: measure({ kind: 'rad', of: items[0]!.id }) },
        { id: 'center', label: 'Tâm', run: build({ t: 'centerOf', of: items[0]!.id }) },
      ];
    default:
      return [];
  }
}
