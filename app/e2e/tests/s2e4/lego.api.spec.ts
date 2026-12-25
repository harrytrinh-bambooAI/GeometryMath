import { expect, test } from '../../support/fixtures.ts';
import { API, bearer, draftsUrl, ok, teacher, tokenFor } from './s2e4.ts';
import { BASE, EXAMPLE, EXAMPLE_ASK, SQUARE, act, codes, createdDraft, importCatalog, openSession, photo, say, type Session } from './lego.ts';

/** S2-E4 "Soạn đề" qua API: 6 ca nghiệm thu TECH-LEGO-UX §4.5. Ca lưu / kiểm lời giải theo FE-BE-CONTRACT.md (BE-5). */

test.beforeEach(async ({ request }) => {
  await importCatalog(request);
});

test('@TC-LEGO-001 @TC-LEGO-002 gõ điều kiện, trả lời câu hỏi kế thì ra bài', async ({ request }, info) => {
  const t = await tokenFor(request, teacher(28, info));
  let s = await say(request, t, (await openSession(request, t)).id, SQUARE);
  expect(codes(s).D).toBe('D.TUG.VUONG');
  expect(s.next).not.toBeNull();
  for (let turn = 0; turn < 3 && s.suggestions.length === 0 && s.next; turn++) {
    const layers = { ...codes(s), [s.next.facet]: s.next.options[0]!.code };
    s = await ok<Session>(await request.put(`${BASE}/sessions/${s.id}/layers`, { headers: bearer(t), data: { layers } }));
  }
  expect(s.suggestions.length).toBeGreaterThan(0);
  const item = await ok<{ stem: string }>(await request.get(`${BASE}/items/${s.suggestions[0]!.code}`, { headers: bearer(t) }));
  expect(item.stem).toBeTruthy();
});

test('@TC-LEGO-015 ví dụ chuẩn: không có bài khớp đủ, có bài khác đáy', async ({ request }, info) => {
  const t = await tokenFor(request, teacher(29, info));
  const s = await say(request, t, (await openSession(request, t)).id, `${EXAMPLE} ${EXAMPLE_ASK}`);
  expect(s.suggestions.length).toBeGreaterThan(0);
  expect(s.suggestions.every((x) => x.tier === 2)).toBe(true);
  // phiên của người khác: 404
  const other = await tokenFor(request, teacher(30, info));
  expect((await request.get(`${BASE}/sessions/${s.id}`, { headers: bearer(other) })).status()).toBe(404);
});

test('@TC-LEGO-019 tạo mới với AI: đề đủ, lời giải nhãn AI, máy chưa xác nhận', async ({ request }, info) => {
  const t = await tokenFor(request, teacher(31, info));
  const s = await createdDraft(request, t);
  expect(s.phase).toBe('chinh-de');
  expect(s.draft!.parts).toHaveLength(2);
  expect(s.draft!.solutionSource).toBe('ai');
  expect(s.draft!.solution).toBeTruthy();
  expect(s.draft!.machine).toBe('review');
});

test('@TC-LEGO-041 ảnh mẫu: xác nhận ô chưa chắc rồi ra nhãn và bài tương tự', async ({ request }, info) => {
  const t = await tokenFor(request, teacher(32, info));
  const draft = await ok<{ id: string }>(await request.post(draftsUrl, { headers: bearer(t), data: { source: 'image' } }));
  const bytes = photo('LEGO-CHOP');
  const read = await ok<{ cells: Array<{ text: string; state: string }> }>(
    await request.put(`${draftsUrl}/${draft.id}/image?offset=0&total=${bytes.length}`, {
      headers: { ...bearer(t), 'Content-Type': 'application/octet-stream' },
      data: bytes,
    }),
  );
  expect(read.cells.some((c) => c.state === 'unsure')).toBe(true);
  // chưa xác nhận chữ thì chưa được tìm bài
  expect((await request.post(`${BASE}/sessions`, { headers: bearer(t), data: { draftId: draft.id } })).status()).toBe(409);
  const cells = read.cells.map((c) => ({ text: c.text, state: 'confirmed' }));
  await ok(await request.put(`${draftsUrl}/${draft.id}`, { headers: bearer(t), data: { cells } }));
  await ok(await request.post(`${draftsUrl}/${draft.id}/confirm-text`, { headers: bearer(t), data: {} }));
  const s = await openSession(request, t, draft.id);
  expect(codes(s).D).toBe('D.TG.CAN');
  expect(s.suggestions.length).toBeGreaterThan(0);
  expect(s.draft!.stem).toContain('tam giác cân');
});

test('@TC-LEGO-027 thêm câu thể tích: Nhận thì có ý mới, Hoàn tác thì mất', async ({ request }, info) => {
  const t = await tokenFor(request, teacher(33, info));
  const s = await createdDraft(request, t);
  const proposed = await say(request, t, s.id, 'thêm câu tính thể tích');
  expect(proposed.draft!.proposal!.target).toBe('append');
  expect(proposed.draft!.parts).toHaveLength(2);
  expect((await act(request, t, s.id, 'accept')).draft!.parts).toHaveLength(3);
  expect((await act(request, t, s.id, 'undo')).draft!.parts).toHaveLength(2);
});

test('@TC-LEGO-033 @TC-LEGO-034 @TC-LEGO-038 lưu vào dạng chưa có: chờ soát, lưu hai lần một bản, tìm lại thấy bài', async ({ request }, info) => {
  const t = await tokenFor(request, teacher(34, info));
  const s = await createdDraft(request, t);
  const layers = codes(s);
  const first = await act(request, t, s.id, 'save', { layers });
  expect(first.duplicate).toBeNull();
  expect(first.draft, 'phiên đã lưu vẫn phải kèm bản nháp để màn vẽ lại đề').not.toBeNull();
  expect(first.saved).toMatchObject({ added: true, solutionLabel: 'ai', form: { isNew: true, status: 'moi-cho-soat' } });
  const again = await act(request, t, s.id, 'save', { layers });
  expect(again.saved!.docId).toBe(first.saved!.docId);

  const next = await openSession(request, t);
  await say(request, t, next.id, EXAMPLE);
  const found = await say(request, t, next.id, EXAMPLE_ASK);
  expect(found.suggestions.some((x) => x.tier === 1)).toBe(true);
});

test('@TC-LEGO-050 @TC-LEGO-051 xác nhận lời giải: một người chỉ tính một lần', async ({ request }, info) => {
  const t = await tokenFor(request, teacher(35, info));
  const s = await createdDraft(request, t);
  const saved = await act(request, t, s.id, 'save', { layers: codes(s), force: true });
  const check = async () =>
    ok<{ source: string; confirmed: number; threshold: number }>(
      await request.post(`${API}/api/v1/teacher/lego/solutions/check`, { headers: bearer(t), data: { docId: saved.saved!.docId, verdict: 'dung' } }),
    );
  expect(await check()).toMatchObject({ source: 'ai', confirmed: 1, threshold: 3 });
  expect((await check()).confirmed).toBe(1);
});
