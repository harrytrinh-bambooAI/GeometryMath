import assert from 'node:assert/strict';
import { test } from 'node:test';
import { solutionLabel } from './logic.ts';
import { AI_FULL, answerBox, draftHead, gradeLabel, draftFlags, matchLine, mixedAiParts, NOT_SOLVED, ORIGIN_TEXT, solutionGroups, solutionHead, usedOrigins, warningLines } from './solution.ts';
import type { Item, SolutionPart, StepOrigin } from './types.ts';

const step = (sid: string, origin: StepOrigin) => ({ sid, origin, text: `bước ${sid}`, flagged: false });
const part = (name: string, origins: StepOrigin[], result: SolutionPart['result'] = null): SolutionPart => ({
  part: name,
  steps: origins.map((o, i) => step(`s${i + 1}`, o)),
  result,
  answerMatch: null,
  answer: null,
  aiChangedAnswer: false,
  answerRevised: false,
});
const result = (origin: StepOrigin, value: string | null = 'C') => ({ origin, value, text: '$k$', flagged: false });
type Head = Parameters<typeof solutionHead>[0];
const head = (over: Partial<Head>): Head => ({ solutionOrigin: null, solutionSource: null, source: 'Sách A', sourcePage: null, ...over }) as Pick<Item, keyof Head>;

test('@AC-SOL-S1-01 toàn tài liệu: đầu khối có nhãn nguồn và trang; mỗi bước và kết quả "Từ tài liệu"', () => {
  assert.equal(solutionHead(head({ solutionOrigin: 'source', solutionSource: 'nguon', sourcePage: 15 })), 'Từ tài liệu: Sách A · lời giải ở trang 15');
  const [g] = solutionGroups([part('', ['source', 'source'], result('source'))]);
  assert.equal(g!.name, null);
  assert.deepEqual(g!.steps.map((s) => [s.sid, ORIGIN_TEXT[s.origin]]), [['s1', 'Từ tài liệu'], ['s2', 'Từ tài liệu']]);
  assert.equal(ORIGIN_TEXT[g!.result!.origin], 'Từ tài liệu');
});

test('@AC-SOL-S1-02 toàn AI, bài của kho (đề thật): đầu khối "AI soạn", KHÔNG "100%" (Harry 29/12: chỉ khi AI soạn cả đề, đáp án, lời giải)', () => {
  assert.equal(solutionHead(head({ solutionOrigin: 'ai', solutionSource: 'ai' })), 'AI soạn');
  // chuỗi AI không chia bước / AI sinh lúc bấm, và bản đã đủ lượt kiểm
  assert.equal(solutionHead(head({ solutionSource: 'ai' })), 'AI soạn');
  assert.equal(solutionHead(head({ solutionSource: 'nguoi-dung' })), 'AI soạn');
  assert.equal(ORIGIN_TEXT[solutionGroups([part('', ['ai'], result('ai'))])[0]!.steps[0]!.origin], 'AI soạn');
});

test('@AC-SOL-S1-03 bài trộn: đầu khối thêm "có bước AI bổ sung", thẻ theo từng bước', () => {
  assert.equal(solutionHead(head({ solutionOrigin: 'mixed', solutionSource: 'ai', sourcePage: 33 })), 'Từ tài liệu: Sách A · lời giải ở trang 33 · có bước AI bổ sung');
  assert.deepEqual(solutionGroups([part('', ['source', 'ai'], result('source'))])[0]!.steps.map((s) => s.origin), ['source', 'ai']);
});

test('đầu khối: thiếu trang hoặc thiếu nhãn nguồn thì bỏ phần đó, không in "null"', () => {
  assert.equal(solutionHead(head({ solutionOrigin: 'source', sourcePage: null })), 'Từ tài liệu: Sách A');
  assert.equal(solutionHead(head({ solutionOrigin: 'source', source: undefined, sourcePage: 2 })), 'Từ tài liệu · lời giải ở trang 2');
});

