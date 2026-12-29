import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFileSync } from 'node:fs';
import { canConfirm, canFinalize, layerRequest, missingCondition, primaryAction, solutionLabel, sortSuggestions, tierLabel, viewKind , checkBody, statementCells, chatIssue, openSession, asBusyTurn, canRecheck, savedPlace, answerChecked, asRetryable, retryingClient, splitFigureNotes, plainFigureNotes, FIGURE_NOTE, canReport, imageText, imageOverflow, machineHint, machineLabel, machineLines, draftAnswerLabel, facetName, gradeEmptyButtons, noticeLine, bubbleText, mockTag, canCreate, noMatchHint } from './logic.ts';
import { ApiError } from '../../../shared/api/errors.ts';
import { messageIssue } from '../logic.ts';
import type { Draft, Layer, Session, Suggestion } from './types.ts';

const css = readFileSync(new URL('./lego.css', import.meta.url), 'utf8');
const layer = (facet: string, code: string, name = code): Layer => ({ facet, code, name, by: 'luat' });
const sug = (code: string, tier: number): Suggestion => ({ code, tier, stem: code, parts: [], solutionSource: 'nguon' });
const session = (over: Partial<Session> = {}): Session => ({
  id: 's',
  phase: 'tim-de',
  layers: [],
  matched: { items: 0, forms: 0 },
  next: null,
  suggestions: [],
  actions: [],
  messages: [],
  ...over,
});
const said = [{ role: 'teacher' as const, text: 'x' }];
const ask = { facet: 'C', question: '?', options: [{ code: 'C.GOC', name: 'Góc' }] };
const idle = { busy: false, failed: false, typing: false };

test('trạng thái màn theo phiên: mở màn, chưa nhận ra, hỏi, khớp đủ, không khớp đủ', () => {
  assert.equal(viewKind(session()), 'start');
  assert.equal(viewKind(session({ messages: said, next: { ...ask, facet: 'H' } })), 'unrecognized');
  assert.equal(viewKind(session({ messages: said, layers: [layer('H', 'H.CHOP')], next: ask })), 'ask');
  assert.equal(viewKind(session({ layers: [layer('H', 'H.CHOP')], suggestions: [sug('a', 1), sug('b', 2)] })), 'matched');
  assert.equal(viewKind(session({ layers: [layer('H', 'H.CHOP')], suggestions: [sug('b', 2)] })), 'near');
  assert.equal(viewKind(session({ layers: [layer('H', 'H.CHOP')], actions: ['tao-moi'] })), 'near');
});

test('mỗi màn đúng một nút chính (DQ-LEGO-06, 07)', () => {
  const asking = session({ messages: said, layers: [layer('H', 'H.CHOP')], next: ask });
  assert.equal(primaryAction(session(), idle), 'send');
  assert.equal(primaryAction(asking, idle), 'option');
  assert.equal(primaryAction(asking, { ...idle, typing: true }), 'send');
  assert.equal(primaryAction(asking, { ...idle, busy: true }), 'send');
  assert.equal(primaryAction(asking, { ...idle, failed: true }), 'retry');
  assert.equal(primaryAction(asking, { ...idle, failed: true, typing: true }), 'send'); // DQ-LEGO 6.3(a)
  assert.equal(primaryAction(session({ layers: [layer('H', 'x')], suggestions: [sug('a', 1)] }), idle), 'use');
  assert.equal(primaryAction(session({ layers: [layer('H', 'x')], suggestions: [sug('a', 2)], actions: ['tao-moi'] }), idle), 'create');
});

test('gộp sửa thẻ vào yêu cầu: đổi, bỏ, thêm tầng; không sửa mảng gốc', () => {
  const layers = [layer('H', 'H.CHOP.TG'), layer('D', 'D.TG.CAN')];
  assert.deepEqual(layerRequest(layers, 'D', 'D.TG.DEU'), { layers: { H: 'H.CHOP.TG', D: 'D.TG.DEU' } });
  assert.deepEqual(layerRequest(layers, 'D', null), { layers: { H: 'H.CHOP.TG' } });
  assert.deepEqual(layerRequest(layers, 'C', 'C.GOC'), { layers: { H: 'H.CHOP.TG', D: 'D.TG.CAN', C: 'C.GOC' } });
  assert.equal(layers.length, 2);
});

test('sắp gợi ý theo bậc khớp, cùng bậc giữ thứ tự máy chủ', () => {
  const list = [sug('c', 3), sug('a', 1), sug('b2', 2), sug('a2', 1)];
  assert.deepEqual(sortSuggestions(list).map((s) => s.code), ['a', 'a2', 'b2', 'c']);
  assert.equal(list[0]?.code, 'c');
});

