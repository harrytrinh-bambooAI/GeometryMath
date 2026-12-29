/** Hàm thuần của màn "Soạn đề" (chạy được bằng `node --test`). */
import { ApiError } from '../../../shared/api/errors.ts';
import { charCount as imageChars, MAX_IMAGE_CHARS } from '../../s2e3/logic.ts';
import { charCount } from '../logic.ts';
import type { CellView, Draft, Layer, LayerRequest, LegoClient, Session, SolutionSource, Suggestion } from './types.ts';

/** PO-LEGO-05 (máy chủ: LegoSessionService.MAX_CHARS). Màn "Chỉnh nháp" cũ vẫn 1.000. */
export const MAX_CHAT_CHARS = 2000;

export function chatIssue(text: string): { sendable: boolean; message: string | null } {
  const n = charCount(text.trim());
  if (n > MAX_CHAT_CHARS) return { sendable: false, message: `Tin tối đa ${MAX_CHAT_CHARS} ký tự` };
  return { sendable: n > 0, message: null };
}

/** Cả đề đã đọc từ ảnh, nối như máy chủ (bỏ ô rỗng). */
export const imageText = (cells: Pick<CellView, 'text'>[]) =>
  cells
    .map((c) => c.text)
    .filter((t) => t.trim())
    .join(' ');

/** Chữ trong ảnh vượt trần: máy chủ sẽ từ chối "xác nhận chữ" (409), nên màn chặn trước. */
export function imageOverflow(cells: Pick<CellView, 'text'>[], max = MAX_IMAGE_CHARS): string | null {
  const n = imageChars(imageText(cells));
  if (n <= max) return null;
  return `Chữ trong ảnh dài ${n} ký tự, tối đa ${max}. Bấm "Sửa chữ" để bỏ phần thừa hoặc chụp riêng từng câu.`;
}

/** Lời dưới nhãn máy: lý do máy chủ gửi; "Cần xem lại" không có lý do riêng thì câu chung. */
export function machineHint(d: Pick<Draft, 'machine' | 'machineNote'>): string | null {
  if (d.machine === 'ok') return null;
  if (d.machineNote) return d.machineNote;
  return d.machine === 'review' ? 'Máy không tính lại được. Thầy cô xem kỹ lời giải trước khi chốt.' : null;
}

/** PO-128: nhãn "đã kiểm bằng máy" chỉ cho nháp của luồng mới (`gen`). */
export const machineLabel = (d: Pick<Draft, 'machine' | 'gen'>): string =>
  ({ ok: d.gen ? 'Đáp số: đã kiểm bằng máy' : 'Đáp số: đã kiểm chứng', review: 'Cần xem lại', unchecked: 'Máy chưa kiểm' })[d.machine];

/** PO-129 điểm 5: chữ ở ô đáp số của nháp. "Cần thầy cô kiểm" chỉ cho nháp luồng mới "Cần xem lại". */
export const draftAnswerLabel = (d: Pick<Draft, 'machine' | 'gen'>): string => {
  if (d.machine === 'ok') return 'Đáp số:';
  return d.gen && d.machine === 'review' ? 'Đáp số (cần thầy cô kiểm):' : 'Đáp số (máy chưa kiểm):';
};

/** Các hàng dưới nhãn. Nháp luồng mới: hiện cả khi đạt, mỗi dòng máy chủ viết là một hàng; nháp cũ như `machineHint`. */
export function machineLines(d: Pick<Draft, 'machine' | 'machineNote' | 'gen'>): string[] {
  const hint = d.gen ? d.machineNote || machineHint(d) : machineHint(d);
  if (!hint) return [];
  return d.gen ? hint.split('\n').filter((l) => l.trim()) : [hint];
}

/** Máy chủ soạn lại lời giải khi nhận đề xuất nên lượt này lâu hơn hẳn. */
export const ACCEPT_BUSY = 'Đang nhận đề xuất và soạn lại lời giải…';

/** Mở màn: đọc lại phiên có id trên địa chỉ; id hỏng hoặc 404 (mất / của người khác) thì mở mới, `lost` để báo. */
export async function openSession(client: Pick<LegoClient, 'open' | 'view'>, id: string | null) {
  if (id && UUID.test(id)) {
    try {
      return { session: await client.view(id), lost: false };
    } catch (e) {
      if (!(e instanceof ApiError && e.status === 404)) throw e;
    }
  }
  return { session: await client.open(), lost: id !== null };
}

