/** SOL-S1: các bước của lời giải, mỗi ý một nhóm; mỗi bước và kết quả mang icon nguồn (PO-112, BR-S1-05). */
import { typesetPlain, typesetSolution } from '../../../shared/math/math.ts';
import { MathText } from '../../../shared/math/MathText.tsx';
import { Icon } from '../../../shared/ui/Icon.tsx';
import { FigureText } from './FigureText.tsx';
import { OriginGlyph, OriginIcon } from './OriginIcon.tsx';
import { NOT_SOLVED, ORIGIN_TEXT, usedOrigins, type MatchLine, type SolutionGroup } from './solution.ts';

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
  const used = usedOrigins(groups);
  return (
    <div className="lg-sol lg-solsteps" data-math data-testid="s2e4-lego-steps">
      {used.length > 0 && (
        <p className="lg-legend" data-testid="s2e4-lego-legend">
          {used.map((o) => (
            <span key={o}>
              <span className={`chip ${o === 'source' ? 'grn' : 'yel'} lg-origin-ic`}>
                <OriginGlyph origin={o} />
              </span>
              {ORIGIN_TEXT[o]}
            </span>
          ))}
        </p>
      )}
      {groups.map((g) => (
        <section key={g.part} data-testid={`s2e4-lego-part-${g.part || '_'}`}>
          {g.name && <h3 className="lg-part-name">{g.name}</h3>}
          {g.unsolved ? (
            <p className="lg-small">{NOT_SOLVED}</p>
          ) : (
            <ol>
              {g.steps.map((s) => (
                <li key={s.sid} data-testid="s2e4-lego-step" data-sid={s.sid}>
                  <OriginIcon origin={s.origin} />
                  <div>
                    <FigureText text={s.text} />
                  </div>
                </li>
              ))}
            </ol>
          )}
          {g.result && (
            <div className="lg-result" data-testid="s2e4-lego-result">
              <b>Kết quả:</b>{' '}
              {g.result.value && <MathText text={typesetPlain(g.result.value)} inline />}
              {g.result.value && g.result.text && ' · '}
              {g.result.text && <MathText text={typesetSolution(g.result.text)} inline />} <OriginIcon origin={g.result.origin} />
            </div>
          )}
          {g.match && <Match match={g.match} />}
        </section>
      ))}
    </div>
  );
}
