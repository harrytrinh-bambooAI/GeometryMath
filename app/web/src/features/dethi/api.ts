import { api } from '../../shared/api/client.ts';
import type { NewQuiz, QuizDetail, QuizSummary, TeacherQuiz } from './types.ts';

/** Đường của API-M1 v1.00. Lưu, nộp, kết quả chưa có ở lát này (chờ B9): đừng gọi. */
const T = '/api/v1/teacher/quizzes';
const S = '/api/v1/student/quizzes';
const one = (id: string) => `${S}/${encodeURIComponent(id)}`;

export const teacherQuizzes = () => api.get<{ items: TeacherQuiz[] }>(T);
export const assignQuiz = (body: NewQuiz) => api.post<TeacherQuiz>(T, body);
export const studentQuizzes = () => api.get<{ serverTime: string; items: QuizSummary[] }>(S);
export const studentQuiz = (id: string) => api.get<QuizDetail>(one(id));
export const startQuiz = (id: string) => api.post<QuizDetail>(`${one(id)}/start`);
