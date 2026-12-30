/**
 * Danh mục công cụ đợt 1 theo kiểu "chọn vật trước" (UX-HINH-3D mục 3, 4). Thuần: không DOM, không React.
 * Mỗi công cụ ghép từ các phép dựng sẵn có của `model.ts`; chạm thêm vật thì ghép vào nhóm đang chọn.
 */
import { addPointOn, allLines, angleTap, atomic, extendTap, lengthTap, lineTap, planeTap, type FigureState, type Outcome, type Target } from './model.ts';

export type ActionId = 'point' | 'mid' | 'free' | 'ratio' | 'segment' | 'meet' | 'extend' | 'length' | 'angle' | 'plane';

export interface Action {
  id: ActionId;
  label: string;
  icon: string;
  /** Nhóm vật đang chọn dùng được ngay với công cụ. */
  fits: (picked: readonly Target[]) => boolean;
  /** Khi chọn công cụ trước: vật kế tiếp có được nhận không. */
  accepts: (picked: readonly Target[], t: Target) => boolean;
  /** Câu hướng dẫn theo số vật đã chọn; độ dài cũng là số vật cần. */
  steps: string[];
}

// mặt cong, đường tròn và mặt cầu dựng thêm: không mở rộng, không đo dài như mặt phẳng
const isSurface = (t: Target) => /^(b:s:|sph:|c:)/.test(t.id);
const kindsOf = (ts: readonly Target[]) => ts.map((t) => (isSurface(t) ? 'surface' : t.kind)).sort().join('+');
const only = (...kinds: string[]) => (ts: readonly Target[]) => kinds.includes(kindsOf(ts));
const points = (_: readonly Target[], t: Target) => t.kind === 'point';

export const ACTIONS: readonly Action[] = [
  {
    id: 'point', label: 'Điểm', icon: 'M5 19L19 5M12 9a3 3 0 1 0 0 6 3 3 0 1 0 0-6z',
    fits: () => false, accepts: (_, t) => t.kind === 'line',
    steps: ['Chạm một cạnh hoặc đoạn để đặt điểm trên đó.'],
  },
  { id: 'mid', label: 'Trung điểm', icon: 'M4 18L20 6M12 12h.01M7 13l2 3M15 8l2 3', fits: only('line', 'point+point'), accepts: () => false, steps: ['Chạm một cạnh để lấy trung điểm.'] },
  { id: 'free', label: 'Điểm chạy', icon: 'M4 18L20 6M9 13a2 2 0 1 0 4 0 2 2 0 1 0-4 0', fits: only('line'), accepts: () => false, steps: ['Chạm một cạnh để đặt điểm chạy.'] },
  { id: 'ratio', label: 'Chia tỉ lệ', icon: 'M4 18L20 6M9 13l2 3M13 10l2 3', fits: only('line'), accepts: () => false, steps: ['Chạm một cạnh để chia theo tỉ lệ.'] },
  {
    id: 'segment', label: 'Đường', icon: 'M5 19L19 5M5 19a1.5 1.5 0 1 0 0 .1M19 5a1.5 1.5 0 1 0 0 .1',
    fits: only('point+point'), accepts: points,
    steps: ['Chạm điểm thứ nhất của đoạn.', 'Chạm điểm thứ hai để nối.'],
  },
  {
    id: 'meet', label: 'Giao điểm', icon: 'M4 6l16 12M4 18L20 6M12 12h.01', fits: only('line+line'), accepts: (_, t) => t.kind === 'line',
    steps: ['Chạm đường thứ nhất.', 'Chạm đường thứ hai để tìm giao điểm.'],
  },
  {
    id: 'plane', label: 'Mặt phẳng', icon: 'M7 7h13l-3 10H4z', fits: only('point+point+point'), accepts: points,
    steps: ['Chạm điểm thứ nhất của mặt phẳng.', 'Chạm điểm thứ hai.', 'Chạm điểm thứ ba để dựng mặt phẳng.'],
  },
  {
    id: 'length', label: 'Đo dài', icon: 'M4 16L16 4l4 4L8 20zM8 12l2 2M11 9l2 2',
    fits: only('line', 'point+point', 'line+line', 'face+face', 'face+line', 'face+point', 'line+point'),
    accepts: (picked, t) => !isSurface(t) && !(picked[0] && picked[0].kind === t.kind && picked[0].id === t.id),
    steps: ['Chạm điểm, đường hoặc mặt thứ nhất cần đo.', 'Chạm vật thứ hai để đo khoảng cách.'],
  },
  {
    id: 'angle', label: 'Đo góc', icon: 'M4 20h16M4 20L15 5M10 20a6 6 0 0 0-2-4.5', fits: only('point+point+point'), accepts: points,
    steps: ['Chạm điểm trên cạnh thứ nhất của góc.', 'Chạm đỉnh của góc.', 'Chạm điểm trên cạnh còn lại.'],
  },
  {
    id: 'extend', label: 'Mở rộng', icon: 'M3 12h18M7 8l-4 4 4 4M17 8l4 4-4 4', fits: only('line', 'face'),
    accepts: (_, t) => t.kind !== 'point' && !isSurface(t),
    steps: ['Chạm một mặt hoặc một cạnh để mở rộng.'],
  },
];
export const action = (id: ActionId): Action => ACTIONS.find((a) => a.id === id)!;
/** Công cụ hiện khi chưa chọn gì (chọn công cụ trước, hình dẫn từng bước). */
export const IDLE_ACTIONS: readonly ActionId[] = ['point', 'segment', 'meet', 'plane', 'length', 'angle', 'extend'];

