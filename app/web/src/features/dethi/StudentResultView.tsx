import { useCallback, useEffect, useRef, useState } from 'react';
import { MathText } from '../../shared/math/MathText.tsx';
import { ErrorNotice } from '../../shared/ui/ErrorNotice.tsx';
import { studentResult } from './api.ts';
import { Loading } from './Loading.tsx';
import { MARKS, msgProvisional, points, score } from './result.ts';
import type { AnswerValue, ResultQuestion, StudentResult } from './types.ts';
import { useMoreHint } from './useMoreHint.ts';

/** MSG-DT-11. */
const MSG_PENDING = 'Câu này chờ thầy cô xem.';
/** MSG-DT-20. */
const MSG_NO_SOLUTION = 'Câu này chưa có lời giải. Em xem đáp án.';

/** Em xem bài đã công bố (E02). Chỉ gắn khi máy chủ đã qua giờ công bố: trước đó không gọi đường kết quả (B04-SC2). */
export function StudentResultView({ id }: { id: string }) {
  const [data, setData] = useState<StudentResult | null>(null);
  const [error, setError] = useState<unknown>(null);
  const load = useCallback(() => {
    studentResult(id).then((r) => {
      setData(r);
      setError(null);
    }, setError);
  }, [id]);
  useEffect(load, [load]);

  if (error) return <ErrorNotice error={error} onRetry={load} testId="dt-error" />;
  if (!data) return <Loading label="Đang tải kết quả" />;
  const pending = data.questions.filter((q) => q.mark === 'pending').length;
  const jump = (number: number) => {
    const h = document.getElementById(`dt-r${number}`);
    h?.scrollIntoView({ block: 'start' });
    h?.focus({ preventScroll: true });
  };
  return (
    <>
      <h1 className="dt-title">{data.quiz.title}</h1>
      <p className="muted">{data.quiz.className}</p>
      {!data.attempted ? (
        <p className="card">Em không làm bài này nên không có điểm.</p>
      ) : (
        <section className="card dt-score-card" aria-label="Điểm của em" data-testid="dt-score">
          <p className="dt-score">
            {score(data.total)} <span className="muted">/ {points(data.maxTotal).replace(/,0$/, '')}</span> {data.provisional ? <span className="chip yel">tạm tính</span> : null}
          </p>
          {data.provisional && pending > 0 ? (
            <p className="dt-warn" role="status">
              {msgProvisional(pending)}
            </p>
          ) : null}
        </section>
      )}
      <nav className="dt-row" aria-label="Tới câu">
        {data.questions.map((q) => (
          <button key={q.questionId} type="button" className="dt-num" aria-label={`Câu ${q.number}, ${MARKS[q.mark].label}`} onClick={() => jump(q.number)} data-testid={`dt-jump-${q.number}`}>
            {q.number} {MARKS[q.mark].sign}
          </button>
        ))}
      </nav>
      <Cards questions={data.questions} />
    </>
  );
}

/** Tách riêng để `useMoreHint` gắn khi thẻ câu đã có (công thức dài: mờ mép còn bị che). */
function Cards({ questions }: { questions: ResultQuestion[] }) {
  const list = useRef<HTMLOListElement>(null);
  useMoreHint(list);
  return (
    <ol className="dt-list" ref={list}>
      {questions.map((q) => (
        <QuestionCard key={q.questionId} q={q} />
      ))}
    </ol>
  );
}

function QuestionCard({ q }: { q: ResultQuestion }) {
  const m = MARKS[q.mark];
  return (
    <li className="card dt-item-text dt-answer" data-testid={`dt-result-q-${q.number}`}>
      <div className="dt-item-head">
        <h2 id={`dt-r${q.number}`} tabIndex={-1}>
          Câu {q.number}
        </h2>
        <span className={`${m.chip} dt-push`}>
          {m.sign} {m.label}
        </span>
        {q.mark !== 'pending' && q.earned !== undefined ? (
          <span className="chip">
            {points(q.earned)} / {points(q.points)} điểm
          </span>
        ) : null}
      </div>
      <MathText text={q.stem} as="div" className="dt-text" />
      <Answer q={q} />
      {q.mark === 'pending' ? <p className="dt-warn">{MSG_PENDING}</p> : null}
      {q.solution?.trim() ? (
        <details>
          <summary className="dt-summary">
            Lời giải {q.solutionSource === 'ai' ? <span className="chip">AI soạn</span> : null}
          </summary>
          <MathText text={q.solution} as="div" className="dt-text" />
        </details>
      ) : (
        <p className="small muted">{MSG_NO_SOLUTION}</p>
      )}
    </li>
  );
}

const TF = (b: boolean | undefined) => (b === undefined ? 'Chưa làm' : b ? 'Đúng' : 'Sai');
const Key = ({ value }: { value: AnswerValue }) => (
  <strong>
    <MathText text={typeof value === 'string' ? value : ''} className="dt-text" />
  </strong>
);

function Answer({ q }: { q: ResultQuestion }) {
  switch (q.type) {
    case 'tn4':
    case 'tra-loi-ngan': {
      const chosen = typeof q.chosen === 'string' && q.chosen ? q.chosen : undefined;
      return (
        <>
          <p>
            {chosen ? (
              <>
                Em {q.type === 'tn4' ? 'chọn' : 'trả lời'} <strong>{chosen}</strong>
              </>
            ) : (
              'Chưa làm'
            )}{' '}
            · Đáp án <Key value={q.key} />
          </p>
          {q.type === 'tn4' ? (
            <ul className="dt-plain">
              {q.options.map((o) => (
                <li key={o.key}>
                  <strong>{o.key}.</strong> <MathText text={o.text} className="dt-text" />
                </li>
              ))}
            </ul>
          ) : null}
        </>
      );
    }
    case 'dung-sai': {
      const chosen = typeof q.chosen === 'object' ? q.chosen : {};
      const key = typeof q.key === 'object' ? q.key : {};
      return (
        <ul className="dt-plain">
          {q.statements.map((s) => (
            <li key={s.key}>
              <strong>{s.key})</strong> <MathText text={s.text} className="dt-text" />
              <div className="small" data-testid={`dt-st-${q.number}-${s.key}`}>
                {chosen[s.key] === undefined ? 'Chưa làm' : <>Em chọn <strong>{TF(chosen[s.key])}</strong></>} · Đáp án <strong>{TF(key[s.key])}</strong>
              </div>
            </li>
          ))}
        </ul>
      );
    }
    default: {
      const unknown: never = q;
      return unknown;
    }
  }
}
