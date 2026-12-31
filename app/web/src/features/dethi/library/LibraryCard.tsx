import { MathText } from '../../../shared/math/MathText.tsx';
import type { LibItem } from './api.ts';
import { LIB_LABEL } from './logic.ts';

/** Thẻ câu thư viện: chỉ vẽ đúng các trường liệt kê, không đáp án, không lời giải (A01-SC5). */
export function LibraryCard({ item, added, problem, onAdd }: { item: LibItem; added: boolean; problem?: string; onAdd: () => void }) {
  const rows = item.options ?? item.statements;
  return (
    <article className="card dt-lib" aria-label={`Câu ${item.code}`} data-testid={`dt-lib-${item.code}`}>
      <div className="dt-item-head">
        <strong>{item.code}</strong>
        <span className="small muted">
          {LIB_LABEL[item.type]}
          {item.topic ? ` · ${item.topic.name}` : ''} · mức: chưa gắn · {item.sourceLabel}
        </span>
        {item.aiAnswer ? <span className="chip yel">Đáp án AI</span> : item.aiSolution ? <span className="chip">Lời giải AI soạn</span> : null}
      </div>
      <MathText as="div" className="dt-text" text={item.stem} />
      {rows && (
        <ul className="dt-plain">
          {rows.map((o) => (
            <li key={o.key} className="dt-text">
              <strong>{o.key}{item.options ? '.' : ')'}</strong> <MathText text={o.text} />
            </li>
          ))}
        </ul>
      )}
      {problem && (
        <p className="dt-field-error" role="alert">
          {problem}
        </p>
      )}
      <button type="button" className={added ? 'btn ghost dt-touch dt-self' : 'btn dt-touch dt-self'} aria-disabled={added}
        aria-label={added ? undefined : `Thêm vào đề: ${item.code}`} data-testid={`dt-add-${item.code}`} onClick={() => !added && onAdd()}>
        {added ? 'Đã có trong đề' : 'Thêm vào đề'}
      </button>
    </article>
  );
}
