/**
 * DỮ LIỆU TẠM của FE-1 (TECH-LEGO-UX §4.4: temp1 = phiên chat, temp2 = bài gợi ý). Chưa có máy chủ.
 * Bước nối API (FE-4): viết `api.ts` cùng kiểu `LegoClient`, đổi MỘT dòng import trong LegoPage.tsx rồi xoá tệp này.
 * Ca xem thử: gõ "#loi" (lỗi), "#cham" (chờ lâu, có nút Dừng), "#loi-luu" (lần chốt kế bị lỗi), "#trung" (chốt gặp bài
 * trùng). Trên bản nháp: "SA = a/2", "thêm ý …", "bỏ ý a", "tam giác đều" (từ chối), "đổi thứ tự", "#xem-lai".
 * Ảnh: tên tệp chứa "anh-mo" (mờ) hoặc "khong-phai-de".
 */
import { ApiError } from '../../../shared/api/errors.ts';
import type { CellView, Choice, Draft, Item, Layer, LegoClient, Message, NextQuestion, Proposal, Session, Suggestion } from './types.ts';

const c = (code: string, name: string): Choice => ({ code, name });

const CHOICES: Record<string, Choice[]> = {
  H: [c('H.CHOP.TG', 'Chóp tam giác'), c('H.CHOP.TUG', 'Chóp tứ giác $S.ABCD$'), c('H.LT', 'Lăng trụ'), c('H.HOP', 'Hộp / lập phương')],
  D: [c('D.TG.CAN', 'Tam giác cân'), c('D.TG.DEU', 'Tam giác đều'), c('D.TG.VUONG', 'Tam giác vuông'), c('D.TUG.VUONG', 'Hình vuông')],
  Q: [c('Q.CHAN.DINH', '$SA\\perp$ đáy'), c('Q.CHAN.CANH', 'Mặt bên vuông góc đáy')],
  C: [c('C.GOC.MP-MP', 'Góc giữa hai mặt phẳng'), c('C.KC.DIEM-MP', 'Khoảng cách'), c('C.TT', 'Thể tích')],
};
/** Hình chọn từ màn mở đầu (chưa rõ số cạnh đáy). */
const EXTRA: Choice[] = [c('H.CHOP', 'Hình chóp'), c('M.TRON-XOAY', 'Trụ, nón, cầu')];

const layer = (facet: string, code: string, by: Layer['by']): Layer => {
  const known = [...(CHOICES[facet] ?? []), ...EXTRA].find((x) => x.code === code);
  return { facet, code, name: known?.name ?? code, by, choices: CHOICES[facet] };
};

const ASK_C: NextQuestion = { facet: 'C', question: 'Thầy cô muốn hỏi gì?', options: CHOICES.C ?? [] };
const ASK_H: NextQuestion = { facet: 'H', question: 'Thầy cô chọn hình, hoặc gõ lại rõ hơn.', options: (CHOICES.H ?? []).slice(0, 4) };

const NEAR: Suggestion[] = [
  {
    code: 'l11d3-139',
    tier: 2,
    tierLabel: 'Khác đáy',
    stem: 'Cho hình chóp $S.ABC$ đáy là tam giác vuông cân tại $B$, $AB=a$, $SA\\perp(ABC)$, $SA=a\\sqrt3$. Tính số đo mỗi góc nhị diện.',
    parts: ['a) $[B,SA,C]$.', 'b) $[A,BC,S]$.'],
    solutionSource: 'nguon',
  },
];
const MATCHED: Suggestion[] = [
  {
    code: 'l11d3-69',
    tier: 1,
    stem: 'Cho hình chóp $S.ABCD$ có đáy là hình vuông cạnh $a$ và $SA\\perp(ABCD)$.',
    parts: ['a) Chứng minh $(SAC)\\perp(SBD)$.', 'b) Tính số đo góc nhị diện $[C,SA,D]$.'],
    solutionSource: 'nguon',
  },
  {
    code: 'thithu-2025-thainguyen2-p3-phaniiicau2',
    tier: 1,
    stem: 'Cho hình chóp $S.ABCD$ có đáy là hình vuông cạnh $2a$, $SA\\perp(ABCD)$, $SA=3a$. Tính số đo góc nhị diện $[D,SC,A]$.',
    parts: [],
    solutionSource: null,
  },
];

