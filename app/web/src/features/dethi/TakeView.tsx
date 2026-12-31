import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import { MathText } from '../../shared/math/MathText.tsx';
import { clockText, mark, MARK_LABEL, secondsLeft, unfinished } from './logic.ts';
import { QuestionInput } from './QuestionInput.tsx';
import type { Answers, AnswerValue, QuestionType, QuizDetail } from './types.ts';

const TYPE_LABEL: Record<QuestionType, string> = {
  tn4: 'Trắc nghiệm',
  'dung-sai': 'Đúng – Sai',
  'tra-loi-ngan': 'Trả lời ngắn',
};
const MARK_SIGN = { done: ' ✓', partial: ' ½', todo: '' } as const;

/**
 * Đang làm bài: một câu một màn. Lát này CHƯA lưu, CHƯA nộp lên máy chủ (chờ B9): đáp án chỉ nằm trong bộ nhớ của
 * màn, hết giờ chỉ hiện đồng hồ (khoá bài là F5).
 */
export function TakeView({ detail, receivedAt }: { detail: QuizDetail; receivedAt: number }) {
  const questions = detail.questions ?? [];
  const [answers, setAnswers] = useState<Answers>(() => Object.fromEntries((detail.answers ?? []).map((a) => [a.questionId, a.value])));
  const [index, setIndex] = useState(0);
  const [asking, setAsking] = useState(false);
  const [notSent, setNotSent] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const current = useRef<HTMLButtonElement>(null);
  const moved = useRef(false);

  useEffect(() => {
    current.current?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    if (moved.current) {
      window.scrollTo(0, 0);
      heading.current?.focus({ preventScroll: true });
    }
  }, [index]);

  const go = (i: number) => {
    moved.current = true;
    setIndex(i);
  };
  const q = questions[index];
  if (!q) return null;
  const change = (value: AnswerValue | undefined) =>
    setAnswers((all) => {
      const next = { ...all };
      if (value === undefined) delete next[q.questionId];
      else next[q.questionId] = value;
      return next;
    });
  const left = unfinished(questions, answers);

  return (
    <div className="dt-take" data-testid="dt-take">
      <header className="dt-bar">
        <Link to="/hs/bai-kiem-tra" className="dt-exit" aria-label="Thoát về Bài cần làm" data-testid="dt-exit">
          ‹
        </Link>
        <div className="dt-bar-text">
          <h1>{detail.quiz.title}</h1>
          <span className="small muted" data-testid="dt-save">
            Chưa lưu lên máy chủ · {left} câu chưa làm
          </span>
        </div>
        <Clock deadlineAt={detail.quiz.deadlineAt ?? detail.quiz.dueAt} serverTime={detail.serverTime} receivedAt={receivedAt} />
      </header>

      <nav className="dt-nav" aria-label="Chọn câu">
        {questions.map((item, i) => {
          const state = mark(item, answers[item.questionId]);
          return (
            <button
              key={item.questionId}
              ref={i === index ? current : undefined}
              type="button"
              className="dt-num"
              data-mark={state}
              aria-current={i === index ? 'step' : undefined}
              aria-label={`Câu ${item.number}, ${MARK_LABEL[state]}`}
              data-testid={`dt-q-${item.number}`}
              onClick={() => go(i)}
            >
              {item.number}
              {MARK_SIGN[state]}
            </button>
          );
        })}
      </nav>

      <div className="dt-main">
        {notSent ? (
          <div className="alert" role="alert" data-testid="dt-not-sent">
            Chưa nộp được: phần lưu và nộp bài đang được làm. <strong>Bài chưa nộp.</strong>
          </div>
        ) : null}
        <h2 ref={heading} tabIndex={-1} data-testid="dt-q-title">
          Câu {q.number}
        </h2>
        <p className="muted small">
          {TYPE_LABEL[q.type]} · {String(q.points).replace('.', ',')} điểm
        </p>
        <MathText text={q.stem} as="div" className="dt-text dt-stem" />
        <QuestionInput key={q.questionId} question={q} value={answers[q.questionId]} onChange={change} />
      </div>

      <button type="button" className="btn ghost dt-prev" disabled={index === 0} onClick={() => go(index - 1)} data-testid="dt-prev">
        ‹ Câu trước
      </button>
      <button type="button" className="btn dt-send" onClick={() => setAsking(true)} data-testid="dt-submit">
        Nộp bài
      </button>
      <button type="button" className="btn ghost dt-next" disabled={index === questions.length - 1} onClick={() => go(index + 1)} data-testid="dt-next">
        Câu sau ›
      </button>

      {asking ? (
        <SubmitDialog
          left={left}
          total={questions.length}
          onCancel={() => setAsking(false)}
          onConfirm={() => {
            setAsking(false);
            setNotSent(true); // chờ B9: chưa có đường nộp, không gọi máy chủ
            window.scrollTo(0, 0);
          }}
        />
      ) : null}
    </div>
  );
}

function Clock({ deadlineAt, serverTime, receivedAt }: { deadlineAt: string; serverTime: string; receivedAt: number }) {
  const read = () => secondsLeft(deadlineAt, serverTime, performance.now() - receivedAt);
  const [seconds, setSeconds] = useState(read);
  useEffect(() => {
    const t = setInterval(() => setSeconds(read()), 500);
    return () => clearInterval(t);
  });
  return (
    <>
      <span role="timer" aria-label="Thời gian còn lại" aria-live="off" className={seconds > 300 ? 'chip' : 'chip yel'} data-testid="dt-clock">
        {clockText(seconds)}
      </span>
      <span className="dt-sr" aria-live="polite">
        {seconds > 300 ? '' : seconds > 60 ? 'Còn 5 phút.' : 'Còn 1 phút.'}
      </span>
    </>
  );
}

function SubmitDialog({ left, total, onCancel, onConfirm }: { left: number; total: number; onCancel: () => void; onConfirm: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    d?.showModal();
    return () => d?.close(); // đóng thì trình duyệt trả tiêu điểm về nút đã bấm
  }, []);
  return (
    <dialog ref={ref} className="card dt-dialog" aria-labelledby="dt-ask" data-testid="dt-dialog" onCancel={onCancel}>
      <h2 id="dt-ask">{left > 0 ? `Em còn ${left} câu chưa làm. Nộp bài?` : `Em đã làm đủ ${total} câu. Nộp bài?`}</h2>
      <p>Nộp rồi không sửa được.</p>
      <div className="dt-row">
        <button type="button" className="btn ghost dt-touch" autoFocus onClick={onCancel} data-testid="dt-cancel">
          Huỷ
        </button>
        <button type="button" className="btn dt-touch" onClick={onConfirm} data-testid="dt-confirm">
          Nộp bài
        </button>
      </div>
    </dialog>
  );
}
