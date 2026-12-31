import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import { MathText } from '../../shared/math/MathText.tsx';
import { clockText, mark, MARK_LABEL, MSG_OFFLINE, unfinished } from './logic.ts';
import { QuestionInput } from './QuestionInput.tsx';
import type { AnswerValue, QuestionType, QuizDetail } from './types.ts';
import { useMoreHint } from './useMoreHint.ts';
import { useCountdown, useSaver } from './useSaver.ts';

const TYPE_LABEL: Record<QuestionType, string> = {
  tn4: 'Trắc nghiệm',
  'dung-sai': 'Đúng – Sai',
  'tra-loi-ngan': 'Trả lời ngắn',
};
const MARK_SIGN = { done: ' ✓', partial: ' ½', todo: '' } as const;

interface Props {
  detail: QuizDetail;
  receivedAt: number;
  /** đồng hồ về 0: khoá bài */
  onTimeUp: () => void;
  /** máy chủ không nhận thêm (đã nộp ở máy khác, hết hạn…): đọc lại trạng thái */
  onGone: () => void;
}

/** Đang làm bài: một câu một màn. Đáp án giữ trên máy và tự lưu (`save.ts`). */
export function TakeView({ detail, receivedAt, onTimeUp, onGone }: Props) {
  const questions = detail.questions ?? [];
  const [saver, view] = useSaver(detail);
  const { answers } = view;
  const seconds = useCountdown(Date.parse(detail.quiz.deadlineAt ?? detail.quiz.dueAt), detail.serverTime, receivedAt, view.serverTime);
  const main = useRef<HTMLDivElement>(null);
  useMoreHint(main);
  const over = seconds === 0;

  useEffect(() => {
    if (over) onTimeUp(); // màn tháo xuống thì `dispose` gửi nốt
  }, [over, onTimeUp]);
  useEffect(() => {
    if (view.closed) onGone();
  }, [view.closed, onGone]);
  // quay lại cửa sổ: máy khác có thể đã lưu hoặc nộp; rời cửa sổ: gửi ngay
  useEffect(() => {
    const look = () => {
      if (document.visibilityState === 'hidden') return void saver.flush();
      void saver.refresh().then(
        (fresh) => {
          if (fresh && fresh.quiz.status !== 'in_progress') onGone();
        },
        () => undefined, // mất mạng: lần gửi sau tự báo
      );
    };
    document.addEventListener('visibilitychange', look);
    return () => document.removeEventListener('visibilitychange', look);
  }, [saver, onGone]);

  const [index, setIndex] = useState(0);
  const [asking, setAsking] = useState(false);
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
  const change = (value: AnswerValue | undefined) => saver.change(q.questionId, value);
  const left = unfinished(questions, answers);
  // PO-88: "Nộp bài" chỉ nổi bật ở câu cuối hoặc khi đã làm đủ, còn lại "Câu sau" nổi bật
  const sendFirst = index === questions.length - 1 || left === 0;
  const broken = view.net === 'offline' || view.net === 'error';
  const saved = view.net === 'offline' ? 'Chưa gửi được' : view.net === 'error' ? 'Chưa lưu được' : view.unsent > 0 ? 'Đang lưu…' : 'Đã lưu';

  return (
    <div className="dt-take" data-testid="dt-take">
      <header className="dt-bar">
        <Link to="/hs/bai-kiem-tra" className="dt-exit" aria-label="Thoát về Bài cần làm" data-testid="dt-exit">
          ‹
        </Link>
        <div className="dt-bar-text">
          <h1>{detail.quiz.title}</h1>
          <span className="small muted" data-testid="dt-save">
            {saved} · {left} câu chưa làm
          </span>
        </div>
        <Clock seconds={seconds} />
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

      <div className="dt-main" ref={main}>
        {broken ? (
          <div className="dt-warn" role="alert" data-testid="dt-net">
            {view.net === 'offline' ? MSG_OFFLINE : 'Chưa lưu được. Bài vẫn ở trên máy này, đang thử lại.'}
            {view.waitingSubmit ? (
              <>
                {' '}
                <strong>Bài chưa nộp.</strong> Máy đang chờ mạng để nộp.
              </>
            ) : null}
          </div>
        ) : null}
        {view.notice ? (
          <div className="dt-warn" role="alert" data-testid="dt-notice">
            {view.notice}
          </div>
        ) : null}
        {view.resent !== null ? (
          <p role="status" data-testid="dt-resent">
            Đã có mạng. Đã gửi lại {view.resent} câu.
          </p>
        ) : null}
        {seconds <= 60 ? (
          <p className="dt-warn" data-testid="dt-hurry">
            Sắp hết giờ. Hết giờ máy tự nộp bài.
          </p>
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
      <button
        type="button"
        className={sendFirst ? 'btn dt-send' : 'btn ghost dt-send'}
        disabled={view.submitting}
        onClick={() => setAsking(true)}
        data-testid="dt-submit"
      >
        {view.submitting ? 'Đang nộp…' : 'Nộp bài'}
      </button>
      <button type="button" className={sendFirst ? 'btn ghost dt-next' : 'btn dt-next'} disabled={index === questions.length - 1} onClick={() => go(index + 1)} data-testid="dt-next">
        Câu sau ›
      </button>

      {asking ? (
        <SubmitDialog
          left={left}
          total={questions.length}
          onCancel={() => setAsking(false)}
          onConfirm={() => {
            setAsking(false);
            void saver.submit();
            window.scrollTo(0, 0);
          }}
        />
      ) : null}
    </div>
  );
}

function Clock({ seconds }: { seconds: number }) {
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