test('PO-99: nhãn đã có đúng trang thì không ghi lại; chưa có hoặc khác trang thì "lời giải ở trang N"', () => {
  const of = (source: string, sourcePage: number, solutionOrigin: 'source' | 'mixed' = 'source') => solutionHead(head({ solutionOrigin, source, sourcePage }));
  assert.equal(of('Sách A, trang 15, Ví dụ 16', 15), 'Từ tài liệu: Sách A, trang 15, Ví dụ 16');
  assert.equal(of('Sách A, Trang15', 15), 'Từ tài liệu: Sách A, Trang15');
  assert.equal(of('Sách A, Bài 8', 33), 'Từ tài liệu: Sách A, Bài 8 · lời giải ở trang 33');
  assert.equal(of('Sách A, trang 150', 15), 'Từ tài liệu: Sách A, trang 150 · lời giải ở trang 15');
  assert.equal(of('Sách A, trang 39, Bài 8', 33, 'mixed'), 'Từ tài liệu: Sách A, trang 39, Bài 8 · lời giải ở trang 33 · có bước AI bổ sung');
  assert.equal(of('Sách A, trang 33', 33, 'mixed'), 'Từ tài liệu: Sách A, trang 33 · có bước AI bổ sung');
});

test('PO-100: chỉ bài trộn mới có danh sách ý AI (theo bước hoặc kết quả); bài một ý không có tên ý', () => {
  assert.deepEqual(mixedAiParts([part('a', ['source'], result('source')), part('d', ['ai'], result('ai'))]), ['d']);
  assert.deepEqual(mixedAiParts([part('a', ['source']), part('b', ['source'], result('ai')), part('c', []), part('d', ['source', 'ai'])]), ['b', 'd']);
  assert.deepEqual(mixedAiParts([part('', ['source', 'ai'], result('source'))]), []);
  assert.equal(mixedAiParts([part('', ['ai'], result('ai'))]), null);
  assert.equal(mixedAiParts([part('', ['source'], result('source'))]), null);
  assert.equal(mixedAiParts(null), null);
});

test('PO-100: băng cảnh báo bài trộn; các câu báo sai, đã kiểm, toàn AI không đổi', () => {
  const text = (ai: string[] | null, source: 'ai' | 'nguoi-dung' = 'ai', reported = false) => solutionLabel(source, 1, 3, reported, ai)!;
  assert.deepEqual(text(['d']), { kind: 'ai', text: 'Có phần AI soạn (ý d) — thầy cô kiểm lại các bước có biểu tượng AI', count: '1/3 thầy cô đã kiểm' });
  assert.equal(text(['b', 'd']).text, 'Có phần AI soạn (ý b, d) — thầy cô kiểm lại các bước có biểu tượng AI');
  assert.equal(text([]).text, 'Có phần AI soạn — thầy cô kiểm lại các bước có biểu tượng AI');
  assert.equal(text(null).text, 'Lời giải của AI — cần thầy cô kiểm lại');
  assert.equal(text(['d'], 'ai', true).text, 'Có thầy cô báo sai, cần kiểm lại');
  assert.equal(text(['d'], 'nguoi-dung').text, 'Lời giải đã được 1 thầy cô kiểm');
});

test('@AC-SOL-S1-04 nhiều ý: mỗi ý một nhóm; ý không bước, không kết quả là ý tài liệu không giải', () => {
  const groups = solutionGroups([part('a', ['source'], result('source')), part('b', [])]);
  assert.deepEqual(groups.map((g) => g.name), ['Ý a', 'Ý b']);
  assert.equal(groups[0]!.unsolved, false);
  assert.equal(groups[1]!.unsolved, true);
  assert.equal(NOT_SOLVED, 'Tài liệu không giải ý này');
});

test('kết quả null (chưa ra đáp số): vẫn hiện bước, không dựng dòng kết quả; value null thì còn text', () => {
  const [g] = solutionGroups([part('', ['ai'])]);
  assert.equal(g!.unsolved, false);
  assert.equal(g!.result, null);
  assert.equal(solutionGroups([part('', ['ai'], result('ai', null))])[0]!.result!.value, null);
});

test('chuỗi cũ: không tách bước; đầu khối theo nhãn hiện có, không có trang (BR-S1-06)', () => {
  assert.deepEqual(solutionGroups(null), []);
  assert.equal(solutionHead(head({ solutionSource: 'nguon', sourcePage: 9 })), 'Từ tài liệu: Sách A');
  assert.equal(solutionHead(head({ solutionSource: 'ai' })), 'AI soạn');
  assert.equal(solutionHead(head({ solutionSource: 'nguoi-dung' })), 'AI soạn');
  assert.equal(solutionHead(head({})), null);
});

