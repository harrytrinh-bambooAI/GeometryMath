/** Câu khiến đề không giao được ở bản 1 (MSG-DT-23, 24), để màn duyệt đề nói trước khi thầy cô bấm giao. */
import { MSG } from './library/logic.ts';

/**
 * Chép luật `content.api.FigureMention` của máy chủ (đề trả về chưa có cờ). Máy chủ vẫn là cổng chặn lúc giao (409
 * HAS_FIGURE); đổi luật bên đó thì đổi cả ở đây.
 */
const FIGURE =
  /\\includegraphics|\\begin\{tikzpicture\}|<svg|<img|!\[|hình (vẽ|bên|dưới|trên)|(?<!hình nào trong các )hình sau|hình minh ho[aạ] sơ đồ/iu;
const GIVABLE = ['tn4', 'dung-sai', 'tra-loi-ngan'];

/** Phần của câu trong đề (`QuestionDto`) mà luật này đọc; khai riêng để ca `node --test` không kéo theo lớp gọi mạng. */
export interface PaperQuestion {
  so: number;
  loai_cau: string;
  de_bai: string;
  phuong_an?: Record<string, string>;
  y?: Array<{ nhan?: string; menh_de: string }>;
}

const needsFigure = (q: PaperQuestion) =>
  [q.de_bai, ...Object.values(q.phuong_an ?? {}), ...(q.y ?? []).map((y) => y.menh_de)].some((t) => FIGURE.test(t));
const numbers = (qs: PaperQuestion[]) => qs.map((q) => `câu ${q.so}`).join(', ');

export function paperWarnings(cau: PaperQuestion[]): string[] {
  const essay = cau.filter((q) => !GIVABLE.includes(q.loai_cau));
  const figure = cau.filter(needsFigure);
  return [...(essay.length ? [MSG.essay(numbers(essay))] : []), ...(figure.length ? [MSG.figure(numbers(figure))] : [])];
}
