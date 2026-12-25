import { useState } from 'react';
import { MathText } from '../../../shared/math/MathText.tsx';
import { Icon } from '../../../shared/ui/Icon.tsx';
import { missingCondition, sortSuggestions, tierLabel, type Primary } from './logic.ts';
import type { LegoAction, Session, Suggestion } from './types.ts';

const SOLUTION = {
  nguon: 'Lời giải theo đề gốc',
  ai: 'Lời giải của AI — cần thầy cô kiểm lại',
  'nguoi-dung': 'Lời giải đã được thầy cô kiểm',
} as const;

function TierChip({ s }: { s: Suggestion }) {
  return (
    <span className={`chip ${s.tier === 1 ? 'grn' : 'yel'}`} data-testid="s2e4-lego-tier">
      <Icon name={s.tier === 1 ? 'check' : 'info'} />
      {tierLabel(s)}
    </span>
  );
}

/** Danh sách bài gợi ý + đề của bài đang chọn. Không khớp đủ thì nói chỗ thiếu trước (TECH §3(c)). */
export function Suggestions({
  session,
  primary,
  busy,
  onAction,
}: {
  session: Session;
  primary: Primary;
  busy: boolean;
  onAction: (a: LegoAction) => void;
}) {
  const list = sortSuggestions(session.suggestions);
  const [picked, setPicked] = useState<string | null>(null);
  const item = list.find((s) => s.code === picked) ?? list[0];
  const exact = list.some((s) => s.tier === 1);
  const missing = missingCondition(session);
  const cls = (kind: Primary) => (primary === kind ? 'btn' : 'btn ghost');
  const sessionId = session.id;

  const create = (session.actions.includes('tao-moi') || !exact) && (
    <button type="button" className={cls('create')} disabled={busy} onClick={() => onAction({ type: 'create', sessionId })} data-testid="s2e4-lego-create">
      <Icon name="spark" />
      Tạo mới với AI
    </button>
  );
  const change = (
    <button type="button" className="btn ghost" disabled={busy} onClick={() => onAction({ type: 'change-conditions', sessionId })} data-testid="s2e4-lego-change">
      <Icon name="redo" />
      Đổi điều kiện
    </button>
  );

  return (
    <>
      {!exact && (
        <section className="card s2e4-card">
          <div className="lg-miss" role="status" data-testid="s2e4-lego-miss">
            <Icon name="warn" inline />
            <MathText text={`Chưa có bài khớp đủ.${missing ? ` Thiếu: ${missing}.` : ''}`} inline />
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
                        <MathText text={s.stem} inline />
                      </span>
                      <TierChip s={s} />
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          )}
          <section className="card s2e4-card" data-testid="s2e4-lego-detail">
            <div className="s2e4-row">
              <h2 className="s2e4-h">{exact ? 'Đề bài' : 'Bài gần nhất'}</h2>
              <span className="s2e4-grow" />
              <TierChip s={item} />
              <span className={`chip${item.solutionSource ? '' : ' yel'}`}>
                <Icon name={item.solutionSource ? 'file' : 'info'} />
                {item.solutionSource ? SOLUTION[item.solutionSource] : 'Chưa có lời giải'}
              </span>
            </div>
            <div className="lg-text" data-math>
              <MathText text={item.stem} as="div" />
              {item.parts.length > 0 && (
                <ul className="lg-parts">
                  {item.parts.map((p, i) => (
                    <li key={i}>
                      <MathText text={p} inline />
                    </li>
                  ))}
                </ul>
              )}
            </div>
            <div className="s2e4-row">
              <button
                type="button"
                className={cls('use')}
                disabled={busy}
                onClick={() => onAction({ type: 'use', sessionId, itemCode: item.code })}
                data-testid="s2e4-lego-use"
              >
                <Icon name="check" />
                {exact ? 'Dùng bài này' : 'Dùng bài gần nhất'}
              </button>
              {exact && (
                <button type="button" className="btn ghost" disabled={busy} onClick={() => onAction({ type: 'edit', sessionId, itemCode: item.code })} data-testid="s2e4-lego-edit">
                  <Icon name="pencil" />
                  Chỉnh đề
                </button>
              )}
              {create}
              {!exact && change}
            </div>
          </section>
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
