import { useState } from 'react';
import { typesetPlain } from '../../../shared/math/math.ts';
import { MathText } from '../../../shared/math/MathText.tsx';
import { Icon } from '../../../shared/ui/Icon.tsx';
import { ItemPanel } from './ItemPanel.tsx';
import { GradeChip } from './GradeChip.tsx';
import { missingCondition, plainFigureNotes, sortSuggestions, tierLabel, type Primary } from './logic.ts';
import type { LegoAction, Session, Suggestion } from './types.ts';

function TierChip({ s }: { s: Suggestion }) {
  return (
    <span className={`chip ${s.tier === 1 ? 'grn' : 'yel'}`} data-testid="s2e4-lego-tier">
      <Icon name={s.tier === 1 ? 'check' : 'info'} />
      {tierLabel(s)}
    </span>
  );
}

/** Danh sách bài gợi ý + bài đang chọn (ItemPanel). Không khớp đủ thì nói chỗ thiếu trước (TECH §3(c)). */
export function Suggestions({
  session,
  primary,
  busy,
  hasDraft,
  onAction,
}: {
  session: Session;
  primary: Primary;
  busy: boolean;
  hasDraft: boolean;
  onAction: (a: LegoAction) => void;
}) {
  const list = sortSuggestions(session.suggestions);
  const [picked, setPicked] = useState<string | null>(null);
  const item = list.find((s) => s.code === picked) ?? list[0];
  const exact = list.some((s) => s.tier === 1);
  const missing = missingCondition(session);
  const cls = (kind: Primary) => (primary === kind ? 'btn' : 'btn ghost');
  const sessionId = session.id;

  const canCreate = session.actions.includes('tao-moi') || !exact;
  const createNew = () => onAction({ type: 'create', sessionId });
  const changeConditions = () => onAction({ type: 'change-conditions', sessionId });
  const create = canCreate && (
    <button type="button" className={cls('create')} disabled={busy} onClick={createNew} data-testid="s2e4-lego-create">
      <Icon name="spark" />
      Tạo mới với AI
    </button>
  );
  const change = (
    <button type="button" className="btn ghost" disabled={busy} onClick={changeConditions} data-testid="s2e4-lego-change">
      <Icon name="redo" />
      Đổi điều kiện
    </button>
  );

  return (
    <>
      {session.suggestionNote && (
        <p className="lg-small" role="status" data-testid="s2e4-lego-suggestion-note">
          {session.suggestionNote}
        </p>
      )}
      {!exact && (
        <section className="card s2e4-card">
          <div className="lg-miss" role="status" data-testid="s2e4-lego-miss">
            <Icon name="warn" inline />
            <MathText text={item ? `Chưa có bài khớp đủ.${missing ? ` Thiếu: ${missing}.` : ''}` : 'Chưa có bài nào gần điều kiện này.'} inline />
          </div>
          {!item && <p className="lg-small">Thầy cô đổi điều kiện, hoặc tạo đề mới.</p>}
        </section>
      )}
      {item ? (
        <div className={list.length > 1 ? 'lg-split' : 'lg-one'}>
          {list.length > 1 && (
            <section className="card s2e4-card">
              <h2 className="s2e4-h">Bài gợi ý</h2>
              <ul className="lg-list">
                {list.map((s) => (
                  <li key={s.code}>
                    <button
                      type="button"
                      className={s.code === item.code ? 'on' : ''}
                      aria-pressed={s.code === item.code}
                      onClick={() => setPicked(s.code)}
                      data-testid={`s2e4-lego-item-${s.code}`}
                    >
                      <span className="lg-clamp">
                        <MathText text={typesetPlain(plainFigureNotes(s.stem))} inline />
                      </span>
                      <span className="lg-chips">
                        <TierChip s={s} />
                        <GradeChip of={s} />
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          )}
          <ItemPanel
            key={item.code}
            code={item.code}
            preview={item}
            exact={exact}
            chips={<TierChip s={item} />}
            primary={primary}
            busy={busy}
            hasDraft={hasDraft}
            onUse={() => onAction({ type: 'use', sessionId, itemCode: item.code })}
            onEdit={() => onAction({ type: 'edit', sessionId, itemCode: item.code })}
            onNext={list.length > 1 ? () => setPicked(list[(list.indexOf(item) + 1) % list.length]!.code) : undefined}
            onCreate={canCreate ? createNew : undefined}
            onChange={exact ? undefined : changeConditions}
          />
        </div>
      ) : (
        <div className="s2e4-row">
          {create}
          {change}
        </div>
      )}
    </>
  );
}
