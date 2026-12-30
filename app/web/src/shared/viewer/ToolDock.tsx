/** Thanh dưới theo vật đang chọn và câu hướng dẫn từng bước (UX mục 3, 4). Chỉ vẽ: dữ liệu và lệnh qua props. */
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { action, actionsFor, guideFor, type ActionId } from './tools.ts';
import type { Target } from './model.ts';
import './h3d.css';

type T = (...p: Array<string | number>) => string;
export interface ToolDockProps {
  /** Thanh trượt của vật đang chọn (mặt cắt): đứng chỗ câu hướng dẫn. */
  head?: ReactNode;
  picked: readonly Target[];
  /** Tên hiện của từng vật đang chọn, cùng thứ tự `picked`. */
  labels: string[];
  armed: ActionId | null;
  /** Vật đang chọn là do học sinh dựng: có Đổi tên (điểm), Ẩn, Xoá. */
  own: { renamable: boolean } | null;
  /** Đang ở "Hình của đề" và đang chọn đỉnh: mời sang Khám phá để kéo. */
  offerExplore: boolean;
  onAction: (id: ActionId) => void;
  /** Phép dựng đợt 2 của nhóm đang chọn. */
  extra?: ReadonlyArray<{ id: string; label: string; onClick: () => void }>;
  /** Đang chờ chọn một cách trong một phép: câu hỏi, các lựa chọn, thôi. */
  asking?: { text: string; choices: ReadonlyArray<{ label: string; onClick: () => void }>; onCancel: () => void };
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
  // hàng công cụ cuộn ngang: nút › khi còn công cụ khuất; đổi vật thì về đầu hàng, công cụ đang bật tự cuộn vào chỗ thấy
  const row = useRef<HTMLDivElement | null>(null);
  const [more, setMore] = useState(false);
  const check = useCallback(() => {
    const el = row.current;
    setMore(!!el && el.scrollWidth - el.clientWidth - el.scrollLeft >= 6);
  }, []);
  const key = picked.map((t) => t.id).join();
  useEffect(() => {
    if (row.current) row.current.scrollLeft = 0;
  }, [key]);
  useEffect(() => {
    row.current?.querySelector('[aria-pressed="true"]')?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  });
  const ids = actionsFor(armed ? [] : picked);
  return (
    <div className={`h3d-dock${idle || armed ? '' : ' h3d-has-pick'}`} role="toolbar" aria-label="Công cụ hình" data-testid={T('toolbar')}>
      <div className="h3d-dock-head">
        {p.labels.map((label, i) => (
          <button key={label} type="button" className="h3d-picked" data-testid={T('picked', i)} aria-label={`Bỏ chọn ${label}`} onClick={() => p.onUnpick(i)}>
            {label} ✕
          </button>
        ))}
        {p.head && !armed && !p.asking ? (
          p.head
        ) : (
          <span className="h3d-guide" role="status" data-testid={T('guide')}>
            {p.asking ? p.asking.text : !armed && (p.own || (p.extra?.length && picked.length)) ? 'Chọn việc cần làm, hoặc chạm thêm vật.' : guideFor(armed, picked)}
          </span>
        )}
        {p.asking && <Button id="cancel" label="Thôi" onClick={p.asking.onCancel} T={T} />}
        {armed && <Button id="cancel" label="Thôi" onClick={() => p.onArm(null)} T={T} />}
      </div>
      <div className="h3d-row">
      <div className="h3d-tools" ref={row} onScroll={check}>
        {p.asking ? p.asking.choices.map((c, i) => <Button key={c.label} id={`choice-${i}`} label={c.label} onClick={c.onClick} T={T} />) : (
        <>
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
        {!armed && p.extra?.map((e) => <Button key={e.id} id={e.id} label={e.label} onClick={e.onClick} T={T} />)}
        {!armed && p.onBehind && <Button id="behind" label="Chọn vật phía sau" onClick={p.onBehind} T={T} />}
        {!armed && p.onFaceView && <Button id="face-view" label="Nhìn thẳng" onClick={p.onFaceView} T={T} />}
        {!armed && p.drag && <Button id="drag-free" label="Kéo tự do" on={p.drag.free} onClick={p.drag.onFree} T={T} />}
        {!armed && p.drag?.free && <Button id="drag-vertical" label="Lên xuống" on={p.drag.vertical} onClick={p.drag.onVertical} T={T} />}
        {!armed && p.offerExplore && <Button id="explore-drag" label="Khám phá để kéo" onClick={p.onExplore} T={T} />}
        {!armed && p.own?.renamable && <Button id="rename" label="Đổi tên" onClick={() => setRenaming('')} T={T} />}
        {!armed && p.own && <Button id="hide" label="Ẩn" onClick={p.onHide} T={T} />}
        {!armed && p.own && <Button id="delete" label="Xóa" onClick={p.onDelete} T={T} />}
        </>
        )}
      </div>
        {more && (
          <button type="button" className="h3d-more" aria-label="Xem thêm công cụ" data-testid={T('tool-more')} onClick={() => row.current?.scrollBy({ left: row.current.clientWidth * 0.7, behavior: 'smooth' })}>
            ›
          </button>
        )}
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
