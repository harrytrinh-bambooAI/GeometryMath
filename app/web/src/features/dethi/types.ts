/** Đề thi bản 1: kiểu dữ liệu theo `artifacts/GEO/work/dethi/API-M1.md` v1.02. Thêm loại câu / trạng thái thì `tsc` đỏ ở logic.ts. */
export type QuizStatus = 'not_open' | 'open' | 'in_progress' | 'time_up' | 'submitted' | 'missed';

export interface QuizSummary {
  id: string;
  title: string;
  className: string;
  status: QuizStatus;
  openAt: string;
  dueAt: string;
  durationMinutes?: number;
  questionCount?: number;
  releaseAt?: string;
  startedAt?: string;
  deadlineAt?: string;
  submittedAt?: string;
  message?: string;
}

export type StatementKey = 'a' | 'b' | 'c' | 'd';
export type OptionKey = 'A' | 'B' | 'C' | 'D';

interface QuestionBase {
  number: number;
  questionId: string;
  points: number;
  stem: string;
}
export type Question = QuestionBase &
  (
    | { type: 'tn4'; options: Array<{ key: OptionKey; text: string }> }
    | { type: 'dung-sai'; statements: Array<{ key: StatementKey; text: string }> }
    | { type: 'tra-loi-ngan' }
  );
export type QuestionType = Question['type'];

export type TrueFalseValue = Partial<Record<StatementKey, boolean>>;
/** "B" · {"a":true} · "0,5" */
export type AnswerValue = string | TrueFalseValue;
export type Answers = Record<string, AnswerValue>;

export interface QuizDetail {
  serverTime: string;
  quiz: QuizSummary;
  questions?: Question[];
  answers?: Array<{ questionId: string; value: AnswerValue }>;
  /** số lớn nhất máy chủ đã ghi (chỉ khi đang làm) */
  saveSeq?: number;
}

/** Thân của tự lưu và nộp: `value: null` là bỏ chọn. */
export interface SavePacket {
  seq: number;
  answers: Array<{ questionId: string; value: AnswerValue | null }>;
}
export interface SaveResult {
  serverTime: string;
  status: QuizStatus;
  deadlineAt?: string;
  releaseAt?: string;
  saveSeq: number;
}
export interface SubmitResult {
  serverTime: string;
  status: QuizStatus;
  submittedAt?: string;
  releaseAt?: string;
  message?: string;
}

export interface TeacherQuiz {
  id: string;
  title: string;
  classId: string;
  className: string;
  examSetId: string;
  examCode: string;
  openAt: string;
  dueAt: string;
  durationMinutes: number;
  releaseAt: string;
  questionCount: number;
  totalPoints: number;
}

export interface NewQuiz {
  classId: string;
  examSetId: string;
  examCode?: string;
  openAt: string;
  dueAt: string;
  durationMinutes: number;
  confirmSharedPaper?: boolean;
}