test('nhãn bậc khớp và điều kiện còn thiếu (§3(c))', () => {
  assert.equal(tierLabel(sug('a', 1)), 'Khớp đủ');
  assert.equal(tierLabel(sug('a', 2)), 'Khác đáy');
  assert.equal(tierLabel(sug('a', 3)), 'Khác quan hệ');
  assert.equal(tierLabel({ ...sug('a', 2), tierLabel: 'Khác: đáy tam giác vuông' }), 'Khác: đáy tam giác vuông');
  const layers = [layer('D', 'd', 'Tam giác cân'), layer('Q', 'q', 'Cạnh bên vuông góc đáy')];
  assert.equal(missingCondition(session({ layers, suggestions: [sug('a', 2)] })), 'đáy tam giác cân');
  assert.equal(missingCondition(session({ layers, suggestions: [sug('a', 3)] })), 'quan hệ cạnh bên vuông góc đáy');
  assert.equal(missingCondition(session({ layers, suggestions: [sug('a', 1)] })), null);
});

const draft = (over: Partial<Draft> = {}): Draft => ({
  id: 'd',
  stem: 'x',
  parts: ['a)'],
  answer: '1',
  solution: 'vì thế',
  solutionSource: 'ai',
  confirmed: 0,
  threshold: 3,
  reported: false,
  machine: 'ok',
  proposal: null,
  undoSteps: 0,
  ...over,
});
const pending = { target: 'statement' as const, before: 'a', after: 'b', source: 's', state: 'pending' as const };

test('nhãn nguồn lời giải: đúng một nhãn, theo số xác nhận và ngưỡng', () => {
  assert.deepEqual(solutionLabel('nguon', 0, 3), { kind: 'nguon', text: 'Lời giải theo đề gốc', count: null });
  assert.deepEqual(solutionLabel('ai', 2, 3), { kind: 'ai', text: 'Lời giải của AI — cần thầy cô kiểm lại', count: '2/3 thầy cô đã kiểm' });
  assert.equal(solutionLabel('nguoi-dung', 4, 3)?.text, 'Lời giải đã được 4 thầy cô kiểm');
  assert.equal(solutionLabel(null, 0, 3), null);
});

test('BUG-LEGO-23: một báo sai đưa lời giải về chờ kiểm lại, không bao giờ nhãn xanh, bộ đếm vẫn hiện', () => {
  const reported = { kind: 'ai', text: 'Có thầy cô báo sai, cần kiểm lại', count: '3/3 thầy cô đã kiểm' };
  assert.deepEqual(solutionLabel('ai', 3, 3, true), reported);
  // người KHÁC báo khi chưa đủ ngưỡng: máy chủ chỉ đặt `reported`
  assert.deepEqual(solutionLabel('ai', 1, 3, true), { ...reported, count: '1/3 thầy cô đã kiểm' });
  // `reported` thắng cả khi nguồn còn ghi đã kiểm
  assert.deepEqual(solutionLabel('nguoi-dung', 3, 3, true), reported);
  assert.equal(solutionLabel('ai', 1, 3, false)?.text, 'Lời giải của AI — cần thầy cô kiểm lại');
  assert.equal(answerChecked({ solutionSource: 'nguoi-dung', confirmed: 3, threshold: 3, reported: true }), false);
  assert.equal(answerChecked({ solutionSource: 'nguoi-dung', confirmed: 3, threshold: 3, reported: false }), true);
});

test('khi nào cho bấm "Tôi đã kiểm, đúng"', () => {
  assert.equal(canConfirm(draft(), null), true);
  assert.equal(canConfirm(draft({ proposal: pending }), null), false);
  assert.equal(canConfirm(draft(), 'dung'), false); // đã xác nhận rồi
  assert.equal(canConfirm(draft({ solution: null, solutionSource: null }), null), false);
  assert.equal(canConfirm(draft({ solutionSource: 'nguon' }), null), false);
});

test('BUG-LEGO-29: đã báo sai vẫn đổi sang "đúng" được, kể cả lời giải trước đó đã đủ người kiểm', () => {
  const x = { solution: 'x', solutionSource: 'ai' as const, reported: true };
  assert.equal(canConfirm(x, 'sai'), true);
  // màn còn giữ nguồn cũ `nguoi-dung`, lượt báo sai vừa bấm trả `reported`
  assert.equal(canConfirm({ ...x, solutionSource: 'nguoi-dung' }, 'sai'), true);
  assert.equal(canConfirm({ ...x, solutionSource: 'nguoi-dung', reported: false }, null), false);
  assert.equal(canConfirm({ ...x, proposal: {} }, 'sai'), false);
  assert.equal(canConfirm({ ...x, solution: null }, 'sai'), false);
});

