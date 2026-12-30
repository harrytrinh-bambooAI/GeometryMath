/** Thanh dưới theo vật đang chọn và câu hướng dẫn từng bước (UX mục 3, 4). Chỉ vẽ: dữ liệu và lệnh qua props. */
import { useState } from 'react';
import { action, actionsFor, guideFor, type ActionId } from './tools.ts';
import type { Target } from './model.ts';
import './h3d.css';

type T = (...p: Array<string | number>) => string;
export interface ToolDockProps {
  picked: readonly Target[];
  /** Tên hiện của từng vật đang chọn, cùng thứ tự `picked`. */
  labels: string[];
  armed: ActionId | null;
  /** Vật đang chọn là do học sinh dựng: có Đổi tên (điểm), Ẩn, Xoá. */
  own: { renamable: boolean } | null;
  /** Đang ở "Hình của đề" và đang chọn đỉnh: mời sang Khám phá để kéo. */
  offerExplore: boolean;
  onAction: (id: ActionId) => void;
  onArm: (id: ActionId | null) => void;
  onUnpick: (index: number) => void;
  /** Chỗ vừa chạm có vật chồng nhau: đổi sang vật khuất phía sau. */
  onBehind?: () => void;
  onRename: (name: string) => boolean;
  onHide: () => void;
  onDelete: () => void;
  onExplore: () => void;
  onFaceView?: () => void;
  /** Đang chọn đỉnh của khối ở chỗ đổi được hình: chọn cách kéo. */
  drag: { free: boolean; vertical: boolean; onFree: () => void; onVertical: () => void } | null;
  T: T;
}

function Button({ id, label, icon, on, onClick, T }: { id: string; label: string; icon?: string; on?: boolean; onClick: () => void; T: T }) {
  return (
    <button type="button" className="h3d-tool" data-testid={T('tool', id)} aria-pressed={on} onClick={onClick}>
      {icon && (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d={icon} />
        </svg>
      )}
      <span>{label}</span>
    </button>
  );
}

export function ToolDock(p: ToolDockProps) {
  const { picked, armed, T } = p;
  const [renaming, setRenaming] = useState<string | null>(null);
  const [bad, setBad] = useState(false);
  const idle = !picked.length;
  const ids = actionsFor(armed ? [] : picked);
  return (
    <div className="h3d-dock" role="toolbar" aria-label="Công cụ hình" data-testid={T('toolbar')}>
      <div className="h3d-dock-head">
        {p.labels.map((label, i) => (
          <button key={label} type="button" className="h3d-picked" data-testid={T('picked', i)} aria-label={`Bỏ chọn ${label}`} onClick={() => p.onUnpick(i)}>
            {label} ✕
          </button>
        ))}
        <span className="h3d-guide" role="status" data-testid={T('guide')}>
          {!armed && p.own ? 'Chọn việc cần làm, hoặc chạm thêm vật.' : guideFor(armed, picked)}
        </span>
        {armed && <Button id="cancel" label="Thôi" onClick={() => p.onArm(null)} T={T} />}
      </div>
      <div className="h3d-tools">
        {ids.map((id) => {
          const a = action(id);
          return (
            <Button
              key={id}
              id={id}
              label={a.label}
              icon={a.icon}
              on={idle || armed ? armed === id : undefined}
              onClick={() => (idle || armed ? p.onArm(armed === id ? null : id) : p.onAction(id))}
              T={T}
            />
          );
        })}
        {!armed && p.onBehind && <Button id="behind" label="Chọn vật phía sau" onClick={p.onBehind} T={T} />}
        {!armed && p.onFaceView && <Button id="face-view" label="Nhìn thẳng" onClick={p.onFaceView} T={T} />}
        {!armed && p.drag && <Button id="drag-free" label="Kéo tự do" on={p.drag.free} onClick={p.drag.onFree} T={T} />}
        {!armed && p.drag?.free && <Button id="drag-vertical" label="Lên xuống" on={p.drag.vertical} onClick={p.drag.onVertical} T={T} />}
        {!armed && p.offerExplore && <Button id="explore-drag" label="Khám phá để kéo" onClick={p.onExplore} T={T} />}
        {!armed && p.own?.renamable && <Button id="rename" label="Đổi tên" onClick={() => setRenaming('')} T={T} />}
        {!armed && p.own && <Button id="hide" label="Ẩn" onClick={p.onHide} T={T} />}
        {!armed && p.own && <Button id="delete" label="Xóa" onClick={p.onDelete} T={T} />}
      </div>
      {renaming !== null && p.own?.renamable && (
        <form
          className="h3d-rename"
          onSubmit={(e) => {
            e.preventDefault();
            if (p.onRename(renaming.trim())) setRenaming(null);
            else setBad(true);
          }}
        >
          <label>
            Tên mới{' '}
            <input autoFocus value={renaming} maxLength={2} data-testid={T('rename', 'name')} onChange={(e) => (setRenaming(e.target.value.toUpperCase()), setBad(false))} />
          </label>
          <button type="submit" className="btn primary" data-testid={T('rename', 'ok')}>
            Đổi tên
          </button>
          {bad && <span role="alert">Tên là một chữ in hoa, có thể thêm số, và chưa dùng.</span>}
        </form>
      )}
    </div>
  );
}
