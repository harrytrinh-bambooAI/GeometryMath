import { api } from '../../shared/api/client.ts';
import type { NewQuiz, QuizDetail, QuizSummary, SavePacket, SaveResult, SubmitResult, TeacherQuiz } from './types.ts';

/** Đường của API-M1 v1.02. Kết quả, công bố chưa có ở lát này: đừng gọi. */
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