test('"Chốt đề" chỉ khi đề đủ đáp số, lời giải và không còn đề xuất chờ; "Cần xem lại" vẫn chốt được', () => {
  assert.equal(canFinalize(draft()), true);
  assert.equal(canFinalize(draft({ machine: 'review' })), true);
  assert.equal(canFinalize(draft({ proposal: pending })), false);
  assert.equal(canFinalize(draft({ solution: null })), false);
  assert.equal(canFinalize(draft({ answer: null })), true); // PO-124 điểm 1
});

test('nút chính theo trạng thái nháp, sau chốt, trùng bài', () => {
  const s = (over: Partial<Session>) => session({ phase: 'chinh-de', ...over });
  assert.equal(primaryAction(s({ draft: draft() }), idle), 'finalize');
  assert.equal(primaryAction(s({ draft: draft({ proposal: pending }) }), idle), 'accept');
  assert.equal(primaryAction(s({ draft: draft({ solution: null }) }), idle), 'solve');
  assert.equal(primaryAction(s({ draft: draft() }), { ...idle, failed: true }), 'retry');
  assert.equal(primaryAction(s({ draft: draft() }), { ...idle, typing: true }), 'send');
  assert.equal(primaryAction(s({ actions: ['tao-moi'], saved: { docId: 'x', added: true, form: { id: 'f', name: 'n', isNew: true, status: 'moi-cho-soat' }, solutionLabel: 'ai' } }), idle), 'similar');
  assert.equal(primaryAction(s({ draft: draft(), duplicate: { code: 'c', stem: 's', parts: [] } }), idle), 'use-existing');
});

test('checkBody: mã bài kho gửi itemCode, id tài liệu / nháp gửi docId', () => {
  assert.deepEqual(checkBody('l11d3-69', 'dung'), { itemCode: 'l11d3-69', verdict: 'dung' });
  const id = '01940000-0000-7000-8000-00000000000a';
  assert.deepEqual(checkBody(id, 'sai'), { docId: id, verdict: 'sai' });
});

test('statementCells: cả đề vào ô đầu, các ô sau rỗng, không còn ô chưa chắc', () => {
  assert.deepEqual(statementCells(3, 'Đề mới'), [
    { text: 'Đề mới', state: 'confirmed' },
    { text: '', state: 'confirmed' },
    { text: '', state: 'confirmed' },
  ]);
});

test('TC-LEGO-006: ô chat Soạn đề nhận đủ 2.000 ký tự, quá thì báo; màn Chỉnh nháp cũ giữ 1.000', () => {
  assert.deepEqual(chatIssue('√'.repeat(2000)), { sendable: true, message: null });
  assert.deepEqual(chatIssue(`  ${'a'.repeat(2000)}  `), { sendable: true, message: null });
  assert.deepEqual(chatIssue('a'.repeat(2001)), { sendable: false, message: 'Tin tối đa 2000 ký tự' });
  assert.deepEqual(chatIssue('   '), { sendable: false, message: null });
  assert.equal(messageIssue('a'.repeat(1001)).sendable, false);
});

const ID = '01940000-0000-7000-8000-00000000000a';
const fake = (get: (id: string) => Promise<Session>) => {
  const calls: string[] = [];
  return {
    calls,
    open: async () => (calls.push('open'), session({ id: 'moi' })),
    view: (id: string) => (calls.push(`view ${id}`), get(id)),
  };
};

test('TC-LEGO-003: tải lại trang đọc lại đúng phiên trên địa chỉ', async () => {
  const c = fake(async (id) => session({ id }));
  assert.deepEqual(await openSession(c, ID), { session: session({ id: ID }), lost: false });
  assert.deepEqual(c.calls, [`view ${ID}`]);
});

test('TC-LEGO-003: không có id thì mở mới; id hỏng / 404 thì mở mới và báo; lỗi khác giữ nguyên', async () => {
  const gone = () => Promise.reject(new ApiError({ code: 'NOT_FOUND', status: 404 }));
  const none = fake(gone);
  assert.equal((await openSession(none, null)).lost, false);
  assert.deepEqual(none.calls, ['open']);
  const bad = fake(gone);
  assert.equal((await openSession(bad, 'abc')).lost, true);
  assert.deepEqual(bad.calls, ['open']);
  const other = fake(gone);
  const got = await openSession(other, ID);
  assert.deepEqual([got.session.id, got.lost], ['moi', true]);
  assert.deepEqual(other.calls, [`view ${ID}`, 'open']);
  const down = fake(() => Promise.reject(new ApiError({ code: 'NETWORK', status: 0 })));
  await assert.rejects(openSession(down, ID), { code: 'NETWORK' });
  assert.deepEqual(down.calls, [`view ${ID}`]);
});

