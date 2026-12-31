/** Câu khiến đề không giao được ở bản 1 (MSG-DT-23, 24), để màn duyệt đề nói trước khi thầy cô bấm giao. */
import { MSG } from './library/logic.ts';

const GIVABLE = ['tn4', 'dung-sai', 'tra-loi-ngan'];

/** Phần của câu trong đề (`QuestionDto`) mà luật này đọc; khai riêng để ca `node --test` không kéo theo lớp gọi mạng. */
export interface PaperQuestion {
  so: number;
  loai_cau: string;
  /** máy chủ tính (PO-142); vắng thì coi như không cần hình, máy chủ vẫn chặn lúc giao (409 HAS_FIGURE) */
  can_hinh?: boolean;
}

const numbers = (qs: PaperQuestion[]) => qs.map((q) => `câu ${q.so}`).join(', ');

export function paperWarnings(cau: PaperQuestion[]): string[] {
  const essay = cau.filter((q) => !GIVABLE.includes(q.loai_cau));
  const figure = cau.filter((q) => q.can_hinh === true);
  return [...(essay.length ? [MSG.essay(numbers(essay))] : []), ...(figure.length ? [MSG.figure(numbers(figure))] : [])];
}
