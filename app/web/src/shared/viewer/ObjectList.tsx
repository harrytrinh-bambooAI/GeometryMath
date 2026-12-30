/** Danh sách "Vật đã vẽ" (UX mục 9): tên, cách dựng, ẩn / hiện, xoá; chạm một dòng là chọn vật đó. */
import type { Id } from './doc.ts';
import type { ObjectRow } from './panel.ts';
import './h3d.css';

export function ObjectList({
  rows,
  onSelect,
  onToggle,
  onDelete,
  T,
}: {
  rows: ObjectRow[];
  onSelect: (id: Id) => void;
  onToggle: (id: Id, hidden: boolean) => void;
  onDelete: (id: Id) => void;
  T: (...p: Array<string | number>) => string;
}) {
  if (!rows.length) return <p className="h3d-empty">Chưa vẽ thêm gì.</p>;
  return (
    <ul className="h3d-objects" data-testid={T('objects')}>
      {rows.map((r) => (
        <li key={r.id} data-testid={T('object', r.id)} data-hidden={r.hidden}>
          <button type="button" className="h3d-object" onClick={() => onSelect(r.id)}>
            <b>{r.name}</b> <span>{r.how}</span>
          </button>
          <button type="button" className="h3d-mini" data-testid={T('object-hide', r.id)} onClick={() => onToggle(r.id, !r.hidden)}>
            {r.hidden ? 'Hiện' : 'Ẩn'}
          </button>
          <button type="button" className="h3d-mini" data-testid={T('object-delete', r.id)} aria-label={`Xóa ${r.how}`} onClick={() => onDelete(r.id)}>
            Xóa
          </button>
        </li>
      ))}
    </ul>
  );
}