let count = 0;
let current: Session;

const blank = (): Session => ({
  id: `temp-${++count}`,
  phase: 'tim-de',
  layers: [],
  matched: { items: 0, forms: 0 },
  next: null,
  suggestions: [],
  actions: [],
  messages: [],
  aiMock: true,
});

/** Trạng thái phiên suy từ các nhãn đang giữ. */
function decide(layers: Layer[], messages: Message[]): Session {
  const has = (f: string) => layers.find((l) => l.facet === f)?.code;
  const base = { ...current, layers, messages, next: null, suggestions: [] as Suggestion[], actions: ['tao-moi'] };
  if (layers.length === 0) return { ...base, next: ASK_H, actions: [] };
  if (!has('C')) return { ...base, next: ASK_C };
  const exact = has('D') === 'D.TUG.VUONG';
  const suggestions = exact ? MATCHED : NEAR;
  return { ...base, suggestions, matched: { items: exact ? 2 : 13, forms: 1 } };
}

function read(text: string): Layer[] {
  const t = text.toLocaleLowerCase('vi');
  const found: Layer[] = [];
  const add = (facet: string, code: string) => found.push(layer(facet, code, 'luat'));
  if (t.includes('s.abcd')) add('H', 'H.CHOP.TUG');
  else if (t.includes('chóp')) add('H', 'H.CHOP.TG');
  if (t.includes('hình vuông')) add('D', 'D.TUG.VUONG');
  else if (t.includes('tam giác cân')) add('D', 'D.TG.CAN');
  if (t.includes('vuông góc')) add('Q', 'Q.CHAN.DINH');
  if (t.includes('góc nhị diện') || t.includes('góc giữa')) add('C', 'C.GOC.MP-MP');
  else if (t.includes('khoảng cách')) add('C', 'C.KC.DIEM-MP');
  else if (t.includes('thể tích')) add('C', 'C.TT');
  return found;
}

const later = <T>(value: () => T, ms = 400) =>
  new Promise<T>((resolve, reject) => {
    setTimeout(() => {
      try {
        resolve(value());
      } catch (e) {
        reject(e instanceof Error ? e : new Error(String(e)));
      }
    }, ms);
  });

const SRC_69 = 'Đề cuối kỳ 2 Toán 11 năm 2024–2025, THPT Trần Quang Khải (Bà Rịa – Vũng Tàu), trang 3, Câu 1.';
const THRESHOLD = 3;

/** temp3 */
const ITEMS: Record<string, Item> = {
  'l11d3-69': {
    code: 'l11d3-69',
    stem: MATCHED[0]!.stem,
    parts: MATCHED[0]!.parts,
    choices: null,
    answer: 'a) chứng minh; b) $45^\\circ$',
    solution:
      'a) $BD\\perp SA$, $BD\\perp AC$ nên $BD\\perp(SAC)$, suy ra $(SAC)\\perp(SBD)$.\nb) $SA\\perp AC$, $SA\\perp AD$ nên $\\widehat{CAD}$ là góc phẳng nhị diện $[C,SA,D]$. $ABCD$ là hình vuông nên $\\widehat{CAD}=45^\\circ$.',
    solutionSource: 'nguon',
    confirmed: 0,
    threshold: THRESHOLD,
    source: SRC_69,
  },
  'thithu-2025-thainguyen2-p3-phaniiicau2': {
    code: 'thithu-2025-thainguyen2-p3-phaniiicau2',
    stem: MATCHED[1]!.stem,
    parts: [],
    choices: null,
    answer: null,
    solution: null,
    solutionSource: null,
    confirmed: 0,
    threshold: THRESHOLD,
    source: 'Đề thi thử TN THPT 2025, Thái Nguyên.',
  },
  'l11d3-139': {
    code: 'l11d3-139',
    stem: NEAR[0]!.stem,
    parts: NEAR[0]!.parts,
    choices: null,
    answer: 'a) $45^\\circ$; b) $60^\\circ$',
    solution:
      'a) $AB\\perp SA$, $AC\\perp SA$ nên góc cần tìm là $\\widehat{BAC}=45^\\circ$.\nb) $BC\\perp AB$, $BC\\perp SB$ nên góc cần tìm là $\\widehat{SBA}$, $\\tan\\widehat{SBA}=\\sqrt3$, $\\widehat{SBA}=60^\\circ$.',
    solutionSource: 'nguon',
    confirmed: 0,
    threshold: THRESHOLD,
    source: 'Quan hệ vuông góc trong không gian, Toán 11 Cánh Diều, Ví dụ 5, trang 63.',
  },
};

