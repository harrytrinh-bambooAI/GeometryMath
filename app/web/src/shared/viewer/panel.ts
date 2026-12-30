/** Số liệu cho bảng Hình và danh sách vật đã vẽ (UX mục 6, 7, 9, 10). Thuần: không DOM, không React. */
import { concealsQuantity, type Concealment } from './conceal.ts';
import type { Doc, Id, Step } from './doc.ts';
import { formatDecimal } from './format.ts';
import { formatMeasure, measureBody } from './solidMeasure.ts';
import { buildSolid, type BaseShape, type SolidSpec } from './solids.ts';
import type { LockState, ViewerSolid } from './types.ts';

export interface Slider {
  key: string;
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  /** null: đại lượng đề hỏi đang khóa, không ghi số. */
  text: string | null;
}
const LABEL: Record<string, string> = {
  a: 'Cạnh đáy', b: 'Cạnh kia', h: 'Đường cao', r: 'Bán kính', l: 'Đường sinh', ab: 'Cạnh AB', ac: 'Cạnh AC', bc: 'Cạnh BC', ca: 'Cạnh CA',
  deg: 'Góc đáy (°)', h0: 'Chiều cao đáy', dx: 'Độ lệch D', bx: 'B theo x', cx: 'C theo x', cy: 'C theo y', dy: 'D theo y',
};
const RANGE: Record<string, [number, number]> = { r: [0.4, 2.5], h: [0.4, 4], deg: [20, 160] };

/** Một thanh trượt cho mỗi tham số của khối: đề cho r, l thì không có h. Giữ khoảng rộng đủ chứa giá trị đang có. */
export function sliders(spec: SolidSpec, hideRadius = false): Slider[] {
  const built = buildSolid(spec);
  if (!built.ok) return [];
  return built.solid.params.map(({ key, value }) => {
    const [lo, hi] = RANGE[key] ?? [0.4, 4];
    const label = spec.k === 'cube' && key === 'a' ? 'Cạnh' : (LABEL[key] ?? key);
    const hidden = hideRadius && key === 'r';
    return { key, label, value, min: Math.min(lo, value), max: Math.max(hi, value), step: key === 'deg' ? 1 : 0.05, text: hidden ? null : formatDecimal(value) };
  });
}

/**
 * Bài còn khóa: thanh trượt chỉ mang tỉ lệ so với mốc (kích thước của hình đề, không có thì của thẻ khối), để không
 * thuộc tính nào trong DOM chứa kích thước thật. Kích thước thật = `value × ref`.
 */
export function ratioSliders(spec: SolidSpec, given: SolidSpec | null | undefined, hideRadius: boolean): Array<Slider & { ref: number }> {
  const card = SOLID_CARDS.find((c) => c.spec.k === spec.k)?.spec;
  const of = (s: SolidSpec | undefined) => new Map(s ? sliders(s).map((x) => [x.key, x.value]) : []);
  const own = of(given?.k === spec.k ? given : undefined);
  const usual = of(card);
  return sliders(spec, hideRadius).map((s) => {
    const ref = own.get(s.key) ?? usual.get(s.key) ?? 1;
    const value = Math.round((s.value / ref) * 1e9) / 1e9;
    return { ...s, ref, value, min: Math.min(0.4, value), max: Math.max(2.5, value), step: 0.05, text: s.text === null ? null : `×${formatDecimal(value)}` };
  });
}

export interface Quantity {
  key: 'volume' | 'base' | 'lateral' | 'total';
  label: string;
  /** null: đang khóa. */
  text: string | null;
}
/** Thẻ dữ kiện cho sẵn thể tích, diện tích: "V = a³", "Sxq = 3a²", "Stp = …", "Sđáy = …". */
const GIVEN: ReadonlyArray<[Quantity['key'], string, RegExp]> = [
  ['volume', 'Thể tích', /^\s*V\s*=\s*(.+)$/],
  ['base', 'Diện tích đáy', /^\s*S\s*_?(?:đáy|đ)\s*=\s*(.+)$/],
  ['lateral', 'Diện tích xung quanh', /^\s*S\s*_?xq\s*=\s*(.+)$/],
  ['total', 'Diện tích toàn phần', /^\s*S\s*_?tp\s*=\s*(.+)$/],
];
/**
 * Thể tích, diện tích của khối. Bài còn khóa thì không tính ra số nào, kể cả hình đã đổi trong Khám phá (biết tỉ lệ
 * ×k là suy ngược ra hình của đề); chỉ đại lượng đề đã cho (thẻ dữ kiện) được ghi lại đúng như đề.
 */
export function quantities(solid: ViewerSolid, conceal: Concealment, lock: LockState, chips: readonly string[] = []): Quantity[] {
  if (lock === 'locked') {
    return GIVEN.flatMap(([key, label, re]) => {
      const text = chips.map((c) => re.exec(c)?.[1]).find(Boolean);
      return text && !concealsQuantity(conceal, key) ? [{ key, label, text }] : [];
    });
  }
  const m = measureBody(solid);
  if (!m) return [];
  const ball = !solid.faces.length && solid.surfaces?.[0]?.kind === 'sphere';
  const rows = [
    ['volume', 'Thể tích', m.volume, 3],
    ['base', 'Diện tích đáy', m.baseArea, 2],
    ['lateral', 'Diện tích xung quanh', m.lateralArea, 2],
    ['total', ball ? 'Diện tích mặt cầu' : 'Diện tích toàn phần', m.totalArea, 2],
  ] as const;
  return rows.flatMap(([key, label, value, dim]) => {
    if (value === null) return [];
    return [{ key, label, text: formatMeasure(value, dim, solid.unit, solid.unitSuffix) }];
  });
}

