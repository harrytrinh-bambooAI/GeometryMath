import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { useSearchParams } from 'react-router';
import { ApiError } from '../../../shared/api/errors.ts';
import { typesetPlain } from '../../../shared/math/math.ts';
import { MathText } from '../../../shared/math/MathText.tsx';
import { ErrorNotice } from '../../../shared/ui/ErrorNotice.tsx';
import { Icon } from '../../../shared/ui/Icon.tsx';
import { charCount } from '../logic.ts';
import { GradeEmptyCard, GradeNotice, GradeRow } from './GradeFilter.tsx';
import { ImageDrop, ImageReview } from './ImageDrop.tsx';
import { btn, DraftPanel } from './ItemPanel.tsx';
import { LayerTag } from './LayerTag.tsx';
import { ACCEPT_BUSY, asBusyTurn, chatIssue, layerRequest, MAX_CHAT_CHARS, openSession, noticeLine, bubbleText, primaryAction, viewKind, canCreate, type Primary } from './logic.ts';
import { prepareImage } from './prepareImage.ts';
import { redrawOnCanvas } from './redrawOnCanvas.ts';
import { DuplicatePanel, SavePanel } from './SavePanel.tsx';
import { OldAddLink, Start } from './Start.tsx';
import { Suggestions } from './Suggestions.tsx';
import { legoClient } from './client.ts';
import type { Draft, ImageRead, LayerRequest, LegoAction, Session } from './types.ts';
import './lego.css';

/** Ngưỡng hiện nút "Dừng" khi chờ lâu (mock p1). */
const SLOW_MS = 20_000;
const NARROW = '(max-width: 720px)';

/** ≤ 720 px: kết quả đứng trước chat trong DOM, không dùng `order` (DQ-LEGO-16). */
function useNarrow() {
  return useSyncExternalStore(
    (notify) => {
      const q = window.matchMedia(NARROW);
      q.addEventListener('change', notify);
      return () => q.removeEventListener('change', notify);
    },
    () => window.matchMedia(NARROW).matches,
  );
}

/**
 * /gv/soan-de "Soạn đề" (mock v1.01): chat tìm đề, thẻ nhãn, gợi ý (FE-1); tải ảnh đề (FE-2, ImageDrop); xem bài,
 * chỉnh bản nháp bằng chat, chốt đề (FE-3, ItemPanel + SavePanel). Mọi trạng thái nằm trong `Session`.
 */
