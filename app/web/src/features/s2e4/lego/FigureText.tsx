import { typesetSolution } from '../../../shared/math/math.ts';
import { MathText } from '../../../shared/math/MathText.tsx';
import { FIGURE_NOTE, splitFigureNotes } from './logic.ts';

/** Đề / lời giải: dấu giữ chỗ hình của tài liệu gốc hiện thành ghi chú mờ, không phải chữ của bài. */
export function FigureText({ text }: { text: string }) {
  const segments = splitFigureNotes(text);
  if (!segments.some((s) => 'note' in s)) return <MathText text={typesetSolution(text)} as="div" />;
  return segments.map((s, i) =>
    'note' in s ? (
      <div key={i}>
        {s.note && `${s.note} `}
        <em className="lg-fignote">{FIGURE_NOTE}</em>
      </div>
    ) : s.text.trim() ? (
      <MathText key={i} text={typesetSolution(s.text.trim())} as="div" />
    ) : null,
  );
}