test('409 vì lượt trước còn chạy: thành lỗi thử lại được; 409 khác giữ nguyên', () => {
  const conflict = (message: string) => new ApiError({ code: 'CONFLICT', status: 409, message });
  for (const [error, stopped] of [[conflict('Đề đang dựng, chờ xong rồi chỉnh'), false], [conflict('x'), true]] as const) {
    const busy = asBusyTurn(error, stopped) as ApiError;
    assert.equal(busy.retryable, true);
    assert.equal(busy.message, 'Đang xử lý lượt trước, thử lại sau ít giây.');
  }
  const full = conflict('Nháp này đã đủ 30 lượt chat');
  assert.equal(asBusyTurn(full, false), full);
  const net = new ApiError({ code: 'NETWORK', status: 0 });
  assert.equal(asBusyTurn(net, true), net);
});

test('dựng lời giải quá giờ: nháp chưa có lời giải thì có "Kiểm tra lại"', () => {
  assert.equal(canRecheck(draft({ solution: null, solutionSource: null })), true);
  assert.equal(canRecheck(draft()), false);
  assert.equal(canRecheck(draft({ solution: null, proposal: pending })), false);
});

test('thẻ đã lưu: có sổ lời giải thì ở Kho của tôi', () => {
  const p = savedPlace({ docId: 'doc-1' }, { id: 'draft-1', solution: 'x' });
  assert.equal(p.title, 'Đã lưu vào "Kho của tôi"');
  assert.equal(p.to, '/gv/kho-de-cua-toi');
});

test('thẻ đã lưu: máy chủ trả id nháp thì KHÔNG nói đã vào kho', () => {
  const p = savedPlace({ docId: 'draft-1' }, { id: 'draft-1', solution: null });
  assert.equal(p.title, 'Đã lưu vào dạng · đang ở mục Chỉnh nháp, chưa có lời giải');
  assert.equal(p.to, '/gv/chinh-nhap');
  assert.equal(savedPlace({ docId: 'draft-1' }, { id: 'draft-1', solution: 'x' }).title, 'Đã lưu vào dạng · đang ở mục Chỉnh nháp');
});

test('BUG-LEGO-03: đáp số bài kho chỉ coi là đã kiểm khi lời giải từ đề gốc hoặc đủ ngưỡng giáo viên', () => {
  const x = (solutionSource: 'nguon' | 'ai' | 'nguoi-dung' | null, confirmed = 0) => answerChecked({ solutionSource, confirmed, threshold: 3 });
  assert.equal(x('nguon'), true);
  assert.equal(x('nguoi-dung', 3), true);
  assert.equal(x('ai', 3), false); // BUG-LEGO-23: màn không tự nâng theo bộ đếm
  assert.equal(x('ai', 0), false);
  assert.equal(x('ai', 2), false);
  assert.equal(x(null), false);
});

test('BUG-LEGO-04: khối đề, đáp số, lời giải không đẩy trang rộng hơn màn', () => {
  assert.match(css, /\.lg-page :is\(\.lg-text, \.lg-answer, \.lg-sol[^)]*\) \{[^}]*max-width: 100%;[^}]*overflow-x: auto;/);
  assert.match(css, /\.lg-solution[^{]*\{[^}]*grid-template-columns: minmax\(0, 1fr\);/);
});

test('PO-118 điểm 12 (CR-S4-25): câu báo trùng câu hỏi trong thẻ thì không hiện lần hai', () => {
  const next = { facet: 'H', question: 'Thầy cô muốn hình gì?', options: [] };
  const asked = session({ messages: [{ role: 'teacher', text: 'bỏ lọc lớp' }], next, gradeNotice: next.question });
  assert.equal(noticeLine(asked), null);
  // câu báo khác câu hỏi thì giữ
  assert.equal(noticeLine({ ...asked, gradeNotice: 'Kho chưa có bài lớp 10.' }), 'Kho chưa có bài lớp 10.');
  // đang có bản nháp thì thẻ câu hỏi không hiện, giữ câu báo
  assert.equal(noticeLine({ ...asked, draft: {} as never }), next.question);
  assert.equal(noticeLine({ ...asked, gradeNotice: null }), null);
});

test('BUG-LEGO-06: câu chưa nhận ra hình thì không nút gợi ý nào tô đậm', () => {
  const s = session({ messages: said, next: { ...ask, facet: 'H' } });
  assert.equal(primaryAction(s, idle), 'send');
});

