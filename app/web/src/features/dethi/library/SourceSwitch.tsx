import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import { ApiError } from '../../../shared/api/errors.ts';
import { libraryApi } from './api.ts';
import { libDown, MSG } from './logic.ts';
import './library.css';

/**
 * Hàng "Nguồn câu" (UX-DE-THI 7.2), chỉ vẽ khi công tắc làm đề bật. `hasPicks`: đang có câu thư viện đã chọn thì
 * không đổi sang Ngân hàng, hiện MSG-DT-21 (A01-FC2). Ở màn ngân hàng tự hỏi kho đã nạp chưa.
 */
export function SourceSwitch({ current, hasPicks = false }: { current: 'bank' | 'lib'; hasPicks?: boolean }) {
  const nav = useNavigate();
  const [blocked, setBlocked] = useState(false);
  const [lib, setLib] = useState<'loading' | 'ready' | 'empty' | 'off' | 'error'>(current === 'lib' ? 'ready' : 'loading');

  // kho chưa trả lời được thì không cho vào (SOAT-EX38 mục 2): nút mờ kèm câu báo, lỗi tạm thì "Thử lại"
  const [why, setWhy] = useState('');
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    if (current === 'lib') return;
    let alive = true;
    libraryApi.list({ limit: 1 }).then(
      (p) => alive && setLib(p.loaded ? 'ready' : 'empty'),
      (e: unknown) => {
        if (!alive) return;
        setWhy(e instanceof ApiError ? e.message : 'Đã có lỗi xảy ra, vui lòng thử lại.');
        setLib(libDown(e));
      },
    );
    return () => {
      alive = false;
    };
  }, [current, attempt]);
  const note = { loading: 'Đang tải', ready: '', empty: 'Kho chưa nạp', off: MSG.off, error: why }[lib];

  return (
    <div className="dt-src">
      <div className="dt-row" role="group" aria-label="Nguồn câu">
        <button type="button" className={current === 'bank' ? 'btn dt-touch' : 'btn ghost dt-touch'} aria-pressed={current === 'bank'}
          aria-disabled={current === 'lib' && hasPicks} data-testid="dt-src-bank"
          onClick={() => {
            if (current === 'bank') return;
            if (hasPicks) setBlocked(true);
            else nav('/gv/ra-de');
          }}>
          Ngân hàng (theo ma trận)
        </button>
        <button type="button" className={current === 'lib' ? 'btn dt-touch' : 'btn ghost dt-touch'} aria-pressed={current === 'lib'}
          disabled={lib !== 'ready'} data-testid="dt-src-lib" onClick={() => current !== 'lib' && nav('/gv/ra-de/thu-vien')}>
          Thư viện
        </button>
        {note && (
          <span className="small muted" data-testid="dt-src-note">
            {note}
          </span>
        )}
        {lib === 'error' && (
          <button type="button" className="btn ghost dt-touch" data-testid="dt-src-retry"
            onClick={() => {
              setLib('loading');
              setAttempt((n) => n + 1);
            }}>
            Thử lại
          </button>
        )}
      </div>
      {blocked && hasPicks && (
        <p className="dt-warn" role="alert" data-testid="dt-src-why">
          {MSG.oneSource}
        </p>
      )}
    </div>
  );
}
