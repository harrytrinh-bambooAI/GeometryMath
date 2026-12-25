import type { APIRequestContext } from '@playwright/test';
import { expect } from '../../support/fixtures.ts';
import { jpeg } from '../s2e3/s2e3.ts';
import { API, bearer, ok } from './s2e4.ts';

/**
 * Tiện ích E2E của màn "Soạn đề" (TECH-LEGO-UX §4.5, TC-LEGO). Giáo viên mượn của 860_s2e4_core.sql, TC 28…40 (chỗ dành
 * cho ca viết thêm): ca API ở tổ chức ORG, ca UI ở ORG_LIB để dạng / bài lưu của hai bên không đè nhau.
 * Kho Lego bị xoá mỗi lần đặt lại dữ liệu nên mỗi tệp ca tự nạp bằng móc /test-hooks/lego/import.
 */
export const EXAMPLE = 'Tạo bài hình chóp S.ABC đáy tam giác cân, SA vuông góc đáy, H, K là trung điểm SB, SC.';
export const EXAMPLE_ASK = 'Góc giữa (AHK) và (ABC).';
export const SQUARE = 'hình chóp đỉnh S, đáy hình vuông, SA vuông góc đáy';

export const BASE = `${API}/api/v1/teacher/lego`;

export interface Session {
  id: string;
  phase: 'tim-de' | 'chinh-de';
  layers: Array<{ facet: string; code: string }>;
  next: { facet: string; options: Array<{ code: string }> } | null;
  suggestions: Array<{ code: string; tier: number; stem: string; solutionSource: string | null }>;
  aiMock: boolean;
  draft: {
    id: string;
    stem: string;
    parts: string[];
    answer: string | null;
    solution: string | null;
    solutionSource: string | null;
    confirmed: number;
    threshold: number;
    machine: 'ok' | 'review' | 'unchecked';
    proposal: { target: string; before: string; after: string } | null;
    undoSteps: number;
  } | null;
  refusal: string | null;
  duplicate: { code: string } | null;
  saved: { docId: string; added: boolean; form: { id: string; name: string; isNew: boolean; status: string }; solutionLabel: string } | null;
}

export async function importCatalog(request: APIRequestContext): Promise<void> {
  const r = await request.post(`${API}/test-hooks/lego/import`);
  expect(r.status(), await r.text()).toBe(200);
}

const post = async (request: APIRequestContext, token: string, url: string, data: unknown) =>
  ok<Session>(await request.post(url, { headers: bearer(token), data }));

export const openSession = (request: APIRequestContext, t: string, draftId?: string) =>
  post(request, t, `${BASE}/sessions`, draftId ? { draftId } : {});
export const say = (request: APIRequestContext, t: string, id: string, text: string) =>
  post(request, t, `${BASE}/sessions/${id}/messages`, { text });
export const act = (request: APIRequestContext, t: string, id: string, verb: string, data: unknown = {}) =>
  post(request, t, `${BASE}/sessions/${id}/${verb}`, data);

export const codes = (s: Session): Record<string, string> => Object.fromEntries(s.layers.map((l) => [l.facet, l.code]));

/** Phiên đã gửi ví dụ chuẩn và bấm "Tạo mới": bản nháp có lời giải AI. */
export async function createdDraft(request: APIRequestContext, t: string): Promise<Session> {
  const s = await openSession(request, t);
  await say(request, t, s.id, EXAMPLE);
  await say(request, t, s.id, EXAMPLE_ASK);
  return act(request, t, s.id, 'create');
}

/**
 * Ảnh mẫu của AI giả lập, thêm đoạn SOF0 (8×8): `jpeg()` của s2e3 không có SOF nên màn "Soạn đề" coi là ảnh hỏng
 * (prepareImage đọc kích thước trước khi gửi).
 */
export function photo(marker: string): Buffer {
  const base = jpeg(marker);
  const sof = Buffer.from([0xff, 0xc0, 0x00, 0x0b, 0x08, 0x00, 0x08, 0x00, 0x08, 0x01, 0x01, 0x11, 0x00]);
  return Buffer.concat([base.subarray(0, 2), sof, base.subarray(2)]);
}
