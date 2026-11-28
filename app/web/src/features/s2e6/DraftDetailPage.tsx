import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router';
import { ErrorNotice } from '../../shared/ui/ErrorNotice.tsx';
import { Icon } from '../../shared/ui/Icon.tsx';
import { MathText } from '../../shared/math/MathText.tsx';
import { fromScene } from '../../shared/viewer/adapter.ts';
import { Figure3DViewer } from '../../shared/viewer/Figure3DViewer.tsx';
import type { Scene } from '../../shared/scene/types.ts';
import { formatVnDateTime } from '../../shared/time/vnTime.ts';
import { fetchDraft, type DraftView } from '../s2e3/api.ts';
import './s2e6.css';
import './uat79.css';

/**
 * T-261128-79 · UAT-04: chi tiết một đề trong "Đề của tôi" (/gv/de-cua-toi/:id) cho MỌI trạng thái: chữ đề (danh sách
 * câu con, KaTeX), trạng thái, hình (nếu máy đã dựng), lời giải từng bước; lối sửa: "Soát / sửa lời giải", "Mở trong Kho
 * của tôi" (thêm lời giải, trình chiếu) và "Sửa đề / dựng lại hình" (màn Thêm đề).
 */
export function DraftDetailPage() {
  const { id = '' } = useParams();
  const [draft, setDraft] = useState<DraftView | null>(null);
  const [error, setError] = useState<unknown>(null);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let live = true;
    fetchDraft(id)
      .then((d) => live && setDraft(d))
      .catch((e: unknown) => live && setError(e));
    return () => {
      live = false;
    };
  }, [id, attempt]);
  const scene = draft?.result?.scene as Scene | null | undefined;
  const solid = useMemo(() => (scene && draft?.result?.sceneKind !== 'plane' ? fromScene(scene) : null), [scene, draft?.result?.sceneKind]);

  if (error)
    return (
      <ErrorNotice
        error={error}
        onRetry={() => {
          setError(null);
          setAttempt((n) => n + 1);
        }}
        testId="s2e6-draft-error"
      />
    );
  if (!draft) return <p className="muted" data-testid="s2e6-draft-loading">Đang tải đề…</p>;
  const r = draft.result;
  const docId = r?.docId ?? null;

  return (
    <div className="s2e6-page" data-testid="s2e6-draft" data-status={draft.status}>
      <div className="s2e6-head">
        <Link className="btn ghost" to="/gv/de-cua-toi" data-testid="s2e6-draft-back">
          <Icon name="prev" />
          Đề của tôi
        </Link>
        <h1 className="s2e6-title">Chi tiết đề</h1>
      </div>
      <div className="card s2e6-detail">
        <div className="s2e6-labels" data-testid="s2e6-draft-labels">
          <span className="chip">{draft.statusLabel}</span>
          {r ? <span className={`chip ${r.machineLabel === 'Đã kiểm chứng' ? 'grn' : 'yel'}`}>{r.machineLabel}</span> : null}
          {r ? <span className="chip">{r.humanLabel}</span> : null}
          <span className="muted small">{formatVnDateTime(draft.createdAt)}</span>
        </div>
        <div className="s2e6-statement" data-math data-testid="s2e6-draft-statement">
          <MathText text={draft.statement || '(đề trống)'} as="div" />
        </div>
      </div>
      <div className="card s2e6-detail" data-testid="s2e6-draft-figure">
        <h2 className="s2e6-sub">Hình</h2>
        {solid ? (
          <div className="s2e6-draft-viewer">
            <Figure3DViewer solid={solid} lock="open" readOnly />
          </div>
        ) : (
          <p className="muted" data-testid="s2e6-draft-nofigure">
            {r?.sceneKind === 'plane' ? 'Hình phẳng: xem ở màn Soát lời giải.' : 'Chưa có hình (máy chưa dựng được).'}
          </p>
        )}
      </div>
      <div className="card s2e6-detail" data-testid="s2e6-draft-solution">
        <h2 className="s2e6-sub">Lời giải</h2>
        {r && r.steps.length > 0 ? (
          <ol className="s2e6-draft-steps">
            {r.steps.map((s, i) => (
              <li key={i} data-math data-testid={`s2e6-draft-step-${i + 1}`}>
                <MathText text={s} as="div" />
              </li>
            ))}
          </ol>
        ) : (
          <p className="muted">Chưa có lời giải.</p>
        )}
      </div>
      <div className="s2e6-row" data-testid="s2e6-draft-actions">
        {docId ? (
          <>
            <Link className="btn" to={`/gv/soat-loi-giai/${docId}`} data-testid="s2e6-draft-review">
              <Icon name="pencil" />
              Soát / sửa lời giải
            </Link>
            <Link className="btn ghost" to={`/gv/kho-de-cua-toi/de/${docId}`} data-testid="s2e6-draft-doc">
              <Icon name="layers" />
              Mở trong Kho của tôi
            </Link>
          </>
        ) : null}
        <Link className="btn ghost" to="/gv/them-de" data-testid="s2e6-draft-edit">
          <Icon name="redo" />
          Sửa đề / dựng lại hình
        </Link>
      </div>
    </div>
  );
}
