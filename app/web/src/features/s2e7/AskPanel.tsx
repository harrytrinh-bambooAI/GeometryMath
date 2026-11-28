import { useState } from 'react';
import { ErrorNotice } from '../../shared/ui/ErrorNotice.tsx';
import { Icon } from '../../shared/ui/Icon.tsx';
import { MathText } from '../../shared/math/MathText.tsx';
import { presentApi, type PresentAnswer } from './api.ts';
import './uat79.css';

/**
 * T-261128-79 · UAT-16c: "Hỏi đáp AI" ở Trình chiếu có ô nhập và câu trả lời thật (AI của hệ thống; test tự động dùng AI
 * giả lập). Đang Che lời giải / chưa hiện hết bước thì máy chủ không nêu đáp số (hidden = true).
 */
export function AskPanel({ docId, hidden }: { docId: string; hidden: boolean }) {
  const [q, setQ] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<unknown>(null);
  const [answers, setAnswers] = useState<PresentAnswer[]>([]);

  const send = async () => {
    const question = q.trim();
    if (!question || busy) return;
    setBusy(true);
    setError(null);
    try {
      const a = await presentApi.ask(docId, question, hidden);
      setAnswers((xs) => [a, ...xs].slice(0, 5));
      setQ('');
    } catch (e) {
      setError(e);
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="card s2e7-ai" data-testid="s2e7-ai-panel" aria-label="Hỏi đáp AI">
      <b>Hỏi đáp AI</b>
      {hidden ? (
        <p className="muted small" data-testid="s2e7-ai-hidden">
          Lời giải đang che: trợ lý gợi mở, không nêu đáp số.
        </p>
      ) : null}
      <form
        className="s2e7-ask"
        onSubmit={(e) => {
          e.preventDefault();
          void send();
        }}
      >
        <label className="sr-only" htmlFor="s2e7-ask-input">
          Câu hỏi cho trợ lý
        </label>
        <input
          id="s2e7-ask-input"
          type="text"
          maxLength={1000}
          value={q}
          placeholder="Ví dụ: Gợi ý cách tìm giao tuyến của hai mặt phẳng?"
          data-testid="s2e7-ask-input"
          onChange={(e) => setQ(e.target.value)}
        />
        <button type="submit" className="btn" disabled={!q.trim() || busy} data-testid="s2e7-ask-send">
          <Icon name="send" />
          {busy ? 'Đang hỏi…' : 'Hỏi'}
        </button>
      </form>
      {error ? <ErrorNotice error={error} testId="s2e7-ask-error" /> : null}
      <ul className="s2e7-answers" data-testid="s2e7-answers">
        {answers.map((a, i) => (
          <li key={answers.length - i} data-testid={`s2e7-answer-${answers.length - i}`} data-kind={a.kind}>
            <p className="small muted">Hỏi: {a.question}</p>
            <div className="s2e7-answer-text" data-math>
              <MathText text={a.reply} as="div" />
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
