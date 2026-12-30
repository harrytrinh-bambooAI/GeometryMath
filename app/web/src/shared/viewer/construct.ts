/**
 * Phần chung của các phép dựng đợt 2 (H2-01…03): kết quả hoặc mã lí do, ngưỡng, tên mặc định. Thuần: không DOM.
 * Không phép nào trả NaN: hình suy biến luôn ra `{ ok: false, why }`.
 */
import { CUT_HINT } from './cutWhy.ts';
import { dist, lineRelation, sub, type Vec3 } from './geometry.ts';
import { SURFACE_HINT } from './surfaceWhy.ts';

/** Đường qua a và b (cùng dạng `Val` kiểu 'line' của `doc.ts`). */
export interface Seg {
  a: Vec3;
  b: Vec3;
}

export type BuildWhy =
  | 'collinear'
  | 'same'
  | 'parallel'
  | 'skew'
  | 'outside'
  | 'in-plane'
  | 'on-line'
  | 'intersect'
  | 'not-unique'
  | 'impossible'
  | 'no-center'
  | 'not-coplanar'
  | 'not-cyclic'
  | 'no-incircle'
  | 'no-insphere'
  | 'flat'
  | 'no-radius'
  | 'locked';

export type Built<T> = { ok: true; v: T } | { ok: false; why: BuildWhy };
export const done = <T>(v: T): Built<T> => ({ ok: true, v });
export const failed = (why: BuildWhy): { ok: false; why: BuildWhy } => ({ ok: false, why });

/** Câu đề xuất cho học sinh; màn có thể viết cụ thể hơn theo tên vật (ví dụ "Đường d song song với mặt (ABC)"). */
/** Kèm câu của phép trên mặt cong và mặt cắt, để danh sách vật tra một chỗ. */
export const WHY_HINT: Record<BuildWhy, string> = {
  ...CUT_HINT,
  ...SURFACE_HINT,
  collinear: 'Ba điểm này đang thẳng hàng nên không thành tam giác.',
  same: 'Hai vật này đang trùng nhau.',
  parallel: 'Hai vật này đang song song nên không gặp nhau tại một điểm duy nhất.',
  skew: 'Hai đường này chéo nhau nên không cắt nhau.',
  outside: 'Điểm này không nằm trong mặt phẳng đã chọn.',
  'in-plane': 'Đường này đang nằm trong mặt phẳng.',
  'on-line': 'Điểm đã nằm trên đường này nên không kẻ thêm được đường song song.',
  intersect: 'Hai đường này cắt nhau nên không có đoạn vuông góc chung cần dựng.',
  'not-unique': 'Có vô số đường hoặc mặt thoả yêu cầu. Em chọn thêm một điều kiện nữa.',
  impossible: 'Không có đường hay mặt nào thoả yêu cầu này.',
  'no-center': 'Mặt này không có tâm. Với tam giác, em chọn trọng tâm hoặc tâm đường tròn.',
  'not-coplanar': 'Các điểm này không cùng nằm trên một mặt phẳng.',
  'not-cyclic': 'Các đỉnh này không cùng nằm trên một đường tròn hay mặt cầu nên không có hình ngoại tiếp.',
  'no-incircle': 'Đa giác này không có đường tròn chạm mọi cạnh.',
  'no-insphere': 'Khối này không có mặt cầu chạm mọi mặt.',
  flat: 'Các điểm này cùng nằm trên một mặt phẳng nên chưa xác định được mặt cầu.',
  'no-radius': 'Bán kính phải lớn hơn 0.',
  locked: 'Phép vuông góc đang khoá để em tự tính. Em vẫn đo được độ dài giữa hai điểm và dựng được đường song song.',
};

/** Sin của góc nhỏ hơn ngưỡng này thì coi là song song (TECH mục 2.3, như `lineRelation`). */
export const PARALLEL = 1e-9;

export const hasNoLength = (l: Seg): boolean => dist(l.a, l.b) <= 1e-12 * Math.max(1, ...l.a.map(Math.abs));
export const dirOf = (l: Seg): Vec3 => sub(l.b, l.a);
export const relationOf = (x: Seg, y: Seg) => lineRelation(x.a, dirOf(x), y.a, dirOf(y));

export type NameKind =
  | 'altFoot'
  | 'medianFoot'
  | 'bisectorFoot'
  | 'extBisectorFoot'
  | 'centroid'
  | 'orthocenter'
  | 'incenter'
  | 'circumcenter'
  | 'faceCenter'
  | 'projection'
  | 'mirror'
  | 'parallelImage'
  | 'midpoint'
  | 'meet'
  | 'perpFoot';

/** Chữ sách hay dùng cho từng vật, theo thứ tự ưu tiên. */
const LETTERS: Record<Exclude<NameKind, 'mirror' | 'parallelImage'>, readonly string[]> = {
  altFoot: ['H', 'K'],
  medianFoot: ['M', 'N', 'P'],
  bisectorFoot: ['D', 'E'],
  extBisectorFoot: ['E', 'F'],
  centroid: ['G'],
  orthocenter: ['H', 'K'],
  incenter: ['I', 'J'],
  circumcenter: ['O'],
  faceCenter: ['O'],
  projection: ['H', 'K'],
  midpoint: ['M', 'N', 'P'],
  meet: ['I', 'J', 'K'],
  perpFoot: ['M', 'N', 'H', 'K'],
};

/**
 * Tên chưa dùng trên hình. `source`: điểm gốc của ảnh đối xứng, hình chiếu song song (A → A′).
 * Hết chữ ưu tiên thì thêm số: H1, H2… (đúng mẫu tên mà công cụ đo đọc được).
 */
export function defaultName(kind: NameKind, used: Iterable<string>, source = 'M'): string {
  const taken = new Set([...used].map((n) => n.replace(/'/g, '′')));
  const image = kind === 'mirror' || kind === 'parallelImage';
  const wanted = image ? [`${source}′`] : LETTERS[kind];
  const free = wanted.find((n) => !taken.has(n));
  if (free) return free;
  const stem = image ? source.replace(/[0-9′]/g, '') : wanted[0]!;
  for (let k = 1; ; k++) if (!taken.has(`${stem}${k}`)) return `${stem}${k}`;
}

/**
 * Nghiệm của hệ nhiều phương trình hơn ẩn (mỗi hàng: hệ số rồi vế phải, đã quy về cỡ 1), lấy `n` hàng trội nhất.
 * Thiếu hạng: null. Nơi gọi tự kiểm các hàng còn lại bằng tính chất hình học.
 */
export function solveRows(rows: readonly (readonly number[])[], n: number): number[] | null {
  const m = rows.map((r) => [...r]);
  for (let c = 0; c < n; c++) {
    let p = c;
    for (let r = c + 1; r < m.length; r++) if (Math.abs(m[r]![c]!) > Math.abs(m[p]![c]!)) p = r;
    if (p >= m.length || Math.abs(m[p]![c]!) < 1e-9) return null;
    [m[c], m[p]] = [m[p]!, m[c]!];
    for (let r = 0; r < m.length; r++) {
      if (r === c) continue;
      const k = m[r]![c]! / m[c]![c]!;
      for (let j = c; j <= n; j++) m[r]![j]! -= k * m[c]![j]!;
    }
  }
  return Array.from({ length: n }, (_, i) => m[i]![n]! / m[i]![i]!);
}
