import { useRef } from 'react';
import { flipView, presetView, type ViewPreset, type ViewState } from './camera.ts';

/**
 * Nút góc nhìn ở góc phải trên khung: "Góc nhìn" (mở bảng), "Vừa khung", phóng to, thu nhỏ. Bảng là một khối mở/đóng
 * thường (không phải dialog): Tab đi từ nút mở vào bảng, Esc đóng và trả tiêu điểm về nút mở.
 */
export interface ViewControlsProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  flipped: boolean;
  free: boolean;
  onView: (next: ViewState | ((v: ViewState) => ViewState)) => void;
  onHome: () => void;
  onFree: () => void;
  onZoom: (factor: number) => void;
  /** Có khi đang chọn một mặt hoặc mặt phẳng. */
  onFace?: () => void;
  /** Công cụ đợt 1: trục toạ độ nằm trong bảng này; "Vừa khung" căn lại hình. */
  axes?: { on: boolean; toggle: () => void };
  onFit?: () => void;
  T: (...p: Array<string | number>) => string;
}

const DIRS: Array<[ViewPreset, string, string]> = [
  ['front', 'Trước', 'Nhìn từ trước'],
  ['back', 'Sau', 'Nhìn từ sau'],
  ['left', 'Trái', 'Nhìn từ trái'],
  ['right', 'Phải', 'Nhìn từ phải'],
  ['top', 'Trên', 'Nhìn từ trên'],
  ['bottom', 'Dưới', 'Nhìn từ dưới'],
];

const Svg = ({ d }: { d: string }) => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d={d} />
  </svg>
);
const PLUS = 'M12 5v14M5 12h14';
const MINUS = 'M5 12h14';

export function ViewControls({ open, onOpenChange, flipped, free, onView, onHome, onFree, onZoom, onFace, axes, onFit, T }: ViewControlsProps) {
  const toggle = useRef<HTMLButtonElement | null>(null);
  const close = () => {
    onOpenChange(false);
    toggle.current?.focus();
  };
  const zoomButtons = (cls: string, id: 'zoom' | 'panel-zoom') => (
    <>
      <button type="button" className={`gv-view ${cls}`} data-testid={T(id, 'in')} aria-label="Phóng to" title="Phóng to" onClick={() => onZoom(1.25)}>
        <Svg d={PLUS} />
      </button>
      <button type="button" className={`gv-view ${cls}`} data-testid={T(id, 'out')} aria-label="Thu nhỏ" title="Thu nhỏ" onClick={() => onZoom(0.8)}>
        <Svg d={MINUS} />
      </button>
    </>
  );
  return (
    <div
      className="gv-ctl"
      onKeyDown={(e) => {
        if (e.key === 'Escape' && open) {
          e.stopPropagation();
          close();
        }
      }}
    >
      <button
        ref={toggle}
        type="button"
        className="gv-view gv-toggle"
        data-testid={T('views', 'toggle')}
        aria-expanded={open}
        aria-label="Góc nhìn"
        title="Góc nhìn"
        onClick={() => onOpenChange(!open)}
      >
        <Svg d="M12 3l8 4.5v9L12 21l-8-4.5v-9zM4 7.5l8 4.5 8-4.5M12 12v9" />
        <span>Góc nhìn</span>
      </button>
      {open && (
        <div className="gv-views" role="group" aria-label="Góc nhìn" data-testid={T('views')}>
          {DIRS.map(([k, label, name]) => (
            <button key={k} type="button" className="gv-view gv-dir" data-testid={T('view', k)} aria-label={name} onClick={() => {
              onView((v) => presetView(v, k));
              close();
            }}
            >
              {label}
            </button>
          ))}
          {onFace && (
            <button type="button" className="gv-view" data-testid={T('view', 'face')} onClick={() => {
              onFace();
              close();
            }}
            >
              Nhìn thẳng mặt này
            </button>
          )}
          <button type="button" className="gv-view" data-testid={T('view', 'flip')} aria-pressed={flipped} onClick={() => onView(flipView)}>
            Lật úp hình
          </button>
          <button type="button" className="gv-view" data-testid={T('view', 'home')} onClick={() => {
              onHome();
              close();
            }}
          >
            Góc nhìn ban đầu
          </button>
          <button type="button" className="gv-view" data-testid={T('view', 'free')} aria-pressed={free} onClick={() => {
              onFree();
              close();
            }}
          >
            Xoay tự do
          </button>
          {axes && (
            <button type="button" className="gv-view" data-testid={T('view', 'axes')} aria-pressed={axes.on} onClick={axes.toggle}>
              Trục Oxyz
            </button>
          )}
          {zoomButtons('gv-phone', 'panel-zoom')}
        </div>
      )}
      <button
        type="button"
        className="gv-view"
        data-testid={T('zoom', 'fit')}
        aria-label="Vừa khung"
        title="Vừa khung"
        onClick={() => (onFit ? onFit() : onView((v) => ({ ...v, zoom: 1, panX: 0, panY: 0 })))}
      >
        <Svg d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5" />
      </button>
      {zoomButtons('gv-zoom', 'zoom')}
    </div>
  );
}
