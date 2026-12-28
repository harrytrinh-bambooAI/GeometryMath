/** SOL-S1: các bước của lời giải, mỗi ý một nhóm; mỗi bước và kết quả mang thẻ nguồn có chữ (BR-S1-01, BR-S1-05). */
import { typesetPlain, typesetSolution } from '../../../shared/math/math.ts';
import { MathText } from '../../../shared/math/MathText.tsx';
import { Icon } from '../../../shared/ui/Icon.tsx';
import { FigureText } from './FigureText.tsx';
import { NOT_SOLVED, ORIGIN_TEXT, type MatchLine, type SolutionGroup } from './solution.ts';
import type { StepOrigin } from './types.ts';

function OriginTag({ origin }: { origin: StepOrigin }) {
  return (
    <span className={`chip ${origin === 'source' ? 'grn' : 'yel'}`} data-testid="s2e4-lego-step-origin" data-origin={origin}>
      <Icon name={origin === 'source' ? 'file' : 'spark'} />
      {ORIGIN_TEXT[origin]}
    </span>
  );
}

/** SOL-S2: trạng thái so khớp ở chỗ dòng kết quả. Không tô xanh, không nói "đã kiểm". */
export function Match({ match: { kind, text, pair } }: { match: MatchLine }) {
  return (
    <div className={`lg-match ${kind}`} data-testid="s2e4-lego-match" data-kind={kind}>
      {kind !== 'plain' && <Icon name="warn" inline />}
      {text}
      {pair && (
        <div className="lg-pair-answers" data-testid="s2e4-lego-match-pair">
          Lời giải: <MathText text={typesetPlain(pair.solution)} inline /> · {pair.label}: <MathText text={typesetPlain(pair.answer)} inline />
        </div>
      )}
    </div>
  );
}

/** Cảnh báo mức bài (BR-S2-04, PO-107): một lần cho cả bài, ở đầu khối lời giải. */
export function Warnings({ lines }: { lines: string[] }) {
  return lines.map((w) => (
    <p key={w} className="lg-match warn" data-testid="s2e4-lego-flag">
      <Icon name="warn" inline />
      <MathText text={typesetPlain(w)} inline />
    </p>
  ));
}

export function SolutionSteps({ groups }: { groups: SolutionGroup[] }) {
  return (
    <div className="lg-sol lg-solsteps" data-math data-testid="s2e4-lego-steps">
      {groups.map((g) => (
        <section key={g.part} data-testid={`s2e4-lego-part-${g.part || '_'}`}>
          {g.name && <h3 className="lg-part-name">{g.name}</h3>}
          {g.unsolved ? (
            <p className="lg-small">{NOT_SOLVED}</p>
          ) : (
            <ol>
              {g.steps.map((s) => (
                <li key={s.sid} data-testid="s2e4-lego-step" data-sid={s.sid}>
                  <OriginTag origin={s.origin} />
                  <FigureText text={s.text} />
                </li>
              ))}
            </ol>
          )}
          {g.result && (
            <div className="lg-result" data-testid="s2e4-lego-result">
              <b>Kết quả:</b>{' '}
              {g.result.value && <MathText text={typesetPlain(g.result.value)} inline />}
              {g.result.value && g.result.text && ' · '}
              {g.result.text && <MathText text={typesetSolution(g.result.text)} inline />} <OriginTag origin={g.result.origin} />
            </div>
          )}
          {g.match && <Match match={g.match} />}
        </section>
      ))}
    </div>
  );
}
