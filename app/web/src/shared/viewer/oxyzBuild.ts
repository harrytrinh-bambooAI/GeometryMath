/**
 * K-GEOH3D63: phép dựng từ vật đang chọn trong Oxyz, số đọc của 2, 3, 4 vật và lệnh gõ tắt. Thuần. Hình học dùng lại
 * phép dựng của bộ dựng hình (`doc.ts`): ở đây chỉ chọn phép, đặt tên, viết kết quả và nói vì sao không dựng được.
 */
import { add as addStep, evaluate, type Def, type Id, type Doc, type Val } from './doc.ts';
import { lineText, neatLine, numberText, planeText, pointText, type Written } from './equationText.ts';
import { formatAngle } from './format.ts';
import { angleAt, centroid, cross, dist, dot, footOnPlane, norm, planeFrom3, signedDist, sub, type Plane, type Vec3 } from './geometry.ts';
import { meetLinePlane, meetPlanes } from './meets.ts';
import { freeName, items, kindOf, LOCKED_MESSAGE, ORIGIN, SPACE, type Item, type Kind, type Row, type Sent } from './oxyz.ts';
import { position, type Obj } from './position.ts';
import { relationOf } from './construct.ts';
import { sectionOf } from './quadric.ts';
import { circumSphere } from './spheres.ts';
import type { LockState } from './types.ts';

export interface Action {
  key: string;
  label: string;
}
const show = (w: Written) => (w.exact ? w.text : `≈ ${w.text}`);
const number = (x: number) => show(numberText(x));
const coords = (p: Vec3, name = '') => show(pointText(name, p));
export const planeEquation = (pl: Plane) => show(planeText([pl.n[0], pl.n[1], pl.n[2], -pl.d]));
const lineEquation = (a: Vec3, b: Vec3) => {
  const n = neatLine(a, sub(b, a));
  return show(lineText(n.at, n.dir).param);
};
const refuse = (message: string, at = 0): { ok: false; message: string; at: number } => ({ ok: false, message, at });

/** Vật đang chọn theo thứ tự loại (điểm, đường, mặt, cầu), giữ thứ tự chạm trong cùng loại. */
const RANK: Record<Kind, number> = { point: 0, line: 1, plane: 2, sphere: 3, vector: 4, circle: 5 };
function selection(doc: Doc, ids: readonly Id[]): { list: Item[]; sig: string } {
  const all = items(doc);
  const list = ids.flatMap((id) => all.find((i) => i.id === id && i.val) ?? []);
  list.sort((a, b) => RANK[a.kind] - RANK[b.kind]);
  const sig = list.map((i) => ({ point: 'p', line: 'l', plane: 'P', sphere: 'S', vector: 'v', circle: 'c' })[i.kind]).join('');
  return { list, sig };
}
const pos = (it: Item) => (it.val as Extract<Val, { kind: 'point' }>).pos;
const bare = (it: Item) => it.label.replace(/[()]/g, '');

