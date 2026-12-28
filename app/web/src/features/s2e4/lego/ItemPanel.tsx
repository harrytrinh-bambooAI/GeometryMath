/**
 * FE-3: xem một bài kho (ItemPanel) và bản nháp đang chỉnh (DraftPanel), kèm lời giải có đúng MỘT nhãn nguồn
 * (mock v1.01 s3, s4, s5, s5b, c1, m*, n1, r2; REVIEW-DOM §6: DQ-LEGO-22, 23, 24).
 */
import { useEffect, useRef, useState } from 'react';
import { typesetEquation, typesetPlain } from '../../../shared/math/math.ts';
import { MathText } from '../../../shared/math/MathText.tsx';
import { ErrorNotice } from '../../../shared/ui/ErrorNotice.tsx';
import { Icon } from '../../../shared/ui/Icon.tsx';
import { SoonButton } from '../../../shared/ui/Soon.tsx';
import { ProposalPanel } from '../ProposalPanel.tsx';
import { FigureText } from './FigureText.tsx';
import { answerChecked, canConfirm, canFinalize, canRecheck, canReport, machineHint, mockTag, plainFigureNotes, solutionLabel, type Primary } from './logic.ts';
import { legoClient } from './client.ts';
import { AI_FULL, answerBox, draftHead, mixedAiParts, NOT_COMPARED, solutionGroups, solutionHead, warningLines } from './solution.ts';
import { GradeChip } from './GradeChip.tsx';
import { OriginGlyph } from './OriginIcon.tsx';
import { Match, SolutionSteps, Warnings } from './SolutionSteps.tsx';
import type { CheckResult, Draft, Item, SolutionSource, Suggestion } from './types.ts';

export const btn = (on: boolean) => (on ? 'btn' : 'btn ghost');

export function Statement({ stem, parts, figureNotice }: { stem: string; parts: string[]; figureNotice?: string | null }) {
  return (
    <>
      {figureNotice && (
        <p className="lg-small" data-testid="s2e4-lego-figure-notice">
          <Icon name="info" inline />
          {figureNotice}
        </p>
      )}
      <div className="lg-text" data-math>
        <FigureText text={stem} />
        {parts.length > 0 && (
          <ul className="lg-parts">
            {parts.map((p, i) => (
              <li key={i}>
                <MathText text={typesetPlain(plainFigureNotes(p))} inline />
              </li>
            ))}
          </ul>
        )}
      </div>
    </>
  );
}

function Answer({ answer, checked, label = checked ? 'Đáp số:' : 'Đáp số (máy chưa kiểm):' }: { answer: string; checked: boolean; label?: string }) {
  return (
    <div className={`lg-answer${checked ? '' : ' unchecked'}`} data-testid="s2e4-lego-answer">
      <b>{label}</b> <MathText text={typesetPlain(answer)} inline />
    </div>
  );
}

/** PO-124 điểm 1: bản nháp có lời giải mà không có đáp số chung thì nói ở đúng chỗ ô đáp số. */
export function NoAnswer() {
  return (
    <div className="lg-answer unchecked" data-testid="s2e4-lego-no-answer">
      Bài không có đáp số chung — thầy cô xem kết quả trong lời giải.
    </div>
  );
}

type Verdict = 'dung' | 'sai';

interface Solved {
  /** Lượt kiểm của chính thầy cô, máy chủ nhớ (BUG-LEGO-15). */
  myVerdict?: Verdict | null;
  solution: string | null;
  solutionSource: SolutionSource | null;
  confirmed: number;
  threshold: number;
  reported: boolean;
  aiComposed?: boolean;
  /** Chỉ bản nháp: nguồn theo bước (bài kho dùng `item.solutionOrigin`). */
  solutionOrigin?: Draft['solutionOrigin'];
}