test('kết quả: value và text nói cùng một thứ thì chỉ hiện một lần, kèm icon nguồn', () => {
  const shown = (value: string | null, text: string) => solutionGroups([part('', ['source'], { origin: 'source', value, text, flagged: false })])[0]!.result;
  const once = (value: string | null, text: string | null) => ({ origin: 'source', value, text });
  assert.deepEqual(shown('chứng minh', 'chứng minh'), once('chứng minh', null));
  assert.deepEqual(shown('$a^3$', '$ a^{3} $'.replace(/[{}]/g, '')), once('$a^3$', null)); // khác khoảng trắng
  assert.deepEqual(shown('chứng minh', 'chứng  minh.'), once('chứng minh', null)); // khác dấu chấm cuối
  assert.deepEqual(shown('$a^3$', 'a^3'), once('$a^3$', null));
  assert.deepEqual(shown('a^3', '$a^3$.'), once(null, '$a^3$.')); // giữ bản có $ để dựng công thức
  // text dài hơn, chứa value trong câu; hoặc hai công thức khác nhau: hiện cả hai như cũ
  assert.deepEqual(shown('6', 'Vậy thể tích bằng 6'), once('6', 'Vậy thể tích bằng 6'));
  assert.deepEqual(shown('$a$', '$a$ và $b$'), once('$a$', '$a$ và $b$'));
  assert.deepEqual(shown('C', ''), once('C', null));
  assert.deepEqual(shown(null, '$x=1$'), once(null, '$x=1$'));
  // cả hai rỗng (ý tài liệu không giải): không dựng dòng "Kết quả" trống
  assert.equal(shown(null, ''), null);
});

const judged = (answerMatch: SolutionPart['answerMatch'], over: Partial<SolutionPart> = {}, origin: StepOrigin = 'ai'): SolutionPart => ({
  ...part('', [origin], result(origin)),
  answerMatch,
  answer: 'S',
  ...over,
});

test('@AC-SOL-S2-01 khớp: câu trung tính, không kèm hai đáp án, không có chữ "đã kiểm"', () => {
  assert.deepEqual(matchLine(judged('khop'), null), { kind: 'plain', text: 'Khớp đáp án của đề', pair: null });
});

test('@AC-SOL-S2-02 AI lệch: cảnh báo kèm "Lời giải" · "Đề"; value null thì lấy text', () => {
  assert.deepEqual(matchLine(judged('lech'), null), {
    kind: 'warn',
    text: 'AI ra khác đáp án của đề — cần thầy cô xem',
    pair: { solution: 'C', answer: 'S', label: 'Đề' },
  });
  assert.equal(matchLine(judged('lech', { result: result('ai', null) }), null)!.pair!.solution, '$k$');
});

test('@AC-SOL-S2-03 tài liệu tự lệch: câu riêng theo nguồn của KẾT QUẢ', () => {
  assert.equal(matchLine(judged('lech', {}, 'source'), null)!.text, 'Lời giải và đáp án trong tài liệu không khớp nhau');
});

test('@AC-SOL-S2-04 không có đáp án, tự luận, không đọc được: không chỗ nào "Khớp"', () => {
  const text = (m: SolutionPart['answerMatch']) => matchLine(judged(m), null)!.text;
  assert.equal(text('khong-co-dap-an-nguon'), 'Đề không có đáp án để so');
  assert.equal(text('tl-khong-so-may'), 'Chưa so bằng máy');
  assert.equal(text('khong-chuan-hoa-duoc'), 'Chưa so bằng máy');
  assert.equal(matchLine(judged(null), null), null);
});

test('@AC-SOL-S2-05 ba cờ chặn đáp số: lý do thay cho đáp số, kể cả khi máy chủ còn gửi kết quả', () => {
  for (const [flag, reason] of [
    ['de-thieu-du-kien', 'Đề thiếu dữ kiện, chưa ra được đáp số'],
    ['can-hinh', 'Đề cần hình vẽ, chưa ra được đáp số'],
    ['khong-giai-duoc', 'Chưa giải được bài này'],
  ] as const) {
    assert.deepEqual(matchLine(judged('khop'), flag), { kind: 'blocked', text: reason, pair: null });
    const [g] = solutionGroups([judged('lech')], flag);
    assert.equal(g!.result, null);
    assert.equal(g!.match!.text, reason);
    assert.equal(g!.steps.length, 1);
    assert.deepEqual(warningLines([flag]), []);
  }
});