// ------------------------------------------------------------------ danh sách việc
export function actions(doc: Doc, ids: readonly Id[], lock: LockState): Action[] {
  if (lock !== 'open') return [];
  const { list, sig } = selection(doc, ids);
  if (list.length !== ids.length) return [];
  const [x, y, z] = list.map((i) => i.label) as [string, string, string];
  const a = (key: string, label: string): Action => ({ key, label });
  const toPoint = () => [a('foot', 'Hình chiếu'), a('mirror', `Điểm đối xứng`), a('parallel', `Qua ${x} song song ${y}`), a('perp', `Đường qua ${x} vuông góc ${y}`)];
  switch (sig) {
    case 'pp':
      return [
        a('mid', 'Trung điểm'), a('seg', `Đoạn ${x}${y}`), a('line', `Đường thẳng ${x}${y}`), a('vec', `Vectơ ${x}${y}`),
        a('bisector', 'Mặt trung trực'), a('diameter', `Cầu đường kính ${x}${y}`), a('mirror', `${x} đối xứng qua ${y}`),
      ];
    case 'ppp':
      return [a('plane', `Mặt phẳng (${x}${y}${z})`), a('centroid', 'Trọng tâm'), a('sides', 'Nối tam giác')];
    case 'pppp':
      return [a('sphere', 'Mặt cầu ngoại tiếp'), a('sides', 'Nối tứ diện')];
    case 'pl':
      return [...toPoint(), a('perpPlane', `Mặt qua ${x} vuông góc ${y}`), a('both', `Mặt chứa ${x} và ${y}`)];
    case 'll':
      return [
        a('meet', 'Giao điểm'), a('planeLL', `Mặt chứa ${x} và ${y}`), a('commonPerp', 'Đường vuông góc chung'),
        a('parA', `Mặt chứa ${x} song song ${y}`), a('parB', `Mặt chứa ${y} song song ${x}`),
      ];
    case 'pll':
      return [a('cross', `Đường qua ${x} cắt ${y}, ${z}`), a('parBoth', `Mặt qua ${x} song song ${y}, ${z}`)];
    case 'lS':
      return [a('meet', 'Giao điểm')];
    case 'SS':
      return [a('ring', 'Vẽ đường tròn giao')];
    case 'pP':
      return toPoint();
    case 'lP':
      return [a('meet', 'Giao điểm'), a('through', `Mặt chứa ${x} vuông góc ${y}`)];
    case 'PP':
      return [a('meet', 'Vẽ giao tuyến')];
    case 'pS':
      return [a('tangent', `Mặt tiếp xúc tại ${x}`)];
    case 'PS':
      return [a('ring', 'Vẽ đường tròn giao'), a('circle', 'Tâm đường tròn giao')];
    default:
      return [];
  }
}

// ------------------------------------------------------------------ dựng
/** Vị trí của hai đường, hai vật làm phép không dựng được: nói bằng lời trước khi dựng. */
function apart(key: string, list: readonly Item[]): string | null {
  const [a, b, c] = list.map(objectOf);
  if (key === 'meet' && a?.t === 'line' && b?.t === 'sphere') {
    return position(a, b).rel === 'apart' ? `${list[0]!.label} không cắt mặt cầu ${list[1]!.label}: khoảng cách từ tâm lớn hơn bán kính.` : null;
  }
  if (key === 'both' && a?.t === 'point' && b?.t === 'line') {
    return position(a, b).rel === 'contains' ? `${list[0]!.label} nằm trên ${list[1]!.label} nên có vô số mặt phẳng chứa cả hai.` : null;
  }
  if ((key === 'cross' || key === 'parBoth') && a?.t === 'point' && b?.t === 'line' && c?.t === 'line') {
    const [p, d, e] = list.map((i) => i.label);
    if (position(a, b).rel === 'contains' || position(a, c).rel === 'contains') {
      return `${p} nằm trên ${d} hoặc ${e} nên có vô số đáp án. Em chọn điểm nằm ngoài hai đường.`;
    }
    const kind = relationOf(b.line, c.line).kind;
    if (key === 'parBoth') return kind === 'parallel' || kind === 'same' ? `${d} và ${e} cùng phương nên có vô số mặt phẳng qua ${p} song song cả hai.` : null;
    if (kind === 'same') return `${d} và ${e} trùng nhau nên có vô số đường qua ${p} cắt cả hai.`;
    return null;
  }
  if (a?.t !== 'line' || b?.t !== 'line' || !['meet', 'planeLL', 'commonPerp', 'parA', 'parB'].includes(key)) return null;
  const [d, e] = list.map((i) => i.label);
  const both = `${d} và ${e}`;
  const kind = relationOf(a.line, b.line).kind;
  if (kind === 'same') return `${both} trùng nhau nên ${key === 'meet' ? 'mọi điểm đều chung' : 'có vô số đáp án'}.`;
  if (kind === 'skew') {
    if (key === 'meet') return `${both} chéo nhau nên không cắt nhau.`;
    return key === 'planeLL' ? `${both} chéo nhau nên không có mặt phẳng nào chứa cả hai.` : null;
  }
  if (kind === 'parallel') {
    if (key === 'meet') return `${both} song song nên không cắt nhau.`;
    if (key === 'commonPerp') return `${both} song song nên có vô số đường vuông góc chung.`;
    return key === 'planeLL' ? null : `${both} song song nên có vô số mặt phẳng chứa đường này, song song đường kia.`;
  }
  if (key === 'commonPerp') return `${both} cắt nhau nên không có đoạn vuông góc chung. Em dựng giao điểm và mặt chứa hai đường.`;
  return key === 'parA' || key === 'parB' ? `${both} cắt nhau nên không có mặt phẳng chứa đường này mà song song đường kia.` : null;
}