test('BUG-LEGO-07: lưu lỗi 500 thì thử lại được; lỗi 4xx giữ nguyên', () => {
  const boom = new ApiError({ code: 'INTERNAL', status: 500, message: 'Lỗi máy chủ', requestId: 'r1' });
  const out = asRetryable(boom) as ApiError;
  assert.deepEqual([out.retryable, out.message, out.requestId, out.code], [true, 'Lỗi máy chủ', 'r1', 'INTERNAL']);
  const bad = new ApiError({ code: 'VALIDATION_FAILED', status: 400 });
  assert.equal(asRetryable(bad), bad);
});

test('BUG-LEGO-09: ô "chưa chắc" có viền đứt', () => {
  assert.match(css, /\.lg-page \.s2e3-unsure \{[^}]*border: [^;]*dashed/);
});

test('BUG-LEGO-10: ghi chú hình vẽ tách khỏi chữ, giữ nhãn ý đứng trước', () => {
  assert.deepEqual(splitFigureNotes('[hình vẽ trong nguồn]\nTa có'), [{ note: '' }, { text: '\nTa có' }]);
  assert.deepEqual(splitFigureNotes('Gọi $AQJP$. [Hình vẽ trong nguồn] Vậy'), [{ text: 'Gọi $AQJP$. ' }, { note: '' }, { text: ' Vậy' }]);
  assert.deepEqual(splitFigureNotes('x\na) [hình vẽ trong nguồn]'), [{ text: 'x\n' }, { note: 'a)' }]);
  for (const v of ['[hình vẽ]', '(hình vẽ trong nguồn)', '[ hình minh hoạ trong tài liệu ]'])
    assert.deepEqual(splitFigureNotes(v), [{ note: '' }], v);
  for (const v of ['như hình vẽ (hình bên)', 'đoạn $[0;1]$', 'xem (hình vẽ)', ''])
    assert.deepEqual(splitFigureNotes(v), v ? [{ text: v }] : [], v);
  assert.equal(plainFigureNotes('a [hình vẽ trong nguồn] b'), `a ${FIGURE_NOTE} b`);
});

test('retryingClient: mọi lệnh gọi lỗi 5xx đều cho Thử lại, 4xx giữ nguyên', async () => {
  const fail = (status: number) => () => Promise.reject(new ApiError({ code: status >= 500 ? 'INTERNAL' : 'CONFLICT', status }));
  const c = retryingClient({ solve: fail(500), check: fail(502), accept: fail(409), ok: () => Promise.resolve(1) });
  await assert.rejects(c.solve(), (e: ApiError) => e.retryable && e.status === 500);
  await assert.rejects(c.check(), (e: ApiError) => e.retryable);
  await assert.rejects(c.accept(), (e: ApiError) => !e.retryable && e.status === 409);
  assert.equal(await c.ok(), 1);
});

test('lý do nhãn máy: ưu tiên lời máy chủ; khớp thì không ghi gì', () => {
  assert.equal(machineHint({ machine: 'review', machineNote: 'Toạ độ do AI tự đặt.' }), 'Toạ độ do AI tự đặt.');
  assert.match(machineHint({ machine: 'review', machineNote: null })!, /Máy không tính lại được/);
  assert.equal(machineHint({ machine: 'unchecked' }), null);
  assert.equal(machineHint({ machine: 'ok', machineNote: 'x' }), null);
});

const RECOUNTED = 'Máy tính lại đúng đáp số, và AI giải lại độc lập cũng ra như vậy.';

test('PO-128: nháp của luồng mới đạt thì nhãn "đã kiểm bằng máy" và có dòng dưới nhãn', () => {
  const d = { gen: true, machine: 'ok' as const, machineNote: RECOUNTED };
  assert.equal(machineLabel(d), 'Đáp số: đã kiểm bằng máy');
  assert.deepEqual(machineLines(d), [RECOUNTED]);
  assert.deepEqual(machineLines({ ...d, machineNote: null }), []);
});

test('PO-128: nháp mới cần xem lại nhiều lý do, mỗi dòng của máy chủ một hàng', () => {
  const d = { gen: true, machine: 'review' as const, machineNote: 'Máy tính lại không khớp đáp số.\nAI giải lại ra đáp án khác ở ý b.\n' };
  assert.equal(machineLabel(d), 'Cần xem lại');
  assert.deepEqual(machineLines(d), ['Máy tính lại không khớp đáp số.', 'AI giải lại ra đáp án khác ở ý b.']);
});

