/** Hàm thuần của màn "Soạn đề" (chạy được bằng `node --test`). */
import type { Layer, LayerRequest, Session, Suggestion } from './types.ts';

export type ViewKind = 'start' | 'unrecognized' | 'ask' | 'matched' | 'near';
export type Primary = 'send' | 'retry' | 'option' | 'use' | 'create';

export const FACET_NAMES: Record<string, string> = { M: 'Miền', H: 'Hình', D: 'Đáy', Q: 'Quan hệ', E: 'Dữ kiện', C: 'Câu hỏi' };
export const facetName = (facet: string) => FACET_NAMES[facet] ?? facet;

export function viewKind(s: Session): ViewKind {
  if (s.suggestions.length > 0) return s.suggestions.some((x) => x.tier === 1) ? 'matched' : 'near';
  if (s.layers.length === 0) return s.messages.length > 0 ? 'unrecognized' : 'start';
  return s.next ? 'ask' : 'near';
}

/** DQ-LEGO-06, 07: mỗi màn đúng một nút tô đậm. Đang gõ hoặc đang chờ thì là "Gửi". */
export function primaryAction(s: Session, ui: { busy: boolean; failed: boolean; typing: boolean }): Primary {
  if (ui.busy || ui.typing) return 'send';
  if (ui.failed) return 'retry';
  switch (viewKind(s)) {
    case 'matched':
      return 'use';
    case 'near':
      return 'create';
    case 'ask':
    case 'unrecognized':
      return s.next?.options.length ? 'option' : 'send';
    default:
      return 'send';
  }
}

/** Nhãn đang giữ + một chỗ sửa (`code` null = bỏ tầng đó) thành thân yêu cầu. */
export function layerRequest(layers: Layer[], facet: string, code: string | null): LayerRequest {
  const out: Record<string, string> = Object.fromEntries(layers.map((l) => [l.facet, l.code]));
  if (code === null) delete out[facet];
  else out[facet] = code;
  return { layers: out };
}

export const sortSuggestions = (list: Suggestion[]) => [...list].sort((a, b) => a.tier - b.tier);

const TIERS: Record<number, string> = { 1: 'Khớp đủ', 2: 'Khác đáy', 3: 'Khác quan hệ' };
export const tierLabel = (s: Suggestion) => s.tierLabel ?? TIERS[s.tier] ?? 'Gần đúng';

const lowerFirst = (s: string) => s.charAt(0).toLocaleLowerCase('vi') + s.slice(1);

/** Điều kiện mà các bài gần nhất không đáp được, suy từ bậc khớp tốt nhất; null khi có bài khớp đủ. */
export function missingCondition(s: Session): string | null {
  const best = Math.min(...s.suggestions.map((x) => x.tier));
  if (best !== 2 && best !== 3) return null;
  const layer = s.layers.find((l) => l.facet === (best === 2 ? 'D' : 'Q'));
  if (!layer) return null;
  return `${best === 2 ? 'đáy' : 'quan hệ'} ${lowerFirst(layer.name)}`;
}