interface Plan {
  def: Def;
  kind: Kind;
  name?: string | undefined;
}
const same = (a: Def, b: Def) => JSON.stringify(a) === JSON.stringify(b);

/** Thêm một phép (đã có y hệt thì chọn lại). `group`: các vật cùng một thao tác. */
function put(doc: Doc, plan: Plan, group?: number): { doc: Doc; id: Id; fresh: boolean } {
  const there = doc.steps.find((s) => same(s.def, plan.def));
  if (there) return { doc, id: there.id, fresh: false };
  const taken = plan.name !== undefined && doc.steps.some((s) => s.name === plan.name && kindOf(s.def) === plan.kind);
  const name = !plan.name || taken ? freeName(doc, plan.kind) : plan.name;
  return { ...addStep(doc, plan.def, name, group), fresh: true };
}

/** Vì sao phép không dựng được, nói theo tên vật. */
function because(why: string, key: string, list: readonly Item[]): string {
  const names = list.map((i) => i.label);
  const [x, y] = names as [string, string];
  const joined = names.length > 2 ? `${names.slice(0, -1).join(', ')} và ${names.at(-1)}` : names.join(' và ');
  if (key === 'cross' && why === 'parallel') return `Qua ${x} không có đường thẳng nào cắt cả ${y} và ${names[2]}.`;
  if (key === 'cross' && why === 'not-unique') return `${names.join(', ')} cùng nằm trong một mặt phẳng nên có vô số đường qua ${x} cắt hai đường, hoặc không có.`;
  if (why === 'collinear') return `Ba điểm ${names.join(', ')} thẳng hàng nên không xác định được.`;
  if (why === 'flat') return `Bốn điểm ${names.join(', ')} đồng phẳng nên không có mặt cầu ngoại tiếp.`;
  if (key === 'meet' && why === 'parallel') return `${x} và ${y} song song nên không có giao.`;
  if (key === 'meet' && why === 'same') return `${x} và ${y} trùng nhau.`;
  if (why === 'in-plane') return key === 'meet' ? `${x} nằm trong ${y} nên mọi điểm của ${x} đều chung.` : `${x} thuộc ${y} nên không có mặt cần dựng.`;
  if (why === 'same') return key === 'parallel' ? `${x} thuộc ${y} nên vật song song qua ${x} trùng ${y}.` : `${joined} trùng nhau nên không xác định được.`;
  if (why === 'on-line') return `${x} nằm trên ${y} nên không có đường song song qua ${x}.`;
  if (why === 'not-unique') return `Có vô số đáp án (${x} nằm trên ${y}, hoặc hai vật vuông góc sẵn).`;
  if (key === 'tangent') return `${x} không nằm trên mặt cầu ${y} nên không có mặt tiếp xúc tại ${x}.`;
  return `Không dựng được từ ${joined}.`;
}

