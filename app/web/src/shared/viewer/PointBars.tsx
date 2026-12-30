/** Hai ô nằm ở hàng đầu thanh công cụ, cùng chỗ với thanh mặt cắt: tỉ số chia cạnh, và "Vị trí" của điểm chạy. */
import { useState } from 'react';
import type { FreePoint } from './pointBar.ts';

type T = (...p: Array<string | number>) => string;

const num = (s: string) => {
  const t = s.trim().replace(/[−–]/g, '-').replace(',', '.');
  return t === '' ? NaN : Number(t);
};

/** `onAdd` trả câu lỗi để hiện tại chỗ, hoặc null khi đã thêm. */
export function RatioBar({ ends, onAdd, T }: { ends: readonly [string, string]; onAdd: (m: number, n: number, from: string) => string | null; T: T }) {
  const [m, setM] = useState('1');
  const [n, setN] = useState('1');
  const [from, setFrom] = useState(ends[0]);
  const [err, setErr] = useState<string | null>(null);
  return (
    <form
      className="h3d-ratio"
      onSubmit={(e) => {
        e.preventDefault();
        setErr(onAdd(num(m), num(n), from));
      }}
    >
      <label>
        Từ{' '}
        <select data-testid={T('ratio', 'from')} value={from} onChange={(e) => setFrom(e.target.value)}>
          {ends.map((x) => (
            <option key={x} value={x}>
              {x}
            </option>
          ))}
        </select>
      </label>
      <input aria-label="m" inputMode="decimal" data-testid={T('ratio', 'm')} value={m} onChange={(e) => setM(e.target.value)} />
      <span>:</span>
      <input aria-label="n" inputMode="decimal" data-testid={T('ratio', 'n')} value={n} onChange={(e) => setN(e.target.value)} />
      <button type="submit" className="h3d-mini" data-testid={T('ratio', 'ok')}>
        Thêm điểm
      </button>
      {err && (
        <span role="alert" data-testid={T('ratio', 'error')}>
          {err}
        </span>
      )}
    </form>
  );
}

/** Bài còn khoá thì không ghi số, kể cả cho trình đọc màn hình. */
export function PositionBar({ at, locked, onMove, onDone, T }: { at: FreePoint; locked: boolean; onMove: (u: number) => void; onDone: () => void; T: T }) {
  const label = `Vị trí trên ${at.line}`;
  const text = locked ? null : `${Math.round(at.u * 100)}%`;
  return (
    <div className="h3d-cut-sliders">
      <label className="h3d-cut-slider">
        <span>{label}</span>
        <input
          type="range"
          min={0}
          max={1}
          step={0.01}
          value={at.u}
          aria-valuetext={text ?? label}
          data-testid={T('position')}
          onChange={(e) => onMove(Number(e.target.value))}
          onPointerUp={onDone}
          onKeyUp={onDone}
          onBlur={onDone}
        />
        {text && <output>{text}</output>}
      </label>
    </div>
  );
}