const HALF = '\\dfrac{a}{2}';
const ROOT = '\\dfrac{a\\sqrt3}{2}';
const stemOf = (sa: string) =>
  `Cho hình chóp $S.ABC$ có $AB=AC=a$, $\\widehat{BAC}=120^\\circ$, $SA\\perp(ABC)$, $SA=${sa}$. Gọi $H, K$ là trung điểm của $SB, SC$.`;
const PARTS = ['a) Chứng minh $BC\\perp(SAM)$ với $M$ là trung điểm $BC$.', 'b) Tính góc giữa $(AHK)$ và $(ABC)$.'];
const solutionOf = (deg: 45 | 60) =>
  'a) $AM\\perp BC$, $SA\\perp BC$ nên $BC\\perp(SAM)$.\nb) Gọi $N$ là trung điểm $HK$. Khi đó góc cần tìm là $\\widehat{NAM}$, ' +
  `$\\tan\\widehat{NAM}=\\dfrac{SA}{AM}=${deg === 45 ? '1' : '\\sqrt3'}$, suy ra $\\widehat{NAM}=${deg}^\\circ$.`;
const answerOf = (deg: number) => `a) chứng minh; b) $${deg}^\\circ$`;

const aiDraft = (): Draft => ({
  id: `temp-draft-${++count}`,
  stem: stemOf(ROOT),
  parts: PARTS,
  answer: answerOf(60),
  solution: solutionOf(60),
  solutionSource: 'ai',
  confirmed: 0,
  threshold: THRESHOLD,
  machine: 'ok',
  proposal: null,
  undoSteps: 0,
});

let history: Draft[] = [];
let failSave = false;
let duplicated = false;

const fail = (message: string) => {
  throw new ApiError({ code: 'DEPENDENCY_UNAVAILABLE', status: 503, message });
};

/** Đổi bản nháp, giữ bản trước để "Hoàn tác". */
function commit(next: Draft): Session {
  history.push(current.draft!);
  return (current = { ...current, draft: { ...next, proposal: null, undoSteps: history.length }, refusal: null });
}

function startDraft(draft: Draft, note: string): Session {
  history = [];
  return (current = {
    ...current,
    phase: 'chinh-de',
    draft,
    saved: null,
    duplicate: null,
    refusal: null,
    messages: [...current.messages, { role: 'assistant', text: note }],
  });
}

/** Một lượt chat trên bản nháp (§3(d)): đề xuất chờ Nhận / Bác, hoặc từ chối kèm lý do. */
function revise(text: string): Session {
  const d = current.draft!;
  const t = text.toLocaleLowerCase('vi');
  const reply = (message: string, over: Partial<Session>) =>
    (current = { ...current, refusal: null, ...over, messages: [...current.messages, { role: 'teacher', text }, { role: 'assistant', text: message }] });
  const refuse = (why: string) => reply(why, { refusal: why });
  const propose = (p: Omit<Proposal, 'state' | 'source'>, message: string) =>
    reply(message, { draft: { ...d, proposal: { ...p, state: 'pending', source: `bản nháp hiện tại và yêu cầu "${text}"` } } });
  if (t.includes('tam giác đều')) return refuse('Không ghép được: mâu thuẫn với $\\widehat{BAC}=120^\\circ$. Đề giữ nguyên.');
  if (t.includes('thứ tự') || t.includes('lên trước')) return refuse('Không đổi được thứ tự: ý b cần kết quả ý a. Đề giữ nguyên.');
  if (t.includes('#xem-lai')) return reply('Máy chưa kiểm được đáp số.', { draft: { ...d, machine: 'review' } });
  if (t.includes('bỏ ý')) {
    return propose(
      { target: 'remove', before: d.parts[0] ?? '', after: '', warning: 'Ý b đang dùng kết quả ý a, bỏ thì học sinh mất gợi ý.' },
      'Ý b đang dùng kết quả ý a. Thầy cô xác nhận giúp.',
    );
  }
  if (t.includes('thêm ý')) {
    return propose(
      { target: 'append', before: '', after: 'c) Tính khoảng cách từ $A$ đến $(SBC)$.', unsure: 'Ý mới chưa có lời giải được thầy cô kiểm.' },
      'Mời xem ý hỏi mới.',
    );
  }
  return propose(
    {
      target: 'statement',
      before: `$SA=${ROOT}$, đáp số $60^\\circ$`,
      after: `$SA=${HALF}$, đáp số $45^\\circ$`,
      unsure: 'lời giải viết lại theo số mới chưa có thầy cô kiểm.',
      solution: solutionOf(45),
    },
    'Đáp số đổi từ $60^\\circ$ thành $45^\\circ$. Mời xem đề xuất.',
  );
}

