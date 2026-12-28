/** SOL-S1: lời giải chia bước có nhãn nguồn (PO-86, PO-88; FE-BE-CONTRACT §10). Phần dựng dữ liệu cho khối lời giải. */
import type { Item, SolutionPart, StepOrigin } from './types.ts';

/** Tên của hai icon nguồn: nhãn trợ năng, chú thích và dòng chú giải (PO-112). */
export const ORIGIN_TEXT: Record<StepOrigin, string> = { source: 'Từ tài liệu', ai: 'AI soạn' };

/** PO-111: đề, đáp số và lời giải đều do AI soạn (máy chủ quyết bằng `aiComposed`). */
export const AI_FULL = 'AI soạn 100%';

const WITH_AI = ' · có bước AI bổ sung';

export const NOT_SOLVED = 'Tài liệu không giải ý này';

type Head = Partial<Pick<Item, 'code'>> & Pick<Item, 'solutionOrigin' | 'solutionSource' | 'source' | 'sourcePage' | 'aiComposed'>;

/**
 * Đầu khối (BR-S1-02, BR-S1-06). Chuỗi cũ (`solutionOrigin` null) theo nhãn hiện có và không có trang;
 * 'nguoi-dung' chỉ đến từ lời giải AI đã đủ lượt kiểm.
 */
export function solutionHead({ code, solutionOrigin, solutionSource, source, sourcePage, aiComposed }: Head): string | null {
  if (aiComposed) return AI_FULL;
  // CR-S4-28: bản lưu của thầy cô (`gv-…`) không có tài liệu gốc để nêu tên, trang: ghi như bản nháp
  if (code?.startsWith('gv-')) return draftHead(solutionSource, false, solutionOrigin ?? (solutionSource === 'nguon' ? 'source' : null));
  const origin = solutionOrigin ?? (solutionSource === 'nguon' ? 'source' : solutionSource && 'ai');
  if (!origin) return null;
  if (origin === 'ai') return ORIGIN_TEXT.ai;
  const from = source ? `${ORIGIN_TEXT.source}: ${source}` : ORIGIN_TEXT.source;
  // PO-99: nhãn đã ghi đúng trang của lời giải thì không ghi lại.
  const said = sourcePage != null && new RegExp(`trang\\s*${sourcePage}(?!\\d)`, 'iu').test(source ?? '');
  const page = solutionOrigin && sourcePage != null && !said ? ` · lời giải ở trang ${sourcePage}` : '';
  return `${from}${page}${origin === 'mixed' ? WITH_AI : ''}`;
}

/** Đầu khối của bản nháp (không có `item`): 'nguoi-dung' chỉ đến từ lời giải AI đã đủ lượt kiểm (PO-111, AC-S4-32). */
export const draftHead = (source: Item['solutionSource'], aiComposed?: boolean, origin?: Item['solutionOrigin']): string | null => {
  if (aiComposed) return AI_FULL;
  // PO-118 điểm 11: chữ theo nguồn các bước; bản nháp không ghi tên tài liệu và trang
  if (origin === 'source') return ORIGIN_TEXT.source;
  if (origin === 'mixed') return `${ORIGIN_TEXT.source}${WITH_AI}`;
  return origin === 'ai' || (source && source !== 'nguon') ? ORIGIN_TEXT.ai : null;
};

/** PO-100: lời giải trộn thì trả tên các ý có bước hoặc kết quả AI ([] với bài một ý); không trộn thì null. */
export function mixedAiParts(parts: SolutionPart[] | null | undefined): string[] | null {
  const origins = ({ steps, result }: SolutionPart) => [...steps.map((s) => s.origin), ...(result ? [result.origin] : [])];
  const all = (parts ?? []).flatMap(origins);
  if (!all.includes('ai') || !all.includes('source')) return null;
  return parts!.filter((p) => p.part && origins(p).includes('ai')).map((p) => p.part);
}

/** BR-S2-03: ba cờ chặn đáp số, hiện lý do thay cho đáp số. */
const BLOCKED: Record<string, string> = {
  'de-thieu-du-kien': 'Đề thiếu dữ kiện, chưa ra được đáp số',
  'can-hinh': 'Đề cần hình vẽ, chưa ra được đáp số',
  'khong-giai-duoc': 'Chưa giải được bài này',
};

/**
 * Ô đáp án phía trên khối lời giải của bài kho; null = đề không có đáp án. PO-108: bài cờ chặn thì đáp án đó chưa có
 * lời giải nào xác nhận, không được đọc như đáp số đã giải ra.
 */
export function answerBox(answer: string | null, flag: string | null | undefined, printed: string | null | undefined, checked: boolean) {
  if (!answer) return null;
  if (BLOCKED[flag ?? '']) return { label: `${printed ? 'Đáp án tính lại' : 'Đáp án in của đề'} (chưa có lời giải xác nhận):`, checked: false };
  return { label: checked ? 'Đáp số:' : 'Đáp số (máy chưa kiểm):', checked };
}

/** BR-S2-04: cờ khác thêm một dòng cảnh báo, không đổi trạng thái so khớp. */
const WARNINGS: Record<string, string> = {
  'nghi-dap-an-nguon-sai': 'Nghi đáp án của đề sai',
  'nhieu-dap-an': 'Đề có thể có nhiều đáp án',
  'de-mau-thuan': 'Đề tự mâu thuẫn',
  'phu-thuoc-lam-tron': 'Đáp án tuỳ cách làm tròn',
};

