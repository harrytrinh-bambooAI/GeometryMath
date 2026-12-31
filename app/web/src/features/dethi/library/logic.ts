/**
 * Đề thư viện, phần thuần (chạy `node --test`): giỏ "Đề đang lập", kiểm trước khi gửi (A02-FC5, FC6; PO-98, PO-103,
 * PO-139, PO-140), chữ lỗi theo mã MSG-DT của M1-STORY.
 */
import { ApiError } from '../../../shared/api/errors.ts';
import { vn } from '../../s5e2/format.ts';

export const LIB_TYPES = ['tn4', 'dung-sai', 'tra-loi-ngan'] as const;
export type LibType = (typeof LIB_TYPES)[number];
export const LIB_LABEL: Record<LibType, string> = { tn4: 'Một đáp án', 'dung-sai': 'Đúng / sai', 'tra-loi-ngan': 'Trả lời ngắn' };
export const MAX_QUESTIONS = 50;

export const MSG = {
  total: 'Tổng điểm phải bằng 10.',
  aiCheck: 'Đáp án này do AI giải, tài liệu gốc không ghi. Thầy cô kiểm trước khi duyệt đề.',
  unchecked: (n: number) => `Còn ${n} câu đáp án do AI chưa kiểm. Đánh dấu "Tôi đã kiểm đáp án" rồi duyệt.`,
  oneSource: 'Mỗi đề lấy câu từ một kho. Bỏ hết câu đang có rồi mới đổi nguồn.',
  essay: (which: string) => `Bản này chỉ giao được câu một đáp án, đúng / sai, trả lời ngắn. Đề có câu tự luận: ${which}.`,
  figure: (which: string) => `Bản này chưa phát được hình. Đề có câu cần hình: ${which}.`,
  empty: 'Đề không có câu nào.',
  off: 'Tính năng chưa bật',
  noName: 'Nhập tên đề.',
  // MSG-DT-51: "Bỏ câu" ở màn duyệt bị lệch `version` (PO-148); máy chủ vẫn trả chữ MSG-DT-48
  removeStale:
    'Đề này vừa được sửa ở nơi khác nên chưa bỏ được câu. Thầy cô xem lại đề (tải lại trang nếu chưa thấy bản mới) rồi bỏ câu nếu vẫn cần.',
  // MSG-DT-48…50: giỏ trên máy lệch bản máy chủ (PO-141)
  trayConflict: 'Đề này đã được sửa ở nơi khác sau khi giỏ được giữ trên máy. Thầy cô chọn bản muốn dùng.',
  trayCounts: (local: number, server: number) => `Giỏ trên máy: ${local} câu · Bản trên máy chủ: ${server} câu`,
  useServer: 'Dùng bản trên máy chủ',
  keepLocal: 'Giữ giỏ trên máy',
  noMatch: 'Không có câu nào khớp bộ lọc.',
  badPoint: 'Nhập điểm mỗi câu lớn hơn 0, tối đa 10, nhiều nhất 2 chữ số thập phân.',
  longName: 'Tên đề tối đa 120 ký tự.',
  minutes: 'Nhập số phút từ 1 đến 300.',
};

export interface Picked {
  code: string;
  type: LibType;
  stem: string;
  aiAnswer: boolean;
}
/** Ô nhập giữ nguyên chữ thầy gõ; đổi sang số lúc gửi. */
export interface Tray {
  name: string;
  minutes: string;
  need: Record<LibType, string>;
  points: Record<LibType, string>;
  picks: Picked[];
  /** Khi sửa đề: `version` của đề trên máy chủ mà giỏ này sửa từ đó (PO-141). */
  version?: number;
}
export interface NewSet {
  name: string;
  minutes: number;
  points: Partial<Record<LibType, number>>;
  questions: string[];
  /** chỉ khi lưu đề đã có (T3) */
  version?: number;
}
export interface Problems {
  general: string[];
  name?: string;
  minutes?: string;
  points: Partial<Record<LibType, string>>;
  codes: Record<string, string>;
}

export const emptyTray = (): Tray => ({
  name: '',
  minutes: '45',
  need: { tn4: '', 'dung-sai': '', 'tra-loi-ngan': '' },
  points: { tn4: '0,25', 'dung-sai': '1', 'tra-loi-ngan': '0,5' },
  picks: [],
});

export const addPick = (t: Tray, p: Picked): Tray =>
  t.picks.some((x) => x.code === p.code)
    ? t
    : { ...t, picks: [...t.picks, { code: p.code, type: p.type, stem: p.stem, aiAnswer: p.aiAnswer }] };
