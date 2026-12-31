import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import { ApiError } from '../../../shared/api/errors.ts';
import { useFeatures } from '../../../shared/flags/useFeatures.tsx';
import { MathText } from '../../../shared/math/MathText.tsx';
import { tid } from '../../../shared/testid.ts';
import { formatVnDateTime } from '../../../shared/time/vnTime.ts';
import { ErrorNotice } from '../../../shared/ui/ErrorNotice.tsx';
import { Icon } from '../../../shared/ui/Icon.tsx';
import { ExamExportPanel } from '../../s5e2/export/ExamExportPanel.tsx';
import { examApi, TYPE_LABEL, vn, type ExamSetDto, type QuestionDto } from '../../s5e2/examApi.ts';
import { paperWarnings } from '../paper.ts';
import { useMoreHint } from '../useMoreHint.ts';
import { libraryApi } from './api.ts';
import { Keys } from './Keys.tsx';
import { approveMessages, isStale, MSG, TRAY_PREFIX } from './logic.ts';
import { useRailGap } from './useRailGap.ts';
import './library.css';

/** Giỏ sửa đề giữ trên máy không còn đúng sau khi đề đổi ở màn này. */
function dropSavedTray(id: string) {
  try {
    for (const k of Object.keys(sessionStorage)) if (k.startsWith(TRAY_PREFIX) && k.endsWith(`:${id}`)) sessionStorage.removeItem(k);
  } catch {
    /* bỏ qua */
  }
}

