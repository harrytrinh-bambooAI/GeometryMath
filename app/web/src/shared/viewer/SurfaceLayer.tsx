/**
 * Lớp SVG của mặt cong (nón, trụ, cầu): thân tô chuyển màu, đáy, đường tròn (nửa khuất nét đứt), đường biên.
 * Số liệu tính sẵn trong `render.ts`; tệp này chỉ vẽ.
 */
import { useId } from 'react';
import type { P2, RCircle, RSurface, RTrace } from './render.ts';

export function path(ps: P2[]): string {
  return ps.map((p, i) => `${i ? 'L' : 'M'}${p.x.toFixed(2)} ${p.y.toFixed(2)}`).join(' ');
}

/** Phần tô: vẽ trước các mặt phẳng và đường để thiết diện nổi lên trên. */
export function SurfaceBodies({ surfaces, selected, T }: { surfaces: RSurface[]; selected?: string; T: (...p: Array<string | number>) => string }) {
  const id = useId();
  if (!surfaces.length) return null;
  const cls = (base: string, key: string) => (selected === key ? `${base} gv-selected` : base);
  return (
    <>
      <defs>
        <linearGradient id={`${id}-side`}>
          <stop offset="0" stopColor="var(--pri)" stopOpacity="0.2" />
          <stop offset="0.38" stopColor="var(--pri)" stopOpacity="0.05" />
          <stop offset="1" stopColor="var(--pri)" stopOpacity="0.22" />
        </linearGradient>
        <radialGradient id={`${id}-ball`} cx="0.36" cy="0.32" r="0.75">
          <stop offset="0" stopColor="var(--pri)" stopOpacity="0.03" />
          <stop offset="1" stopColor="var(--pri)" stopOpacity="0.2" />
        </radialGradient>
      </defs>
      {surfaces.map((s) => (
        <g key={s.id}>
          {s.ball ? (
            <circle cx={s.ball.x} cy={s.ball.y} r={s.ball.r} fill={`url(#${id}-ball)`} className={cls('gv-body', s.id)} data-testid={T('surface', s.id)} data-selected={selected === s.id} />
          ) : (
            <path d={`${path(s.body)} Z`} fill={`url(#${id}-side)`} className={cls('gv-body', s.id)} data-testid={T('surface', s.id)} data-selected={selected === s.id} />
          )}
          {s.caps.map((c) => (
            <path key={c.id} d={`${path(c.pts)} Z`} className={cls('gv-cap', c.id)} data-testid={T('cap', c.id)} data-selected={selected === c.id} />
          ))}
        </g>
      ))}
    </>
  );
}

/** Nét: đường tròn đáy / xích đạo theo từng khúc thấy - khuất, rồi đường biên. */
export function SurfaceEdges({ circles, surfaces, picked }: { circles: RCircle[]; surfaces: RSurface[]; picked?: ReadonlySet<string> }) {
  return (
    <>
      {circles.map((c) => (
        <g key={c.id} data-circle={c.id} data-style={c.style} className={picked?.has(c.id) ? 'h3d-picked-ring' : undefined}>
          {c.runs.map((r, i) => (
            <path key={i} d={path(r.pts)} className={r.hidden ? 'gv-circle gv-dash' : 'gv-circle'} />
          ))}
        </g>
      ))}
      {surfaces.map((s) =>
        s.ball ? (
          <circle key={s.id} cx={s.ball.x} cy={s.ball.y} r={s.ball.r} className="gv-silhouette" />
        ) : (
          s.outline.map(([a, b], i) => <line key={`${s.id}-${i}`} x1={a.x} y1={a.y} x2={b.x} y2={b.y} className="gv-silhouette" />)
        ),
      )}
    </>
  );
}

/**
 * Giao tuyến cong của mặt phẳng với mặt cong có tới 96 khúc: gộp mỗi đường thành hai `path` (liền, đứt), không thì mỗi
 * khúc một phần tử và xoay hình bị giật.
 */
export function CurveTraces({ traces, T }: { traces: RTrace[]; T: (...p: Array<string | number>) => string }) {
  const curves = new Map<string, { solid: string; dash: string }>();
  for (const t of traces) {
    if (!t.face.startsWith('b:s:')) continue;
    const key = `${t.plane}∩${t.face.slice(0, t.face.lastIndexOf(':'))}`;
    const d = curves.get(key) ?? { solid: '', dash: '' };
    curves.set(key, d);
    for (const r of t.runs) {
      const at = (k: number) => ({ x: t.a.x + (t.b.x - t.a.x) * k, y: t.a.y + (t.b.y - t.a.y) * k });
      d[r.hidden ? 'dash' : 'solid'] += path([at(r.from), at(r.to)]);
    }
  }
  return [...curves].map(([key, d]) => (
    <g key={key} className="gv-trace" data-testid={T('trace', key)}>
      <path d={d.solid} className="gv-solid" />
      <path d={d.dash} className="gv-dash" />
    </g>
  ));
}