/** 409 vì lượt đã bấm "Dừng" (hoặc đề đang dựng) còn chạy ở máy chủ: cho "Thử lại". */
class PreviousTurnRunning extends ApiError {
  constructor() {
    super({ code: 'CONFLICT', status: 409, message: 'Đang xử lý lượt trước, thử lại sau ít giây.' });
  }
  override get retryable() {
    return true;
  }
}

export const asBusyTurn = (error: unknown, stopped: boolean): unknown =>
  error instanceof ApiError && error.status === 409 && (stopped || error.message.includes('đang dựng'))
    ? new PreviousTurnRunning()
    : error;

/** Máy chủ chỉ chờ dựng 120 giây rồi trả nháp chưa có lời giải: cho đọc lại phiên. */
export const canRecheck = (d: Draft) => !d.solution && !d.proposal;

export type ViewKind = 'start' | 'unrecognized' | 'ask' | 'matched' | 'near' | 'grade-empty';
export type Primary = 'send' | 'retry' | 'option' | 'use' | 'create' | 'solve' | 'accept' | 'finalize' | 'similar' | 'use-existing' | 'image' | 'confirm-image' | 'drop-grade' | 'change-conditions' | 'new';

export const FACET_NAMES: Record<string, string> = { M: 'Miền', H: 'Hình', D: 'Đáy', Q: 'Quan hệ', E: 'Dữ kiện', C: 'Câu hỏi', O: 'Câu hỏi toạ độ', P: 'Mặt', G: 'Lớp' };
export const facetName = (facet: string) => FACET_NAMES[facet] ?? facet;

export function viewKind(s: Session): ViewKind {
  if (s.gradeEmpty) return 'grade-empty';
  if (s.suggestions.length > 0) return s.suggestions.some((x) => x.tier === 1) ? 'matched' : 'near';
  // lượt chỉ nói về lớp (PO-115, PO-116): đã hiểu, hỏi tiếp hình chứ không báo "chưa nhận ra"
  if (s.layers.length === 0 && !s.gradeNotice) return s.messages.length > 0 ? 'unrecognized' : 'start';
  return s.next ? 'ask' : 'near';
}

/** PO-118 điểm 12: câu báo trùng câu hỏi đang hiện trong thẻ câu hỏi thì không bày lần hai ở dòng báo. */
export const noticeLine = (s: Session): string | null =>
  !s.draft && viewKind(s) === 'ask' && s.gradeNotice === s.next?.question ? null : (s.gradeNotice ?? null);

/**
 * PO-118 điểm 12 (BUG-S4-11): câu trả lời = câu báo + câu hỏi của thẻ thì bong bóng chỉ giữ câu báo, câu hỏi để thẻ bày.
 * Câu trả lời chỉ là câu hỏi thì giữ (bong bóng không được rỗng).
 */
export function bubbleText(s: Session, m: Session['messages'][number]): string {
  // NG-13 (PO-125 điểm 6): bong bóng cũ luôn nguyên chữ, lịch sử trao đổi không đổi theo thẻ
  if (m !== [...s.messages].reverse().find((x) => x.role === 'assistant')) return m.text;
  const kind = viewKind(s);
  const asked = !s.draft && (kind === 'ask' || kind === 'unrecognized') ? s.next?.question : undefined;
  if (!asked || !m.text.endsWith(` ${asked}`)) return m.text;
  return m.text.slice(0, -asked.length).trimEnd();
}

/** Thẻ "AI soạn (giả lập)" chỉ ở bản nháp AI soạn trọn (`aiComposed`); bài lấy từ kho hay bản lưu thì không. */
export const mockTag = (aiMock: boolean | undefined, d: { aiComposed?: boolean }) => !!aiMock && !!d.aiComposed;

/** PO-132 điểm 2: mọi nút gọi tạo đề mới chỉ hiện khi máy chủ cho (phiên toạ độ, thẻ nhóm O thì không). */
export const canCreate = (s: Session) => s.actions.includes('tao-moi');

/** PO-132 điểm 2: câu mời ở màn 0 bài không nhắc việc không có nút. */
export const noMatchHint = (s: Session) => (canCreate(s) ? 'Thầy cô đổi điều kiện, hoặc tạo đề mới.' : 'Thầy cô đổi điều kiện.');

