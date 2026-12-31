import { MathText } from '../../../shared/math/MathText.tsx';
import { vn } from '../../s5e2/format.ts';
import { aiCount, countOf, LIB_LABEL, LIB_TYPES, removePick, rowStatus, totalPoints, type LibType, type Problems, type Tray } from './logic.ts';

const KEY: Record<LibType, string> = { tn4: 'tn', 'dung-sai': 'ds', 'tra-loi-ngan': 'tln' };

/** Cột / hộp "Đề đang lập" (UX-DE-THI 7.2). */
export function DraftTray({ tray, onChange, problems, busy, editing, onSubmit }: {
  tray: Tray;
  onChange: (t: Tray) => void;
  problems: Problems;
  busy: boolean;
  editing: boolean;
  onSubmit: () => void;
}) {
  const total = totalPoints(tray);
  const ai = aiCount(tray);
  const field = (testId: string, error: string | undefined, label: string, value: string, set: (v: string) => void, mode: 'text' | 'numeric' | 'decimal') => (
    <label className="dt-field">
      {label}
      <input value={value} inputMode={mode} aria-invalid={!!error} data-testid={testId} onChange={(e) => set(e.target.value)} />
      {error && (
        <span className="dt-field-error" role="alert" data-testid={`${testId}-error`}>
          {error}
        </span>
      )}
    </label>
  );
  return (
    <div className="dt-tray" role="region" aria-label="Đề đang lập" data-testid="dt-tray">
      <h2 className="dt-h2">Đề đang lập</h2>
      {field('dt-name', problems.name, 'Tên đề', tray.name, (name) => onChange({ ...tray, name }), 'text')}
      {field('dt-minutes', problems.minutes, 'Thời gian làm (phút)', tray.minutes, (minutes) => onChange({ ...tray, minutes }), 'numeric')}
      {LIB_TYPES.map((type) => (
        <fieldset key={type} className="dt-type">
          <legend>{LIB_LABEL[type]}</legend>
          <div className="dt-pair-fields">
            <label className="dt-field">
              Số câu cần
              <input value={tray.need[type]} inputMode="numeric" aria-label={`Số câu cần: ${LIB_LABEL[type]}`} data-testid={`dt-need-${KEY[type]}`}
                onChange={(e) => onChange({ ...tray, need: { ...tray.need, [type]: e.target.value.replace(/\D/g, '') } })} />
            </label>
            <label className="dt-field">
              Điểm mỗi câu
              <input value={tray.points[type]} inputMode="decimal" aria-label={`Điểm mỗi câu: ${LIB_LABEL[type]}`} aria-invalid={!!problems.points[type]}
                data-testid={`dt-pts-${KEY[type]}`} onChange={(e) => onChange({ ...tray, points: { ...tray.points, [type]: e.target.value } })} />
            </label>
          </div>
          {problems.points[type] && (
            <span className="dt-field-error" role="alert">
              {problems.points[type]}
            </span>
          )}
          <span className="small muted" data-testid={`dt-row-${KEY[type]}`}>
            đã chọn {countOf(tray, type)}
            {rowStatus(tray.need[type], countOf(tray, type)) && ` · ${rowStatus(tray.need[type], countOf(tray, type))}`}
          </span>
        </fieldset>
      ))}
      {tray.picks.length === 0 ? (
        <p className="muted">Chưa chọn câu nào.</p>
      ) : (
        <ol className="dt-plain dt-picks" data-testid="dt-picks">
          {tray.picks.map((p) => (
            <li key={p.code}>
              <div className="dt-pick">
                <span className="dt-pick-text">
                  <strong>{p.code}</strong> <MathText text={p.stem} inline />
                </span>
                <button type="button" className="btn ghost dt-touch" aria-label={`Bỏ câu ${p.code}`} onClick={() => onChange(removePick(tray, p.code))}>
                  Bỏ
                </button>
              </div>
              {problems.codes[p.code] && (
                <span className="dt-field-error" role="alert">
                  {problems.codes[p.code]}
                </span>
              )}
            </li>
          ))}
        </ol>
      )}
      <p data-testid="dt-total">
        Tổng điểm <strong>{vn(total)}</strong> / 10{total !== 10 && ' · chưa bằng 10'}
      </p>
      {ai > 0 && <p className="dt-warn">{ai} câu đáp án AI, phải kiểm trước khi duyệt</p>}
      {problems.general.length > 0 && (
        <div className="alert" role="alert" data-testid="dt-problems">
          {problems.general.map((m) => (
            <div key={m}>{m}</div>
          ))}
        </div>
      )}
      <button type="button" className="btn dt-touch" disabled={busy} data-testid="dt-create" onClick={onSubmit}>
        {busy ? (editing ? 'Đang lưu…' : 'Đang tạo…') : editing ? 'Lưu đề nháp' : 'Tạo đề nháp'}
      </button>
    </div>
  );
}