test('BR-S2-04: cờ khác là một dòng cảnh báo cho mỗi mã, không đổi trạng thái', () => {
  assert.deepEqual(warningLines(['nghi-dap-an-nguon-sai', 'nhieu-dap-an', 'de-mau-thuan', 'phu-thuoc-lam-tron']), [
    'Nghi đáp án của đề sai',
    'Đề có thể có nhiều đáp án',
    'Đề tự mâu thuẫn',
    'Đáp án tuỳ cách làm tròn',
  ]);
  assert.deepEqual(warningLines(['nguon-giai-mot-phan']), []);
  assert.deepEqual(warningLines(undefined), []);
  assert.equal(matchLine(judged('khop'), 'nhieu-dap-an')!.text, 'Khớp đáp án của đề');
});

test('PO-102: AI đổi đáp án sau khi xem đáp án thì không báo "Khớp"; còn lệch thì giữ câu lệch', () => {
  assert.deepEqual(matchLine(judged('khop', { aiChangedAnswer: true }), null), {
    kind: 'warn',
    text: 'AI đã đổi đáp án sau khi xem đáp án của đề — cần thầy cô xem',
    pair: null,
  });
  assert.equal(matchLine(judged('lech', { aiChangedAnswer: true }), null)!.text, 'AI ra khác đáp án của đề — cần thầy cô xem');
});

test('PO-106: bài nhiều ý, câu "AI đã đổi đáp án" chỉ ở đúng ý máy chủ bật cờ; dòng cờ không thay trạng thái', () => {
  const groups = solutionGroups([judged('khop', { aiChangedAnswer: true }), judged('lech'), judged('khop')], 'nghi-dap-an-nguon-sai');
  assert.deepEqual(groups.map((g) => g.match!.text), [
    'AI đã đổi đáp án sau khi xem đáp án của đề — cần thầy cô xem',
    'AI ra khác đáp án của đề — cần thầy cô xem',
    'Khớp đáp án của đề',
  ]);
  // một dòng cho mỗi mã của cả bài (không theo ý)
  assert.deepEqual(warningLines(['nghi-dap-an-nguon-sai']), ['Nghi đáp án của đề sai']);
});

test('PO-107: ý đã đổi đáp án mà khớp thì "Khớp đáp án tính lại"; ý không đổi như cũ; PO-102 vẫn thắng', () => {
  assert.deepEqual(matchLine(judged('khop', { answerRevised: true }), null), { kind: 'plain', text: 'Khớp đáp án tính lại', pair: null });
  assert.equal(matchLine(judged('khop'), null)!.text, 'Khớp đáp án của đề');
  assert.equal(matchLine(judged('khop', { answerRevised: true, aiChangedAnswer: true }), null)!.text, 'AI đã đổi đáp án sau khi xem đáp án của đề — cần thầy cô xem');
});

test('PO-107: ý đã đổi mà lệch giữ câu lệch, nhãn "Đề" thành "Tính lại"', () => {
  const line = matchLine(judged('lech', { answerRevised: true }), null)!;
  assert.equal(line.text, 'AI ra khác đáp án của đề — cần thầy cô xem');
  assert.deepEqual(line.pair, { solution: 'C', answer: 'S', label: 'Tính lại' });
});

test('PO-107: dòng đáp án in thay dòng "Nghi đáp án của đề sai"; không có đáp án in thì giữ câu cũ', () => {
  const printed = 'Đáp án in trong tài liệu: b) $\\dfrac{1}{2}$. Đang dùng đáp án tính lại — thầy cô kiểm lại.';
  assert.deepEqual(warningLines(['nghi-dap-an-nguon-sai', 'nhieu-dap-an'], 'b) $\\dfrac{1}{2}$'), [printed, 'Đề có thể có nhiều đáp án']);
  // bài đã đổi mà không mang cờ nghi vẫn có dòng đáp án in; dấu chấm cuối không lặp
  assert.deepEqual(warningLines([], 'b) $\\dfrac{1}{2}$.'), [printed]);
  assert.deepEqual(warningLines(['nghi-dap-an-nguon-sai'], null), ['Nghi đáp án của đề sai']);
});