export function LegoPage() {
  const [session, setSession] = useState<Session | null>(null);
  const [loadError, setLoadError] = useState<unknown>(null);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState<string | null>(null);
  const [slow, setSlow] = useState(false);
  const [failed, setFailed] = useState<{ error: unknown; retry: () => void } | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [image, setImage] = useState<{ read: ImageRead; url: string } | null>(null);
  /** Nháp vừa đọc từ ảnh: máy chủ đã gắn nháp vào phiên, vẫn phải bày bài tương tự dưới bản nháp. */
  const [similar, setSimilar] = useState(false);
  const [imageError, setImageError] = useState<string | null>(null);
  const seq = useRef(0);
  const input = useRef<HTMLTextAreaElement>(null);
  const end = useRef<HTMLLIElement>(null);
  const refusal = useRef<HTMLDivElement>(null);
  const narrow = useNarrow();
  /** Đã bấm "Dừng": máy chủ có thể còn chạy lượt đó. */
  const stopped = useRef(false);
  /** Id phiên nằm trên địa chỉ (?p=) để tải lại trang không mất; nội dung đề không lưu ở trình duyệt. */
  const [params, setParams] = useSearchParams();
  const address = params.get('p');
  const initial = useRef(address);

  const load = useCallback((from: string | null) => {
    const mine = ++seq.current;
    openSession(legoClient, from)
      .then(({ session: s, lost }) => {
        if (mine !== seq.current) return;
        setLoadError(null);
        setSession(s);
        setText('');
        setFailed(null);
        setNotice(lost ? 'Không mở được phiên trước, đây là phiên mới.' : null);
        stopped.current = false;
        setBusy(null);
        setImage(null);
        setImageError(null);
        setSimilar(false);
      })
      .catch((e: unknown) => mine === seq.current && setLoadError(e));
  }, []);
  useEffect(() => load(initial.current), [load]);
  const open = () => load(null);
  const sessionId = session?.id;
  useEffect(() => {
    if (!sessionId || sessionId === address) return;
    initial.current = sessionId;
    setParams({ p: sessionId }, { replace: true });
  }, [sessionId, address, setParams]);
  useEffect(() => {
    end.current?.scrollIntoView?.({ block: 'nearest' });
  }, [session?.messages.length]);
  useEffect(() => {
    if (session?.refusal) refusal.current?.scrollIntoView?.({ block: 'nearest' });
  }, [session]);
  useEffect(() => {
    if (!busy) return;
    const timer = setTimeout(() => setSlow(true), SLOW_MS);
    return () => {
      clearTimeout(timer);
      setSlow(false);
    };
  }, [busy]);
  const url = image?.url;
  useEffect(() => () => void (url && URL.revokeObjectURL(url)), [url]);

  if (loadError)
    return (
      <>
        <ErrorNotice error={loadError} onRetry={() => load(initial.current)} testId="s2e4-lego-load-error" />
        <OldAddLink />
      </>
    );
  if (!session) return <p className="muted" aria-busy="true">Đang tải…</p>;

  /** Một việc gọi máy chủ: chỉ nhận kết quả của lượt mới nhất; lỗi thì màn giữ nguyên, thêm dải lỗi (DQ-LEGO-22). */
  function run<T>(label: string, action: () => Promise<T>, done: (value: T) => void, onError?: (e: unknown) => void) {
    const mine = ++seq.current;
    setBusy(label);
    setFailed(null);
    setNotice(null);
    action()
      .then((value) => {
        if (mine !== seq.current) return;
        stopped.current = false;
        setBusy(null);
        done(value);
      })
      .catch((error: unknown) => {
        if (mine !== seq.current) return;
        setBusy(null);
        if (onError) onError(error);
        else setFailed({ error: asBusyTurn(error, stopped.current), retry: () => run(label, action, done) });
      });
  }
  const apply = (action: () => Promise<Session>, label = 'Đang xử lý…', after?: () => void) =>
    run(label, action, (s) => {
      setSession(s);
      after?.();
    });
  const stop = () => {
    seq.current++;
    stopped.current = true;
    setBusy(null);
  };

  const id = session.id;
  const draft = session.draft ?? null;
  const issue = chatIssue(text);
  const sendable = issue.sendable && !busy;
  const send = () => {
    if (!sendable) return;
    const body = text.trim();
    apply(
      () => legoClient.send(id, body),
      draft ? 'AI đang chỉnh đề…' : 'Đang tìm bài…',
      () => setText(''),
    );
  };
  const setLayers = (body: LayerRequest) => apply(() => legoClient.setLayers(id, body), 'Đang tìm bài…');
  const edit = (facet: string, code: string | null) => setLayers(layerRequest(session.layers, facet, code));
  const type = (prefill?: string) => {
    if (prefill !== undefined) setText(prefill);
    input.current?.focus();
  };
  const create = () => apply(() => legoClient.create(id), 'AI đang soạn và kiểm đề, thường khoảng nửa phút, có khi lâu hơn…', () => setSimilar(false));
  const act = (a: LegoAction) => {
    if (a.type === 'use') apply(() => legoClient.use(id, a.itemCode), undefined, () => setSimilar(false));
    else if (a.type === 'edit')
      apply(() => legoClient.use(id, a.itemCode), 'Đang mở bản nháp…', () => {
        setSimilar(false);
        type();
      });
    else if (a.type === 'create') create();
    else {
      type();
      setNotice('Thầy cô gõ điều kiện mới, hoặc bấm vào thẻ để sửa.');
    }
  };
  const save = (force?: boolean) =>
    apply(
      () => legoClient.save(id, { layers: Object.fromEntries(session.layers.map((l) => [l.facet, l.code])), force }),
      'Đang lưu đề…',
    );

  const upload = (file: File) => {
    setImage(null);
    setImageError(null);
    let prepared: Blob;
    run(
      'Đang đọc ảnh…',
      async () => legoClient.readImage((prepared = await prepareImage(file, redrawOnCanvas))),
      (read) => setImage({ read, url: URL.createObjectURL(prepared) }),
      (e) => {
        // lỗi máy chủ / mất mạng: thử lại đúng ảnh đó; lỗi của ảnh: chọn ảnh khác
        if (e instanceof ApiError && e.retryable) setFailed({ error: e, retry: () => upload(file) });
        else setImageError(e instanceof Error ? e.message : 'Không đọc được ảnh. Hãy thử lại.');
      },
    );
  };
  const reread = (action: () => Promise<ImageRead>) => run('Đang lưu chữ…', action, (read) => setImage((i) => i && { ...i, read }));

  const kind = viewKind(session);
  const hasDraft = text.trim() !== '';
  // Lỗi không thử lại được thì không có nút "Thử lại": thẻ giữ nguyên nút chính (DQ-LEGO 6.3 b).
  const retryable = failed !== null && !(failed.error instanceof ApiError && !failed.error.retryable);
  const base = primaryAction(session, { busy: busy !== null, failed: retryable, typing: hasDraft });
  const primary: Primary =
    busy || hasDraft || retryable ? base : image ? 'confirm-image' : imageError && kind === 'start' ? 'image' : base;
  const next = session.next;
  const missingFacet = next && !session.layers.some((l) => l.facet === next.facet) ? next : null;
  const step = session.saved ? 3 : draft ? 2 : 1;

  const options = next && next.options.length > 0 && session.suggestions.length === 0 && (
    <div className="s2e4-row" data-testid="s2e4-lego-options">
      {next.options.slice(0, 4).map((o, i) => (
        <button
          type="button"
          key={o.code}
          className={btn(primary === 'option' && i === 0)}
          disabled={!!busy}
          onClick={() => edit(next.facet, o.code)}
        >
          <MathText text={o.name} inline />
        </button>
      ))}
    </div>
  );

  const chat = (
    <section key="chat" className="card s2e4-card lg-chat" aria-label="Trao đổi">
      <details className="lg-history" open={narrow ? undefined : true}>
        <summary className="lg-link">
          <Icon name="file" />
          Xem trao đổi
        </summary>
        <h2 className="s2e4-h">Trao đổi</h2>
        <ol className="s2e4-thread" role="log" aria-live="polite" data-testid="s2e4-lego-thread">
          {session.messages.length === 0 && <li className="s2e4-bubble" data-math>Thầy cô muốn ra đề thế nào?</li>}
          {session.messages.map((m, i) => (
            <li key={i} className={`s2e4-bubble ${m.role}`}>
              <span data-math>
                <MathText text={typesetPlain(bubbleText(session, m))} />
              </span>
            </li>
          ))}
          <li ref={end} />
        </ol>
      </details>
      <div className="s2e4-compose">
        <label className="s2e4-cap" htmlFor="s2e4-lego-input">
          Yêu cầu của thầy cô
        </label>
        <textarea
          ref={input}
          id="s2e4-lego-input"
          rows={narrow ? 1 : 2}
          value={text}
          placeholder={draft ? 'Ví dụ "đổi SA = a/2", "thêm ý tính khoảng cách"' : 'Ví dụ "chóp đáy tam giác cân, SA vuông góc đáy"'}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              send();
            }
          }}
          data-math
          data-testid="s2e4-lego-input"
        />
        <div className="s2e4-row">
          <span className="s2e4-sub muted lg-hint">
            {charCount(text.trim()) > 0 ? `${charCount(text.trim())}/${MAX_CHAT_CHARS} ký tự` : 'Ở đây chỉ ra đề hình học'}
          </span>
          <span className="s2e4-grow" />
          <button type="button" className={btn(hasDraft || primary === 'send')} disabled={!sendable} onClick={send} data-testid="s2e4-lego-send">
            <Icon name="send" />
            Gửi
          </button>
        </div>
        {issue.message && (
          <p className="s2e4-sub bad" role="alert">
            {issue.message}
          </p>
        )}
      </div>
    </section>
  );

  const layersCard = session.layers.length > 0 && !session.saved && (
    <section className="card s2e4-card" aria-label="Tôi hiểu là" data-testid="s2e4-lego-layers">
      <div className="s2e4-row">
        <h2 className="s2e4-h">Tôi hiểu là</h2>
        <span className="s2e4-grow" />
        <span className="lg-small">Bấm vào thẻ để sửa</span>
      </div>
      <div className="lg-layers">
        {session.layers.map((l) => (
          <LayerTag key={l.facet} facet={l.facet} value={l} choices={l.choices ?? []} busy={!!busy} onPick={(code) => edit(l.facet, code)} />
        ))}
        {missingFacet && (
          <LayerTag facet={missingFacet.facet} value={null} choices={missingFacet.options} busy={!!busy} onPick={(code) => edit(missingFacet.facet, code)} />
        )}
      </div>
    </section>
  );

  const grades = !busy && <GradeRow options={session.gradeOptions} busy={!!busy} onPick={(code) => edit('G', code)} />;

  const searching = () => (
    <>
      {kind === 'start' && !busy && (
        <Start
          busy={!!busy}
          image={<ImageDrop error={imageError} primary={primary} busy={!!busy} onFile={upload} onTypeInstead={() => type()} />}
          onExample={(t) => type(t)}
          onPick={setLayers}
        />
      )}
      {layersCard}
      {!busy && kind === 'unrecognized' && (
        <section className="card s2e4-card" data-testid="s2e4-lego-unknown">
          <p className="lg-ask">Tôi chưa nhận ra hình nào</p>
          {next && (
            <p className="lg-small">
              <MathText text={next.question} inline />
            </p>
          )}
          {options}
          {grades}
        </section>
      )}
      {!busy && kind === 'ask' && next && (
        <section className="card s2e4-card" data-testid="s2e4-lego-question">
          <p className="lg-ask">
            <MathText text={next.question} inline />
          </p>
          {options}
          {grades}
          <p className="lg-small">Hoặc gõ câu trả lời vào ô trao đổi.</p>
        </section>
      )}
      {!busy && <GradeEmptyCard session={session} primary={primary} onDrop={() => edit('G', null)} onAction={act} />}
      {(kind === 'matched' || kind === 'near') && grades}
      {!busy && (kind === 'matched' || kind === 'near') && <Suggestions session={session} primary={primary} busy={!!busy} hasDraft={hasDraft} onAction={act} />}
    </>
  );

  const drafting = (d: Draft) => {
    if (session.saved) {
      return (
        <SavePanel
          saved={session.saved}
          draft={d}
          primary={primary}
          busy={!!busy}
          onSimilar={canCreate(session) ? create : undefined}
          onNew={open}
        />
      );
    }
    if (session.duplicate) {
      return (
        <DuplicatePanel
          duplicate={session.duplicate}
          draft={d}
          primary={primary}
          busy={!!busy}
          onUseExisting={() => apply(() => legoClient.use(id, session.duplicate!.code))}
          onSaveAnyway={() => save(true)}
        />
      );
    }
    return (
      <>
        {layersCard}
        <DraftPanel
          draft={d}
          primary={primary}
          busy={!!busy}
          accepting={busy === ACCEPT_BUSY}
          aiMock={session.aiMock}
          onAccept={(after) => apply(() => legoClient.accept(id, after), ACCEPT_BUSY)}
          onReject={() => apply(() => legoClient.reject(id))}
          onUndo={() => apply(() => legoClient.undo(id))}
          onFinalize={() => save()}
          onSolve={() => apply(() => legoClient.solveDraft(id), 'AI đang giải…')}
          onRecheck={() =>
            run('Đang kiểm tra lại…', () => legoClient.view(id), (s) => {
              setSession(s);
              if (s.draft && !s.draft.solution) setNotice('Chưa có lời giải. Máy có thể còn đang dựng, thầy cô kiểm tra lại sau ít giây.');
            })
          }
          onEdit={() => type()}
          onAddPart={() => type('Thêm ý: ')}
          onVariant={canCreate(session) ? create : undefined}
          onDiscard={() => apply(() => legoClient.discard(id))}
        />
        {similar && !d.proposal && session.suggestions.length > 0 && (
          <Suggestions session={session} primary={primary} busy={!!busy} hasDraft={hasDraft} onAction={act} />
        )}
      </>
    );
  };

  const work = (
    <div key="work" className="lg-work">
      {session.refusal && !busy && (
        <div ref={refusal} className="lg-refusal" role="status" data-testid="s2e4-lego-refusal">
          <Icon name="warn" inline />
          <MathText text={typesetPlain(session.refusal)} inline />
        </div>
      )}
      {failed && !image && <ErrorNotice error={failed.error} onRetry={failed.retry} primary={!hasDraft} testId="s2e4-lego-error" />}
      {busy && (
        <section className="card s2e4-card" aria-busy="true" role="status" data-testid="s2e4-lego-busy">
          <h2 className="s2e4-h">{busy}</h2>
          {slow && (
            <>
              <p className="lg-small">Đã quá 20 giây. Thầy cô có thể đợi thêm hoặc dừng; điều kiện đã nhập được giữ nguyên.</p>
              <button type="button" className="btn ghost" onClick={stop} data-testid="s2e4-lego-stop">
                <Icon name="x" />
                Dừng
              </button>
            </>
          )}
        </section>
      )}
      {image ? (
        <ImageReview
          read={image.read}
          url={image.url}
          primary={primary}
          busy={!!busy}
          aiMock={session.aiMock}
          failed={failed}
          onCells={(cells) => reread(() => legoClient.updateCells(image.read.draftId, cells))}
          onStatement={(statement) => reread(() => legoClient.updateStatement(image.read.draftId, statement))}
          onConfirm={() =>
            apply(() => legoClient.openFromImage(image.read.draftId), 'Đang tìm bài…', () => {
              setImage(null);
              setSimilar(true);
            })
          }
          onOther={() => setImage(null)}
        />
      ) : draft ? (
        drafting(draft)
      ) : (
        searching()
      )}
      {narrow && !busy && <GradeNotice text={noticeLine(session)} />}
      {notice && (
        <p className="lg-small" role="status" data-testid="s2e4-lego-notice">
          {notice}
        </p>
      )}
    </div>
  );

  return (
    <div className="lg-page" data-testid="s2e4-lego" data-view={kind}>
      <header className="s2e4-row">
        <h1 className="s2e4-title">Soạn đề</h1>
        <ol className="lg-steps">
          {['1 · Tìm đề', '2 · Chỉnh đề', '3 · Chốt đề'].map((label, i) => (
            <li key={label} className={step === i + 1 ? 'on' : undefined} aria-current={step === i + 1 ? 'step' : undefined}>
              {label}
            </li>
          ))}
        </ol>
        <span className="s2e4-grow" />
        {session.aiMock && (
          <span className="chip yel" data-testid="s2e4-lego-ai-mock">
            <Icon name="info" />
            AI giả lập
          </span>
        )}
        {(kind !== 'start' || image || draft) && !session.saved && (
          <button type="button" className="btn ghost" onClick={open} data-testid="s2e4-lego-new">
            <Icon name="plus" />
            Ra đề mới
          </button>
        )}
      </header>
      {!!session.catalogItems && (
        <p className="lg-small" data-testid="s2e4-lego-catalog">
          Kho hiện có {session.catalogItems} bài
        </p>
      )}
      <div className="lg-cols">{narrow ? [work, chat] : [chat, work]}</div>
    </div>
  );
}