/** Nhãn nguồn + lời giải + mời kiểm (lời giải luôn đứng trước nút kiểm). */
export function SolutionBlock({
  value,
  checkRef,
  locked = false,
  collapsed = false,
  item,
  onChecked,
}: {
  value: Solved;
  /** Bài kho (SOL-S1): đầu khối nguồn + lời giải chia bước. Bản nháp chưa có thẻ từng bước (S5, S6). */
  item?: Item;
  checkRef: string;
  locked?: boolean;
  collapsed?: boolean;
  onChecked?: (r: CheckResult) => void;
}) {
  const [result, setResult] = useState<CheckResult | null>(null);
  /** Lượt của chính thầy cô: máy chủ trả `myVerdict` (nếu có) nên tải lại trang vẫn nhớ. */
  const [mine, setMine] = useState<Verdict | null>(value.myVerdict ?? null);
  const tried = useRef<Verdict>('dung');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<unknown>(null);
  const source = result?.source ?? value.solutionSource;
  const reported = result?.reported ?? value.reported;
  const label = solutionLabel(source, result?.confirmed ?? value.confirmed, result?.threshold ?? value.threshold, reported, mixedAiParts(item?.solutionParts), !item?.solutionParts && !value.aiComposed && value.solutionOrigin === 'mixed');
  const groups = solutionGroups(item?.solutionParts, item?.flag);
  const head = item ? solutionHead({ ...item, solutionSource: source }) : draftHead(source, value.aiComposed, value.solutionOrigin);
  if ((!value.solution && !groups.length) || !label) return null;
  const check = (verdict: Verdict) => {
    tried.current = verdict;
    setBusy(true);
    setError(null);
    legoClient
      .check(checkRef, verdict)
      .then((r) => {
        setResult(r);
        setMine(verdict);
        onChecked?.(r);
      })
      .catch(setError)
      .finally(() => setBusy(false));
  };
  const text = groups.length ? (
    <SolutionSteps groups={groups} />
  ) : (
    <>
      <div className="lg-sol" data-math>
        <FigureText text={value.solution ?? ''} />
      </div>
      {/* BR-S2-05: bài kho còn chuỗi cũ hoặc AI sinh lúc bấm */}
      {item && <Match match={{ kind: 'plain', text: NOT_COMPARED, pair: null }} />}
    </>
  );
  return (
    <div className="lg-solution" data-testid="s2e4-lego-solution">
      {head && (
        <p className="lg-origin" data-testid="s2e4-lego-origin">
          {head === AI_FULL ? (
            <span className="chip yel">
              <OriginGlyph origin="ai" />
              {head}
            </span>
          ) : (
            head
          )}
        </p>
      )}
      <p className={`lg-label ${label.kind}`} data-testid="s2e4-lego-source">
        <Icon name={label.kind === 'ai' ? 'warn' : 'file'} inline />
        {label.text}
      </p>
      <Warnings lines={warningLines(item?.warnings, item?.answerPrinted)} />
      {collapsed ? (
        <details>
          <summary className="lg-link">
            <Icon name="file" />
            Xem lời giải từng bước
          </summary>
          {text}
        </details>
      ) : (
        text
      )}
      {label.kind !== 'nguon' && !locked && (
        <div className="s2e4-row">
          {label.count && (
            <span className="chip yel" data-testid="s2e4-lego-count">
              {label.count}
            </span>
          )}
          <span className="s2e4-grow" />
          {label.kind === 'ai' && (
            <>
              <button type="button" className="btn ghost" disabled={busy || !canConfirm({ ...value, solutionSource: source, reported }, mine)} onClick={() => check('dung')} data-testid="s2e4-lego-check">
                <Icon name="check" />
                {mine === 'dung' ? 'Thầy cô đã kiểm, đúng' : 'Tôi đã kiểm, đúng'}
              </button>
              <SoonButton icon="pencil" hint="Sắp có: sửa lời giải ngay trên màn này." testId="s2e4-lego-edit-solution">
                Sửa lời giải
              </SoonButton>
            </>
          )}
          <button type="button" className="btn ghost" disabled={busy || !canReport(value, mine)} onClick={() => check('sai')} data-testid="s2e4-lego-report">
            <Icon name="warn" />
            {mine === 'sai' ? 'Thầy cô đã báo sai' : 'Báo sai'}
          </button>
        </div>
      )}
      {mine === 'sai' && (
        <p className="lg-small" role="status" data-testid="s2e4-lego-reported">
          Thầy cô đã báo sai. Lời giải này chưa được tính là đã kiểm.
          {!locked && ' Nếu kiểm lại thấy đúng, thầy cô bấm "Tôi đã kiểm, đúng"; một lượt chưa đủ để gỡ cảnh báo.'}
        </p>
      )}
      {mine === 'dung' && (
        <p className="lg-small" role="status" data-testid="s2e4-lego-confirmed">
          Thầy cô đã kiểm, đúng.
        </p>
      )}
      {error != null && <ErrorNotice error={error} onRetry={() => check(tried.current)} primary={false} />}
    </div>
  );
}