export function apply(doc: Doc, ids: readonly Id[], key: string, lock: LockState, name?: string): Sent {
  if (lock !== 'open') return refuse(LOCKED_MESSAGE);
  const { list } = selection(doc, ids);
  if (!actions(doc, ids, lock).some((a) => a.key === key)) return refuse('Phép này không làm được với các vật đang chọn.');
  const [x, y] = list as [Item, Item];
  const group = doc.nextId;
  const points = list.filter((i) => i.kind === 'point');
  if (points.length === list.length) {
    const twin = points.flatMap((a, i) => points.slice(i + 1).flatMap((b) => (dist(pos(a), pos(b)) <= 1e-9 ? [`${a.label} và ${b.label}`] : [])))[0];
    if (twin) return refuse(`${twin} trùng nhau nên không dựng được. Em chọn hai điểm khác chỗ.`);
  }
  const named = (suffix: string) => `${bare(x)}${suffix}`;
  let next = doc;
  let select: Id = '';
  const push = (plan: Plan, g?: number) => {
    const r = put(next, plan, g);
    next = r.doc;
    select = r.id;
    return r.id;
  };
  const point = (def: Def, wanted?: string): Plan => ({ def, kind: 'point', name: name ?? wanted });
  const line = (def: Def): Plan => ({ def, kind: 'line', name });
  const plane = (def: Def, wanted?: string): Plan => ({ def, kind: 'plane', name: name ?? wanted });

  const why = apart(key, list);
  if (why) return refuse(why);

  switch (key) {
    case 'planeLL':
      push(plane({ t: 'planeLL', l1: x.id, l2: y.id }));
      break;
    case 'parA':
      push(plane({ t: 'planeThrough', l: x.id, rel: 'par', to: [y.id] }));
      break;
    case 'parB':
      push(plane({ t: 'planeThrough', l: y.id, rel: 'par', to: [x.id] }));
      break;
    case 'commonPerp': {
      const ends = ([0, 1] as const).map((end) => push({ def: { t: 'commonPerp', l1: x.id, l2: y.id, end }, kind: 'point' }, group));
      push({ def: { t: 'line2', a: ends[0]!, b: ends[1]! }, kind: 'line' }, group);
      break;
    }
    case 'both':
      push(plane({ t: 'planeLP', l: y.id, p: x.id }));
      break;
    case 'cross':
      push(line({ t: 'lineCross', p: x.id, l1: y.id, l2: list[2]!.id }));
      break;
    case 'parBoth':
      push(plane({ t: 'planeThrough', p: x.id, rel: 'par', to: [y.id, list[2]!.id] }));
      break;
    case 'ring':
      push({ def: { t: 'circleCut', x: x.id, s: y.id }, kind: 'circle', name });
      break;
    case 'mid':
      push(point({ t: 'centroid', of: [x.id, y.id] }));
      break;
    case 'seg':
      push({ def: { t: 'seg', a: x.id, b: y.id }, kind: 'line', name: named(bare(y)) });
      break;
    case 'line':
      push(line({ t: 'line2', a: x.id, b: y.id }));
      break;
    case 'vec':
      push({ def: { t: 'vec', a: x.id, b: y.id }, kind: 'vector', name: named(bare(y)) });
      break;
    case 'bisector':
      push(plane({ t: 'bisector', a: x.id, b: y.id }));
      break;
    case 'diameter': {
      const centre = push(point({ t: 'centroid', of: [x.id, y.id] }, 'I'), group);
      push({ def: { t: 'sphere', c: centre, by: { through: x.id } }, kind: 'sphere' }, group);
      break;
    }
    case 'plane':
      push(plane({ t: 'by3', p: [x.id, y.id, list[2]!.id] }, list.map(bare).join('')));
      break;
    case 'centroid':
      push(point({ t: 'centroid', of: list.map((i) => i.id) }, 'G'));
      break;
    case 'sides':
      for (const [i, a] of list.entries()) for (const b of list.slice(i + 1)) {
        const there = next.steps.some((s) => s.def.t === 'seg' && [s.def.a, s.def.b].every((r) => r === a.id || r === b.id));
        if (!there) push({ def: { t: 'seg', a: a.id, b: b.id }, kind: 'line', name: `${bare(a)}${bare(b)}` });
      }
      select ||= x.id;
      break;
    case 'sphere':
      push({ def: { t: 'sphereOf', of: list.map((i) => i.id), what: 'circum' }, kind: 'sphere', name });
      break;
    case 'foot':
      push(point({ t: 'foot', p: x.id, on: y.id }, 'H'));
      break;
    case 'mirror':
      push(point({ t: 'mirror', p: x.id, over: y.id }, named('′')));
      break;
    case 'parallel':
      push(y.kind === 'line' ? line({ t: 'lineThrough', p: x.id, rel: 'par', to: y.id }) : plane({ t: 'planeThrough', p: x.id, rel: 'par', to: [y.id] }));
      break;
    case 'perp':
      push(line({ t: 'lineThrough', p: x.id, rel: 'perp', to: y.id }));
      break;
    case 'perpPlane':
      push(plane({ t: 'planeThrough', p: x.id, rel: 'perp', to: [y.id] }));
      break;
    case 'meet':
      if (y.kind === 'sphere') {
        const two = position(objectOf(x)!, objectOf(y)!).rel === 'intersect';
        const first = push({ def: { t: 'meetLS', l: x.id, s: y.id, end: 0 }, kind: 'point', name }, group);
        if (two) push({ def: { t: 'meetLS', l: x.id, s: y.id, end: 1 }, kind: 'point' }, group);
        select = first;
      } else if (y.kind === 'line') push(point({ t: 'meetLL', l1: x.id, l2: y.id, within: 'line' }));
      else if (x.kind === 'plane') push(line({ t: 'meetPP', p1: x.id, p2: y.id }));
      else push(point({ t: 'meetLP', l: x.id, p: y.id }));
      break;
    case 'through':
      push(plane({ t: 'planeThrough', l: x.id, rel: 'perp', to: [y.id] }));
      break;
    case 'tangent':
      push(plane({ t: 'tangentPlane', s: y.id, at: x.id }));
      break;
    case 'circle': {
      const cut = circleOf(x, y);
      if (!cut) return refuse(`${x.label} không cắt ${y.label} theo đường tròn.`);
      const ball = next.steps.find((s) => s.id === y.id)!.def;
      let centre = ball.t === 'sphere' ? ball.c : null;
      centre ??= push({ def: { t: 'centerOf', of: y.id }, kind: 'point', name: 'I' }, group);
      push(point({ t: 'foot', p: centre, on: x.id }, 'H'), group);
      break;
    }
  }

  const res = evaluate(next, SPACE).get(select);
  if (key === 'ring' && res && !res.ok) return refuse(`${x.label} không cắt ${y.label} theo đường tròn.`);
  if (select && select !== ORIGIN && res && !res.ok) return refuse(because(res.why, key, list));
  // hình chiếu, đối xứng trùng ngay điểm gốc: không thêm một điểm chồng lên
  if (next !== doc && res?.ok && res.v.kind === 'point' && (key === 'foot' || key === 'mirror') && dist(res.v.pos, pos(x)) <= 1e-9 * Math.max(1, norm(pos(x)))) {
    return refuse(`${x.label} thuộc ${y.label} nên ${key === 'foot' ? 'hình chiếu' : 'điểm đối xứng'} trùng ${x.label}.`);
  }
  return { ok: true, doc: next, select };
}

