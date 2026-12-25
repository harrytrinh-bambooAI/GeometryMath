import { expect, test } from '../../support/fixtures.ts';
import { AI_FIGURE, aiScenario, bearer, buildToEnd, createDraft, draftsUrl, FX10, HKG01, jpeg, NO_FIGURE, NO_FIGURE_NOTE, ok, OWNER, teacher, tokenFor, upload } from './s2e3.ts';

/**
 * T-261128-78 (lô UAT local 28/11, màn Thêm đề + AI/engine): AI GIẢ LẬP với đáp mẫu theo schema mới của draft_build
 * (bộ dựng engine / tọa độ AI + điều kiện máy kiểm), hỏi lại khi AI trả sai, nhãn "Chưa có hình", dùng lại nháp cùng đề.
 */



interface Stage {
  key: string;
  state: string;
  note?: string | null;
  error?: string | null;
}
interface Full {
  id: string;
  status: string;
  statusLabel: string;
  statement: string;
  assignable: boolean;
  assignNote?: string | null;
  job?: { id: string; state: string; stages: Stage[] } | null;
  result?: { sceneKind?: string | null; scene?: { coordSource?: string; points?: Array<{ name: string }> } | null; steps: string[]; machineLabel: string } | null;
}
interface Item {
  id: string;
  title: string;
  status: string;
  statusLabel: string;
  assignable: boolean;
  assignNote?: string | null;
}

const stageOf = (d: Full, key: string) => d.job!.stages.find((s) => s.key === key)!;
const items = async (request: Parameters<typeof tokenFor>[0], t: string) =>
  (await ok<{ items: Item[] }>(await request.get(draftsUrl, { headers: bearer(t) }))).items;

test('@UAT-03 đề giao tuyến của owner: AI trả tọa độ + điều kiện, máy tính O, E, F, kiểm 7 điều kiện, có hình 3D', async ({ request }, info) => {
  const t = await tokenFor(request, teacher(37, info));
  const d = (await buildToEnd(request, t, OWNER)) as unknown as Full;
  expect(d.job!.state).toBe('done');
  expect(stageOf(d, 'build').note).toContain('máy kiểm 7 điều kiện');
  expect(d.result!.sceneKind).toBe('space');
  expect(d.result!.scene!.coordSource).toBe('ai');
  expect(d.result!.scene!.points!.map((p) => p.name)).toEqual(expect.arrayContaining(['S', 'A', 'B', 'C', 'D', 'O', 'E', 'F']));
  expect(d.result!.steps.join(' ')).toContain('SO');
  // UAT-06: hình AI dựng (máy đã kiểm điều kiện) nhưng chưa duyệt
  expect(d.status).toBe('ai_figure');
  expect(d.statusLabel).toBe(AI_FIGURE);
  expect(d.assignable).toBe(true);
});

test('@UAT-03 đề kho HKG-01 qua bộ dựng của engine: hình không gian, đáp số engine kiểm chứng', async ({ request }, info) => {
  const t = await tokenFor(request, teacher(38, info));
  const d = (await buildToEnd(request, t, HKG01)) as unknown as Full;
  expect(d.job!.state).toBe('done');
  expect(stageOf(d, 'build').note).toContain('bộ dựng pyramid_square_sa');
  expect(d.status).toBe('ready');
  expect(d.result!.sceneKind).toBe('space');
  expect(d.result!.scene!.coordSource).toBe('engine');
  expect(d.result!.machineLabel).toBe('Đã kiểm chứng');
});

test('@UAT-08 AI trả tọa độ trái điều kiện lần đầu: máy từ chối, hỏi lại kèm lý do, lần hai đạt', async ({ request }, info) => {
  const user = teacher(39, info);
  await aiScenario(request, user, 's2e3:build-wrong-first');
  try {
    const t = await tokenFor(request, user);
    const d = (await buildToEnd(request, t, OWNER)) as unknown as Full;
    expect(d.job!.state).toBe('done');
    expect(stageOf(d, 'build').note).toContain('máy kiểm 7 điều kiện');
  } finally {
    await aiScenario(request, user, '');
  }
});