export const removePick = (t: Tray, code: string): Tray => ({ ...t, picks: t.picks.filter((x) => x.code !== code) });
export const countOf = (t: Tray, type: LibType) => t.picks.filter((p) => p.type === type).length;
export const aiCount = (t: Tray) => t.picks.filter((p) => p.aiAnswer).length;

/** "" = thầy không đặt số cần: không kiểm lệch. */
export function rowStatus(need: string, chosen: number): string {
  if (chosen === 0 && (need.trim() === '' || Number(need) === 0)) return 'Không dùng';
  if (need.trim() === '') return '';
  const d = Number(need) - chosen;
  return d > 0 ? `Thiếu ${d}` : d < 0 ? `Thừa ${-d}` : 'Đủ';
}

export function parsePoint(s: string): number | null {
  const text = s.trim();
  if (!/^\d+([.,]\d+)?$/.test(text)) return null;
  const v = Number(text.replace(',', '.'));
  return v > 0 && v <= 10 && Math.round(v * 100) / 100 === v ? v : null;
}

export const totalPoints = (t: Tray) =>
  Math.round(t.picks.reduce((s, p) => s + (parsePoint(t.points[p.type]) ?? 0), 0) * 100) / 100;

const noProblems = (): Problems => ({ general: [], points: {}, codes: {} });
export const hasProblems = (p: Problems) =>
  p.general.length > 0 || !!p.name || !!p.minutes || Object.keys(p.points).length > 0 || Object.keys(p.codes).length > 0;

export function validateTray(t: Tray): Problems {
  const p = noProblems();
  if (t.picks.length === 0) p.general.push(MSG.empty);
  else
    for (const type of LIB_TYPES) {
      if (t.need[type].trim() === '') continue;
      const d = Number(t.need[type]) - countOf(t, type);
      if (d > 0) p.general.push(`Ô "${LIB_LABEL[type]}" thiếu ${d} câu. Thầy cô giảm số câu hoặc đổi bộ lọc.`);
      if (d < 0) p.general.push(`Loại "${LIB_LABEL[type]}" thừa ${-d} câu. Thầy cô bỏ bớt hoặc tăng số câu cần.`);
    }
  if (t.picks.length > MAX_QUESTIONS) p.general.push(`Đề tối đa 50 câu. Thầy cô bỏ bớt ${t.picks.length - MAX_QUESTIONS} câu.`);
  const length = titleLength(t.name);
  if (!length) p.name = MSG.noName;
  else if (length > 120) p.name = MSG.longName;
  const minutes = t.minutes.trim();
  if (!/^\d+$/.test(minutes) || Number(minutes) < 1 || Number(minutes) > 300) p.minutes = MSG.minutes;
  for (const type of LIB_TYPES) if (countOf(t, type) && parsePoint(t.points[type]) === null) p.points[type] = MSG.badPoint;
  return p;
}

/** Tên đề và tên bài (PO-146): NFC, cắt khoảng trắng Unicode hai đầu, đếm code point. */
const normTitle = (s: string) => s.normalize('NFC').trim();
export const titleLength = (s: string) => [...normTitle(s)].length;

/** Chỉ gọi khi `validateTray` không báo gì. "Số câu cần" không gửi (PO-98). */
export function toBody(t: Tray): NewSet {
  const points: NewSet['points'] = {};
  for (const type of LIB_TYPES) {
    const v = parsePoint(t.points[type]);
    if (countOf(t, type) && v !== null) points[type] = v;
  }
  const body: NewSet = { name: normTitle(t.name), minutes: Number(t.minutes), points, questions: t.picks.map((p) => p.code) };
  return t.version === undefined ? body : { ...body, version: t.version };
}

interface SavedSet {
  name: string;
  version?: number;
  params?: { minutes?: number; points?: Partial<Record<LibType, number>> };
  variants?: Array<{ cau: Array<{ id_cau: string; loai_cau: string; de_bai: string; dap_an_ai?: boolean }> }>;
}
/** Mở lại đề nháp để sửa: "Số câu cần" = số đang có (DQ-4). */
export function trayFromSet(s: SavedSet): Tray {
  const base = emptyTray();
  const picks = (s.variants?.[0]?.cau ?? []).map((c) => ({ code: c.id_cau, type: c.loai_cau as LibType, stem: c.de_bai, aiAnswer: !!c.dap_an_ai }));
  const t: Tray = { ...base, name: s.name, minutes: String(s.params?.minutes ?? base.minutes), picks };
  for (const type of LIB_TYPES) {
    t.need[type] = String(countOf(t, type));
    const v = s.params?.points?.[type];
    if (v !== undefined) t.points[type] = vn(v);
  }
  if (s.version !== undefined) t.version = s.version;
  return t;
}

