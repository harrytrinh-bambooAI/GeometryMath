/**
 * Bảng "Hình" (UX mục 6, 7, 10, 16): Kích thước, Đổi hình, Đáy, Số đo, Vật đã vẽ. Điện thoại: bốn thẻ, chỉ hiện mục
 * đang chọn (CSS); thẻ giữ nguyên khi đổi khối.
 */
import { useMemo, useState, type ReactNode } from 'react';
import { DEFAULT_VIEW } from './camera.ts';
import { initialState } from './model.ts';
import { BASE_SHAPES, SOLID_CARDS, kindKey, type Quantity, type Slider } from './panel.ts';
import { buildRender, type P2 } from './render.ts';
import { buildSolid, type SolidSpec } from './solids.ts';
import { path } from './SurfaceLayer.tsx';
import './h3d.css';

export interface ParamPanelProps {
  /** null: khối không đổi được (hình của đề không có mô tả). */
  spec: SolidSpec | null;
  sliders: Slider[];
  quantities: Quantity[];
  /** Lời giải còn khóa: mục Số đo chỉ có dữ kiện đề cho và câu giải thích. */
  locked: boolean;
  /** Được đổi hình (Khám phá, hình mẫu). */
  editable: boolean;
  /** Bài được giao đang ở "Hình của đề": mời sang Khám phá. */
  onExplore?: () => void;
  /** Có trong bài được giao: thẻ đầu "Của đề". */
  given?: { active: boolean; spec: SolidSpec | null; onPick: () => void };
  /** "Đặt theo đề" (đợt 2), nằm dưới các thanh trượt. */
  setup?: ReactNode;
  /** Kiểu đáy được chọn; không nói: mọi kiểu. */
  bases?: typeof BASE_SHAPES;
  objects: ReactNode;
  objectCount: number;
  onParam: (key: string, value: number) => void;
  /** Nhả tay: ghi một bước hoàn tác. */
  onCommit: () => void;
  onSpec: (spec: SolidSpec) => void;
  onClose: () => void;
  T: (...p: Array<string | number>) => string;
}

/** Hình vẽ nhỏ của một khối, dựng bằng chính bộ vẽ. */
function Thumb({ spec }: { spec: SolidSpec }) {
  const rm = useMemo(() => {
    const r = buildSolid(spec);
    return r.ok ? buildRender(initialState(r.solid, 'open'), { ...DEFAULT_VIEW, zoom: 1.15 }, 120, 92) : null;
  }, [spec]);
  if (!rm) return null;
  const mix = (a: P2, b: P2, t: number): P2 => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });
  const curved = rm.surfaces.length > 0;
  return (
    <svg viewBox="0 0 120 92" aria-hidden="true" className="h3d-thumb">
      {rm.surfaces.map((s) => (s.ball ? <circle key={s.id} cx={s.ball.x} cy={s.ball.y} r={s.ball.r} /> : <path key={s.id} d={`${path(s.body)} Z`} className="h3d-fill" />))}
      {rm.circles.map((c) => c.runs.map((r, i) => <path key={`${c.id}-${i}`} d={path(r.pts)} className={r.hidden ? 'h3d-dash' : undefined} />))}
      {rm.surfaces.flatMap((s) => s.outline.map(([a, b], i) => <path key={`${s.id}-${i}`} d={path([a, b])} />))}
      {!curved && rm.lines.map((l) => l.runs.map((r, i) => <path key={`${l.id}-${i}`} d={path([mix(l.a, l.b, r.from), mix(l.a, l.b, r.to)])} className={r.hidden ? 'h3d-dash' : undefined} />))}
    </svg>
  );
}

type Tab = 'size' | 'solid' | 'measure' | 'objects';