export function warningLines(codes: string[] | null | undefined, printed?: string | null): string[] {
  const list = codes ?? [];
  if (!printed) return list.flatMap((c) => WARNINGS[c] ?? []);
  // PO-107: đáp án đang hiện không còn là đáp án bị nghi, nên dòng đáp án in thay dòng nghi
  const line = `Đáp án in trong tài liệu: ${printed.replace(/\.\s*$/, '')}. Đang dùng đáp án tính lại — thầy cô kiểm lại.`;
  return [line, ...list.filter((c) => c !== 'nghi-dap-an-nguon-sai').flatMap((c) => WARNINGS[c] ?? [])];
}

/**
 * PO-125 điểm 1: các dòng cờ của bài gốc trên bản nháp và màn sau chốt, cùng chữ với bài kho. `blocked`: có cờ chặn
 * (nhận ở `flag` như bài kho, hoặc trong `warnings`).
 */
export function draftFlags({ flag, warnings, answerPrinted }: { flag?: string | null; warnings?: string[] | null; answerPrinted?: string | null }) {
  const codes = [...new Set([flag ?? '', ...(warnings ?? [])])];
  const reasons = codes.flatMap((c) => BLOCKED[c] ?? []);
  return { lines: [...reasons, ...warningLines(codes, answerPrinted)], blocked: reasons.length > 0 };
}

/** Chuỗi cũ và AI sinh lúc bấm không có kết quả tách riêng (BR-S2-05). */
export const NOT_COMPARED = 'Chưa so bằng máy';

export interface MatchLine {
  /** `plain` trung tính (không phải "đã kiểm"), `warn` cần thầy cô xem, `blocked` lý do thay cho đáp số. */
  kind: 'plain' | 'warn' | 'blocked';
  text: string;
  /** "Lời giải: … · Đề: …", chỉ khi lệch; "Tính lại:" khi ý đã đổi đáp án (PO-107). */
  pair: { solution: string; answer: string; label: 'Đề' | 'Tính lại' } | null;
}

/** Dòng trạng thái so khớp của một ý (bảng trạng thái SOL-S2, PO-87, PO-102). null = không có gì để nói. */
export function matchLine({ answerMatch, answer, result, aiChangedAnswer, answerRevised }: SolutionPart, flag: string | null | undefined): MatchLine | null {
  const line = (kind: MatchLine['kind'], text: string, pair: MatchLine['pair'] = null) => ({ kind, text, pair });
  const blocked = BLOCKED[flag ?? ''];
  if (blocked) return line('blocked', blocked);
  switch (answerMatch) {
    case 'khop':
      if (aiChangedAnswer) return line('warn', 'AI đã đổi đáp án sau khi xem đáp án của đề — cần thầy cô xem');
      return line('plain', answerRevised ? 'Khớp đáp án tính lại' : 'Khớp đáp án của đề');
    case 'lech': {
      const solution = result?.value || result?.text;
      const text = result?.origin === 'source' ? 'Lời giải và đáp án trong tài liệu không khớp nhau' : 'AI ra khác đáp án của đề — cần thầy cô xem';
      return line('warn', text, solution && answer ? { solution, answer, label: answerRevised ? 'Tính lại' : 'Đề' } : null);
    }
    case 'khong-co-dap-an-nguon':
      return line('plain', 'Đề không có đáp án để so');
    case 'tl-khong-so-may':
    case 'khong-chuan-hoa-duoc':
      return line('plain', NOT_COMPARED);
    default:
      return null;
  }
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
  /** SOL-S2. */
  match: MatchLine | null;
  /** null = bài một ý: không có tên ý. */
  name: string | null;
  /** Không có bước nào (BR-S1-05): hiện `NOT_SOLVED`. */
  unsolved: boolean;
}

export function solutionGroups(parts: SolutionPart[] | null | undefined, flag: string | null = null): SolutionGroup[] {
  return (parts ?? []).map((p) => {
    const match = matchLine(p, flag);
    return {
      part: p.part,
      name: p.part ? `Ý ${p.part}` : null,
      steps: p.steps,
      // BR-S2-03: cờ chặn thì không hiện đáp số, dù máy chủ còn gửi
      result: match?.kind === 'blocked' ? null : shownResult(p.result),
      match,
      unsolved: p.steps.length === 0,
    };
  });
}

/** PO-112: các nguồn đang có icon trong khối (bước và dòng kết quả đang hiện), để chú giải không liệt kê icon thừa. */
export function usedOrigins(groups: SolutionGroup[]): StepOrigin[] {
  const used = new Set(groups.flatMap((g) => [...g.steps.map((s) => s.origin), ...(g.result ? [g.result.origin] : [])]));
  return (['ai', 'source'] as const).filter((o) => used.has(o));
}

/** PO-110: chữ của thẻ lớp; null = chưa xác định (hoặc máy chủ chưa gửi trường) thì không có thẻ, không đoán. */
export function gradeLabel({ grades, gradesLegacy }: Pick<Item, 'grades' | 'gradesLegacy'>): string | null {
  if (!grades?.length) return null;
  return `Lớp ${grades.join(', ')}${gradesLegacy ? ' · chương trình cũ' : ''}`;
}
