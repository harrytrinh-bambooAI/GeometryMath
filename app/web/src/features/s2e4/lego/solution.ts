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
  const page = solutionOrigin && sourcePage != null ? `, trang ${sourcePage}` : '';
  return `${from}${page}${origin === 'mixed' ? ' · có bước AI bổ sung' : ''}`;
}

export interface SolutionGroup extends Pick<SolutionPart, 'part' | 'steps' | 'result'> {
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
    result,
    unsolved: steps.length === 0,
  }));
}