// ------------------------------------------------------------------ số đọc
function objectOf(it: Item): Obj | null {
  const v = it.val!;
  if (v.kind === 'point') return { t: 'point', p: v.pos };
  if (v.kind === 'line') return { t: 'line', line: v };
  if (v.kind === 'plane') return { t: 'plane', plane: v.plane };
  if (v.kind !== 'surface' || v.surface.kind !== 'sphere') return null;
  return { t: 'sphere', center: v.surface.center, radius: v.surface.radius };
}
/** Đường tròn giao của mặt phẳng với mặt cầu; không cắt hoặc chỉ tiếp xúc: null. */
function circleOf(p: Item, s: Item): { center: Vec3; radius: number } | null {
  const [a, b] = [objectOf(p), objectOf(s)];
  if (a?.t !== 'plane' || b?.t !== 'sphere') return null;
  if (sectionOf(a.plane, { kind: 'sphere', center: b.center, radius: b.radius }).kind !== 'circle') return null;
  const h = signedDist(a.plane, b.center);
  return { center: footOnPlane(a.plane, b.center), radius: Math.sqrt(b.radius * b.radius - h * h) };
}

const area = (a: Vec3, b: Vec3, c: Vec3) => norm(cross(sub(b, a), sub(c, a))) / 2;
/** Thể tích tứ diện; đồng phẳng thì đúng 0. */
function volume([a, b, c, d]: readonly Vec3[]): number {
  const [u, v, w] = [sub(b!, a!), sub(c!, a!), sub(d!, a!)];
  const six = Math.abs(dot(cross(u, v), w));
  return six <= 1e-9 * norm(u) * norm(v) * norm(w) ? 0 : six / 6;
}

