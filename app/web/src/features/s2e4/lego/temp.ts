/**
 * DỮ LIỆU TẠM của FE-1 (TECH-LEGO-UX §4.4: temp1 = phiên chat, temp2 = bài gợi ý). Chưa có máy chủ.
 * Bước nối API (FE-4): viết `api.ts` cùng kiểu `LegoClient`, đổi MỘT dòng import trong LegoPage.tsx rồi xoá tệp này.
 * Gõ "#loi" để xem trạng thái lỗi, "#cham" để xem trạng thái chờ lâu (nút Dừng).
 */
import type { Choice, Layer, LegoClient, Message, NextQuestion, Session, Suggestion } from './types.ts';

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

export const legoClient: LegoClient = {
  temp: true,
  open: () => later(() => (current = blank()), 0),
  send: (_id, text) =>
    later(
      () => {
        if (text.includes('#loi')) throw new Error('temp');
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
};
