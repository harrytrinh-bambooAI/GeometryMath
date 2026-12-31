/**
 * Đề thư viện theo `artifacts/GEO/work/dethi/API-M1.md` v1.05 mục 3f. Máy chủ CHƯA CÓ MÃ: màn chạy trên dữ liệu giả
 * (e2e). INT chỉ sửa tệp này nếu máy chủ trả khác hình dạng hợp đồng. Đọc đề và duyệt dùng `examApi.get` / `approve`.
 */
import { api } from '../../../shared/api/client.ts';
import type { ExamSetDto } from '../../s5e2/examApi.ts';
import type { LibType, NewSet } from './logic.ts';

export interface Topic {
  code: string;
  name: string;
}
/** Phần tử liệt kê: không có đáp án, không có lời giải (A01-SC5). */
export interface LibItem {
  code: string;
  type: LibType;
  topic?: Topic;
  sourceLabel: string;
  stem: string;
  options?: Array<{ key: string; text: string }>;
  statements?: Array<{ key: string; text: string }>;
  aiAnswer: boolean;
  aiSolution: boolean;
}
export interface LibPage {
  loaded: boolean;
  total: number;
  usable: { total: number } & Record<LibType, number>;
  rejected: { figure: number; mismatch: number; structure: number; noAnswer: number };
  topics: Topic[];
  items: LibItem[];
  nextCursor?: string;
}
export interface LibQuery {
  type?: string;
  topic?: string;
  q?: string;
  cursor?: string;
  limit?: number;
}

const L = '/api/exam/library';
const set = (id: string) => `${L}/sets/${encodeURIComponent(id)}`;
const check = (id: string, code: string) => `${set(id)}/questions/${encodeURIComponent(code)}/check`;

export const libraryApi = {
  list: ({ type, topic, q, cursor, limit }: LibQuery) =>
    api.get<LibPage>(`${L}/questions`, { query: { type: type || undefined, topic: topic || undefined, q: q || undefined, cursor, limit } }),
  create: (body: NewSet) => api.post<ExamSetDto>(`${L}/sets`, body),
  save: (id: string, body: NewSet) => api.put<ExamSetDto>(set(id), body),
  check: (id: string, code: string) => api.put<ExamSetDto>(check(id, code)),
  uncheck: (id: string, code: string) => api.delete<ExamSetDto>(check(id, code)),
};