/** Dòng đọc thêm cho 2, 3, 4 vật (ngoài vị trí tương đối của cặp). */
export function readings(doc: Doc, ids: readonly Id[], lock: LockState): Row[] {
  if (lock !== 'open') return [];
  const { list, sig } = selection(doc, ids);
  if (list.length !== ids.length) return [];
  const rows: Row[] = [];
  const row = (label: string, text: string) => rows.push({ label, text });
  const names = list.map(bare);
  if (sig === 'pp') {
    const [a, b] = list.map(pos) as [Vec3, Vec3];
    if (dist(a, b) <= 1e-9) return rows;
    row('Trung điểm', coords(centroid([a, b])));
    row(`Vectơ ${names.join('')}`, coords(sub(b, a)));
  } else if (sig === 'ppp' || sig === 'pppp') {
    const p = list.map(pos);
    const twin = p.flatMap((a, i) => p.slice(i + 1).flatMap((b, j) => (dist(a, b) <= 1e-9 ? [`${names[i]} và ${names[i + 1 + j]}`] : [])))[0];
    if (twin) return [{ label: 'Lưu ý', text: `${twin} trùng nhau.` }];
    if (sig === 'ppp') {
      const [a, b, c] = p as [Vec3, Vec3, Vec3];
      const plane = planeFrom3(a, b, c);
      if (!plane) return [{ label: 'Lưu ý', text: `Ba điểm ${names.join(', ')} thẳng hàng: không có tam giác, không xác định mặt phẳng.` }];
      row(`Diện tích ${names.join('')}`, number(area(a, b, c)));
      p.forEach((o, i) => row(`Góc ${names[i]}`, formatAngle(angleAt(p[(i + 1) % 3]!, o, p[(i + 2) % 3]!))));
      row('Trọng tâm', coords(centroid(p)));
      row(`Mặt phẳng (${names.join('')})`, planeEquation(plane));
    } else {
      const v = volume(p);
      row('Đồng phẳng', v ? 'Không' : 'Có');
      row(`Thể tích ${names.join('')}`, number(v));
      if (!v) return rows;
      const ball = circumSphere(p);
      if (ball.ok) {
        row('Tâm cầu ngoại tiếp', coords(ball.v.center));
        row('Bán kính R', number(ball.v.radius));
      }
    }
  } else if (sig === 'll') {
    const [a, b] = list.map(objectOf);
    if (a?.t === 'line' && b?.t === 'line' && relationOf(a.line, b.line).kind === 'intersect') {
      const m = evaluate(addStep(doc, { t: 'meetLL', l1: list[0]!.id, l2: list[1]!.id, within: 'line' }).doc, SPACE).get(`u:${doc.nextId}`);
      if (m?.ok && m.v.kind === 'point') row('Giao điểm', coords(m.v.pos));
    }
  } else if (sig === 'lS') {
    const made = apply(doc, ids, 'meet', lock);
    if (made.ok) {
      const found = items(made.doc).filter((i) => i.def.t === 'meetLS');
      found.forEach((i, n) => i.val?.kind === 'point' && row(found.length > 1 ? `Giao điểm ${n + 1}` : 'Giao điểm', coords(i.val.pos)));
    }
  } else if (sig === 'SS') {
    const made = apply(doc, ids, 'ring', lock);
    const ring = made.ok ? items(made.doc).find((i) => i.id === made.select)?.val : null;
    if (ring?.kind === 'circle') {
      row('Tâm đường tròn', coords(ring.circle.center));
      row('Bán kính đường tròn', number(ring.circle.radius));
    }
  } else if (sig === 'PP' || sig === 'lP' || sig === 'PS') {
    const [a, b] = list.map(objectOf);
    if (a?.t === 'plane' && b?.t === 'plane') {
      const g = meetPlanes(a.plane, b.plane);
      if (g.ok) row('Giao tuyến', lineEquation(g.v.a, g.v.b));
    } else if (a?.t === 'line' && b?.t === 'plane') {
      const m = meetLinePlane(a.line, b.plane);
      if (m.ok) row('Giao điểm', coords(m.v));
    } else {
      const cut = circleOf(list[0]!, list[1]!);
      if (cut) {
        row('Tâm đường tròn', coords(cut.center));
        row('Bán kính đường tròn', number(cut.radius));
      }
    }
  }
  return rows;
}

// ------------------------------------------------------------------ gõ tắt
export type Said = { ok: true; doc: Doc; pick: Id[]; said: string } | { ok: false; message: string; at: number };
export const COMMAND_HINT = 'Em gõ theo mẫu: (ABC) · M là trung điểm AB · G là trọng tâm ABC · H là hình chiếu của A lên (P) · A đối xứng qua (P) · d(A, (P)) · S(ABC) · V(ABCD).';

