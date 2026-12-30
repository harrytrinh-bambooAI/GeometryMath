/** Bảng "Hình": chọn loại khối, kiểu đáy, thanh trượt kích thước, thể tích và diện tích (UX mục 6, 7, 10). */
import { BASE_SHAPES, SOLID_CARDS, kindKey, type Quantity, type Slider } from './panel.ts';
import type { SolidSpec } from './solids.ts';
import './h3d.css';

export interface ParamPanelProps {
  /** null: khối không đổi được (hình của đề không có mô tả). */
  spec: SolidSpec | null;
  sliders: Slider[];
  quantities: Quantity[];
  /** Được đổi hình (Khám phá, hình mẫu); false thì chỉ xem số đo. */
  editable: boolean;
  onParam: (key: string, value: number) => void;
  /** Nhả tay: ghi một bước hoàn tác. */
  onCommit: () => void;
  onSpec: (spec: SolidSpec) => void;
  T: (...p: Array<string | number>) => string;
}

export function ParamPanel({ spec, sliders, quantities, editable, onParam, onCommit, onSpec, T }: ParamPanelProps) {
  const based = spec && (spec.k === 'pyramid' || spec.k === 'prism') ? spec : null;
  return (
    <div data-testid={T('params')}>
      {editable && spec && (
        <>
          <h3>Đổi hình</h3>
          <div className="h3d-cards">
            {SOLID_CARDS.map((c) => (
              <button key={c.code} type="button" className="h3d-mini" data-testid={T('solid', c.code)} aria-pressed={kindKey(c.spec) === kindKey(spec)} onClick={() => onSpec(c.spec)}>
                {c.name}
              </button>
            ))}
          </div>
          {based && (
            <>
              <h3>Đáy</h3>
              <div className="h3d-cards">
                {BASE_SHAPES.map((b) => (
                  <button
                    key={b.code}
                    type="button"
                    className="h3d-mini"
                    data-testid={T('base', b.code)}
                    aria-pressed={based.base.k === b.base.k && (b.base.k !== 'ngon' || (based.base.k === 'ngon' && based.base.n === b.base.n))}
                    onClick={() => onSpec({ ...based, base: b.base, ...(based.k === 'pyramid' && Array.isArray(based.foot) ? { foot: 'center' as const } : {}) })}
                  >
                    {b.name}
                  </button>
                ))}
              </div>
            </>
          )}
          <h3>Kích thước</h3>
          {sliders.map((s) => (
            <label key={s.key} className="h3d-slider">
              <span>{s.label}</span>
              <input
                type="range"
                min={s.min}
                max={s.max}
                step={s.step}
                value={s.value}
                disabled={s.text === null}
                data-testid={T('param', s.key)}
                onChange={(e) => onParam(s.key, Number(e.target.value))}
                onPointerUp={onCommit}
                onKeyUp={onCommit}
                onBlur={onCommit}
              />
              <output>{s.text ?? '🔒'}</output>
            </label>
          ))}
        </>
      )}
      {quantities.length > 0 && (
        <>
          <h3>Số đo của hình</h3>
          <dl className="h3d-quantities">
            {quantities.map((q) => (
              <div key={q.key} data-testid={T('quantity', q.key)} data-hidden={q.text === null}>
                <dt>{q.label}</dt>
                <dd>{q.text ?? 'Đang khóa 🔒'}</dd>
              </div>
            ))}
          </dl>
        </>
      )}
    </div>
  );
}