/** Duyệt đề thư viện (/gv/ra-de/:id, A02-SC3…SC5, FC1, FC2; F04-SC7: công tắc tắt vẫn đọc và duyệt được). */
export function LibraryReview({ set, onSet }: { set: ExamSetDto; onSet: (s: ExamSetDto) => void }) {
  const quiz = !!useFeatures()?.quizEnabled;
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<unknown>(null);
  const [blocked, setBlocked] = useState<string[]>([]);
  const alert = useRef<HTMLDivElement>(null);
  const root = useRef<HTMLElement>(null);
  useMoreHint(root);
  useRailGap(root);
  useEffect(() => {
    if (blocked.length) alert.current?.focus();
  }, [blocked]);

  const cau = set.variants?.[0]?.cau ?? [];
  const draft = set.status === 'draft';
  const editable = draft && quiz;
  const unchecked = set.uncheckedAi ?? 0;
  const total = Math.round(cau.reduce((s, q) => s + q.diem, 0) * 100) / 100;
  // đề giữ từ trước khi kho đổi luật lọc vẫn có thể còn câu cần hình: duyệt được, giao thì không (A03-SC5, FC5)
  const warnings = quiz ? paperWarnings(cau) : [];

  async function run(what: string, call: () => Promise<ExamSetDto>) {
    setBusy(what);
    setError(null);
    setBlocked([]);
    try {
      onSet(await call());
    } catch (e) {
      // 409: trạng thái ở máy chủ đã khác (máy khác duyệt, còn câu chưa kiểm): đọc lại rồi mới ghép câu
      const fresh = e instanceof ApiError && e.status === 409 ? await examApi.get(set.id).catch(() => null) : null;
      if (fresh) onSet(fresh);
      // chỉ "Bỏ câu" gửi `version` ở màn này (PO-148)
      const why = isStale(e) ? [MSG.removeStale] : what === 'approve' ? approveMessages(e, (fresh ?? set).uncheckedAi ?? 0) : [];
      if (why.length) setBlocked(why);
      else setError(e);
    } finally {
      setBusy(null);
    }
  }

  const remove = (q: QuestionDto) =>
    run(q.id_cau, async () => {
      const saved = await libraryApi.save(set.id, {
        name: set.name,
        minutes: set.params?.minutes ?? 45,
        points: set.params?.points ?? {},
        questions: cau.filter((x) => x.id_cau !== q.id_cau).map((x) => x.id_cau),
        version: set.version,
      });
      dropSavedTray(set.id);
      return saved;
    });

  function nextUnchecked() {
    const q = cau.find((x) => x.dap_an_ai && !x.da_kiem);
    const box = q && document.getElementById(`dt-check-${q.so}`);
    box?.scrollIntoView({ block: 'center' });
    box?.focus();
  }

  const editLink = editable && (
    <Link className="btn ghost dt-touch dt-self" to={`/gv/ra-de/thu-vien?de=${encodeURIComponent(set.id)}`} data-testid="dt-edit">
      Thêm / bỏ câu
    </Link>
  );
  return (
    <section className="card s5e2-page dt-review" ref={root} data-testid={tid('s5e2', 'set')}>
      <p className="small">
        <Link to="/gv/ra-de">‹ Ra đề</Link>
      </p>
      <h1 className="s5e2-title">{set.name}</h1>
      <p className="s5e2-meta">
        <span className={draft ? 'chip yel' : 'chip grn'} data-testid={tid('s5e2', 'nhan-nguoi')}>
          {set.humanLabel}
        </span>{' '}
        <span className="small muted" data-testid="dt-summary">
          {cau.length} câu · {vn(total)} / 10 điểm
          {set.approvedAt ? ` · duyệt lúc ${formatVnDateTime(set.approvedAt)}` : ''}
        </span>
      </p>
      {draft && unchecked > 0 && (
        <div className="dt-row">
          <span data-testid="dt-unchecked">Còn {unchecked} câu AI chưa kiểm</span>
          <button type="button" className="btn ghost dt-touch" data-testid="dt-next-unchecked" onClick={nextUnchecked}>
            Tới câu chưa kiểm
          </button>
        </div>
      )}
      {warnings.length > 0 && (
        <div className="dt-warn" data-testid="dt-paper-warn">
          {warnings.map((m) => (
            <div key={m}>{m}</div>
          ))}
        </div>
      )}
      {editLink}
      {blocked.length > 0 && (
        <div className="alert" role="alert" tabIndex={-1} ref={alert} data-testid="dt-blocked">
          {blocked.map((m) => (
            <div key={m}>{m}</div>
          ))}
        </div>
      )}
      {error ? <ErrorNotice error={error} testId={tid('s5e2', 'error')} /> : null}
      {cau.length === 0 && <p className="empty">{MSG.empty}</p>}
      <ol className="s5e2-questions" data-testid={tid('s5e2', 'cau-list')}>
        {cau.map((q) => (
          <li className="s5e2-q" key={q.id_cau} data-testid={tid('s5e2', 'cau', q.so)} data-id-cau={q.id_cau}>
            <div className="s5e2-q-head">
              <strong>Câu {q.so}.</strong>
              <span className="small muted">
                {TYPE_LABEL[q.loai_cau] ?? q.loai_cau} · {vn(q.diem)} điểm · {q.ten_nguon}
              </span>
              {(q.dap_an_ai || q.loi_giai_ai) && <span className="chip yel">AI soạn</span>}
              {editable && (
                <button type="button" className="btn ghost dt-touch" disabled={busy !== null} aria-label={`Bỏ câu ${q.id_cau}`}
                  data-testid={`dt-remove-${q.id_cau}`} onClick={() => remove(q)}>
                  Bỏ câu
                </button>
              )}
            </div>
            <MathText as="div" className="s5e2-math dt-text" text={q.de_bai} />
            <Keys q={q} show />
            {q.loi_giai && (
              <details>
                <summary className="dt-summary">Lời giải{q.loi_giai_ai ? ' (AI soạn)' : ''}</summary>
                <MathText as="div" className="dt-text" text={q.loi_giai} />
              </details>
            )}
            {q.dap_an_ai && (
              <div className="dt-aicheck">
                {draft && (
                  <p className="dt-warn" id={`dt-why-${q.so}`}>
                    {MSG.aiCheck}
                  </p>
                )}
                {editable && (
                  <label className="dt-check">
                    <input type="checkbox" id={`dt-check-${q.so}`} data-testid={`dt-checked-${q.so}`} checked={!!q.da_kiem} disabled={busy !== null}
                      aria-label={`Tôi đã kiểm đáp án câu ${q.so}`} aria-describedby={`dt-why-${q.so}`}
                      onChange={(e) => {
                        const on = e.target.checked;
                        void run(q.id_cau, () => (on ? libraryApi.check(set.id, q.id_cau) : libraryApi.uncheck(set.id, q.id_cau)));
                      }} />
                    Tôi đã kiểm đáp án
                  </label>
                )}
                {q.da_kiem && (
                  <p className="small muted" data-testid={`dt-checked-by-${q.so}`}>
                    Đã kiểm: {q.da_kiem.ten}, {formatVnDateTime(q.da_kiem.luc)}
                  </p>
                )}
              </div>
            )}
          </li>
        ))}
      </ol>
      {draft && (
        <div className="dt-approve">
          <button type="button" className="btn dt-touch" disabled={busy !== null} data-testid={tid('s5e2', 'duyet')}
            onClick={() => run('approve', () => examApi.approve(set.id))}>
            <Icon name="check" /> {busy === 'approve' ? 'Đang duyệt…' : 'Duyệt bộ đề'}
          </button>
        </div>
      )}
      {!draft && quiz && warnings.length === 0 && (
        <Link className="btn dt-touch dt-self" to="/gv/bai-co-cham" data-testid="dt-assign-link">
          Giao cho lớp
        </Link>
      )}
      <ExamExportPanel setId={set.id} codes={(set.variants ?? []).map((v) => v.code)} />
    </section>
  );
}