function accepted(after?: string): Session {
  const d = current.draft!;
  const p = d.proposal!;
  if (p.target === 'append') return commit({ ...d, parts: [...d.parts, after ?? p.after] });
  if (p.target === 'remove') return commit({ ...d, parts: d.parts.slice(1).map((x) => x.replace(/^b\)/, 'a)')) });
  // Sửa tay: máy chưa kiểm lại, lời giải cũ không được coi là của bản mới (DQ-LEGO-24).
  if (after !== undefined) {
    return commit({ ...d, stem: `${d.stem} (Sửa tay: ${after})`, machine: 'unchecked', solution: null, solutionSource: null, confirmed: 0 });
  }
  return commit({ ...d, stem: stemOf(HALF), answer: answerOf(45), solution: p.solution ?? d.solution, solutionSource: 'ai', machine: 'ok', confirmed: 0 });
}

const checks = new Map<string, number>();

const cell = (index: number, text: string, state: CellView['state'] = 'ok'): CellView => ({ index, text, state, confidence: state === 'unsure' ? 0.6 : 0.97 });
let cells: CellView[] = [];
const readCells = () => [
  cell(0, 'Cho hình chóp $S.ABC$ có $SA\\perp(ABC)$, $AB=AC=a$, $\\widehat{BAC}=120^\\circ$,'),
  cell(1, 'SA = a/(2√3)', 'unsure'),
  cell(2, ', $M$ là trung điểm $BC$. Tính số đo góc nhị diện $[S,BC,A]$.'),
];

