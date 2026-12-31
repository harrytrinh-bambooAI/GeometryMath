import { useEffect } from 'react';
import { formatVnTime } from '../../shared/time/vnTime.ts';
import { MSG_OFFLINE, vnStamp } from './logic.ts';
import type { QuizDetail } from './types.ts';
import { useCountdown, useSaver } from './useSaver.ts';

/** Sau hạn riêng máy chủ còn nhận bản lưu 120 giây (BR-P2). */
const GRACE_MS = 120_000;

/** Thẻ "Hết giờ": không còn ô nhập; còn câu giữ trên máy thì gửi nốt. */
export function TimeUp({ detail, receivedAt, onGone }: { detail: QuizDetail; receivedAt: number; onGone: () => void }) {
  const { quiz } = detail;
  const [saver, view] = useSaver(detail);
  const cutoff = Date.parse(quiz.deadlineAt ?? quiz.dueAt) + GRACE_MS;
  const open = useCountdown(cutoff, detail.serverTime, receivedAt, view.serverTime) > 0;

  useEffect(() => {
    if (view.closed === 'submitted') onGone();
  }, [view.closed, onGone]);

  const lost = view.closed === 'time_up' || !open;
  const broken = view.net === 'offline' || view.net === 'error';
  return (
    <>
      <p>Đã hết giờ. Bài đã được nộp.</p>
      {quiz.releaseAt ? <p className="muted">Điểm hiện lúc {vnStamp(quiz.releaseAt)}.</p> : null}
      {view.unsent > 0 && (lost || broken) ? (
        <div className="dt-warn" role="alert" data-testid="dt-unsent">
          {lost ? (
            <p>{view.unsent} câu chọn lúc mất mạng không kịp gửi. Bài tính theo bản máy chủ đã nhận.</p>
          ) : (
            <>
              <p>{view.net === 'offline' ? MSG_OFFLINE : 'Chưa lưu được. Bài vẫn ở trên máy này, đang thử lại.'}</p>
              <p>
                Còn {view.unsent} câu chưa gửi được. Có mạng trước {formatVnTime(new Date(cutoff).toISOString())} thì câu đó vẫn được tính.
              </p>
              <button type="button" className="btn ghost dt-touch" onClick={() => void saver.flush()} data-testid="dt-resend">
                Thử gửi lại
              </button>
            </>
          )}
        </div>
      ) : null}
    </>
  );
}