export function ItemPanel({
  code,
  preview,
  exact,
  chips,
  primary,
  busy,
  hasDraft,
  onUse,
  onEdit,
  onNext,
  onCreate,
  onChange,
}: {
  code: string;
  /** Đề đã có sẵn từ gợi ý: hiện ngay trong lúc tải bài đầy đủ. */
  preview: Pick<Suggestion, 'stem' | 'parts' | 'grades' | 'gradesLegacy'>;
  exact: boolean;
  chips: React.ReactNode;
  primary: Primary;
  busy: boolean;
  hasDraft: boolean;
  onUse: () => void;
  onEdit: () => void;
  onNext?: () => void;
  onCreate?: () => void;
  onChange?: () => void;
}) {
  const [item, setItem] = useState<Item | null>(null);
  const [error, setError] = useState<unknown>(null);
  /** Lượt tải: 'solve' = "Tạo lời giải với AI"; "Thử lại" lặp đúng việc vừa lỗi. */
  const [request, setRequest] = useState<{ kind: 'open' | 'solve'; n: number }>({ kind: 'open', n: 0 });
  const [solving, setSolving] = useState(false);
  useEffect(() => {
    let live = true;
    (request.kind === 'solve' ? legoClient.solveItem(code) : legoClient.item(code))
      .then((x) => {
        if (!live) return;
        setItem(x);
        setSolving(false);
      })
      .catch((e: unknown) => {
        if (!live) return;
        setError(e);
        setSolving(false);
      });
    return () => {
      live = false;
    };
  }, [code, request]);
  const ask = (kind: 'open' | 'solve') => {
    setError(null);
    setSolving(kind === 'solve');
    setRequest((r) => ({ kind, n: r.n + 1 }));
  };
  const failed = error !== null;
  const solve = () => ask('solve');
  const missing = item !== null && !item.solution && !item.solutionParts?.length;
  // Đang lỗi thì "Thử lại" là nút chính duy nhất; đang gõ thì không nút nào ở đây (DQ-LEGO 6.3).
  const main = failed ? null : primary;
  const create = onCreate && (
    <button type="button" className={btn(main === 'create')} disabled={busy} onClick={onCreate} data-testid="s2e4-lego-create">
      <Icon name="spark" />
      Tạo mới với AI
    </button>
  );

  return (
    <section className="card s2e4-card" data-testid="s2e4-lego-detail">
      {failed && <ErrorNotice error={error} onRetry={() => ask(request.kind)} primary={!hasDraft && primary !== 'retry'} testId="s2e4-lego-item-error" />}
      <div className="s2e4-row">
        <h2 className="s2e4-h">{exact ? 'Đề bài' : 'Bài gần nhất'}</h2>
        <span className="s2e4-grow" />
        <GradeChip of={item?.grades ? item : preview} />
        {chips}
      </div>
      <Statement stem={item?.stem ?? preview.stem} parts={[...(item?.parts ?? preview.parts), ...(item?.choices ?? [])]} figureNotice={item?.figureNotice} />
      {!item && !failed && (
        <p className="lg-small" aria-busy="true">
          Đang mở bài…
        </p>
      )}
      {item?.answer && <Answer answer={item.answer} {...answerBox(item.answer, item.flag, item.answerPrinted, answerChecked(item))!} />}
      {missing && (
        <p className="lg-small" data-testid="s2e4-lego-no-solution">
          Bài này trong kho chưa có lời giải.
        </p>
      )}
      {item && <SolutionBlock
          key={item.code}
          value={item}
          item={item}
          checkRef={item.code}
          collapsed={!exact}
          // đáp số phía trên đổi màu theo lượt vừa kiểm, không đợi tải lại
          onChecked={(r) => setItem({ ...item, solutionSource: r.source, confirmed: r.confirmed, reported: r.reported })}
        />}
      {item?.source && <p className="lg-small">Nguồn: {item.source}</p>}
      <div className="s2e4-row">
        {missing && (
          <button type="button" className={btn(main === 'use')} disabled={busy || solving} onClick={solve} data-testid="s2e4-lego-solve">
            <Icon name="spark" />
            {solving ? 'AI đang giải…' : 'Tạo lời giải với AI'}
          </button>
        )}
        {!exact && create}
        <button type="button" className={btn(main === 'use' && !missing)} disabled={busy} onClick={onUse} data-testid="s2e4-lego-use">
          <Icon name="check" />
          {exact ? 'Dùng bài này' : 'Dùng bài gần nhất'}
        </button>
        {exact && (
          <button type="button" className="btn ghost" disabled={busy} onClick={onEdit} data-testid="s2e4-lego-edit">
            <Icon name="pencil" />
            Chỉnh đề
          </button>
        )}
        {onNext && (
          <button type="button" className="btn ghost" disabled={busy} onClick={onNext} data-testid="s2e4-lego-next">
            <Icon name="layers" />
            Xem bài khác cùng dạng
          </button>
        )}
        {exact && create}
        {onChange && (
          <button type="button" className="btn ghost" disabled={busy} onClick={onChange} data-testid="s2e4-lego-change">
            <Icon name="redo" />
            Đổi điều kiện
          </button>
        )}
      </div>
    </section>
  );
}

