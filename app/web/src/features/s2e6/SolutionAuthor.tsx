import { useState } from 'react';
import { ErrorNotice } from '../../shared/ui/ErrorNotice.tsx';
import { Icon } from '../../shared/ui/Icon.tsx';
import { MathText } from '../../shared/math/MathText.tsx';
import { libraryApi, type DocDetail } from './api.ts';

/**
 * T-261128-79 · UAT-15 (owner UAT 28/11 21:48 "mark là chưa có lời giải, làm sao để thêm lời giải?"). Đề chưa có lời
 * giải có hai cách rõ ràng: (a) "Tạo lời giải bằng AI" — AI soạn từng bước, engine kiểm, vào hàng "Soát lời giải";
 * (b) "Tự viết lời giải" — trình soạn từng bước (thêm / xoá / đổi thứ tự, công thức $…$ xem trước bằng KaTeX).
 * Duyệt vẫn ở màn Soát lời giải (quy tắc duyệt của PO không đổi).
 */
export function SolutionAuthor({ doc, onDone }: { doc: DocDetail; onDone: (d: DocDetail) => void }) {
  const [mode, setMode] = useState<'idle' | 'write'>('idle');
  const [steps, setSteps] = useState<string[]>(['', '', '']);
  const [busy, setBusy] = useState<'ai' | 'save' | null>(null);
  const [error, setError] = useState<unknown>(null);

  const run = async (kind: 'ai' | 'save') => {
    setBusy(kind);
    setError(null);
    try {
      const d =
        kind === 'ai'
          ? await libraryApi.generateSolution(doc.id)
          : await libraryApi.writeSolution(
              doc.id,
              steps.map((s) => s.trim()).filter(Boolean),
            );
      onDone(d);
    } catch (e) {
      setError(e);
    } finally {
      setBusy(null);
    }
  };
  const set = (i: number, v: string) => setSteps((xs) => xs.map((x, j) => (j === i ? v : x)));
  const move = (i: number, d: -1 | 1) =>
    setSteps((xs) => {
      const j = i + d;
      if (j < 0 || j >= xs.length) return xs;
      const out = [...xs];
      [out[i], out[j]] = [out[j]!, out[i]!];
      return out;
    });
  const filled = steps.filter((s) => s.trim()).length;

  return (
    <section className="card s2e6-detail s2e6-author" data-testid="s2e6-author" aria-label="Thêm lời giải">
      <h2 className="s2e6-sub">Đề chưa có lời giải</h2>
      <ul className="s2e6-author-why muted small">
        <li>Tạo lời giải bằng AI: AI soạn từng bước, máy kiểm chứng, rồi vào hàng "Soát lời giải" để thầy cô duyệt.</li>
        <li>Tự viết lời giải: soạn từng bước (công thức đặt trong $…$), lưu thành lời giải chờ duyệt.</li>
      </ul>
      <div className="s2e6-row">
        <button
          type="button"
          className="btn"
          data-testid="s2e6-solution-ai"
          disabled={busy !== null}
          onClick={() => void run('ai')}
        >
          <Icon name="spark" />
          {busy === 'ai' ? 'AI đang soạn…' : 'Tạo lời giải bằng AI'}
        </button>
        <button
          type="button"
          className="btn ghost"
          data-testid="s2e6-solution-write"
          aria-expanded={mode === 'write'}
          disabled={busy !== null}
          onClick={() => setMode(mode === 'write' ? 'idle' : 'write')}
        >
          <Icon name="pencil" />
          Tự viết lời giải
        </button>
      </div>
      {mode === 'write' ? (
        <div className="s2e6-editor" data-testid="s2e6-editor">
          <ol className="s2e6-editor-steps">
            {steps.map((s, i) => (
              <li key={i} data-testid={`s2e6-editor-step-${i + 1}`}>
                <label className="small" htmlFor={`s2e6-step-${i}`}>
                  Bước {i + 1}
                </label>
                <textarea
                  id={`s2e6-step-${i}`}
                  rows={2}
                  value={s}
                  maxLength={2000}
                  placeholder="Ví dụ: Gọi $O = AC \cap BD$, ta có $O \in (SAC) \cap (SBD)$."
                  data-testid={`s2e6-editor-input-${i + 1}`}
                  onChange={(e) => set(i, e.target.value)}
                />
                {s.trim() ? (
                  <div className="s2e6-editor-preview small" data-testid={`s2e6-editor-preview-${i + 1}`}>
                    <MathText text={s} />
                  </div>
                ) : null}
                <div className="s2e6-editor-tools">
                  <button type="button" className="btn sm ghost" aria-label={`Đưa bước ${i + 1} lên`} disabled={i === 0} onClick={() => move(i, -1)}>
                    <Icon name="up" />
                  </button>
                  <button
                    type="button"
                    className="btn sm ghost"
                    aria-label={`Đưa bước ${i + 1} xuống`}
                    disabled={i === steps.length - 1}
                    onClick={() => move(i, 1)}
                  >
                    <Icon name="down" />
                  </button>
                  <button
                    type="button"
                    className="btn sm ghost"
                    aria-label={`Xoá bước ${i + 1}`}
                    data-testid={`s2e6-editor-remove-${i + 1}`}
                    disabled={steps.length <= 1}
                    onClick={() => setSteps((xs) => xs.filter((_, j) => j !== i))}
                  >
                    <Icon name="x" />
                  </button>
                </div>
              </li>
            ))}
          </ol>
          <div className="s2e6-row">
            <button
              type="button"
              className="btn ghost"
              data-testid="s2e6-editor-add"
              disabled={steps.length >= 30}
              onClick={() => setSteps((xs) => [...xs, ''])}
            >
              Thêm bước
            </button>
            <button
              type="button"
              className="btn"
              data-testid="s2e6-editor-save"
              disabled={filled === 0 || busy !== null}
              onClick={() => void run('save')}
            >
              {busy === 'save' ? 'Đang lưu…' : `Lưu lời giải (${filled} bước)`}
            </button>
          </div>
        </div>
      ) : null}
      {error ? <ErrorNotice error={error} testId="s2e6-author-error" /> : null}
    </section>
  );
}