export const legoClient: LegoClient = {
  temp: true,
  open: () =>
    later(() => {
      history = [];
      failSave = duplicated = false;
      return (current = blank());
    }, 0),
  send: (_id, text) =>
    later(
      () => {
        if (text.includes('#loi-luu')) failSave = true;
        else if (text.includes('#loi')) fail(current.draft ? 'Chưa đổi được đề, thử lại. Bản nháp vẫn còn nguyên.' : 'Chưa tạo được bài, thử lại. Điều kiện vẫn được giữ.');
        if (text.includes('#trung')) duplicated = true;
        if (text.includes('#loi-luu') || text.includes('#trung')) return (current = { ...current, messages: [...current.messages, { role: 'teacher', text }] });
        if (current.draft) return revise(text);
        const byFacet = new Map([...current.layers, ...read(text)].map((l) => [l.facet, l]));
        const layers = [...byFacet.values()];
        const messages: Message[] = [...current.messages, { role: 'teacher', text }];
        current = decide(layers, messages);
        const reply = layers.length === 0 ? 'Tôi chưa nhận ra hình nào.' : current.next ? current.next.question : 'Mời xem bài ở khung bên phải.';
        current = { ...current, messages: [...messages, { role: 'assistant', text: reply }] };
        return current;
      },
      text.includes('#cham') ? 30_000 : 400,
    ),
  setLayers: (_id, body) =>
    later(() => {
      const layers = Object.entries(body.layers).map(([facet, code]) => current.layers.find((l) => l.facet === facet && l.code === code) ?? layer(facet, code, 'gv'));
      current = decide(layers, current.messages);
      return current;
    }),
  item: (code) => later(() => ITEMS[code] ?? fail('Không mở được bài, thử lại.'), 150),
  solveItem: (code) =>
    later(() => {
      const it = ITEMS[code] ?? fail('Không mở được bài, thử lại.');
      return (ITEMS[code] = { ...it, answer: it.answer ?? '$45^\\circ$', solution: 'Kẻ $DH\\perp SC$ tại $H$, rồi tính góc phẳng nhị diện tại $H$ (lời giải giả lập).', solutionSource: 'ai' });
    }),
  solveDraft: () => later(() => commit({ ...current.draft!, answer: current.draft!.answer ?? answerOf(45), solution: solutionOf(45), solutionSource: 'ai', confirmed: 0 })),
  use: (_id, itemCode) =>
    later(() => {
      const it = ITEMS[itemCode] ?? fail('Không mở được bài, thử lại.');
      const { stem, parts, answer, solution, solutionSource, confirmed, threshold } = it;
      return startDraft(
        { id: `temp-draft-${++count}`, stem, parts, answer, solution, solutionSource, confirmed, threshold, machine: 'ok', proposal: null, undoSteps: 0 },
        'Bản nháp đã sẵn sàng.',
      );
    }),
  create: () => later(() => startDraft(aiDraft(), 'Bản nháp đã sẵn sàng.')),
  accept: (_id, after) => later(() => accepted(after)),
  reject: () =>
    later(() => (current = { ...current, draft: { ...current.draft!, proposal: null }, refusal: 'Đã bác đề xuất. Đề giữ nguyên.' })),
  undo: () =>
    later(() => {
      const before = history.pop()!;
      return (current = { ...current, draft: { ...before, undoSteps: history.length }, refusal: null });
    }),
  discard: () => later(() => (current = { ...current, phase: 'tim-de', draft: null, refusal: null })),
  save: (_id, body) =>
    later(() => {
      if (failSave) {
        failSave = false;
        fail('Chưa lưu được đề. Bản nháp vẫn còn nguyên.');
      }
      const d = current.draft!;
      if (duplicated && !body.force) return (current = { ...current, duplicate: { code: 'trung-1', stem: d.stem, parts: d.parts } });
      const exact = body.layers.D === 'D.TUG.VUONG';
      return (current = {
        ...current,
        duplicate: null,
        refusal: null,
        saved: {
          docId: d.id,
          added: true,
          form: {
            id: 'temp-form',
            name: exact ? 'Chóp tứ giác · đáy hình vuông · $SA\\perp$ đáy' : 'Chóp tam giác · đáy tam giác cân · $SA\\perp$ đáy · góc với mặt đáy',
            isNew: !exact,
            status: exact ? 'da-soat' : 'moi-cho-soat',
          },
          solutionLabel: d.solutionSource ?? 'ai',
        },
      });
    }),
  check: (ref) =>
    later(() => {
      const confirmed = (checks.get(ref) ?? 0) + 1;
      checks.set(ref, confirmed);
      return { source: confirmed >= THRESHOLD ? 'nguoi-dung' : 'ai', confirmed, threshold: THRESHOLD };
    }),
  readImage: (image) =>
    later(() => {
      const name = (image as File).name ?? '';
      if (name.includes('anh-mo')) throw new ApiError({ code: 'VALIDATION_FAILED', status: 422, message: 'Không đọc được đề trong ảnh vì ảnh mờ. Chụp lại đủ sáng, thẳng góc.' });
      if (name.includes('khong-phai-de')) throw new ApiError({ code: 'VALIDATION_FAILED', status: 422, message: 'Máy không đọc được chữ trong ảnh, hãy gõ lại đề.' });
      cells = readCells();
      return { draftId: `temp-draft-${++count}`, cells };
    }, 600),
  updateCells: (draftId, next) =>
    later(() => {
      cells = next.map((c, i) => {
        const old = cells[i]!;
        const state = c.text !== old.text ? 'fixed' : ((c.state as CellView['state'] | undefined) ?? old.state);
        return { ...old, text: c.text, state };
      });
      return { draftId, cells };
    }, 150),
  updateStatement: (draftId, statement) => later(() => ({ draftId, cells: (cells = [cell(0, statement, 'fixed')]) }), 150),
  openFromImage: () =>
    later(() => {
      const layers = [layer('H', 'H.CHOP.TG', 'ai'), layer('D', 'D.TG.CAN', 'ai'), layer('Q', 'Q.CHAN.DINH', 'ai'), layer('C', 'C.GOC.MP-MP', 'ai')];
      current = decide(layers, [...current.messages, { role: 'assistant', text: 'Tôi đã đọc đề và tìm bài tương tự.' }]);
      return current;
    }),
};