const MACHINE = {
  ok: ['grn', 'check', 'Đáp số: đã kiểm chứng'],
  review: ['yel', 'warn', 'Cần xem lại'],
  unchecked: ['yel', 'warn', 'Máy chưa kiểm'],
} as const;

export function DraftPanel({
  draft,
  primary,
  busy,
  accepting = false,
  aiMock,
  onAccept,
  onReject,
  onUndo,
  onFinalize,
  onSolve,
  onRecheck,
  onEdit,
  onAddPart,
  onVariant,
  onDiscard,
}: {
  draft: Draft;
  primary: Primary;
  busy: boolean;
  /** Đang chờ lượt "Nhận" (máy chủ soạn lại lời giải). */
  accepting?: boolean;
  aiMock?: boolean;
  onAccept: (after?: string) => void;
  onReject: () => void;
  onUndo: () => void;
  onFinalize: () => void;
  onSolve: () => void;
  onRecheck: () => void;
  onEdit: () => void;
  onAddPart: () => void;
  onVariant: () => void;
  onDiscard: () => void;
}) {
  const p = draft.proposal;
  const [tone, icon, machine] = MACHINE[draft.machine];
  const hint = machineHint(draft);
  const waiting = accepting && (
    <p className="lg-small" role="status" data-testid="s2e4-lego-accepting">
      Đang soạn lại lời giải cho đề mới, có thể mất một lúc…
    </p>
  );
  const undo = (
    <button type="button" className="btn ghost" disabled={busy || draft.undoSteps === 0 || !!p} onClick={onUndo} data-testid="s2e4-lego-undo">
      <Icon name="redo" />
      Hoàn tác
    </button>
  );
  return (
    <>
      <section className="card s2e4-card" data-testid="s2e4-lego-draft">
        <div className="s2e4-row">
          <h2 className="s2e4-h">{p ? 'Bản nháp đang có' : 'Bản nháp'}</h2>
          <span className="s2e4-grow" />
          <span className={`chip ${tone}`} data-testid="s2e4-lego-machine">
            <Icon name={icon} />
            {machine}
          </span>
          {mockTag(aiMock, draft) && <span className="chip yel">AI soạn (giả lập)</span>}
        </div>
        {draft.gradeWarning && (
          <p className="lg-label ai" role="status" data-testid="s2e4-lego-draft-grade-warning">
            <Icon name="warn" inline />
            {draft.gradeWarning}
          </p>
        )}
        {hint && (
          <p className="lg-small" data-testid="s2e4-lego-machine-note">
            {hint}
          </p>
        )}
        <Statement stem={draft.stem} parts={draft.parts} figureNotice={draft.figureNotice} />
        {draft.answer ? <Answer answer={draft.answer} checked={draft.machine === 'ok'} /> : draft.solution && <NoAnswer />}
        {!draft.solution && <p className="lg-small">Bản nháp chưa có lời giải cho đề này.</p>}
        {!p && (
          <div className="s2e4-row">
            {!canFinalize(draft) && !draft.solutionStale && (
              <button type="button" className={btn(primary === 'solve')} disabled={busy} onClick={onSolve} data-testid="s2e4-lego-solve">
                <Icon name="spark" />
                Tạo lời giải với AI
              </button>
            )}
            {canRecheck(draft) && (
              <button type="button" className="btn ghost" disabled={busy} onClick={onRecheck} data-testid="s2e4-lego-recheck">
                <Icon name="redo" />
                Kiểm tra lại
              </button>
            )}
            <button type="button" className={btn(primary === 'finalize')} disabled={busy || !canFinalize(draft)} onClick={onFinalize} data-testid="s2e4-lego-finalize">
              <Icon name="check" />
              Chốt đề
            </button>
            <button type="button" className="btn ghost" disabled={busy} onClick={onEdit} data-testid="s2e4-lego-refine">
              <Icon name="pencil" />
              Chỉnh đề
            </button>
            <button type="button" className="btn ghost" disabled={busy} onClick={onAddPart} data-testid="s2e4-lego-add-part">
              <Icon name="plus" />
              Thêm ý hỏi
            </button>
            <button type="button" className="btn ghost" disabled={busy} onClick={onVariant} data-testid="s2e4-lego-variant">
              <Icon name="spark" />
              Tạo bản khác
            </button>
            <button type="button" className="btn ghost" disabled={busy} onClick={onDiscard} data-testid="s2e4-lego-discard">
              <Icon name="x" />
              Bỏ
            </button>
            {undo}
          </div>
        )}
      </section>
      {draft.solutionStale && !p && (
        <section className="card s2e4-card lg-stale" data-testid="s2e4-lego-stale">
          <p className="lg-label ai" role="status">
            <Icon name="warn" inline />
            Lời giải cũ, chưa cập nhật theo đề mới
          </p>
          <p className="lg-small">Tạo lại lời giải cho đề mới rồi mới chốt được đề.</p>
          {draft.staleSolution && (
            <div className="lg-sol" data-math data-testid="s2e4-lego-stale-solution">
              {draft.staleAnswer && <MathText text={typesetPlain(`Đáp số cũ: ${draft.staleAnswer}`)} as="div" />}
              <FigureText text={draft.staleSolution} />
            </div>
          )}
          <div className="s2e4-row">
            <button type="button" className={btn(primary === 'solve')} disabled={busy} onClick={onSolve} data-testid="s2e4-lego-solve">
              <Icon name="spark" />
              Tạo lời giải với AI
            </button>
          </div>
        </section>
      )}
      {p?.warning ? (
        <section className="card s2e4-card" data-testid="s2e4-lego-remove">
          <p className="lg-ask">
            <MathText text={typesetPlain(`Bỏ ý này? ${p.before}`)} inline />
          </p>
          <p className="lg-small">{p.warning} Đề chưa đổi.</p>
          <div className="s2e4-row">
            <button type="button" className={btn(primary === 'accept')} disabled={busy} onClick={onReject} data-testid="s2e4-lego-keep">
              <Icon name="check" />
              Giữ lại
            </button>
            <button type="button" className="btn ghost" disabled={busy} onClick={() => onAccept()} data-testid="s2e4-lego-remove-ok">
              <Icon name="x" />
              Vẫn bỏ
            </button>
          </div>
          {waiting}
        </section>
      ) : p ? (
        <ProposalPanel
          key={`${draft.id}-${p.after}`}
          proposal={p}
          busy={busy}
          onAccept={onAccept}
          onReject={onReject}
          primary={primary === 'accept'}
          // máy chủ chưa kiểm đề xuất (chỉ kiểm bản nháp) nên không được ghi "Máy đã tính lại: khớp"
          checked={false}
          extra={undo}
          format={typesetEquation}
        >
          {p.solution && <SolutionBlock value={{ ...draft, solution: p.solution, solutionSource: 'ai', confirmed: 0, reported: false, myVerdict: null, aiComposed: false, solutionOrigin: null }} checkRef={draft.id} locked collapsed />}
          {waiting}
        </ProposalPanel>
      ) : (
        draft.solution && (
          <section className="card s2e4-card">
            <SolutionBlock key={`${draft.id}-${draft.solution}`} value={draft} checkRef={draft.id} />
          </section>
        )
      )}
    </>
  );
}
