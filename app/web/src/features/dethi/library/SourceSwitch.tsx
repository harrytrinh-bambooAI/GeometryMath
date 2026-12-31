import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import { libraryApi } from './api.ts';
import { MSG } from './logic.ts';
import './library.css';

/**
 * Hàng "Nguồn câu" (UX-DE-THI 7.2), chỉ vẽ khi công tắc làm đề bật. `hasPicks`: đang có câu thư viện đã chọn thì
 * không đổi sang Ngân hàng, hiện MSG-DT-21 (A01-FC2). Ở màn ngân hàng tự hỏi kho đã nạp chưa.
 */
export function SourceSwitch({ current, hasPicks = false }: { current: 'bank' | 'lib'; hasPicks?: boolean }) {
  const nav = useNavigate();
  const [blocked, setBlocked] = useState(false);
  const [lib, setLib] = useState<'loading' | 'ready' | 'empty'>(current === 'lib' ? 'ready' : 'loading');

  useEffect(() => {
    if (current === 'lib') return;
    libraryApi.list({ limit: 1 }).then(
      (p) => setLib(p.loaded ? 'ready' : 'empty'),
      () => setLib('ready'), // lỗi tải: để thầy vào màn thư viện, ở đó có câu lỗi và "Thử lại"
    );
  }, [current]);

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
        {lib !== 'ready' && <span className="small muted">{lib === 'loading' ? 'Đang tải' : 'Kho chưa nạp'}</span>}
      </div>
      {blocked && hasPicks && (
        <p className="dt-warn" role="alert" data-testid="dt-src-why">
          {MSG.oneSource}
        </p>
      )}
    </div>
  );
}
