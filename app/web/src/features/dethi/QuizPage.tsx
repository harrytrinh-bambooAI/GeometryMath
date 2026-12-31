import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router';
import { ErrorNotice } from '../../shared/ui/ErrorNotice.tsx';
import { startQuiz, studentQuiz } from './api.ts';
import { msgOpensAt, shortDeadlineNote, vnStamp } from './logic.ts';
import { Loading } from './Loading.tsx';
import { TakeView } from './TakeView.tsx';
import type { QuizDetail, QuizSummary } from './types.ts';

interface Loaded {
  detail: QuizDetail;
  /** `performance.now()` lúc nhận: đồng hồ = serverTime + thời gian đã trôi. */
  at: number;
}

/** Một bài (/hs/bai-kiem-tra/:id): màn đổi theo trạng thái máy chủ trả. */
export function QuizPage() {
  const { id = '' } = useParams();
  return <Quiz key={id} id={id} />;
}

function Quiz({ id }: { id: string }) {
  const [data, setData] = useState<Loaded | null>(null);
  const [error, setError] = useState<unknown>(null);
  const [busy, setBusy] = useState(false);
  const take = (detail: QuizDetail) => {
    setData({ detail, at: performance.now() });
  };
  const load = useCallback(() => {
    studentQuiz(id).then((d) => {
      take(d);
      setError(null);
    }, setError);
  }, [id]);
  useEffect(load, [load]);

  async function start() {
    setBusy(true);
    setError(null);
    try {
      take(await startQuiz(id));
    } catch (e) {
      setError(e);
      // 409: trạng thái đã đổi (hết hạn, đã nộp ở máy khác): đọc lại để hiện đúng màn, giữ câu máy chủ
      studentQuiz(id).then(take, () => undefined);
    } finally {
      setBusy(false);
    }
  }

  if (data?.detail.quiz.status === 'in_progress') return <TakeView detail={data.detail} receivedAt={data.at} />;
  return (
    <div className="dt-page dt-narrow" data-testid="dt-quiz-page">
      {error ? <ErrorNotice error={error} onRetry={load} testId="dt-error" /> : null}
      {!data && !error ? <Loading label="Đang tải bài" /> : null}
      {data ? <StateCard quiz={data.detail.quiz} serverTime={data.detail.serverTime} busy={busy} onStart={() => void start()} /> : null}
      <Link className="btn ghost" to="/hs/bai-kiem-tra" data-testid="dt-back">
        ‹ Bài cần làm
      </Link>
    </div>
  );
}

function StateCard({ quiz, serverTime, busy, onStart }: { quiz: QuizSummary; serverTime: string; busy: boolean; onStart: () => void }) {
  return (
    <div className="card dt-state" data-testid="dt-state" data-status={quiz.status}>
      <h1 className="dt-title">{quiz.title}</h1>
      <p className="muted">{quiz.className}</p>
      <StateBody quiz={quiz} serverTime={serverTime} busy={busy} onStart={onStart} />
    </div>
  );
}

function StateBody({ quiz, serverTime, busy, onStart }: { quiz: QuizSummary; serverTime: string; busy: boolean; onStart: () => void }) {
  const times = (
    <dl className="dt-facts">
      <dt>Giờ mở</dt>
      <dd>{vnStamp(quiz.openAt)}</dd>
      <dt>Hạn nộp</dt>
      <dd>{vnStamp(quiz.dueAt)}</dd>
    </dl>
  );
  switch (quiz.status) {
    case 'not_open':
      return (
        <>
          {times}
          <p>{msgOpensAt(quiz.openAt)}</p>
        </>
      );
    case 'open':
    case 'in_progress': {
      const note = quiz.durationMinutes ? shortDeadlineNote(quiz.dueAt, serverTime, quiz.durationMinutes) : null;
      return (
        <>
          {times}
          <p>
            Thời gian làm: {quiz.durationMinutes} phút · {quiz.questionCount} câu
          </p>
          <p className="muted">Bấm Bắt đầu thì đồng hồ chạy, thoát ra đồng hồ vẫn chạy.</p>
          {note ? <p className="dt-warn">{note}</p> : null}
          <button type="button" className="btn" disabled={busy} onClick={onStart} data-testid="dt-start">
            Bắt đầu
          </button>
        </>
      );
    }
    case 'submitted':
      return (
        <>
          <p>{quiz.releaseAt ? `Đã nộp. Điểm hiện lúc ${vnStamp(quiz.releaseAt)}.` : 'Đã nộp.'}</p>
          {quiz.submittedAt ? <p className="muted">Nộp lúc {vnStamp(quiz.submittedAt)}.</p> : null}
          <p className="muted">Bài đã nộp, không sửa được.</p>
        </>
      );
    case 'time_up':
      return (
        <>
          <p>Đã hết giờ. Bài đã được nộp.</p>
          {quiz.releaseAt ? <p className="muted">Điểm hiện lúc {vnStamp(quiz.releaseAt)}.</p> : null}
        </>
      );
    case 'missed':
      return (
        <>
          {times}
          <p>Hết hạn làm bài.</p>
          {quiz.releaseAt ? <p className="muted">Đề xem được từ {vnStamp(quiz.releaseAt)}.</p> : null}
        </>
      );
    default: {
      const unknown: never = quiz.status;
      return unknown;
    }
  }
}
