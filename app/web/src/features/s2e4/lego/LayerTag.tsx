import { useRef, useState } from 'react';
import { latexToPlain, MathText } from '../../../shared/math/MathText.tsx';
import { Icon } from '../../../shared/ui/Icon.tsx';
import { facetName } from './logic.ts';
import type { Choice } from './types.ts';

/** Một thẻ nhãn của khối "Tôi hiểu là": bấm mở danh sách giá trị khác, Esc đóng và trả tiêu điểm (DQ-LEGO-17). */
export function LayerTag({
  facet,
  value,
  choices,
  busy,
  onPick,
}: {
  facet: string;
  /** null = tầng còn thiếu. */
  value: Choice | null;
  choices: Choice[];
  busy: boolean;
  onPick: (code: string | null) => void;
}) {
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const name = facetName(facet);
  const pick = (code: string | null) => {
    setOpen(false);
    onPick(code);
  };
  return (
    <div
      className="lg-layer"
      onKeyDown={(e) => {
        if (e.key === 'Escape' && open) {
          setOpen(false);
          trigger.current?.focus();
        }
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false);
      }}
    >
      <span className="lg-facet">{name}</span>
      <button
        ref={trigger}
        type="button"
        className={`lg-tag${value ? '' : ' none'}`}
        aria-haspopup="true"
        aria-expanded={open}
        aria-label={value ? `Sửa ${name}: ${latexToPlain(value.name)}` : `Thêm ${name}: chưa có`}
        disabled={busy}
        onClick={() => setOpen((o) => !o)}
        data-testid={`s2e4-lego-tag-${facet}`}
      >
        <MathText text={value?.name ?? 'Chưa có'} inline />
        <Icon name={value ? 'pencil' : 'plus'} />
      </button>
      {open && (
        <div className="lg-menu">
          {choices.map((x) => (
            <button type="button" key={x.code} className={x.code === value?.code ? 'on' : ''} onClick={() => pick(x.code)}>
              <MathText text={x.name} inline />
            </button>
          ))}
          {value && (
            <button type="button" onClick={() => pick(null)}>
              Bỏ điều kiện này
            </button>
          )}
        </div>
      )}
    </div>
  );
}
