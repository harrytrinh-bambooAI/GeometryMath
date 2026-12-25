import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { ApiError } from '../../../shared/api/errors.ts';
import { MathText } from '../../../shared/math/MathText.tsx';
import { ErrorNotice } from '../../../shared/ui/ErrorNotice.tsx';
import { Icon } from '../../../shared/ui/Icon.tsx';
import { charCount, MAX_MESSAGE_CHARS, messageIssue } from '../logic.ts';
import { LayerTag } from './LayerTag.tsx';
import { layerRequest, primaryAction, viewKind } from './logic.ts';
import { Start } from './Start.tsx';
import { Suggestions } from './Suggestions.tsx';
// FE-4: đổi dòng này sang './api.ts' khi nối API thật.
import { legoClient } from './temp.ts';
import type { LayerRequest, LegoAction, Session } from './types.ts';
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
 * /gv/soan-de "Soạn đề" (FE-1, mock v1.01 s1–s4 + đang xử lý + lỗi): chat tìm đề, thẻ nhãn, một câu hỏi tầng kế,
 * danh sách bài gợi ý. Việc sau đó (xem lời giải, chỉnh, tạo mới, lưu: FE-3) chỉ phát `LegoAction`.
 */
export function LegoPage({ onAction }: { onAction?: (a: LegoAction) => void }) {
  const [session, setSession] = useState<Session | null>(null);
  const [loadError, setLoadError] = useState<unknown>(null);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [slow, setSlow] = useState(false);
  const [failed, setFailed] = useState<{ error: unknown; text: string; retry: () => void } | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const seq = useRef(0);
  const input = useRef<HTMLTextAreaElement>(null);
  const end = useRef<HTMLLIElement>(null);
  const narrow = useNarrow();

  const open = useCallback(() => {
    const mine = ++seq.current;
    legoClient
      .open()
      .then((s) => {
        if (mine !== seq.current) return;
        setLoadError(null);
        setSession(s);
        setText('');
        setFailed(null);
        setNotice(null);
        setBusy(false);
      })
      .catch((e: unknown) => mine === seq.current && setLoadError(e));
  }, []);
  useEffect(open, [open]);
  useEffect(() => {
    end.current?.scrollIntoView?.({ block: 'nearest' });
  }, [session?.messages.length]);
  useEffect(() => {
    if (!busy) return;
    const timer = setTimeout(() => setSlow(true), SLOW_MS);
    return () => {
      clearTimeout(timer);
      setSlow(false);
    };
  }, [busy]);

  if (loadError) return <ErrorNotice error={loadError} onRetry={open} testId="s2e4-lego-load-error" />;
  if (!session) return <p className="muted" aria-busy="true">Đang tải…</p>;

  const run = (action: () => Promise<Session>, after?: () => void) => {
    const mine = ++seq.current;
    setBusy(true);
    setFailed(null);
    setNotice(null);
    action()
      .then((s) => {
        if (mine !== seq.current) return;
        setSession(s);
        setBusy(false);
        after?.();
      })
      .catch((error: unknown) => {
        if (mine !== seq.current) return;
        setBusy(false);
        setFailed({ error, text: text.trim(), retry: () => run(action, after) });
      });
  };
  const stop = () => {
    seq.current++;
    setBusy(false);
  };

  const issue = messageIssue(text);
  const sendable = issue.sendable && !busy;
  const send = () => {
    if (!sendable) return;
    const body = text.trim();
    run(
      () => legoClient.send(session.id, body),
      () => setText(''),
    );
  };
  const setLayers = (body: LayerRequest) => run(() => legoClient.setLayers(session.id, body));
  const edit = (facet: string, code: string | null) => setLayers(layerRequest(session.layers, facet, code));
  const act = (a: LegoAction) => {
    onAction?.(a);
    if (a.type === 'change-conditions') {
      input.current?.focus();
      setNotice('Thầy cô gõ điều kiện mới, hoặc bấm vào thẻ để sửa.');
    } else if (!onAction) {
      // FE-3 chưa có: nút vẫn trả lời, không im lặng (REVIEW-DOM §4).
      setNotice('Phần xem lời giải, chỉnh và lưu đề chưa có ở bản này.');
    }
  };

  const kind = viewKind(session);
  const primary = primaryAction(session, { busy, failed: failed !== null, // chữ của lượt vừa lỗi vẫn nằm trong ô: chưa sửa thì nút chính vẫn là "Thử lại"
    typing: text.trim() !== '' && text.trim() !== failed?.text });
  const next = session.next;
  const missingFacet = next && !session.layers.some((l) => l.facet === next.facet) ? next : null;

  const options = next && next.options.length > 0 && session.suggestions.length === 0 && (
    <div className="s2e4-row" data-testid="s2e4-lego-options">
      {next.options.slice(0, 4).map((o, i) => (
        <button
          type="button"
          key={o.code}
          className={primary === 'option' && i === 0 ? 'btn' : 'btn ghost'}
          disabled={busy}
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
                <MathText text={m.text} />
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
          rows={2}
          value={text}
          placeholder='Ví dụ "chóp đáy tam giác cân, SA vuông góc đáy"'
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
            {charCount(text.trim()) > 0 ? `${charCount(text.trim())}/${MAX_MESSAGE_CHARS} ký tự` : 'Ở đây chỉ ra đề hình học'}
          </span>
          <span className="s2e4-grow" />
          <button type="button" className={primary === 'send' ? 'btn' : 'btn ghost'} disabled={!sendable} onClick={send} data-testid="s2e4-lego-send">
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

  const work = (
    <div key="work" className="lg-work">
      {failed && (
        <div className="lg-fail">
          <ErrorNotice error={failed.error instanceof ApiError ? failed.error : null} testId="s2e4-lego-error" />
          <p className="lg-small">Điều kiện và chữ đang gõ vẫn được giữ.</p>
          <button type="button" className={primary === 'retry' ? 'btn' : 'btn ghost'} onClick={failed.retry} data-testid="s2e4-lego-retry">
            <Icon name="redo" />
            Thử lại
          </button>
        </div>
      )}
      {kind === 'start' && !busy && <Start busy={busy} onExample={(t) => { setText(t); input.current?.focus(); }} onPick={setLayers} />}
      {session.layers.length > 0 && (
        <section className="card s2e4-card" aria-label="Tôi hiểu là" data-testid="s2e4-lego-layers">
          <div className="s2e4-row">
            <h2 className="s2e4-h">Tôi hiểu là</h2>
            <span className="s2e4-grow" />
            <span className="lg-small">Bấm vào thẻ để sửa</span>
          </div>
          <div className="lg-layers">
            {session.layers.map((l) => (
              <LayerTag key={l.facet} facet={l.facet} value={l} choices={l.choices ?? []} busy={busy} onPick={(code) => edit(l.facet, code)} />
            ))}
            {missingFacet && (
              <LayerTag facet={missingFacet.facet} value={null} choices={missingFacet.options} busy={busy} onPick={(code) => edit(missingFacet.facet, code)} />
            )}
          </div>
        </section>
      )}
      {busy && (
        <section className="card s2e4-card" aria-busy="true" role="status" data-testid="s2e4-lego-busy">
          <h2 className="s2e4-h">Đang tìm bài…</h2>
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
      {!busy && kind === 'unrecognized' && (
        <section className="card s2e4-card" data-testid="s2e4-lego-unknown">
          <p className="lg-ask">Tôi chưa nhận ra hình nào</p>
          {next && (
            <p className="lg-small">
              <MathText text={next.question} inline />
            </p>
          )}
          {options}
        </section>
      )}
      {!busy && kind === 'ask' && next && (
        <section className="card s2e4-card" data-testid="s2e4-lego-question">
          <p className="lg-ask">
            <MathText text={next.question} inline />
          </p>
          {options}
          <p className="lg-small">Hoặc gõ câu trả lời vào ô trao đổi.</p>
        </section>
      )}
      {!busy && (kind === 'matched' || kind === 'near') && <Suggestions session={session} primary={primary} busy={busy} onAction={act} />}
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
          <li className="on" aria-current="step">1 · Tìm đề</li>
          <li>2 · Chỉnh đề</li>
          <li>3 · Chốt đề</li>
        </ol>
        <span className="s2e4-grow" />
        {session.aiMock && (
          <span className="chip yel" data-testid="s2e4-lego-ai-mock">
            <Icon name="info" />
            AI giả lập
          </span>
        )}
        {legoClient.temp && <span className="chip yel">Dữ liệu tạm</span>}
        {kind !== 'start' && (
          <button type="button" className="btn ghost" onClick={open} data-testid="s2e4-lego-new">
            <Icon name="plus" />
            Ra đề mới
          </button>
        )}
      </header>
      <div className="lg-cols">{narrow ? [work, chat] : [chat, work]}</div>
    </div>
  );
}
