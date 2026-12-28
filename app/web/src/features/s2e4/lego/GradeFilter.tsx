/** PO-110: lớp lọc ở màn soạn đề. Câu chữ, danh sách nút đều theo máy chủ (FE-BE-CONTRACT §14.1). */
import { Icon } from '../../../shared/ui/Icon.tsx';
import { gradeEmptyButtons, gradeTenReply, type GradeEmptyAction, type Primary } from './logic.ts';
import type { Choice, LegoAction, Session } from './types.ts';

/** Hàng riêng cạnh lựa chọn bước tiếp; không thay câu hỏi đang hỏi. */
export function GradeRow({ options, busy, onPick }: { options?: Choice[] | null; busy: boolean; onPick: (code: string) => void }) {
  if (!options?.length) return null;
  return (
    <div className="s2e4-row" role="group" aria-label="Lọc theo lớp" data-testid="s2e4-lego-grade-options">
      {options.map((o) => (
        <button type="button" key={o.code} className="btn ghost" disabled={busy} onClick={() => onPick(o.code)}>
          {o.name}
        </button>
      ))}
    </div>
  );
}

const ICONS = { 'bo-loc-lop': 'x', 'doi-dieu-kien': 'redo', 'tao-moi': 'spark' } as const;

export function GradeEmptyCard({
  session,
  primary,
  onDrop,
  onAction,
}: {
  session: Session;
  primary: Primary;
  onDrop: () => void;
  onAction: (a: LegoAction) => void;
}) {
  const empty = session.gradeEmpty;
  if (!empty) return null;
  const sessionId = session.id;
  const run: Record<GradeEmptyAction, () => void> = {
    'bo-loc-lop': onDrop,
    'doi-dieu-kien': () => onAction({ type: 'change-conditions', sessionId }),
    'tao-moi': () => onAction({ type: 'create', sessionId }),
  };
  const filled = (a: GradeEmptyAction) => (a === 'tao-moi' && primary === 'create') || (a === 'bo-loc-lop' && primary === 'drop-grade');
  return (
    <section className="card s2e4-card" data-testid="s2e4-lego-grade-empty">
      <div className="lg-miss" role="status">
        <Icon name="warn" inline />
        {empty.message}
      </div>
      <div className="s2e4-row">
        {gradeEmptyButtons(empty.actions).map(({ action, label }) => (
          <button type="button" key={action} className={filled(action) ? 'btn' : 'btn ghost'} onClick={() => run[action]()}>
            <Icon name={ICONS[action]} />
            {label}
          </button>
        ))}
      </div>
    </section>
  );
}

/** Câu "lớp 10" nằm ngoài khối trao đổi đang gấp (màn hẹp). */
export function GradeTenNote({ messages }: { messages: Session['messages'] }) {
  const reply = gradeTenReply(messages);
  return (
    reply && (
      <p className="lg-small" role="status" data-testid="s2e4-lego-grade-ten">
        {reply}
      </p>
    )
  );
}
