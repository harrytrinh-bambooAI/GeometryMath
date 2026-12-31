/** Luật hiển thị của màn kết quả (E01, E02, D02), thuần để chạy `node --test`. */
import { ApiError } from '../../shared/api/errors.ts';
import type { AnswerResult, QuestionType, ResultMark, StudentResult, StudentRow, StudentState, TeacherResult } from './types.ts';

/** Dấu **và** chữ, không dựa vào màu. */
export const MARKS: Record<ResultMark, { sign: string; label: string; chip: string }> = {
  correct: { sign: '✓', label: 'Đúng', chip: 'chip grn' },
  wrong: { sign: '✗', label: 'Sai', chip: 'chip red' },
  partial: { sign: '◐', label: 'Đúng một phần', chip: 'chip yel' },
  pending: { sign: '?', label: 'Chờ thầy cô', chip: 'chip yel' },
  blank: { sign: '—', label: 'Chưa làm', chip: 'chip' },
};
const STATES: Record<StudentState, string> = {
  not_started: 'Chưa bắt đầu',
  in_progress: 'Đang làm',
  submitted: 'Đã nộp',
  time_up: 'Đã nộp (hết giờ)',
  missed: 'Không làm',
};
export const studentLabel = (s: StudentRow): string => (s.state === 'submitted' && s.late ? 'Đã nộp · nộp muộn' : STATES[s.state]);
export const hasSubmitted = (s: StudentRow): boolean => s.state === 'submitted' || s.state === 'time_up';

const comma = (s: string) => s.replace('.', ',');
export const score = (n: number | undefined): string => (n === undefined ? '—' : comma(n.toFixed(2)));
export const points = (n: number): string => comma(n.toFixed(2).replace(/0$/, ''));

/** MSG-DT-12. */
export const msgProvisional = (waitingCount: number): string => `Điểm tạm tính: còn ${waitingCount} câu chờ thầy cô.`;

export const isReleased = (releaseAt: string | undefined, serverTime: string): boolean =>
  !!releaseAt && Date.parse(serverTime) >= Date.parse(releaseAt);

export const counts = (students: StudentRow[]) => ({
  submitted: students.filter(hasSubmitted).length,
  doing: students.filter((s) => s.state === 'in_progress').length,
  notStarted: students.filter((s) => s.state === 'not_started').length,
  missed: students.filter((s) => s.state === 'missed').length,
});

export const waiting = (students: StudentRow[]): Array<{ student: StudentRow; answer: AnswerResult }> =>
  students.flatMap((student) => student.answers.filter((a) => a.mark === 'pending').map((answer) => ({ student, answer })));

/** Chỉ câu trả lời ngắn sai, chờ, hoặc đã chấm (để đổi lại); ô trống không (D02-FC3). */
export const gradable = (type: QuestionType, a: AnswerResult | undefined): boolean =>
  type === 'tra-loi-ngan' && !!a && (a.mark === 'wrong' || a.mark === 'pending' || !!a.graded);

const bad = () => new ApiError({ code: 'BAD_RESPONSE', status: 200 });
const knownMark = (m: ResultMark) => Object.hasOwn(MARKS, m);

/** Máy chủ trả lệch hình dạng đề nghị: hiện lỗi, không dựng màn từ dữ liệu đoán. */
export function checkTeacherResult(r: TeacherResult): TeacherResult {
  const ok =
    Array.isArray(r.questions) &&
    Array.isArray(r.students) &&
    r.students.every((s) => Object.hasOwn(STATES, s.state) && Array.isArray(s.answers) && s.answers.every((a) => knownMark(a.mark)));
  if (!ok) throw bad();
  return r;
}
export function checkStudentResult(r: StudentResult): StudentResult {
  if (!Array.isArray(r.questions) || !r.questions.every((q) => knownMark(q.mark))) throw bad();
  return r;
}