const content = (t: Tray) =>
  JSON.stringify([
    normTitle(t.name),
    Number(t.minutes),
    LIB_TYPES.map((type) => (countOf(t, type) ? parsePoint(t.points[type]) : null)),
    t.picks.map((p) => p.code).sort(),
  ]);

/** Giỏ trùng đề trên máy chủ: tên, số phút, điểm, câu (không kể thứ tự). */
export const sameContent = (t: Tray, set: SavedSet) => content(t) === content(trayFromSet(set));

export type Opened = { conflict: false; tray: Tray } | { conflict: true; local: Tray; tray: Tray };
/**
 * Mở đề để sửa khi máy có thể còn giỏ cũ (PO-141, PO-143): cùng `version` thì giữ giỏ; khác (hoặc giỏ cũ chưa ghi số)
 * mà nội dung trùng thì giữ giỏ với số mới; khác nội dung thì trả cả hai cho thầy cô chọn (`tray` = bản máy chủ).
 */
export function openSetTray(saved: Tray | null, set: SavedSet): Opened {
  const server = trayFromSet(set);
  if (!saved) return { conflict: false, tray: server };
  if (saved.version !== undefined && saved.version === server.version) return { conflict: false, tray: saved };
  if (sameContent(saved, set)) return { conflict: false, tray: { ...saved, version: server.version } };
  return { conflict: true, local: saved, tray: server };
}

/** T3 bị từ chối vì đề đã được lưu ở nơi khác (MSG-DT-48). */
export const isStale = (e: unknown): boolean =>
  e instanceof ApiError && e.status === 409 && e.details.some((d) => d.field === 'version' && d.message === 'STALE');

/** Hỏi kho lỗi: 404 = máy chủ chưa có / chưa bật; lỗi khác = chưa tải được, cho thử lại. */
export const libDown = (e: unknown): 'off' | 'error' => (e instanceof ApiError && e.status === 404 ? 'off' : 'error');

/** Lỗi 400 của máy chủ (API-M1 mục T2): tên ô, hoặc mã câu. Lỗi khác hiện bằng ErrorNotice. */
export function serverProblems(e: unknown): Problems {
  const p = noProblems();
  if (!(e instanceof ApiError) || e.status !== 400) return p;
  for (const d of e.details) {
    const type = LIB_TYPES.find((x) => d.field === `points.${x}`);
    if (type) p.points[type] = d.message;
    else if (d.field === 'name') p.name = d.message;
    else if (d.field === 'minutes') p.minutes = d.message;
    else if (d.field === 'questions') p.general.push(d.message);
    else p.codes[d.field] = d.message;
  }
  return p;
}

/** 409 khi duyệt đề thư viện (mục T7): ghép câu theo mã lý do; rỗng = lỗi khác. */
export function approveMessages(e: unknown, unchecked: number): string[] {
  if (!(e instanceof ApiError)) return [];
  return e.details.flatMap((d) =>
    d.message === 'TOTAL_NOT_10' ? [MSG.total] : d.message === 'AI_UNCHECKED' ? [MSG.unchecked(unchecked)] : [],
  );
}

export const vnCount = (n: number) => String(n).replace(/\B(?=(\d{3})+$)/g, '.');

/** Trùng tiền tố với `shared/auth/session.ts` (đăng xuất xoá mọi giỏ). */
export const TRAY_PREFIX = 'geo.dt.tray:';
export const trayKey = (userId: string, setId?: string | null) => `${TRAY_PREFIX}${encodeURIComponent(userId)}:${setId ?? 'new'}`;

type Store = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;
export function loadTray(s: Store | undefined, key: string): Tray | null {
  try {
    const v = JSON.parse(s?.getItem(key) ?? 'null') as Tray | null;
    return v && Array.isArray(v.picks) && v.need && v.points ? v : null;
  } catch {
    return null;
  }
}
export function saveTray(s: Store | undefined, key: string, t: Tray | null): void {
  try {
    if (t) s?.setItem(key, JSON.stringify(t));
    else s?.removeItem(key);
  } catch {
    /* máy không cho ghi: giỏ chỉ sống trong trang */
  }
}