test('PO-128: nháp cũ đạt giữ nhãn cũ và vẫn giấu dòng', () => {
  for (const gen of [undefined, false]) {
    const d = { gen, machine: 'ok' as const, machineNote: 'x' };
    assert.equal(machineLabel(d), 'Đáp số: đã kiểm chứng');
    assert.deepEqual(machineLines(d), []);
  }
});

test('PO-128: nháp cũ cần xem lại hay chưa kiểm không đổi gì', () => {
  const review = { machine: 'review' as const, machineNote: 'Toạ độ do AI tự đặt.' };
  assert.equal(machineLabel(review), 'Cần xem lại');
  assert.deepEqual(machineLines(review), ['Toạ độ do AI tự đặt.']);
  assert.equal(machineLines({ machine: 'review', machineNote: null }).length, 1);
  assert.equal(machineLabel({ machine: 'unchecked' }), 'Máy chưa kiểm');
  assert.deepEqual(machineLines({ machine: 'unchecked' }), []);
});

test('PO-129 điểm 5: chữ ô đáp số của nháp theo luồng và kết quả máy', () => {
  const cases = [
    [true, 'ok', 'Đáp số:'],
    [true, 'review', 'Đáp số (cần thầy cô kiểm):'],
    [false, 'ok', 'Đáp số:'],
    [undefined, 'review', 'Đáp số (máy chưa kiểm):'],
    [true, 'unchecked', 'Đáp số (máy chưa kiểm):'],
    [undefined, 'unchecked', 'Đáp số (máy chưa kiểm):'],
  ] as const;
  for (const [gen, machine, label] of cases) assert.equal(draftAnswerLabel({ gen, machine }), label, `${gen} ${machine}`);
});

test('chữ đọc từ ảnh: trần 4.000 ký tự (điểm mã), bỏ ô rỗng khi nối', () => {
  const cells = (...t: string[]) => t.map((text) => ({ text }));
  assert.equal(imageText(cells('a', '', '  ', 'b')), 'a b');
  assert.equal(imageOverflow(cells('x'.repeat(2500))), null);
  assert.equal(imageOverflow(cells('𝑎'.repeat(4000), '', '')), null);
  assert.match(imageOverflow(cells('x'.repeat(3000), 'y'.repeat(1000)))!, /dài 4001 ký tự, tối đa 4000/);
});

test('Báo sai: chỉ lời giải AI đang hiện, chưa tự báo, không có đề xuất chờ', () => {
  const x = { solution: 'x', solutionSource: 'ai' as const };
  assert.equal(canReport(x, null), true);
  assert.equal(canReport(x, 'dung'), true);
  assert.equal(canReport(x, 'sai'), false);
  assert.equal(canReport({ ...x, proposal: {} }, null), false);
  assert.equal(canReport({ ...x, solutionSource: 'nguon' }, null), false);
  assert.equal(canReport({ ...x, solution: null }, null), false);
});

test('Báo sai: mã bài và id nháp đi đúng trường, verdict "sai"; đủ ngưỡng rồi bị báo thì về nhãn cảnh báo', () => {
  assert.deepEqual(checkBody('l11d3-1', 'sai'), { itemCode: 'l11d3-1', verdict: 'sai' });
  assert.equal(solutionLabel('ai', 2, 3)!.count, '2/3 thầy cô đã kiểm');
  assert.equal(solutionLabel('ai', 3, 3, true)!.kind, 'ai');
});

test('BUG-LEGO-15 / báo sai: lời giải đủ số giáo viên kiểm vẫn báo sai được, lời giải đề gốc thì không', () => {
  const x = { solution: 'x', solutionSource: 'nguoi-dung' as const };
  assert.equal(canReport(x, null), true);
  assert.equal(canReport(x, 'sai'), false);
  assert.equal(canReport({ solution: 'x', solutionSource: 'nguon' }, null), false);
});

const gradeEmpty = { grade: 11, message: 'Chưa có bài lớp 11 khớp các điều kiện này.', actions: ['bo-loc-lop', 'doi-dieu-kien', 'tao-moi'] };

test('PO-110: thẻ lớp mang tên tầng "Lớp", bỏ lớp là không gửi G', () => {
  assert.equal(facetName('G'), 'Lớp');
  const layers = [layer('H', 'H.CHOP'), layer('G', 'G.11')];
  assert.deepEqual(layerRequest(layers, 'G', 'G.12'), { layers: { H: 'H.CHOP', G: 'G.12' } });
  assert.deepEqual(layerRequest(layers, 'G', null), { layers: { H: 'H.CHOP' } });
});