export interface SolidCard {
  code: string;
  name: string;
  spec: SolidSpec;
}
const sq: BaseShape = { k: 'square', a: 2 };
const tri: BaseShape = { k: 'triEq', a: 2 };
export const SOLID_CARDS: readonly SolidCard[] = [
  { code: 'pyramid', name: 'Hình chóp', spec: { k: 'pyramid', base: sq, h: 2, foot: 'center' } },
  { code: 'tetra', name: 'Tứ diện', spec: { k: 'pyramid', base: tri, h: 1.63, foot: 'center' } },
  { code: 'prism', name: 'Lăng trụ', spec: { k: 'prism', base: tri, h: 2, shift: [0, 0] } },
  { code: 'box', name: 'Hình hộp', spec: { k: 'prism', base: { k: 'rect', a: 2.5, b: 1.5 }, h: 2, shift: [0, 0] } },
  { code: 'cone', name: 'Hình nón', spec: { k: 'cone', r: 1.5, h: 3 } },
  { code: 'cylinder', name: 'Hình trụ', spec: { k: 'cylinder', r: 1.5, h: 2.5 } },
  { code: 'sphere', name: 'Hình cầu', spec: { k: 'sphere', r: 2 } },
];
export const BASE_SHAPES: ReadonlyArray<{ code: string; name: string; base: BaseShape }> = [
  { code: 'triEq', name: 'Tam giác đều', base: tri },
  { code: 'triRight', name: 'Tam giác vuông', base: { k: 'triRight', ab: 2, ac: 1.5 } },
  { code: 'square', name: 'Vuông', base: sq },
  { code: 'rect', name: 'Chữ nhật', base: { k: 'rect', a: 2.5, b: 1.5 } },
  { code: 'rhombus', name: 'Thoi', base: { k: 'rhombus', a: 2, deg: 60 } },
  { code: 'para', name: 'Bình hành', base: { k: 'para', a: 2.5, b: 1.5, deg: 60 } },
  { code: 'trapezoid', name: 'Thang', base: { k: 'trapezoid', a: 3, b: 1.5, h: 1.5, dx: 0.5 } },
  { code: 'ngon5', name: 'Ngũ giác đều', base: { k: 'ngon', n: 5, a: 1.5 } },
  { code: 'ngon6', name: 'Lục giác đều', base: { k: 'ngon', n: 6, a: 1.25 } },
];
/** Loại hình để cất phần vẽ thêm: đổi kích thước hoặc kiểu đáy cùng số cạnh thì vẫn là một loại. */
export function kindKey(spec: SolidSpec): string {
  if (spec.k !== 'pyramid' && spec.k !== 'prism') return spec.k;
  const b = spec.base;
  const n = b.k === 'ngon' ? b.n : b.k.startsWith('tri') ? 3 : 4;
  return `${spec.k}${n}`;
}

export interface ObjectRow {
  id: Id;
  name: string;
  how: string;
  hidden: boolean;
  renamable: boolean;
}
/** Tên gọi của một vật trong tài liệu (kể cả vật đang ẩn). */
function nameOf(doc: Doc, id: Id): string {
  if (id.startsWith('b:')) return id.replace(/^b:(e:|f:)?/, '');
  const s = doc.steps.find((x) => x.id === id);
  if (!s) return '?';
  if (s.name && s.def.t !== 'measure') return s.name;
  const d = s.def;
  if (d.t === 'seg') return nameOf(doc, d.a) + nameOf(doc, d.b);
  if (d.t === 'by3') return `(${d.p.map((p) => nameOf(doc, p)).join('')})`;
  if (d.t === 'extend') return nameOf(doc, d.of);
  return '?';
}
function howOf(doc: Doc, s: Step): string {
  const n = (id: Id) => nameOf(doc, id);
  const d = s.def;
  switch (d.t) {
    case 'onLine':
      return d.src === 'mid' ? `trung điểm ${n(d.line)}` : d.src === 'free' ? `điểm chạy trên ${n(d.line)}` : `điểm chia trên ${n(d.line)}`;
    case 'meetLL':
      return `giao điểm của ${n(d.l1)} và ${n(d.l2)}`;
    case 'seg':
      return `đoạn ${n(d.a)}${n(d.b)}`;
    case 'by3':
      return `mặt phẳng qua ${d.p.map(n).join(', ')}`;
    case 'extend':
      return `kéo rộng ${n(d.of)}`;
    case 'measure': {
      const r = d.ref;
      if (r.kind === 'ang3') return `góc ${n(r.a)}${n(r.o)}${n(r.b)}`;
      return r.kind === 'len' ? `đo ${n(r.a)}${n(r.b)}` : `khoảng cách ${n(r.x)} và ${n(r.y)}`;
    }
  }
}
export const objectRows = (doc: Doc): ObjectRow[] =>
  doc.steps.map((s) => ({
    id: s.id,
    name: s.def.t === 'measure' ? 'Số đo' : nameOf(doc, s.id),
    how: howOf(doc, s),
    hidden: !!s.hiddenByUser,
    renamable: s.def.t === 'onLine' || s.def.t === 'meetLL',
  }));
/** Tên điểm hợp lệ: một chữ in hoa, có thể thêm số, chưa dùng. */
export const validName = (name: string, used: ReadonlySet<string>): boolean => /^[A-Z]\d?$/.test(name) && !used.has(name);
