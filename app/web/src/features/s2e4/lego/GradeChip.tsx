/** PO-110: thẻ lớp trung tính; bài chưa xác định lớp thì không có gì. */
import { gradeLabel } from './solution.ts';
import type { Item } from './types.ts';

export function GradeChip({ of }: { of: Pick<Item, 'grades' | 'gradesLegacy'> }) {
  const label = gradeLabel(of);
  return (
    label && (
      <span className="chip" data-testid="s2e4-lego-grade">
        {label}
      </span>
    )
  );
}