test('PO-108: bài cờ chặn có đáp án đề: đổi nhãn, màu cảnh báo dù lời giải đã được kiểm', () => {
  for (const flag of ['de-thieu-du-kien', 'can-hinh', 'khong-giai-duoc']) {
    assert.deepEqual(answerBox('C', flag, null, true), { label: 'Đáp án in của đề (chưa có lời giải xác nhận):', checked: false });
  }
});

test('PO-108: bài cờ chặn đã đổi đáp án (PO-107) thì là "Đáp án tính lại"', () => {
  assert.deepEqual(answerBox('C', 'can-hinh', 'B', false), { label: 'Đáp án tính lại (chưa có lời giải xác nhận):', checked: false });
});

test('PO-108: không cờ chặn giữ nhãn cũ; đề không có đáp án thì không có ô', () => {
  assert.deepEqual(answerBox('C', null, null, true), { label: 'Đáp số:', checked: true });
  assert.deepEqual(answerBox('C', 'nghi-dap-an-nguon-sai', 'B', false), { label: 'Đáp số (máy chưa kiểm):', checked: false });
  assert.equal(answerBox(null, 'can-hinh', null, false), null);
  assert.equal(answerBox('', null, null, true), null);
});

test('PO-112: chú giải chỉ liệt kê icon có trong khối (bước hoặc dòng kết quả đang hiện)', () => {
  const of = (...parts: SolutionPart[]) => usedOrigins(solutionGroups(parts));
  assert.deepEqual(of(part('', ['ai'], result('ai'))), ['ai']);
  assert.deepEqual(of(part('', ['source'], result('source'))), ['source']);
  assert.deepEqual(of(part('a', ['source']), part('b', [], result('ai'))), ['ai', 'source']);
  assert.deepEqual(of(part('a', [])), []);
  // cờ chặn giấu dòng kết quả thì icon của nó không vào chú giải
  assert.deepEqual(usedOrigins(solutionGroups([part('', ['source'], result('ai'))], 'can-hinh')), ['source']);
});

test('PO-110: thẻ lớp đọc từ grades + gradesLegacy; thiếu hoặc rỗng thì không có thẻ', () => {
  assert.equal(gradeLabel({ grades: [11] }), 'Lớp 11');
  assert.equal(gradeLabel({ grades: [12], gradesLegacy: false }), 'Lớp 12');
  assert.equal(gradeLabel({ grades: [11, 12] }), 'Lớp 11, 12');
  assert.equal(gradeLabel({ grades: [12], gradesLegacy: true }), 'Lớp 12 · chương trình cũ');
  assert.equal(gradeLabel({ grades: [] }), null);
  assert.equal(gradeLabel({}), null);
  assert.equal(gradeLabel({ grades: null, gradesLegacy: true }), null);
});

test('PO-112: băng bài trộn nói "biểu tượng AI", không còn "gắn thẻ"', () => {
  assert.equal(solutionLabel('ai', 0, 3, false, ['d'])!.text, 'Có phần AI soạn (ý d) — thầy cô kiểm lại các bước có biểu tượng AI');
  assert.equal(solutionLabel('ai', 0, 3, false, [])!.text, 'Có phần AI soạn — thầy cô kiểm lại các bước có biểu tượng AI');
});

test('PO-111 v1.06: "AI soạn 100%" chỉ khi máy chủ nói `aiComposed`; không tự suy từ lời giải toàn AI', () => {
  assert.equal(AI_FULL, 'AI soạn 100%');
  assert.equal(solutionHead(head({ solutionSource: 'ai', aiComposed: true })), AI_FULL);
  assert.equal(solutionHead(head({ solutionOrigin: 'ai', solutionSource: 'ai', aiComposed: false })), 'AI soạn');
});

test('PO-111, AC-S4-32 (CR-S4-04): bản nháp có lời giải AI mà `aiComposed` = false thì đầu khối "AI soạn"', () => {
  assert.equal(draftHead('ai', false), 'AI soạn');
  assert.equal(draftHead('ai', undefined), 'AI soạn');
  assert.equal(draftHead('nguoi-dung', false), 'AI soạn');
  assert.equal(draftHead('ai', true), AI_FULL);
  assert.equal(draftHead('nguon', false), null);
  assert.equal(draftHead(null, false), null);
});

