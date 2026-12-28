/** SOL-S1: lời giải chia bước có nhãn nguồn (PO-86, PO-88; FE-BE-CONTRACT §10). Phần dựng dữ liệu cho khối lời giải. */
import type { Item, SolutionPart, StepOrigin } from './types.ts';

/** Thẻ có chữ ở từng bước và ở kết quả (BR-S1-01). */
export const ORIGIN_TEXT: Record<StepOrigin, string> = { source: 'Từ tài liệu', ai: 'AI soạn' };

export const NOT_SOLVED = 'Tài liệu không giải ý này';

type Head = Pick<Item, 'solutionOrigin' | 'solutionSource' | 'source' | 'sourcePage'>;

/**
 * Đầu khối (BR-S1-02, BR-S1-06). Chuỗi cũ (`solutionOrigin` null) theo nhãn hiện có và không có trang;
 * 'nguoi-dung' chỉ đến từ lời giải AI đã đủ lượt kiểm.
 */
export function solutionHead({ solutionOrigin, solutionSource, source, sourcePage }: Head): string | null {
  const origin = solutionOrigin ?? (solutionSource === 'nguon' ? 'source' : solutionSource && 'ai');
  if (!origin) return null;
  if (origin === 'ai') return ORIGIN_TEXT.ai;
  const from = source ? `${ORIGIN_TEXT.source}: ${source}` : ORIGIN_TEXT.source;
  // PO-99: nhãn đã ghi đúng trang của lời giải thì không ghi lại.
  const said = sourcePage != null && new RegExp(`trang\\s*${sourcePage}(?!\\d)`, 'iu').test(source ?? '');
  const page = solutionOrigin && sourcePage != null && !said ? ` · lời giải ở trang ${sourcePage}` : '';
  return `${from}${page}${origin === 'mixed' ? ' · có bước AI bổ sung' : ''}`;
}

/** PO-100: lời giải trộn thì trả tên các ý có bước hoặc kết quả AI ([] với bài một ý); không trộn thì null. */
export function mixedAiParts(parts: SolutionPart[] | null | undefined): string[] | null {
  const origins = ({ steps, result }: SolutionPart) => [...steps.map((s) => s.origin), ...(result ? [result.origin] : [])];
  const all = (parts ?? []).flatMap(origins);
  if (!all.includes('ai') || !all.includes('source')) return null;
  return parts!.filter((p) => p.part && origins(p).includes('ai')).map((p) => p.part);
}

/** So "cùng một thứ": bỏ khoảng trắng, dấu chấm cuối và cặp `$…$` bao ngoài. */
const bare = (s: string) =>
  s
    .trim()
    .replace(/\.+$/, '')
    .replace(/^\$+([^$]*)\$+$/, '$1')
    .replace(/\s+|\.+$/g, '');

export interface ShownResult {
  origin: StepOrigin;
  value: string | null;
  text: string | null;
}

/** Dòng "Kết quả" hiện gì: trùng thì một lần (giữ bản có `$`), không còn gì thì không có dòng. */
function shownResult(result: SolutionPart['result']): ShownResult | null {
  if (!result) return null;
  let value = result.value || null;
  let text = result.text || null;
  if (value && text && bare(value) === bare(text)) {
    if (!value.includes('$') && text.includes('$')) value = null;
    else text = null;
  }
  return value || text ? { origin: result.origin, value, text } : null;
}

export interface SolutionGroup extends Pick<SolutionPart, 'part' | 'steps'> {
  result: ShownResult | null;
  /** null = bài một ý: không có tên ý. */
  name: string | null;
  /** Không có bước nào (BR-S1-05): hiện `NOT_SOLVED`. */
  unsolved: boolean;
}

export function solutionGroups(parts: SolutionPart[] | null | undefined): SolutionGroup[] {
  return (parts ?? []).map(({ part, steps, result }) => ({
    part,
    name: part ? `Ý ${part}` : null,
    steps,
    result: shownResult(result),
    unsolved: steps.length === 0,
  }));
}