export function ParamPanel({ spec, sliders, quantities, locked, editable, onExplore, given, setup, objects, objectCount, bases, onParam, onCommit, onSpec, onClose, T }: ParamPanelProps) {
  const [tab, setTab] = useState<Tab>('size');
  const based = spec && (spec.k === 'pyramid' || spec.k === 'prism') ? spec : null;
  const tabs: Array<[Tab, string]> = [['size', 'Kích thước'], ['solid', 'Đổi hình'], ['measure', 'Số đo'], ['objects', `Vật ${objectCount}`]];
  const section = (id: Tab, extra = '') => ({ className: `h3d-section${tab === id ? ' h3d-current' : ''}${extra}`, 'data-testid': T('section', id) });
  return (
    <div data-testid={T('params')}>
      <div className="h3d-sheet-head">
        <b>Hình</b>
        <div className="h3d-tabs" role="tablist">
          {tabs.map(([id, label]) => (
            <button key={id} type="button" role="tab" aria-selected={tab === id} data-testid={T('tab', id)} onClick={() => setTab(id)}>
              {label}
            </button>
          ))}
        </div>
        <button type="button" className="h3d-mini" aria-label="Đóng bảng" data-testid={T('sheet', 'close')} onClick={onClose}>
          ✕
        </button>
      </div>

      <section {...section('size')}>
        <h3>Kích thước</h3>
        {editable ? (
          sliders.map((s) => (
            <label key={s.key} className="h3d-slider">
              <span>{s.label}</span>
              <input
                type="range"
                min={s.min}
                max={s.max}
                step={s.step}
                value={s.value}
                disabled={s.text === null}
                aria-valuetext={s.text ?? undefined}
                data-testid={T('param', s.key)}
                onChange={(e) => onParam(s.key, Number(e.target.value))}
                onPointerUp={onCommit}
                onKeyUp={onCommit}
                onBlur={onCommit}
              />
              <output>{s.text ?? '🔒'}</output>
            </label>
          ))
        ) : (
          <p className="h3d-empty">
            Muốn đổi kích thước hay loại hình, em chuyển sang Khám phá.{' '}
            {onExplore && (
              <button type="button" className="h3d-mini" data-testid={T('invite-explore')} onClick={onExplore}>
                Khám phá
              </button>
            )}
          </p>
        )}
        {setup}
      </section>

      <section {...section('solid')}>
        {editable && spec ? (
          <>
            <h3>Đổi hình</h3>
            <div className="h3d-cards">
              {given && (
                <button type="button" className="h3d-card" data-testid={T('solid', 'given')} aria-pressed={given.active} onClick={given.onPick}>
                  {given.spec && <Thumb spec={given.spec} />}
                  Của đề
                </button>
              )}
              {SOLID_CARDS.map((c) => (
                <button key={c.code} type="button" className="h3d-card" data-testid={T('solid', c.code)} aria-pressed={!given?.active && kindKey(c.spec) === kindKey(spec)} onClick={() => onSpec(c.spec)}>
                  <Thumb spec={c.spec} />
                  {c.name}
                </button>
              ))}
            </div>
            {based && (
              <>
                <h3>Đáy</h3>
                <div className="h3d-cards">
                  {(bases ?? BASE_SHAPES).map((b) => (
                    <button
                      key={b.code}
                      type="button"
                      className="h3d-card"
                      data-testid={T('base', b.code)}
                      aria-pressed={based.base.k === b.base.k && (b.base.k !== 'ngon' || (based.base.k === 'ngon' && based.base.n === b.base.n))}
                      onClick={() => onSpec({ ...based, base: b.base, ...(based.k === 'pyramid' && Array.isArray(based.foot) ? { foot: 'center' as const } : {}) })}
                    >
                      <Thumb spec={{ k: 'prism', base: b.base, h: 0.02, shift: [0, 0] }} />
                      {b.name}
                    </button>
                  ))}
                </div>
              </>
            )}
          </>
        ) : (
          <p className="h3d-empty">{editable ? 'Hình của đề này không đổi khối được.' : 'Đổi hình có trong chế độ Khám phá.'}</p>
        )}
      </section>

      <section {...section('measure')}>
        <h3>Số đo của hình</h3>
        <dl className="h3d-quantities">
          {quantities.map((q) => (
            <div key={q.key} data-testid={T('quantity', q.key)}>
              <dt>{q.label}</dt>
              <dd>{q.text}</dd>
            </div>
          ))}
        </dl>
        {locked && (
          <p className="h3d-empty" data-testid={T('quantity-locked')}>
            🔒 Thể tích và diện tích của khối sẽ hiện khi lời giải mở.
          </p>
        )}
      </section>

      <section {...section('objects')}>
        <h3>Vật đã vẽ</h3>
        {objects}
      </section>
    </div>
  );
}
