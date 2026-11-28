/**
 * T-261128-79 · UAT-07 (owner UAT 28/11: "text viết liền rất không tốt, phải trình bày các ý dưới dạng bullet point").
 * Tách một chuỗi nội dung (đề có câu con, lời giải, gợi ý, bài giảng, câu trả lời AI, thông báo…) thành khối:
 * đoạn dẫn + danh sách. Không phụ thuộc trình duyệt (node --test). Dùng trong <MathText> nên MỌI màn hưởng.
 * - Theo dòng: ≥ 2 dòng liên tiếp mở đầu bằng dấu ý ("1.", "1)", "a)", "(1)", "-", "•") thành một danh sách; dòng
 *   không có dấu nằm giữa hai ý là phần nối tiếp của ý trước (ví dụ "Vì sao: …").
 * - Trong một dòng: dãy dấu ý tăng dần 1, 2, 3… / (1), (2)… / a), b)… (≥ 2 ý) thành danh sách; phần trước ý đầu là
 *   đoạn dẫn. Bỏ qua dấu nằm trong công thức ($…$), số thập phân và "Bài 1.", "Câu 2.", "Bước 3."…
 * - GIỮ NGUYÊN chữ của mỗi ý (kể cả dấu "1.", "a)"): không đổi nội dung đề/lời giải (Ngoài phạm vi UAT-07); danh sách
 *   chỉ đổi cách trình bày (list-style: none, thụt lề treo).
 */
export type Block = { kind: 'p'; text: string } | { kind: 'list'; ordered: boolean; items: string[] };

const LINE_MARK = /^(?:\d{1,2}[.)]|[a-hA-H][.)]|\(\d{1,2}\)|\([a-h]\)|[-•*–])\s+/;
const UNORDERED = /^[-•*–]\s+/;
const BLOCKED_BEFORE = /(?:Bài|bài|Câu|câu|Bước|bước|Ví dụ|ví dụ|Hình|hình|Mục|mục|Phần|phần|Chương|chương|Lớp|lớp|Đề|đề|số|Số|trang|Trang)\s*$/;

/** Khoảng [đầu, cuối) của các đoạn công thức để không cắt ngang biểu thức. */
function mathRanges(t: string): Array<[number, number]> {
  const out: Array<[number, number]> = [];
  const re = /\$\$[\s\S]*?\$\$|\$[^$\n]*\$|\\\([\s\S]*?\\\)|\\\[[\s\S]*?\\\]/g;
  for (const m of t.matchAll(re)) out.push([m.index ?? 0, (m.index ?? 0) + m[0].length]);
  return out;
}
const inside = (r: Array<[number, number]>, i: number) => r.some(([a, b]) => i >= a && i < b);

type Seq = { kind: 'num' | 'paren' | 'alpha' | 'bullet'; re: RegExp; value: (m: RegExpExecArray) => number };
const SEQS: Seq[] = [
  { kind: 'num', re: /(^|[\s:;])(\d{1,2})[.)](?=\s+\S)/g, value: (m) => Number(m[2]) },
  { kind: 'paren', re: /(^|[\s:;,])\((\d{1,2})\)(?=\s*\S)/g, value: (m) => Number(m[2]) },
  { kind: 'alpha', re: /(^|[\s:;,.])([a-h])\)(?=\s+\S)/g, value: (m) => m[2]!.charCodeAt(0) - 96 },
];

/** Tìm danh sách trong MỘT dòng; null nếu không có ≥ 2 ý. */
export function inlineList(t: string): { intro: string; items: string[]; ordered: boolean } | null {
  const ranges = mathRanges(t);
  for (const s of SEQS) {
    const hits: number[] = [];
    let want = 1;
    s.re.lastIndex = 0;
    for (let m = s.re.exec(t); m; m = s.re.exec(t)) {
      const at = (m.index ?? 0) + m[1]!.length;
      if (inside(ranges, at)) continue;
      if (s.kind === 'num' && BLOCKED_BEFORE.test(t.slice(Math.max(0, at - 12), at))) continue;
      if (s.kind === 'num' && /\d[.,]$/.test(t.slice(0, at))) continue;
      const v = s.value(m);
      if (v === want) {
        hits.push(at);
        want++;
      } else if (v === 1 && hits.length < 2) {
        // dãy mới bắt đầu lại từ 1 (dãy trước chưa đủ 2 ý)
        hits.length = 0;
        hits.push(at);
        want = 2;
      }
    }
    if (hits.length >= 2) {
      const items = hits.map((h, i) => t.slice(h, hits[i + 1] ?? t.length).trim()).filter(Boolean);
      return { intro: t.slice(0, hits[0]).trim(), items, ordered: true };
    }
  }
  // dấu chấm tròn trong dòng: "• ý 1 • ý 2"
  const ranges2 = ranges;
  const bullets = [...t.matchAll(/•/g)].map((m) => m.index ?? 0).filter((i) => !inside(ranges2, i));
  if (bullets.length >= 2) {
    const items = bullets.map((h, i) => t.slice(h, bullets[i + 1] ?? t.length).trim()).filter((x) => x.length > 1);
    if (items.length >= 2) return { intro: t.slice(0, bullets[0]).trim(), items, ordered: false };
  }
  return null;
}

function pushParagraph(out: Block[], line: string) {
  const l = inlineList(line);
  if (!l) {
    out.push({ kind: 'p', text: line });
    return;
  }
  if (l.intro) out.push({ kind: 'p', text: l.intro });
  out.push({ kind: 'list', ordered: l.ordered, items: l.items });
}

/** Tách nội dung thành khối đoạn / danh sách. Chuỗi không có ý nào: một khối 'p' (hoặc rỗng). */
export function toBlocks(input: string | null | undefined): Block[] {
  const text = (input ?? '').replace(/\r\n?/g, '\n');
  if (!text.trim()) return [];
  const lines = text
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);
  const out: Block[] = [];
  let i = 0;
  while (i < lines.length) {
    const line = lines[i]!;
    if (LINE_MARK.test(line)) {
      // gom các dòng có dấu ý liên tiếp (dòng không dấu nằm giữa hai ý = nối tiếp ý trước)
      const items: string[] = [line];
      let j = i + 1;
      while (j < lines.length) {
        const next = lines[j]!;
        if (LINE_MARK.test(next)) {
          items.push(next);
          j++;
        } else if (j + 1 < lines.length && LINE_MARK.test(lines[j + 1]!)) {
          items[items.length - 1] += `\n${next}`;
          j++;
        } else break;
      }
      if (items.length >= 2) {
        out.push({ kind: 'list', ordered: !items.every((x) => UNORDERED.test(x)), items });
        i = j;
        continue;
      }
    }
    pushParagraph(out, line);
    i++;
  }
  return out;
}

/** Có ít nhất một danh sách hoặc nhiều đoạn (cần trình bày theo khối thay vì một dòng liền). */
export function needsBlocks(blocks: Block[]): boolean {
  return blocks.length > 1 || blocks.some((b) => b.kind === 'list');
}