test('@N-1 @UAT-06 AI dựng hình trả lời không phải JSON: không 500, dừng ở Dựng hình, "Chưa có hình", không giao được', async ({ request }, info) => {
  const user = teacher(12, info);
  await aiScenario(request, user, 's2e3:build-garbage');
  try {
    const t = await tokenFor(request, user);
    const d = (await buildToEnd(request, t, OWNER)) as unknown as Full;
    expect(d.job!.state).toBe('failed');
    const b = stageOf(d, 'build');
    expect(b.error).toBe('UNBUILDABLE');
    expect(b.note).toContain('không phải một đối tượng JSON');
    expect(d.statusLabel).toBe(NO_FIGURE);
    expect(d.assignable).toBe(false);
    const [it] = await items(request, t);
    expect(it).toMatchObject({ id: d.id, statusLabel: NO_FIGURE, assignable: false, assignNote: NO_FIGURE_NOTE });
    const r = await request.post(`${draftsUrl}/${d.id}/assign`, { headers: bearer(t), data: { confirmAiFigure: true } });
    expect(r.status()).toBe(409);
    expect(((await r.json()) as { message: string }).message).toBe(NO_FIGURE_NOTE);
  } finally {
    await aiScenario(request, user, '');
  }
});

test('@N-1 @N-2 tải ảnh mà AI trả lời bằng lời: 503 kèm thông báo rõ, tải lại được, không thêm thẻ "(đề trống)"', async ({ request }, info) => {
  const user = teacher(20, info);
  await aiScenario(request, user, 's2e3:ocr-garbage');
  try {
    const t = await tokenFor(request, user);
    const d = await ok<Full>(await createDraft(request, t, '', 'image'));
    for (let i = 0; i < 2; i++) {
      const r = await upload(request, t, d.id, jpeg('S2E3-CLEAR'));
      expect(r.status(), await r.text()).toBe(503);
      expect(((await r.json()) as { message: string }).message).toContain('AI chưa đọc được chữ trong ảnh');
    }
    expect(await items(request, t)).toHaveLength(0);
    await aiScenario(request, user, '');
    const r = await upload(request, t, d.id, jpeg('S2E3-CLEAR'));
    expect(((await ok<Full>(r)).statement)).toContain('AB = 5, AC = 12');
  } finally {
    await aiScenario(request, user, '');
  }
});

test('@UAT-05 nháp trống không thành thẻ; dựng cùng một đề hai lần chỉ một thẻ (cập nhật bản cũ)', async ({ request }, info) => {
  const t = await tokenFor(request, teacher(22, info));
  await ok(await createDraft(request, t, ''));
  expect(await items(request, t)).toHaveLength(0);
  const a = await buildToEnd(request, t, FX10);
  const b = await buildToEnd(request, t, `  ${FX10.replace('; ', ';  ')} `);
  expect(b.id).toBe(a.id);
  const list = await items(request, t);
  expect(list).toHaveLength(1);
  expect(list[0]!.id).toBe(a.id);
});

test('@UAT-01 sửa đề sau khi dựng: máy chủ nhận chữ mới, đề về "Đang soạn" để dựng lại', async ({ request }, info) => {
  const t = await tokenFor(request, teacher(23, info));
  const d = await buildToEnd(request, t, FX10);
  expect(d.status).toBe('ready');
  const e = await ok<Full>(await request.put(`${draftsUrl}/${d.id}`, { headers: bearer(t), data: { statement: `${FX10} Vẽ hình.` } }));
  expect(e.statement).toBe(`${FX10} Vẽ hình.`);
  expect(e.status).toBe('editing');
  const again = await ok<Full>(await request.post(`${draftsUrl}/${d.id}/build`, { headers: bearer(t), data: {} }));
  expect(again.job!.state).toBe('running');
});
