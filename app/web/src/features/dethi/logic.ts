/** Luật hiển thị của màn đề thi (thuần để chạy `node --test`). */
import { formatVnDate, formatVnTime } from '../../shared/time/vnTime.ts';
import type { Answers, AnswerValue, Question, QuizStatus, QuizSummary } from './types.ts';

/** Nhãn, nút và thứ tự trong danh sách. Thiếu một trạng thái thì `tsc` đỏ. */
export const STATUS: Record<QuizStatus, { label: string; chip: string; action: string; order: number }> = {
  in_progress: { label: 'Đang làm', chip: 'chip dt-chip-pri', action: 'Làm tiếp', order: 0 },
  open: { label: 'Chưa làm', chip: 'chip', action: 'Mở bài', order: 1 },
  not_open: { label: 'Chưa mở', chip: 'chip', action: 'Xem', order: 2 },
  time_up: { label: 'Hết giờ', chip: 'chip yel', action: 'Xem', order: 3 },
  submitted: { label: 'Đã nộp', chip: 'chip grn', action: 'Xem', order: 3 },
  missed: { label: 'Không làm', chip: 'chip yel', action: 'Xem', order: 4 },
};

/** Trong cùng nhóm: bài còn làm được thì hạn gần trước, bài đã qua thì mới trước. */
export function listSorted(items: QuizSummary[]): QuizSummary[] {
  return [...items].sort((a, b) => {
    const group = STATUS[a.status].order - STATUS[b.status].order;
    if (group) return group;
    const byDue = Date.parse(a.dueAt) - Date.parse(b.dueAt);
    return STATUS[a.status].order >= 3 ? -byDue : byDue;
  });
}

export type Mark = 'done' | 'partial' | 'todo';
export const MARK_LABEL: Record<Mark, string> = { done: 'đã làm', partial: 'chưa đủ ý', todo: 'chưa làm' };

/** Câu đã làm chưa. Đúng–Sai thiếu ý: "chưa đủ ý", vẫn tính chưa làm (B02-SC2). Thêm loại câu thì `tsc` đỏ. */
export function mark(q: Question, value: AnswerValue | undefined): Mark {
  switch (q.type) {
    case 'tn4':
      return value ? 'done' : 'todo';
    case 'tra-loi-ngan':
      return typeof value === 'string' && value.trim() ? 'done' : 'todo';
    case 'dung-sai': {
      const chosen = typeof value === 'object' ? q.statements.filter((s) => value[s.key] !== undefined).length : 0;
      if (chosen === 0) return 'todo';
      return chosen === q.statements.length ? 'done' : 'partial';
    }
    default: {
      const unknown: never = q;
      return unknown;
    }
  }
}

export const unfinished = (questions: Question[], answers: Answers): number =>
  questions.filter((q) => mark(q, answers[q.questionId]) !== 'done').length;

/** Giây còn lại theo giờ máy chủ + thời gian đã trôi (`performance.now()`), không theo giờ máy em (B03-FC2). */
export const secondsLeft = (deadlineAt: string, serverTime: string, elapsedMs: number): number =>
  Math.max(0, Math.ceil((Date.parse(deadlineAt) - Date.parse(serverTime) - elapsedMs) / 1000));

const two = (n: number) => String(n).padStart(2, '0');
/** Trên 5 phút chỉ ghi số phút; từ 5 phút ghi mm:ss. */
export const clockText = (seconds: number): string =>
  seconds > 300 ? `Còn ${Math.ceil(seconds / 60)} phút` : `${two(Math.floor(seconds / 60))}:${two(seconds % 60)}`;

export const vnStamp = (iso: string): string => `${formatVnTime(iso)}, ${formatVnDate(iso)}`;
/** MSG-DT-06. */
export const MSG_OFFLINE = 'Đang mất mạng. Bài làm được giữ trên máy này và sẽ gửi lại.';
/** MSG-DT-04. */
export const msgOpensAt = (openAt: string): string => `Bài mở lúc ${vnStamp(openAt)}.`;

export function shortDeadlineNote(dueAt: string, serverTime: string, durationMinutes: number): string | null {
  const minutes = Math.floor((Date.parse(dueAt) - Date.parse(serverTime)) / 60_000);
  if (minutes >= durationMinutes) return null;
  return `Hạn nộp là ${formatVnTime(dueAt)} nên em chỉ còn khoảng ${Math.max(0, minutes)} phút.`;
}

export interface AssignInput {
  open: string;
  due: string;
  minutes: string;
}
/** Giá trị ô `datetime-local` luôn hiểu là giờ Việt Nam. */
export const vnLocalToIso = (local: string): string => `${local}:00+07:00`;
/** Giờ công bố mặc định và sớm nhất: hạn nộp + 120 giây (BR-P1). */
export const releaseAt = (due: string): string => new Date(Date.parse(vnLocalToIso(due)) + 120_000).toISOString();

/** Lỗi tại ô; ô trống không báo (nút "Giao bài" khoá). */
export function assignProblems({ open, due, minutes }: AssignInput, now: number): Partial<AssignInput> {
  const out: Partial<AssignInput> = {};
  if (open && due && Date.parse(vnLocalToIso(open)) >= Date.parse(vnLocalToIso(due))) out.open = 'Giờ mở phải trước hạn nộp.';
  if (due && Date.parse(vnLocalToIso(due)) <= now) out.due = 'Hạn nộp phải sau bây giờ.';
  const m = Number(minutes);
  if (minutes && !(Number.isInteger(m) && m >= 1 && m <= 300)) out.minutes = 'Nhập số phút từ 1 đến 300.';
  return out;
}
