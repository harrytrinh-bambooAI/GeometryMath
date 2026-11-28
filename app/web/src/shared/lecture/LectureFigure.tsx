import { arc, bounds, circle, project, rightAngle, type LectureFigureData, type P2, type V3 } from './figure.ts';

/**
 * T-261128-79 · UAT-12 (owner chốt 28/11: hình TĨNH là đủ). Vẽ hình minh hoạ bài giảng thành SVG từ tọa độ chính xác:
 * đối tượng chính tô sáng (đỏ), đối tượng phụ (xanh), nét khuất đứt, dấu góc vuông, cung góc, nhãn điểm, chú thích.
 * Co giãn theo khung (viewBox) nên vừa 1920×1080 và điện thoại.
 */
const S = 64; // px cho 1 đơn vị tọa độ

export function LectureFigure({ fig, title, testId }: { fig: LectureFigureData; title: string; testId?: string }) {
  const P = (p: V3): P2 => {
    const q = project(p, fig.flat);
    return [q[0] * S, q[1] * S];
  };
  const pt = (n: string): V3 => fig.points[n] ?? [0, 0, 0];
  const b = bounds(fig);
  const pad = 34;
  const vb = [b.minX * S - pad, b.minY * S - pad, (b.maxX - b.minX) * S + 2 * pad, (b.maxY - b.minY) * S + 2 * pad];
  const poly = (ps: V3[]) => ps.map((p) => P(p).map((v) => v.toFixed(1)).join(',')).join(' ');
  // tâm hình để đẩy nhãn điểm ra ngoài
  const all = Object.values(fig.points).map(P);
  const cx = all.reduce((s, p) => s + p[0], 0) / Math.max(1, all.length);
  const cy = all.reduce((s, p) => s + p[1], 0) / Math.max(1, all.length);
  const labelPos = (p: P2): P2 => {
    const dx = p[0] - cx;
    const dy = p[1] - cy;
    const l = Math.hypot(dx, dy) || 1;
    return [p[0] + (dx / l) * 16, p[1] + (dy / l) * 16 + 5];
  };
  const desc = `${fig.caption}${fig.legend ? ` ${fig.legend}` : ''}`;

  return (
    <figure className="lf" data-testid={testId}>
      <svg
        className="lf-svg"
        viewBox={vb.map((v) => v.toFixed(1)).join(' ')}
        role="img"
        aria-label={`Hình minh hoạ: ${title}. ${desc}`}
        preserveAspectRatio="xMidYMid meet"
      >
        <title>{`Hình minh hoạ: ${title}`}</title>
        {(fig.faces ?? []).map((f, i) => (
          <polygon key={`f${i}`} points={poly(f.pts.map(pt))} className={f.hl ? 'lf-face lf-face-hl' : 'lf-face'} />
        ))}
        {(fig.faces ?? []).map((f, i) =>
          f.label ? (
            <text key={`fl${i}`} className="lf-face-label" x={P(pt(f.labelAt ?? f.pts[0]!))[0] - 30} y={P(pt(f.labelAt ?? f.pts[0]!))[1] - 8}>
              {f.label}
            </text>
          ) : null,
        )}
        {(fig.circles ?? []).map((c, i) => {
          const ss = circle(c.c, c.r);
          const front = ss.filter((s) => !s.back || !c.backDash).map((s) => s.p);
          const back = ss.filter((s) => s.back).map((s) => s.p);
          return (
            <g key={`c${i}`} className={c.hl ? 'lf-hl' : 'lf-line'}>
              {c.backDash ? (
                <>
                  <polyline points={poly(ss.filter((s) => !s.back).map((s) => s.p))} fill="none" />
                  <polyline points={poly(back)} fill="none" className="lf-dash" />
                </>
              ) : (
                <polyline points={poly(front)} fill="none" />
              )}
            </g>
          );
        })}
        {fig.sphere ? (
          <circle
            className="lf-sphere"
            cx={P(pt(fig.sphere.c))[0]}
            cy={P(pt(fig.sphere.c))[1]}
            r={fig.sphere.r * S}
          />
        ) : null}
        {(fig.segments ?? []).map((s, i) => {
          const [x1, y1] = P(pt(s.a));
          const [x2, y2] = P(pt(s.b));
          const cls = ['lf-seg', s.hl ? 'lf-hl' : s.hl2 ? 'lf-hl2' : 'lf-line', s.dash ? 'lf-dash' : ''].join(' ');
          return <line key={`s${i}`} className={cls} x1={x1} y1={y1} x2={x2} y2={y2} data-hl={s.hl ? 'main' : s.hl2 ? 'sub' : undefined} />;
        })}
        {(fig.segments ?? []).map((s, i) => {
          if (!s.label) return null;
          const [x1, y1] = P(pt(s.a));
          const [x2, y2] = P(pt(s.b));
          const mx = (x1 + x2) / 2;
          const my = (y1 + y2) / 2;
          const nx = -(y2 - y1);
          const ny = x2 - x1;
          const l = Math.hypot(nx, ny) || 1;
          return (
            <text key={`sl${i}`} className={s.hl ? 'lf-seg-label lf-t-hl' : s.hl2 ? 'lf-seg-label lf-t-hl2' : 'lf-seg-label'} x={mx + (nx / l) * 14} y={my + (ny / l) * 14 + 5}>
              {s.label}
            </text>
          );
        })}
        {(fig.rightAngles ?? []).map((r, i) => (
          <polyline key={`r${i}`} className="lf-right" points={poly(rightAngle(pt(r.at), pt(r.a), pt(r.b)))} fill="none" />
        ))}
        {(fig.angles ?? []).map((a, i) => {
          const ps = arc(pt(a.at), pt(a.a), pt(a.b));
          const mid = P(ps[Math.floor(ps.length / 2)]!);
          const at = P(pt(a.at));
          const dx = mid[0] - at[0];
          const dy = mid[1] - at[1];
          const l = Math.hypot(dx, dy) || 1;
          return (
            <g key={`a${i}`} className={a.hl ? 'lf-hl' : 'lf-line'}>
              <polyline points={poly(ps)} fill="none" className="lf-arc" />
              {a.label ? (
                <text className="lf-angle-label" x={mid[0] + (dx / l) * 14 - 5} y={mid[1] + (dy / l) * 14 + 5}>
                  {a.label}
                </text>
              ) : null}
            </g>
          );
        })}
        {(fig.labels ?? []).map((n) => {
          const p = P(pt(n));
          const [lx, ly] = labelPos(p);
          return (
            <g key={`p${n}`}>
              <circle className="lf-dot" cx={p[0]} cy={p[1]} r={3.2} />
              <text className="lf-pt" x={lx - 6} y={ly}>
                {n}
              </text>
            </g>
          );
        })}
      </svg>
      <figcaption className="lf-cap" data-testid={testId ? `${testId}-caption` : undefined}>
        <span className="lf-cap-main">{fig.caption}</span>
        {fig.legend ? <span className="lf-legend">{fig.legend}</span> : null}
      </figcaption>
    </figure>
  );
}