test('PO-110: lọc lớp mà 0 bài là trạng thái riêng, thắng câu hỏi kế; đúng một nút chính', () => {
  const s = session({ layers: [layer('G', 'G.11')], next: ask, gradeEmpty });
  assert.equal(viewKind(s), 'grade-empty');
  assert.equal(primaryAction(s, idle), 'create');
  assert.equal(primaryAction({ ...s, gradeEmpty: { ...gradeEmpty, actions: ['bo-loc-lop', 'doi-dieu-kien'] } }, idle), 'drop-grade');
  assert.equal(viewKind(session({ layers: [layer('G', 'G.11')], next: ask, gradeEmpty: null })), 'ask');
});

test('PO-110: ba nút của trạng thái 0 bài theo đúng actions của máy chủ; việc lạ thì bỏ qua', () => {
  assert.deepEqual(gradeEmptyButtons(gradeEmpty.actions).map((b) => b.label), ['Bỏ lọc lớp', 'Đổi điều kiện', 'Tạo mới với AI']);
  assert.deepEqual(gradeEmptyButtons(['doi-dieu-kien', 'la']).map((b) => b.action), ['doi-dieu-kien']);
});

test('PO-115, PO-116 (CR-S4-11): lượt có `gradeNotice` mà chưa có thẻ thì hỏi tiếp, không phải "chưa nhận ra"', () => {
  const next = { ...ask, facet: 'H' };
  const gradeNotice = 'Kho chưa có bài lớp 10: hình học không gian bắt đầu từ lớp 11.';
  assert.equal(viewKind(session({ messages: said, next, gradeNotice })), 'ask');
  assert.equal(viewKind(session({ messages: said, next, gradeNotice: null })), 'unrecognized');
  assert.equal(primaryAction(session({ messages: said, next, gradeNotice }), idle), 'option');
});

test('BUG-S4-11 (PO-118 điểm 12): bong bóng bỏ câu hỏi nối ở cuối khi thẻ đang hỏi đúng câu đó', () => {
  const Q = 'Thầy cô muốn hình gì?';
  const next = { facet: 'H', question: Q, options: [] };
  const BOTH = 'Lớp 11 và 12: tìm trong cả hai lớp, không lọc lớp.';
  const s = session({ messages: [{ role: 'teacher', text: 'lớp 11 và 12' }], next, gradeNotice: BOTH });
  /** Tin trả lời `text` là tin cuối của phiên `x`. */
  const last = (x: typeof s, text: string) => {
    const m = { role: 'assistant' as const, text };
    return bubbleText({ ...x, messages: [...x.messages, m] }, m);
  };
  assert.equal(last(s, `${BOTH} ${Q}`), BOTH);
  // thẻ "chưa nhận ra" cũng bày câu hỏi
  const unknown = session({ messages: s.messages, next });
  assert.equal(last(unknown, `Tôi chưa nhận ra hình nào. ${Q}`), 'Tôi chưa nhận ra hình nào.');
  // chỉ có câu hỏi, không chứa câu hỏi, câu hỏi cũ: giữ nguyên
  assert.equal(last(s, Q), Q);
  assert.equal(last(s, BOTH), BOTH);
  assert.equal(last(s, `${BOTH} Đáy là hình gì?`), `${BOTH} Đáy là hình gì?`);
  // thẻ câu hỏi không hiện (đang có bản nháp, hoặc đang bày bài gợi ý)
  assert.equal(last({ ...s, draft: {} as never }, `${BOTH} ${Q}`), `${BOTH} ${Q}`);
  assert.equal(last({ ...s, suggestions: [{ tier: 1 }] as never }, `${BOTH} ${Q}`), `${BOTH} ${Q}`);
  // chữ thầy cô gõ không bao giờ bị cắt
  assert.equal(bubbleText(s, { role: 'teacher', text: `${BOTH} ${Q}` }), `${BOTH} ${Q}`);
});

test('PO-124 điểm 1 (BUG-S4-06): có lời giải, không đề xuất chờ thì chốt được dù không có đáp số chung', () => {
  for (const answer of [null, '']) {
    assert.equal(canFinalize(draft({ answer })), true);
    assert.equal(primaryAction(session({ phase: 'chinh-de', draft: draft({ answer }) }), idle), 'finalize');
    assert.equal(canFinalize(draft({ answer, solution: null })), false);
    assert.equal(canFinalize(draft({ answer, proposal: pending })), false);
  }
});

test('PO-124 điểm 2: đáp số của bản lưu gv- luôn là "máy chưa kiểm"; bài kho giữ nguyên', () => {
  for (const x of [{ solutionSource: 'nguon', confirmed: 0 }, { solutionSource: 'nguoi-dung', confirmed: 3 }] as const) {
    assert.equal(answerChecked({ ...x, threshold: 3, code: 'gv-x' }), false);
    assert.equal(answerChecked({ ...x, threshold: 3, code: 'lop11-056' }), true);
  }
});

