/**
 * Điều khiển mặt cắt đang chọn: thanh dời, hai thanh nghiêng (hàng đầu thanh công cụ) và nút kéo trên hình. Vị trí chỉ
 * ghi theo phần trăm: độ dời và hai đầu thanh kéo không ra DOM.
 */
import { useRef, useState, type PointerEvent } from 'react';
import { cutInfo, setCut, type CutMoveInput, type FigureState } from './model.ts';
import type { RenderModel } from './render.ts';
import { areaLabel } from './solidMeasure.ts';
import { cutOffset } from './surfaceTools.ts';
import type { Id } from './doc.ts';
import { labelOffsets } from './labels.ts';
import type { Vec3 } from './geometry.ts';

interface CutProps {
  fig: FigureState;
  id: Id;
  /** Đổi hình đang hiện khi đang kéo. */
  preview: (s: FigureState) => void;
  /** Nhả tay: một bước hoàn tác. */
  done: () => void;
  T: (...p: Array<string | number>) => string;
}

/** Mặt cắt không còn cắt khối thì đứng yên ở chỗ cũ. */
function moved(fig: FigureState, id: Id, move: CutMoveInput): FigureState | null {
  const next = setCut(fig, id, move);
  return next.broken.some((b) => b.id === id) ? null : next;
}

export function CutBar({ fig, id, preview, done, T }: CutProps) {
  const info = cutInfo(fig, id);
  const def = fig.doc.steps.find((x) => x.id === id)?.def;
  if (!info || def?.t !== 'cut') return null;
  const apply = (move: CutMoveInput) => {
    const next = moved(fig, id, move);
    if (next) preview(next);
  };
  const slider = (key: string, label: string, value: number, min: number, max: number, text: string, onValue: (v: number) => void) => (
    <label className="h3d-cut-slider">
      <span>{label}</span>
      <input
        type="range"
        min={min}
        max={max}
        step={1}
        value={value}
        aria-label={label}
        aria-valuetext={text}
        data-testid={T('cut', key)}
        onChange={(e) => onValue(Number(e.target.value))}
        onPointerUp={done}
        onKeyUp={done}
      />
    </label>
  );
  const parts = info.parts.map((p) => p.percentText);
  const round = !fig.base.faces.length;
  const title = round ? info.name.charAt(0).toUpperCase() + info.name.slice(1) : `Thiết diện ${info.name}`;
  let split = '';
  if (parts.length === 2 && parts[0] && parts[1])
    split = info.upper === null ? `Hai phần ${parts[0]} · ${parts[1]}` : `Trên ${parts[info.upper]} · dưới ${parts[1 - info.upper]}`;
  return (
    <div className="h3d-cut" data-testid={T('cut')}>
      <span className="h3d-cut-name" data-testid={T('cut', 'name')}>
        <span>
          {title}
          {info.areaText && ` · ${areaLabel(info.areaText)}`}
        </span>
        {split && <span>{split}</span>}
      </span>
      <div className="h3d-cut-sliders">
      {slider('position', 'Vị trí', info.percent, 0, 100, `${info.percent}%`, (v) => apply({ offset: cutOffset(fig, id, v)! }))}
      {slider('tilt-u', 'Nghiêng ngang', def.tiltU, -60, 60, info.tiltText[0] ?? 'đang khoá', (v) => apply({ tiltU: v }))}
      {slider('tilt-v', 'Nghiêng dọc', def.tiltV, -60, 60, info.tiltText[1] ?? 'đang khoá', (v) => apply({ tiltV: v }))}
      </div>
    </div>
  );
}

/**
 * Chỗ đặt nút kéo (bán kính 22): giữa thiết diện; đè lên chấm hoặc tên điểm thì dịch về phía một góc của thiết diện,
 * vẫn đè thì dịch hẳn sang bên.
 */