test('PO-118 điểm 11: đầu khối bản nháp theo nguồn các bước, không tên tài liệu và trang', () => {
  assert.equal(draftHead('nguon', false, 'source'), 'Từ tài liệu');
  // `solutionSource` của bài trộn vẫn là 'ai' (FE-BE-CONTRACT §14.5): chữ theo `solutionOrigin`
  assert.equal(draftHead('ai', false, 'mixed'), 'Từ tài liệu · có bước AI bổ sung');
  assert.equal(draftHead('ai', false, 'ai'), 'AI soạn');
  assert.equal(draftHead('ai', true, 'ai'), AI_FULL);
  assert.equal(draftHead('nguoi-dung', false, 'mixed'), 'Từ tài liệu · có bước AI bổ sung');
  assert.equal(draftHead('ai', false, null), 'AI soạn');
});

test('PO-121: băng của bản nháp trộn đi cùng chiều đầu khối; báo sai > đủ lượt kiểm > câu theo đầu khối', () => {
  const MIXED = 'Có bước AI soạn — thầy cô kiểm lại cả lời giải';
  const draft = (source: 'nguon' | 'ai' | 'nguoi-dung', mixed: boolean, confirmed = 0, reported = false) =>
    solutionLabel(source, confirmed, 3, reported, null, mixed)!;
  assert.deepEqual(draft('nguon', false), { kind: 'nguon', text: 'Lời giải theo đề gốc', count: null });
  assert.deepEqual(draft('ai', true, 1), { kind: 'ai', text: MIXED, count: '1/3 thầy cô đã kiểm' });
  // "AI soạn" và "AI soạn 100%" giữ câu cũ
  assert.equal(draft('ai', false).text, 'Lời giải của AI — cần thầy cô kiểm lại');
  for (const mixed of [true, false]) {
    assert.equal(draft('ai', mixed, 3, true).text, 'Có thầy cô báo sai, cần kiểm lại');
    assert.equal(draft('nguoi-dung', mixed, 3, true).text, 'Có thầy cô báo sai, cần kiểm lại');
    assert.equal(draft('nguoi-dung', mixed, 3).text, 'Lời giải đã được 3 thầy cô kiểm');
  }
});

test('CR-S4-28 (AC-S4-107, 108): bản lưu của thầy cô (gv-…) không ghép tên nguồn, trang vào đầu khối', () => {
  const saved = (solutionOrigin: 'source' | 'mixed' | 'ai' | null, solutionSource: 'nguon' | 'ai') =>
    solutionHead(head({ code: 'gv-x', source: 'Đề thầy cô đã lưu', solutionOrigin, solutionSource }));
  assert.equal(saved('mixed', 'ai'), 'Từ tài liệu · có bước AI bổ sung');
  assert.equal(saved('source', 'nguon'), 'Từ tài liệu');
  assert.equal(saved('ai', 'ai'), 'AI soạn');
  // lời giải đã sửa: máy chủ trả `solutionOrigin` null, theo `solutionSource`
  assert.equal(saved(null, 'nguon'), 'Từ tài liệu');
  assert.equal(saved(null, 'ai'), 'AI soạn');
});

test('PO-125 điểm 1 (CR-S4-34): bản nháp mang đủ dòng cờ của bài gốc; cờ chặn thì thay câu "không có đáp số chung"', () => {
  assert.deepEqual(draftFlags({}), { lines: [], blocked: false });
  assert.deepEqual(draftFlags({ warnings: null, answerPrinted: null }), { lines: [], blocked: false });
  assert.deepEqual(draftFlags({ warnings: ['de-mau-thuan'] }), { lines: ['Đề tự mâu thuẫn'], blocked: false });
  assert.deepEqual(draftFlags({ warnings: ['de-thieu-du-kien'] }), { lines: ['Đề thiếu dữ kiện, chưa ra được đáp số'], blocked: true });
  // cờ chặn gửi ở trường `flag` (như bài kho) hay trong `warnings` đều hiện, một lần
  assert.deepEqual(draftFlags({ flag: 'can-hinh', warnings: ['can-hinh'] }), { lines: ['Đề cần hình vẽ, chưa ra được đáp số'], blocked: true });
  assert.deepEqual(draftFlags({ warnings: ['nghi-dap-an-nguon-sai'], answerPrinted: '5.' }).lines, warningLines(['nghi-dap-an-nguon-sai'], '5.'));
});