export const actionsFor = (picked: readonly Target[]): ActionId[] =>
  picked.length ? ACTIONS.filter((a) => a.fits(picked)).map((a) => a.id) : [...IDLE_ACTIONS];

/** Việc hợp nhất với nhóm đang chọn, đứng đầu thanh (mã nút): điện thoại thấy ngay, không phải bấm ›. */
const LEAD: Readonly<Record<string, readonly string[]>> = {
  point: ['segment', 'cut', 'on-surface'],
  'point+point': ['length', 'segment', 'mid'],
  'point+point+point': ['angle', 'plane', 'altitude'],
  'point+point+point+point': ['sphere4', 'cut-three'],
  line: ['mid', 'ratio', 'length'],
  'line+line': ['meet', 'angle', 'length'],
  'face+face': ['meet-faces', 'angle', 'length'],
  'face+line': ['angle', 'meet-plane', 'length'],
  'face+point': ['foot', 'length', 'perp'],
  'line+point': ['length', 'foot', 'parallel'],
};
/** Thứ hạng của nút theo nhóm đang chọn; -1: không thuộc nhóm đứng đầu. */
export const leadRank = (picked: readonly Target[], id: string): number => LEAD[kindsOf(picked)]?.indexOf(id) ?? -1;

const same = (a: Target, b: Target) => a.kind === b.kind && a.id === b.id;
/**
 * Luật chọn (UX mục 3): chạm lại thì bỏ, chạm chỗ trống thì bỏ hết, chạm thêm thì ghép; nhóm mới không có công cụ nào
 * (và không thể lớn thành nhóm có công cụ) thì vật vừa chạm là lựa chọn mới.
 */
/** `more`: nhóm có phép đợt 2 (stage2Tools) cũng được giữ. */
export function pickTarget(picked: readonly Target[], t: Target | null, more?: (group: readonly Target[]) => boolean): Target[] {
  if (!t) return [];
  if (picked.some((p) => same(p, t))) return picked.filter((p) => !same(p, t));
  const group = [...picked, t];
  return group.length === 1 || ACTIONS.some((a) => a.fits(group)) || more?.(group) ? group : [t];
}

/** Một câu hướng dẫn cho đúng tình trạng hiện tại. */
export function guideFor(armed: ActionId | null, picked: readonly Target[]): string {
  if (armed) return action(armed).steps[Math.min(picked.length, action(armed).steps.length - 1)]!;
  if (!picked.length) return 'Chạm vào vật trên hình, hoặc chọn công cụ để được chỉ từng bước.';
  return actionsFor(picked).length ? 'Chọn việc cần làm, hoặc chạm thêm vật.' : 'Chạm thêm vật để có công cụ.';
}

/** Đường (cạnh hoặc đoạn) nối hai điểm, nếu đã có. */
const between = (s: FigureState, a: string, b: string) =>
  allLines(s).find((l) => l.kind !== 'extended' && l.ends.includes(a) && l.ends.includes(b));

/** Chạy công cụ trên các vật đã chọn (đủ số). `ratio` và `point` mở bảng chọn ở giao diện, không chạy ở đây. */
/** Chỗ đặt sẵn của điểm chạy: cố ý không tròn, để không tự ra đúng đáp số (LACH-DAP-SO L4). */
export const FREE_AT = 0.37;

export const runAction = (s: FigureState, id: ActionId, picked: readonly Target[]): Outcome => atomic((now) => act(now, id, picked))(s);

function act(s: FigureState, id: ActionId, picked: readonly Target[]): Outcome {
  const base = { ...s, pending: [] };
  const taps = (tap: (s: FigureState, t: Target) => Outcome, ts: readonly Target[]) =>
    ts.reduce<Outcome>((o, t) => tap(o.state, t), { state: base });
  switch (id) {
    case 'segment':
    case 'meet':
      return taps(lineTap, picked);
    case 'plane':
      return taps(planeTap, picked);
    case 'angle':
      return taps(angleTap, picked);
    case 'length': {
      if (picked.length > 1) return taps(lengthTap, picked);
      const l = allLines(s).find((x) => x.id === picked[0]?.id);
      return l ? taps(lengthTap, l.ends.map((n): Target => ({ kind: 'point', id: n }))) : { state: base };
    }
    case 'extend': {
      const t = picked[0]!;
      return extendTap(base, t);
    }
    case 'mid':
    case 'free': {
      const mode = id === 'mid' ? ({ kind: 'mid' } as const) : ({ kind: 'free', t: FREE_AT } as const);
      if (picked[0]?.kind === 'line') return addPointOn(base, picked[0].id, mode);
      const [a, b] = picked.map((p) => p.id) as [string, string];
      const made = between(base, a, b) ? base : taps(lineTap, picked).state;
      const line = between(made, a, b);
      return line ? addPointOn(made, line.id, mode) : { state: base };
    }
    default:
      return { state: base };
  }
}
