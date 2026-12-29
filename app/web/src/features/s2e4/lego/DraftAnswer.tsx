/** Ô đáp số của bài và bản nháp: đáp số (hoặc câu không có đáp số chung) và các dòng cờ của bài gốc. */
import { MathText } from '../../../shared/math/MathText.tsx';
import { typesetPlain } from '../../../shared/math/math.ts';
import { draftAnswerLabel } from './logic.ts';
import { draftFlags } from './solution.ts';
import { Warnings } from './SolutionSteps.tsx';
import type { Draft } from './types.ts';

export function Answer({ answer, checked, label = checked ? 'Đáp số:' : 'Đáp số (máy chưa kiểm):' }: { answer: string; checked: boolean; label?: string }) {
  return (
    <div className={`lg-answer${checked ? '' : ' unchecked'}`} data-testid="s2e4-lego-answer">
      <b>{label}</b> <MathText text={typesetPlain(answer)} inline />
    </div>
  );
}

/**
 * Bản nháp và màn sau chốt. PO-124 điểm 1: có lời giải mà không có đáp số chung thì nói ở đúng chỗ ô đáp số.
 * PO-125 điểm 1: cờ của bài gốc đi theo; đã nói lý do của cờ chặn thì không nói câu "không có đáp số chung".
 */
export function DraftAnswer({ draft }: { draft: Draft }) {
  const { lines, blocked } = draftFlags(draft);
  return (
    <>
      {draft.answer ? (
        <Answer answer={draft.answer} checked={draft.machine === 'ok'} label={draftAnswerLabel(draft)} />
      ) : (
        draft.solution &&
        !blocked && (
          <div className="lg-answer unchecked" data-testid="s2e4-lego-no-answer">
            Bài không có đáp số chung — thầy cô xem kết quả trong lời giải.
          </div>
        )
      )}
      {lines.length > 0 && (
        <div data-testid="s2e4-lego-draft-flags">
          <Warnings lines={lines} />
        </div>
      )}
    </>
  );
}
