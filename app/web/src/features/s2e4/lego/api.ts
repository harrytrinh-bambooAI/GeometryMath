/**
 * Máy khách thật của màn "Soạn đề" (/api/v1/teacher/lego). Ảnh đi qua API `problem-drafts` sẵn có của màn Thêm đề.
 * Lỗi ném `ApiError` (401 / 403 / 404 / 409 / 413 / 422 / 429 / 503 / mất mạng) để màn dựng trạng thái lỗi.
 * `save` và `check` theo hợp đồng BE-5 (artifacts/GEO/work/lego/ux/FE-BE-CONTRACT.md).
 */
import { api } from '../../../shared/api/client.ts';
import { ApiError } from '../../../shared/api/errors.ts';
import { confirmText, createDraft, fetchDraft, updateDraft, uploadImage, type DraftView } from '../../s2e3/api.ts';
import { checkBody, statementCells } from './logic.ts';
import type { CheckResult, ImageRead, Item, LegoClient, Session } from './types.ts';

const BASE = '/api/v1/teacher/lego';
const session = (id: string, verb = '') => `${BASE}/sessions/${encodeURIComponent(id)}${verb}`;
const item = (code: string, verb = '') => `${BASE}/items/${encodeURIComponent(code)}${verb}`;
const act = (id: string, verb: string, body: unknown = {}) => api.post<Session>(session(id, `/${verb}`), body);

function imageRead(view: DraftView): ImageRead {
  if (view.cells.length === 0) {
    throw new ApiError({ code: 'VALIDATION_FAILED', status: 422, message: view.notice ?? 'Máy không đọc được chữ trong ảnh, hãy gõ lại đề.' });
  }
  return { draftId: view.id, cells: view.cells, notice: view.notice, maxChars: view.maxChars };
}

export const legoClient: LegoClient = {
  open: () => api.post<Session>(`${BASE}/sessions`, {}),
  view: (id) => api.get<Session>(session(id)),
  send: (id, text) => act(id, 'messages', { text }),
  setLayers: (id, body) => api.put<Session>(session(id, '/layers'), body),
  item: (code) => api.get<Item>(item(code)),
  solveItem: (code) => api.post<Item>(item(code, '/solve'), {}),
  solveDraft: (id) => act(id, 'solve'),
  use: (id, itemCode) => act(id, 'use', { itemCode }),
  create: (id) => act(id, 'create'),
  accept: (id, after) => act(id, 'accept', after === undefined ? {} : { after }),
  reject: (id) => act(id, 'reject'),
  undo: (id) => act(id, 'undo'),
  discard: (id) => act(id, 'discard'),
  save: (id, body) => act(id, 'save', body),
  check: (ref, verdict) => api.post<CheckResult>(`${BASE}/solutions/check`, checkBody(ref, verdict)),
  readImage: async (image) => {
    const draft = await createDraft('image');
    return imageRead(await uploadImage(draft.id, image));
  },
  updateCells: async (draftId, cells) => imageRead(await updateDraft(draftId, { cells })),
  updateStatement: async (draftId, statement) => {
    const { cells } = await fetchDraft(draftId);
    return imageRead(await updateDraft(draftId, { cells: statementCells(cells.length, statement) }));
  },
  openFromImage: async (draftId) => {
    await confirmText(draftId);
    return api.post<Session>(`${BASE}/sessions`, { draftId });
  },
};