test('thẻ "AI soạn (giả lập)" chỉ ở bản nháp do "Tạo mới với AI" (aiComposed)', () => {
  assert.equal(mockTag(true, { aiComposed: true }), true);
  assert.equal(mockTag(true, { aiComposed: false }), false);
  assert.equal(mockTag(true, {}), false);
  assert.equal(mockTag(false, { aiComposed: true }), false);
});

test('NG-13 (PO-125 điểm 6): chỉ cắt câu hỏi ở bong bóng trả lời cuối, bong bóng cũ nguyên chữ', () => {
  const Q = 'Thầy cô muốn hình gì?';
  const BOTH = 'Lớp 11 và 12: tìm trong cả hai lớp, không lọc lớp.';
  const first = { role: 'assistant' as const, text: `${BOTH} ${Q}` };
  const second = { role: 'assistant' as const, text: `${BOTH} ${Q}` };
  const messages = [{ role: 'teacher' as const, text: 'lớp 11 và 12' }, first, { role: 'teacher' as const, text: 'lớp 11 với 12' }, second];
  const s = session({ messages, next: { facet: 'H', question: Q, options: [] }, gradeNotice: BOTH });
  assert.equal(bubbleText(s, first), first.text);
  assert.equal(bubbleText(s, second), BOTH);
});

test('BUG-S4-12: câu 409 của "Chốt đề" giữ nguyên văn, không nút "Thử lại"', () => {
  const message = 'Chưa lưu thay đổi: thầy cô đã có bản lưu của đề này, bản đó ở "Tìm đề" vẫn giữ đáp số và lời giải cũ; dòng "Đề ghi" ở "Soát lời giải" có thể đã đổi, thầy cô kiểm lại trước khi duyệt. Muốn lưu thành bản mới thì đổi chữ đề rồi chốt.';
  const error = asBusyTurn(asRetryable(new ApiError({ code: 'CONFLICT', status: 409, message })), false) as ApiError;
  assert.equal(error.message, message);
  assert.equal(error.retryable, false);
});

const noCreate = [
  ['có bài khớp đủ', session({ layers: [layer('M', 'M.OXYZ')], suggestions: [sug('a', 1)] }), 'use'],
  ['chỉ có bài gần nhất', session({ layers: [layer('M', 'M.OXYZ')], suggestions: [sug('a', 2)] }), 'use'],
  ['0 bài', session({ layers: [layer('M', 'M.OXYZ')] }), 'change-conditions'],
  ['0 bài khi lọc lớp', session({ layers: [layer('G', 'G.11')], gradeEmpty: { ...gradeEmpty, actions: ['bo-loc-lop', 'doi-dieu-kien'] } }), 'drop-grade'],
] as const;

test('PO-132: nút "Tạo mới với AI" chỉ theo `actions` của máy chủ, ở mọi màn', () => {
  for (const [name, s] of noCreate) assert.equal(canCreate(s), false, name);
  for (const [name, s] of noCreate) assert.equal(canCreate({ ...s, actions: ['tao-moi'] }), true, name);
});

test('PO-132: không có nút tạo thì nút chính không trỏ vào nút đã ẩn', () => {
  for (const [name, s, main] of noCreate) assert.equal(primaryAction(s, idle), main, name);
  const saved = { docId: 'x', added: true, form: { id: 'f', name: 'n', isNew: true, status: 'moi-cho-soat' }, solutionLabel: 'ai' as const };
  assert.equal(primaryAction(session({ saved }), idle), 'new'); // "Tạo bài tương tự" cũng ẩn
});

test('PO-132: câu mời ở màn 0 bài bỏ vế "hoặc tạo đề mới" khi không có nút tạo', () => {
  assert.equal(noMatchHint(session()), 'Thầy cô đổi điều kiện.');
  assert.equal(noMatchHint(session({ actions: ['tao-moi'] })), 'Thầy cô đổi điều kiện, hoặc tạo đề mới.');
});

// K-GEOSOL256: mọi nhóm thẻ máy chủ đưa lên màn (LegoSessionService SHOWN + tầng đang hỏi, có P) đều có tên, không hiện mã trần
test('tên nhóm thẻ: không nhóm nào hiện mã', () => {
  assert.equal(facetName('O'), 'Câu hỏi toạ độ');
  assert.equal(facetName('P'), 'Mặt');
  for (const f of ['M', 'H', 'D', 'Q', 'E', 'C', 'O', 'G', 'P']) assert.notEqual(facetName(f), f, f);
});