/** DQ-LEGO-06, 07: mỗi màn đúng một nút tô đậm. Đang gõ hoặc đang chờ thì là "Gửi". */
export function primaryAction(s: Session, ui: { busy: boolean; failed: boolean; typing: boolean }): Primary {
  if (ui.busy || ui.typing) return 'send';
  if (ui.failed) return 'retry';
  if (s.saved) return canCreate(s) ? 'similar' : 'new'; // "Giao bài" từ màn này chưa có: nút chính là việc làm được tiếp
  if (s.duplicate) return 'use-existing';
  if (s.draft) {
    if (s.draft.proposal) return 'accept';
    return canFinalize(s.draft) ? 'finalize' : 'solve';
  }
  switch (viewKind(s)) {
    case 'grade-empty':
      return s.gradeEmpty?.actions.includes('tao-moi') ? 'create' : 'drop-grade';
    case 'matched':
      return 'use';
    case 'near':
      if (canCreate(s)) return 'create';
      return s.suggestions.length > 0 ? 'use' : 'change-conditions';
    case 'ask':
      return s.next?.options.length ? 'option' : 'send';
    default:
      return 'send';
  }
}

const GRADE_EMPTY_LABELS = { 'bo-loc-lop': 'Bỏ lọc lớp', 'doi-dieu-kien': 'Đổi điều kiện', 'tao-moi': 'Tạo mới với AI' } as const;
export type GradeEmptyAction = keyof typeof GRADE_EMPTY_LABELS;

/** PO-110: nút của trạng thái 0 bài, đúng thứ tự máy chủ gửi. */
export const gradeEmptyButtons = (actions: string[]) =>
  actions.filter((a): a is GradeEmptyAction => Object.hasOwn(GRADE_EMPTY_LABELS, a)).map((action) => ({ action, label: GRADE_EMPTY_LABELS[action] }));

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

export interface SolutionLabel {
  kind: SolutionSource;
  text: string;
  /** "n/3 thầy cô đã kiểm", chỉ với lời giải AI (chưa đủ ngưỡng hoặc bị báo sai). */
  count: string | null;
}

/**
 * §3(g): đúng một nhãn nguồn. Máy chủ quyết định "đã kiểm" (`nguoi-dung`) và `reported`; màn không tự nâng theo bộ đếm.
 * Đã bị báo sai (bởi bất kỳ ai) thì luôn là cảnh báo, không xanh (BUG-LEGO-23).
 */
export function solutionLabel(
  source: SolutionSource | null,
  confirmed: number,
  threshold: number,
  reported = false,
  aiParts: string[] | null = null,
  mixedDraft = false,
): SolutionLabel | null {
  if (source === null) return null;
  const count = `${confirmed}/${threshold} thầy cô đã kiểm`;
  if (reported) return { kind: 'ai', text: 'Có thầy cô báo sai, cần kiểm lại', count };
  if (source === 'nguon') return { kind: 'nguon', text: 'Lời giải theo đề gốc', count: null };
  if (source === 'ai') {
    // PO-100: bài trộn nêu đúng phần AI (`mixedAiParts`).
    const which = aiParts?.length ? ` (ý ${aiParts.join(', ')})` : '';
    const plain = mixedDraft ? 'Có bước AI soạn — thầy cô kiểm lại cả lời giải' : 'Lời giải của AI — cần thầy cô kiểm lại'; // PO-121: bản nháp trộn là chữ liền
    const text = aiParts ? `Có phần AI soạn${which} — thầy cô kiểm lại các bước có biểu tượng AI` : plain;
    return { kind: 'ai', text, count };
  }
  return { kind: 'nguoi-dung', text: `Lời giải đã được ${confirmed} thầy cô kiểm`, count: null };
}

/**
 * "Tôi đã kiểm, đúng": lời giải AI hoặc đang bị báo sai, chưa tự xác nhận, không còn đề xuất chờ (DQ-LEGO-02).
 * Đã báo sai vẫn đổi sang "đúng" được (contract §7, BUG-LEGO-29).
 */
export function canConfirm(
  x: { solution: string | null; solutionSource: SolutionSource | null; reported?: boolean; proposal?: unknown },
  mine: 'dung' | 'sai' | null,
): boolean {
  return mine !== 'dung' && !x.proposal && !!x.solution && (x.solutionSource === 'ai' || !!x.reported);
}

/**
 * "Báo sai": lời giải không phải của đề gốc (AI, kể cả đã đủ số giáo viên kiểm), chưa tự báo, không còn đề xuất chờ.
 * Đã xác nhận "đúng" vẫn đổi ý được.
 */
export function canReport(
  x: { solution: string | null; solutionSource: SolutionSource | null; proposal?: unknown },
  mine: 'dung' | 'sai' | null,
): boolean {
  return mine !== 'sai' && !x.proposal && !!x.solution && x.solutionSource !== null && x.solutionSource !== 'nguon';
}

/**
 * Chỗ bài vừa chốt thật sự nằm. Đề chưa có sổ lời giải thì máy chủ trả `saved.docId` = id nháp
 * (LegoSaveService.remember) và "Kho của tôi" (chỉ liệt kê sổ lời giải) không có bài đó.
 */
