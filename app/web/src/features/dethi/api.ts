import { api } from '../../shared/api/client.ts';
import { checkStudentResult, checkTeacherResult } from './result.ts';
import type { NewQuiz, QuizDetail, QuizSummary, SavePacket, SaveResult, StudentResult, SubmitResult, TeacherQuiz, TeacherResult } from './types.ts';

/** Đường của API-M1 v1.02; ba đường kết quả ở cuối tệp là đề nghị (F6-CAN-B11.md), B11 chưa làm. */
const T = '/api/v1/teacher/quizzes';
const S = '/api/v1/student/quizzes';
const one = (id: string) => `${S}/${encodeURIComponent(id)}`;

export const teacherQuizzes = () => api.get<{ items: TeacherQuiz[] }>(T);
export const assignQuiz = (body: NewQuiz) => api.post<TeacherQuiz>(T, body);
export const studentQuizzes = () => api.get<{ serverTime: string; items: QuizSummary[] }>(S);
export const studentQuiz = (id: string) => api.get<QuizDetail>(one(id));
export const startQuiz = (id: string) => api.post<QuizDetail>(`${one(id)}/start`);
/** Mạng treo quá 8 giây coi như mất mạng, để lần gửi sau không phải chờ. */
const limit = () => ({ signal: AbortSignal.timeout(8000) });
export const saveAnswers = (id: string, body: SavePacket) => api.put<SaveResult>(`${one(id)}/answers`, body, limit());
export const submitQuiz = (id: string, body: SavePacket) => api.post<SubmitResult>(`${one(id)}/submit`, body, limit());

/* INT (B11): chỉ sửa ở đây nếu máy chủ trả khác hình dạng đề nghị. */
export const teacherResult = (id: string) => api.get<TeacherResult>(`${T}/${encodeURIComponent(id)}/results`).then(checkTeacherResult);
export const gradeAnswer = (id: string, studentId: string, questionId: string, correct: boolean) =>
  api.put<TeacherResult>(`${T}/${encodeURIComponent(id)}/students/${encodeURIComponent(studentId)}/questions/${encodeURIComponent(questionId)}/grade`, { correct }).then(checkTeacherResult);
export const studentResult = (id: string) => api.get<StudentResult>(`${one(id)}/result`).then(checkStudentResult);