const NAME = "[A-Z][0-9]?[′']*";
const GROUP = `(?:${NAME}\\s*){2,4}`;
const tidyName = (s: string) => s.replace(/'/g, '′');
const split = (s: string) => [...s.matchAll(new RegExp(NAME, 'g'))].map((m) => tidyName(m[0]));

class Stop extends Error {}
function pointsOf(all: readonly Item[], text: string, typed: string): Item[] {
  return split(text).map((n) => {
    const it = all.find((i) => i.kind === 'point' && i.label === n);
    if (!it) throw new Stop(`Chưa có điểm ${n}. Em nhập điểm đó trước.|${Math.max(0, typed.indexOf(n))}`);
    return it;
  });
}
/** Một đối số của d(…): điểm (kể cả O), (P), (ABC), đường d, đường AB. */
function argument(all: readonly Item[], text: string, typed: string): { obj: Obj; ids: Id[] } {
  const t = tidyName(text.trim());
  const found = all.find((i) => i.label === t || i.label === `(${t})`);
  if (found?.val) {
    const obj = objectOf(found);
    if (obj) return { obj, ids: [found.id] };
  }
  if (t === 'O') return { obj: { t: 'point', p: [0, 0, 0] }, ids: [] };
  const letters = t.replace(/^\(|\)$/g, '');
  if (!new RegExp(`^${GROUP}$`).test(`${letters}`) && !new RegExp(`^${NAME}$`).test(letters)) throw new Stop(`Không có vật ${t}. ${COMMAND_HINT}|${Math.max(0, typed.indexOf(text))}`);
  const p = pointsOf(all, letters, typed);
  const ids = p.map((i) => i.id);
  if (p.length === 3 && t.startsWith('(')) {
    const plane = planeFrom3(pos(p[0]!), pos(p[1]!), pos(p[2]!));
    if (!plane) throw new Stop(`Ba điểm ${letters} thẳng hàng nên không xác định mặt phẳng.|0`);
    return { obj: { t: 'plane', plane }, ids };
  }
  if (p.length === 2 && dist(pos(p[0]!), pos(p[1]!)) > 1e-9) return { obj: { t: 'line', line: { a: pos(p[0]!), b: pos(p[1]!) } }, ids };
  if (p.length === 1) return { obj: { t: 'point', p: pos(p[0]!) }, ids };
  throw new Stop(`Không xác định được ${t}.|0`);
}

/** Lệnh gõ tắt. `null`: không phải lệnh, để ô nhập đọc như toạ độ hay phương trình. */
export function command(doc: Doc, input: string, lock: LockState): Said | null {
  const text = input.trim().replace(/[.;]$/, '').replace(/\s+/g, ' ');
  const measure = /^([dSV]) ?\((.*)\)$/.exec(text);
  const bracket = new RegExp(`^(?:(?:mp|mặt phẳng) ?\\(? ?(${NAME} ?${NAME} ?${NAME}) ?\\)?|\\( ?(${NAME} ?${NAME} ?${NAME}) ?\\))$`, 'iu').exec(text);
  const worded = /trung điểm|trọng tâm|hình chiếu|đối xứng|khoảng cách|diện tích|thể tích/iu.test(text);
  if (!measure && !bracket && !worded) return null;
  if (lock !== 'open') return refuse(LOCKED_MESSAGE);
  const all = items(doc);
  try {
    if (measure) return measured(all, doc, measure[1]!, measure[2]!, input);
    const head = new RegExp(`^(?:(${NAME}) là |điểm (${NAME}) là )?`, 'u').exec(text)!;
    const wanted = head[1] ?? head[2];
    const rest = text.slice(head[0].length);
    const word = (re: string) => new RegExp(`^${re}$`, 'u').exec(rest);
    let ids: Id[] = [];
    let key = '';
    let m: RegExpExecArray | null;
    if (bracket) {
      ids = pointsOf(all, (bracket[1] ?? bracket[2])!, input).map((i) => i.id);
      key = 'plane';
    } else if ((m = word(`[Tt]rung điểm(?: của)?(?: đoạn(?: thẳng)?)? (${NAME} ?${NAME})`))) {
      ids = pointsOf(all, m[1]!, input).map((i) => i.id);
      key = 'mid';
    } else if ((m = word(`[Tt]rọng tâm(?: của)?(?: tam giác)? (${NAME} ?${NAME} ?${NAME})`))) {
      ids = pointsOf(all, m[1]!, input).map((i) => i.id);
      key = 'centroid';
    } else if ((m = word(`(${NAME}) [Đđ]ối xứng (?:qua|với) (\\S+(?: ?${NAME})*)`)) || (m = word(`(?:[Hh]ình chiếu(?: vuông góc)?(?: của)?|[Đđ](?:iểm đ)?ối xứng(?: với| của)?) (${NAME}) (?:lên|trên|qua|xuống) (\\S+(?: ?${NAME})*)`))) {
      const p = pointsOf(all, m[1]!, input)[0]!;
      const t = tidyName(m[2]!.trim());
      const on = all.find((i) => i.label === t || i.label === `(${t})`);
      let next = doc;
      let target = on?.id;
      if (!target) {
        // "(ABC)" hoặc "AB" chưa vẽ: dựng luôn rồi mới chiếu
        const names = pointsOf(all, t.replace(/[()]/g, ''), input);
        const made = names.length === 3 || names.length === 2 ? apply(next, names.map((i) => i.id), names.length === 3 ? 'plane' : 'line', lock) : null;
        if (!made) return refuse(`Không có vật ${t}. ${COMMAND_HINT}`);
        if (!made.ok) return made;
        next = made.doc;
        target = made.select;
      }
      return finish(apply(next, [p.id, target], /chiếu/u.test(rest) ? 'foot' : 'mirror', lock, wanted), wanted, doc);
    } else return refuse(`Chưa hiểu câu này. ${COMMAND_HINT}`);
    return finish(apply(doc, ids, key, lock, wanted), wanted, doc);
  } catch (e) {
    if (!(e instanceof Stop)) throw e;
    const [message, at] = e.message.split('|') as [string, string];
    return refuse(message, Number(at));
  }
}

function finish(r: Sent, wanted: string | undefined, before: Doc): Said {
  if (!r.ok) return r;
  const it = items(r.doc).find((i) => i.id === r.select)!;
  if (wanted && it.label !== tidyName(wanted)) {
    const clash = items(before).some((i) => i.label === tidyName(wanted));
    return refuse(clash ? `Tên ${wanted} đã có, em đặt tên khác.` : `Vật này đã có với tên ${it.label}.`);
  }
  return { ok: true, doc: r.doc, pick: [r.select], said: r.doc === before ? `${it.label} đã có.` : `Đã thêm ${it.label}.` };
}

function measured(all: readonly Item[], doc: Doc, what: string, inside: string, typed: string): Said {
  const say = (value: number, shown: string, ids: Id[]): Said => ({ ok: true, doc, pick: ids, said: `${what}(${shown}) = ${number(value)}` });
  if (what === 'd') {
    // tách ở dấu phẩy ngoài ngoặc
    const parts = inside.split(/[,;](?![^(]*\))/);
    if (parts.length !== 2) return refuse(`Khoảng cách cần hai vật, ví dụ d(A, (P)). ${COMMAND_HINT}`);
    const [a, b] = parts.map((p) => argument(all, p, typed)) as [ReturnType<typeof argument>, ReturnType<typeof argument>];
    if (a.obj.t === 'sphere' || b.obj.t === 'sphere') return refuse('Khoảng cách tới mặt cầu: em đo khoảng cách tới tâm rồi so với bán kính.');
    const d = position(a.obj, b.obj).distance ?? 0;
    return say(d <= 1e-9 ? 0 : d, parts.map((p) => p.trim()).join(', '), [...a.ids, ...b.ids].slice(0, 4));
  }
  const p = pointsOf(all, inside, typed);
  if (p.length !== (what === 'S' ? 3 : 4)) return refuse(what === 'S' ? 'Diện tích cần ba điểm: S(ABC).' : 'Thể tích cần bốn điểm: V(ABCD).');
  const q = p.map(pos);
  return say(what === 'S' ? area(q[0]!, q[1]!, q[2]!) : volume(q), split(inside).join(''), p.map((i) => i.id));
}