export function savedPlace(saved: { docId: string }, draft: { id: string; solution: string | null }) {
  if (saved.docId !== draft.id) return { title: 'Đã lưu vào "Kho của tôi"', to: '/gv/kho-de-cua-toi', link: 'Xem trong Kho của tôi' };
  const title = `Đã lưu vào dạng · đang ở mục Chỉnh nháp${draft.solution ? '' : ', chưa có lời giải'}`;
  return { title, to: '/gv/chinh-nhap', link: 'Xem trong Chỉnh nháp' };
}

/** PO-124 điểm 1: có lời giải và không còn đề xuất đang chờ; không đòi đáp số chung. */
export const canFinalize = (d: Draft) => !!d.solution && !d.proposal;

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Thân POST /solutions/check: mã bài kho không phải UUID; id tài liệu / nháp thì là UUID. */
export const checkBody = (ref: string, verdict: 'dung' | 'sai') =>
  UUID.test(ref) ? { docId: ref, verdict } : { itemCode: ref, verdict };

/**
 * "Sửa chữ" trên nháp ảnh: máy chủ chỉ bỏ cờ "chưa chắc" khi sửa theo ô (PUT {cells}), còn PUT {statement} giữ ô cũ
 * và /confirm-text sẽ từ chối. Nên dồn cả đề vào ô đầu, để rỗng các ô sau.
 */
export const statementCells = (count: number, statement: string) =>
  Array.from({ length: count }, (_, i) => ({ text: i === 0 ? statement : '', state: 'confirmed' }));

/** Đáp số bài kho chỉ tô xanh khi lời giải từ đề gốc hoặc đủ ngưỡng giáo viên kiểm; còn lại là bản chưa kiểm. */
export function answerChecked(x: { solutionSource: SolutionSource | null; confirmed: number; threshold: number; reported?: boolean; code?: string }): boolean {
  if (x.code?.startsWith('gv-')) return false; // PO-124 điểm 2: đáp số của bản lưu có thể do thầy cô tự gõ
  const kind = solutionLabel(x.solutionSource, x.confirmed, x.threshold, x.reported)?.kind;
  return kind === 'nguon' || kind === 'nguoi-dung';
}

/** Lỗi máy chủ (5xx) ở bất kỳ việc nào của màn đều cho "Thử lại" (mất mạng thì ApiError đã cho sẵn). */
class ServerFailed extends ApiError {
  override get retryable() {
    return true;
  }
}

export const asRetryable = (e: unknown): unknown =>
  e instanceof ApiError && e.status >= 500 && !e.retryable ? new ServerFailed(e) : e;

/** Một chỗ xử lý chung: mọi lệnh gọi của máy khách đều ném lỗi đã qua `asRetryable`. */
export function retryingClient<T extends object>(client: T): T {
  return Object.fromEntries(
    Object.entries(client).map(([name, call]: [string, (...args: unknown[]) => Promise<unknown>]) => [
      name,
      (...args: unknown[]) =>
        call(...args).catch((e: unknown) => {
          throw asRetryable(e);
        }),
    ]),
  ) as T;
}

export const FIGURE_NOTE = '(hình vẽ: xem trong tài liệu nguồn)';

/** Dấu giữ chỗ hình của tài liệu gốc: "[hình …]" hoặc "(hình … trong nguồn|tài liệu)", kèm nhãn ý "a)" đứng đầu dòng. */
const FIGURE = /(?:(?<=^|\n)[ \t]*([a-z]\)|\d+\.)[ \t]*)?(?:\[\s*hình[^[\]\n$]{0,40}\]|\(\s*hình[^()\n$]{0,30}trong (?:nguồn|tài liệu)\s*\))/giu;

export type FigureSegment = { text: string } | { note: string };

/** Tách chữ thành đoạn thường và ghi chú hình (`note` = nhãn ý đứng trước, thường rỗng). */
export function splitFigureNotes(text: string): FigureSegment[] {
  const out: FigureSegment[] = [];
  let at = 0;
  for (const m of text.matchAll(FIGURE)) {
    if (m.index > at) out.push({ text: text.slice(at, m.index) });
    out.push({ note: m[1] ?? '' });
    at = m.index + m[0].length;
  }
  if (at < text.length) out.push({ text: text.slice(at) });
  return out;
}

/** Cho chỗ chỉ chứa một dòng chữ (ý hỏi, thẻ đề rút gọn). */
export const plainFigureNotes = (text: string) =>
  splitFigureNotes(text)
    .map((s) => ('text' in s ? s.text : `${s.note ? `${s.note} ` : ''}${FIGURE_NOTE}`))
    .join('');