function handleSpot(rm: RenderModel, rings: ReadonlySet<string>, centre: Vec3, mid: { x: number; y: number }, corners: Array<{ x: number; y: number }>) {
  const offsets = labelOffsets(rm.points, rm.proj.project(centre), rings);
  const taken = rm.points.flatMap((p, i) => {
    const half = 5 * p.name.length + 2;
    const at = { x: p.x + offsets[i]!.dx, y: p.y + offsets[i]!.dy };
    return [
      { x0: p.x - 11, x1: p.x + 11, y0: p.y - 11, y1: p.y + 11 },
      { x0: at.x - half, x1: at.x + half, y0: at.y - 9, y1: at.y + 9 },
    ];
  });
  const free = (s: { x: number; y: number }) => taken.every((t) => s.x + 22 <= t.x0 || t.x1 <= s.x - 22 || s.y + 22 <= t.y0 || t.y1 <= s.y - 22);
  const step = Math.max(1, Math.floor(corners.length / 8));
  const around = corners.filter((_, i) => i % step === 0);
  const spots = [0, 0.45, 0.7].flatMap((k) => (k ? around.map((c) => ({ x: mid.x + (c.x - mid.x) * k, y: mid.y + (c.y - mid.y) * k })) : [mid]));
  const aside = [48, -48, 80, -80].map((dx) => ({ x: mid.x + dx, y: mid.y }));
  return [...spots, ...aside].find(free) ?? mid;
}

/** Nút tròn giữa thiết diện: kéo theo hướng pháp tuyến để dời mặt cắt. Thân mặt không kéo được, để còn xoay hình. */
export function CutHandle({ fig, id, rm, rings, preview, done, T }: CutProps & { rm: RenderModel; rings: ReadonlySet<string> }) {
  const start = useRef<{ x: number; y: number; offset: number; ax: number; ay: number; fig: FigureState } | null>(null);
  const [pin, setPin] = useState<{ x: number; y: number } | null>(null);
  const name = [...fig.ids.face].find(([, v]) => v === id)?.[0];
  const plane = fig.planes.find((p) => p.id === name);
  const def = fig.doc.steps.find((x) => x.id === id)?.def;
  if (!plane || def?.t !== 'cut') return null;
  const mid = plane.poly.reduce<Vec3>((a, p) => [a[0] + p[0] / plane.poly.length, a[1] + p[1] / plane.poly.length, a[2] + p[2] / plane.poly.length], [0, 0, 0]);
  const at = rm.proj.project(mid);
  // đang giữ thì đi theo thiết diện, không đổi chỗ đặt giữa chừng
  const spot = pin ? { x: at.x + pin.x, y: at.y + pin.y } : handleSpot(rm, rings, fig.base.center, at, plane.poly.map((p) => rm.proj.project(p)));
  const down = (e: PointerEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    const n = plane.plane.n;
    const tip = rm.proj.project([mid[0] + n[0], mid[1] + n[1], mid[2] + n[2]]);
    start.current = { x: e.clientX, y: e.clientY, offset: def.offset, ax: tip.x - at.x, ay: tip.y - at.y, fig };
    e.currentTarget.setPointerCapture(e.pointerId);
    setPin({ x: spot.x - at.x, y: spot.y - at.y });
  };
  const move = (e: PointerEvent<HTMLButtonElement>) => {
    const s = start.current;
    if (!s) return;
    e.stopPropagation();
    const len2 = s.ax * s.ax + s.ay * s.ay;
    // hướng dời gần trùng hướng nhìn: đứng yên
    if (len2 < (0.2 * rm.proj.pxPerUnit) ** 2) return;
    const offset = s.offset + ((e.clientX - s.x) * s.ax + (e.clientY - s.y) * s.ay) / len2;
    const next = moved(s.fig, id, { offset });
    if (next) preview(next);
  };
  const up = () => {
    if (!start.current) return;
    start.current = null;
    setPin(null);
    done();
  };
  return (
    <button
      type="button"
      className="h3d-cut-handle"
      data-testid={T('cut', 'handle')}
      data-held={pin !== null}
      aria-label="Kéo để dời mặt cắt"
      style={{ left: spot.x, top: spot.y }}
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={up}
      onPointerCancel={up}
    >
      ↕
    </button>
  );
}
