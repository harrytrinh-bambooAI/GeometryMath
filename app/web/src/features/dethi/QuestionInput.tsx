import { useRef } from 'react';
import { MathText } from '../../shared/math/MathText.tsx';
import type { AnswerValue, Question, TrueFalseValue } from './types.ts';

type Of<T extends Question['type']> = Extract<Question, { type: T }>;
type Change = (value: AnswerValue | undefined) => void;

/** Ô trả lời theo loại câu. Thêm loại mà chưa làm ô nhập thì `tsc` đỏ. */
export function QuestionInput({ question, value, onChange }: { question: Question; value: AnswerValue | undefined; onChange: Change }) {
  switch (question.type) {
    case 'tn4':
      return <Choice q={question} value={typeof value === 'string' ? value : undefined} onChange={onChange} />;
    case 'dung-sai':
      return <TrueFalse q={question} value={typeof value === 'object' ? value : {}} onChange={onChange} />;
    case 'tra-loi-ngan':
      return <ShortAnswer q={question} value={typeof value === 'string' ? value : ''} onChange={onChange} />;
    default: {
      const unknown: never = question;
      return unknown;
    }
  }
}

function Choice({ q, value, onChange }: { q: Of<'tn4'>; value: string | undefined; onChange: Change }) {
  return (
    <>
      <div role="radiogroup" aria-label={`Phương án câu ${q.number}`} className="dt-options">
        {q.options.map((o) => (
          <label key={o.key} className="dt-option" data-testid={`dt-opt-${o.key}`}>
            <input type="radio" name={q.questionId} checked={value === o.key} onChange={() => onChange(o.key)} />
            <strong>{o.key}.</strong>
            <MathText text={o.text} as="span" className="dt-text" />
          </label>
        ))}
      </div>
      {value ? (
        <button type="button" className="btn ghost dt-touch" onClick={() => onChange(undefined)} data-testid="dt-clear">
          Bỏ chọn
        </button>
      ) : null}
    </>
  );
}

function TrueFalse({ q, value, onChange }: { q: Of<'dung-sai'>; value: TrueFalseValue; onChange: Change }) {
  return (
    <div className="dt-statements">
      {q.statements.map((s) => {
        const labelId = `dt-st-${q.questionId}-${s.key}`;
        return (
          <div key={s.key} className="dt-statement">
            <div id={labelId} className="dt-statement-text">
              <strong>{s.key})</strong> <MathText text={s.text} className="dt-text" />
            </div>
            <div role="radiogroup" aria-labelledby={labelId} className="dt-tf">
              {([true, false] as const).map((b) => (
                <label key={String(b)} className="dt-option" data-testid={`dt-tf-${s.key}-${b ? 'dung' : 'sai'}`}>
                  <input type="radio" name={`${q.questionId}-${s.key}`} checked={value[s.key] === b} onChange={() => onChange({ ...value, [s.key]: b })} />
                  {b ? 'Đúng' : 'Sai'}
                </label>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}

const KEYS = [
  { id: 'sqrt', text: '√', name: 'căn bậc hai' },
  { id: 'pi', text: 'π', name: 'pi' },
  { id: 'a', text: 'a', name: 'chữ a' },
  { id: 'slash', text: '/', name: 'phân số' },
  { id: 'minus', text: '-', name: 'dấu trừ' },
  { id: 'comma', text: ',', name: 'dấu phẩy' },
] as const;
const MAX = 40;

function ShortAnswer({ q, value, onChange }: { q: Of<'tra-loi-ngan'>; value: string; onChange: Change }) {
  const ref = useRef<HTMLInputElement>(null);
  const insert = (text: string) => {
    const el = ref.current;
    if (!el) return;
    const from = el.selectionStart ?? value.length;
    const to = el.selectionEnd ?? from;
    const next = value.slice(0, from) + text + value.slice(to);
    if (next.length > MAX) return;
    onChange(next);
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(from + text.length, from + text.length);
    });
  };
  return (
    <div className="dt-short">
      <label htmlFor={`dt-ans-${q.questionId}`}>Đáp số câu {q.number}</label>
      <input
        ref={ref}
        id={`dt-ans-${q.questionId}`}
        className="dt-ans"
        data-testid="dt-ans"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onFocus={(e) => e.target.parentElement?.scrollIntoView({ block: 'nearest' })}
        inputMode="decimal"
        maxLength={MAX}
        autoComplete="off"
        autoCorrect="off"
        autoCapitalize="off"
        spellCheck={false}
      />
      <div role="group" aria-label="Phím ký hiệu" className="dt-keys">
        {KEYS.map((k) => (
          <button key={k.id} type="button" className="btn ghost dt-touch" aria-label={k.name} data-testid={`dt-key-${k.id}`} onPointerDown={(e) => e.preventDefault()} onClick={() => insert(k.text)}>
            {k.text}
          </button>
        ))}
      </div>
    </div>
  );
}
