import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router';
import { ErrorNotice } from '../../shared/ui/ErrorNotice.tsx';
import { studentQuizzes } from './api.ts';
import { listSorted, msgOpensAt, secondsLeft, STATUS, vnStamp } from './logic.ts';
import { Loading } from './Loading.tsx';
import type { QuizStatus, QuizSummary } from './types.ts';

const SUBLINE: Record<QuizStatus, (q: QuizSummary, serverTime: string) => string> = {
  not_open: (q) => msgOpensAt(q.openAt),
  open: (q) => [`Hạn ${vnStamp(q.dueAt)}`, q.durationMinutes ? `${q.durationMinutes} phút` : '', q.questionCount ? `${q.questionCount} câu` : ''].filter(Boolean).join(' · '),
  in_progress: (q, serverTime) => `Còn ${Math.ceil(secondsLeft(q.deadlineAt ?? q.dueAt, serverTime, 0) / 60)} phút.`,
  time_up: () => 'Đã hết giờ. Bài đã được nộp.',
  submitted: (q) => (q.releaseAt ? `Đã nộp. Điểm hiện lúc ${vnStamp(q.releaseAt)}.` : 'Đã nộp.'),
  missed: () => 'Hết hạn làm bài.',
};

/** Danh sách bài của em (/hs/bai-kiem-tra). */
export function ListPage() {
  const [data, setData] = useState<{ serverTime: string; items: QuizSummary[] } | null>(null);
  const [error, setError] = useState<unknown>(null);
  const load = useCallback(() => {
    studentQuizzes().then((r) => {
      setData(r);
      setError(null);
    }, setError);
  }, []);
  useEffect(load, [load]);

  return (
    <div className="dt-page" data-testid="dt-list-page">
      <h1 className="dt-title">Bài cần làm</h1>
      {error ? <ErrorNotice error={error} onRetry={load} testId="dt-error" /> : null}
      {!data && !error ? <Loading label="Đang tải danh sách bài" /> : null}
      {data && data.items.length === 0 ? <p className="empty">Em chưa có bài nào được giao.</p> : null}
      {data && data.items.length > 0 ? (
        <ul className="dt-list">
          {listSorted(data.items).map((q) => (
            <li key={q.id} className="card dt-item" data-testid={`dt-item-${q.id}`}>
              <div className="dt-item-text">
                <div className="dt-item-head">
                  <h2>{q.title}</h2>
                  <span className={STATUS[q.status].chip}>{STATUS[q.status].label}</span>
                </div>
                <span>
                  {q.className} · Hạn {vnStamp(q.dueAt)}
                </span>
                <span className="muted small">{SUBLINE[q.status](q, data.serverTime)}</span>
              </div>
              <Link className="btn" to={`/hs/bai-kiem-tra/${q.id}`} aria-label={`${STATUS[q.status].action}: ${q.title}`} data-testid={`dt-open-${q.id}`}>
                {STATUS[q.status].action}
              </Link>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
