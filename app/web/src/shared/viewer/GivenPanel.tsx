/**
 * "Đặt theo đề" (H2-08): chọn vật trên hình, gõ số, thêm dữ kiện; danh sách dữ kiện đã đặt, xóa từng dòng. Hoàn tác
 * bằng nút ↶ chung. Thành phần chỉ hiện chữ học sinh đã gõ và câu báo, không hiện số nào giải ra.
 */
import { useState } from 'react';

export interface GivenPanelProps {
  /** Số đo ứng với vật đang chọn ("SA", "góc ASB"); null: chưa chọn đủ. */
  target: string | null;
  facts: readonly string[];
  message: string;
  /** 'error': lời từ chối (đỏ, đọc ngay, viền ô nhập); 'ok': đã đặt (xanh, dấu ✓); bỏ trống: còn thiếu. */
  tone?: 'ok' | 'error';
  /** Khối chóp: chọn chân đường cao. */
  feet: ReadonlyArray<[string, string]>;
  foot: string;
  onFoot: (value: string) => void;
  /** true: đã nhận, xóa ô nhập. */
  onAdd: (text: string) => boolean;
  onRemove: (index: number) => void;
  onEqual?: () => void;
  /** Có hình khác cũng thỏa. */
  onOther?: () => void;
  T: (...p: Array<string | number>) => string;
}

export function GivenPanel({ target, facts, message, tone, feet, foot, onFoot, onAdd, onRemove, onEqual, onOther, T }: GivenPanelProps) {
  const [text, setText] = useState('');
  const add = () => {
    if (onAdd(text)) setText('');
  };
  return (
    <div className="h3d-given" data-testid={T('given')}>
      <h3>Đặt theo đề</h3>
      {feet.length > 0 && (
        <label className="h3d-given-foot">
          <span>Chân đường cao</span>
          <select value={foot} data-testid={T('given', 'foot')} onChange={(e) => onFoot(e.target.value)}>
            {feet.map(([v, label]) => (
              <option key={v} value={v}>
                {label}
              </option>
            ))}
          </select>
        </label>
      )}
      <form
        className="h3d-given-form"
        onSubmit={(e) => {
          e.preventDefault();
          add();
        }}
      >
        <div className="h3d-given-row">
          <span data-testid={T('given', 'target')}>{target ? `${target} =` : 'Chạm cạnh, điểm hoặc mặt trên hình'}</span>
          {target && (
            <>
              <input aria-label={`Giá trị của ${target}`} aria-invalid={tone === 'error' || undefined} data-testid={T('given', 'value')} value={text} maxLength={16} autoComplete="off" placeholder="a√3, 60°" onChange={(e) => setText(e.target.value)} />
              <button type="submit" className="btn primary" data-testid={T('given', 'add')}>
                Thêm
              </button>
            </>
          )}
        </div>
        {target && (
          <div className="h3d-given-row">
            {['a', '√', '°'].map((c) => (
              <button key={c} type="button" className="h3d-mini" aria-label={`Chèn ${c}`} onClick={() => setText((t) => t + c)}>
                {c}
              </button>
            ))}
          </div>
        )}
      </form>
      <p className={`h3d-given-message${tone ? ` h3d-${tone}` : ''}`} role={tone === 'error' ? 'alert' : 'status'} data-testid={T('given', 'message')}>
        {message}
      </p>
      <ul className="h3d-facts" data-testid={T('given', 'facts')}>
        {facts.map((f, i) => (
          <li key={f}>
            <span>{f}</span>
            <button type="button" className="h3d-mini" aria-label={`Xóa dữ kiện ${f}`} data-testid={T('given', 'remove', i)} onClick={() => onRemove(i)}>
              ✕
            </button>
          </li>
        ))}
      </ul>
      {onOther && (
        <button type="button" className="h3d-mini" data-testid={T('given', 'other')} onClick={onOther}>
          Xem hình khác
        </button>
      )}
      {onEqual && (
        <button type="button" className="h3d-mini" data-testid={T('given', 'equal')} onClick={onEqual}>
          Mọi cạnh bằng nhau
        </button>
      )}
    </div>
  );
}
