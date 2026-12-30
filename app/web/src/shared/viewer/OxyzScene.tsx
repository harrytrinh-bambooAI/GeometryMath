import type { CSSProperties } from 'react';
import { tid } from '../testid.ts';
import type { Projector } from './camera.ts';
import type { Id } from './doc.ts';
import type { Vec3 } from './geometry.ts';
import type { Item } from './oxyz.ts';
import { clipToSphere, cutCircle, placeLabels, planePatch, silhouette, strokes, type Box, type LabelAsk, type Occlusion } from './oxyzDraw.ts';
import { axisTicks, type Frame } from './oxyzView.ts';
import { occludersOf } from './visibility.ts';

/** Lớp hình của màn Oxyz: mảng mặt phẳng, mặt cầu, trục, đường, vectơ, điểm; nhãn đặt chung một lớp để không đè nhau. */
const T = (...parts: Array<string | number>) => tid('e4', 'oxyz', ...parts);
export const writeNumber = (x: number) => String(x).replace('.', ',').replace('-', '−');
/** Màu theo số thứ tự của vật (bảng màu Okabe–Ito trong `oxyz.css`): không đổi khi xoá vật khác. */
export const colorOf = (id: Id) => ({ '--c': `var(--ox-c${Number(id.replace(/\D/g, '')) % 6})` }) as CSSProperties;

interface Ball {
  center: Vec3;
  radius: number;
}

export function Scene({ proj, frame, items: all, picked, guides }: { proj: Projector; frame: Frame; items: Item[]; picked: Id[]; guides: boolean }) {
  const at = (p: Vec3) => proj.project(p);
  const pts = (ps: Vec3[]) => ps.map((p) => `${at(p).x},${at(p).y}`).join(' ');
  const shown = all.filter((i) => !i.hidden && i.val);
  const planes = shown.flatMap((it) => {
    if (it.val!.kind !== 'plane') return [];
    const poly = planePatch(it.val!.plane, frame);
    return poly.length ? [{ it, plane: it.val!.plane, poly }] : [];
  });
  const balls = shown.flatMap((it) => (it.val!.kind === 'surface' ? [{ it, ...(it.val!.surface as Ball) }] : []));
  const occ: Occlusion = { planes: occludersOf(planes.map((p) => p.poly)), balls };
  /** Đường gấp khúc: nét thấy liền, nét khuất đứt. */
  const path = (points: readonly Vec3[], className: string) => {
    const d = strokes(points, proj.eye, occ, at);
    return (
      <>
        <path className={`${className} ox-seen`} d={d.solid} />
        <path className={`${className} ox-hidden`} d={d.dashed} />
      </>
    );
  };
  const group = (id: Id, className = '') => ({ className: `${className}${picked.includes(id) ? ' ox-sel' : ''}`, style: colorOf(id), 'data-oid': id, 'data-testid': T('obj', id) });
  const head = (from: Vec3, to: Vec3, size: number) => {
    const [a, b] = [at(from), at(to)];
    const turn = Math.atan2(b.y - a.y, b.x - a.x);
    const wing = (d: number) => `${b.x - size * Math.cos(turn + d)},${b.y - size * Math.sin(turn + d)}`;
    return `${b.x},${b.y} ${wing(0.4)} ${wing(-0.4)}`;
  };

  const axes = [0, 1, 2].map((i) => {
    const on = (v: number) => [0, 1, 2].map((k) => (k === i ? v : 0)) as unknown as Vec3;
    const ends = clipToSphere([0, 0, 0], on(1), frame);
    const lo = Math.min(0, ends?.[0][i] ?? 0);
    const hi = Math.max(0, ends?.[1][i] ?? 0);
    const { step, values } = axisTicks(lo, hi);
    const [o, one] = [at(on(0)), at(on(step))];
    // trục gần chĩa vào mắt thì số chồng nhau: bỏ số, giữ vạch
    const gap = Math.hypot(one.x - o.x, one.y - o.y);
    const wide = 7 * Math.max(...values.map((v) => writeNumber(v).length), 1);
    const every = Math.max(1, Math.ceil(wide / Math.max(gap, 1e-9)));
    return { name: 'xyz'[i]!, on, lo, hi, values, gap, every };
  });

  const lines = shown.flatMap((it) => {
    const v = it.val!;
    if (v.kind !== 'line') return [];
    // đoạn thẳng chỉ vẽ đúng hai đầu; đường thẳng vẽ hết khung
    const ends: [Vec3, Vec3] | null = v.ext === 'segment' ? [v.a, v.b] : clipToSphere(v.a, [v.b[0] - v.a[0], v.b[1] - v.a[1], v.b[2] - v.a[2]], frame);
    return ends ? [{ it, ends }] : [];
  });
  const rings = shown.flatMap((it) => {
    const v = it.val!;
    if (v.kind !== 'circle') return [];
    // mặt cầu "ảo" tâm và bán kính bằng đường tròn cắt mặt chứa nó cho đúng đường tròn
    const { center, normal, radius } = v.circle;
    return [{ it, center, ring: cutCircle({ n: normal, d: normal[0] * center[0] + normal[1] * center[1] + normal[2] * center[2] }, center, radius) }];
  });
  const vectors = shown.flatMap((it) => (it.val!.kind === 'vector' ? [{ it, from: it.val!.from, to: it.val!.to }] : []));
  const points = shown.flatMap((it) => (it.val!.kind === 'point' ? [{ it, pos: it.val!.pos }] : []));

  // ---------------------------------------------------------------- nhãn
  const size = { w: proj.width, h: proj.height };
  const asks: Array<LabelAsk & { text: string; id?: Id; className: string }> = [];
  const ask = (key: string, p: { x: number; y: number }, text: string, id?: Id, className = '') => {
    // vật bị dời ra ngoài khung thì không kéo nhãn theo vào
    if (p.x >= 0 && p.x <= size.w && p.y >= 0 && p.y <= size.h) asks.push({ key, x: p.x, y: p.y, w: 10 * text.length + 2, text, id, className });
  };
  for (const { it, pos } of points) ask(it.id, at(pos), it.label, it.id);
  for (const { it, from, to } of vectors) ask(it.id, at([(from[0] + to[0]) / 2, (from[1] + to[1]) / 2, (from[2] + to[2]) / 2]), it.label, it.id, 'ox-vname');
  // đoạn: tên hai đầu đã nằm trên hai điểm
  for (const { it, ends } of lines) if ((it.val as { ext: string }).ext !== 'segment') ask(it.id, at(ends[1]), it.label, it.id);
  for (const { it, poly } of planes) ask(it.id, poly.map(at).reduce((a, b) => (b.y < a.y ? b : a)), it.label, it.id);
  for (const { it, center, radius } of balls) {
    const c = at(center);
    const r = radius * proj.pxPerUnit * Math.SQRT1_2;
    ask(it.id, { x: c.x + r, y: c.y - r }, it.label, it.id);
  }
  for (const { it, ring } of rings) ask(it.id, ring.map(at).reduce((a, b) => (b.y > a.y ? b : a)), it.label, it.id);
  for (const a of axes) ask(a.name, at(a.on(a.hi)), a.name, undefined, 'ox-axis-name');
  const origin = at([0, 0, 0]);
  ask('O', origin, 'O');
  // nút trên khung (rộng ≤ 1100: chỉ còn biểu tượng) và chấm điểm
  const narrow = window.innerWidth <= 1100;
  const avoid: Box[] = [
    narrow ? { x: size.w - 56, y: 0, w: 56, h: 116 } : { x: size.w - 130, y: 0, w: 130, h: 56 },
    { x: size.w - 56, y: 0, w: 56, h: narrow ? 116 : 240 },
    ...points.map(({ pos }) => ({ x: at(pos).x - 6, y: at(pos).y - 6, w: 12, h: 12 })),
  ];
  const placed = placeLabels(asks, size, avoid);
  const covered = (x: number, y: number) => [...placed.values()].some((p) => x + 14 > p.x && x < p.x + p.w && y > p.y - 13 && y - 10 < p.y + 3);

  return (
    <>
      {planes.map(({ it, poly }) => (
        <g key={it.id} {...group(it.id)}>
          <polygon className="ox-plane" points={pts(poly)} />
        </g>
      ))}
      {balls.map(({ it, center, radius }) => (
        <g key={it.id} {...group(it.id)}>
          <circle className="ox-ball" cx={at(center).x} cy={at(center).y} r={radius * proj.pxPerUnit} />
        </g>
      ))}
      <g className="ox-axes">
        {axes.map((a) => (
          <g key={a.name}>
            <g className="ox-neg">{path([a.on(a.lo), a.on(0)], 'ox-axis')}</g>
            {path([a.on(0), a.on(a.hi)], 'ox-axis')}
            <polygon className="ox-axis-head" points={head(a.on(0), a.on(a.hi), 9)} />
            {a.values.map((v, n) => {
              const q = at(a.on(v));
              return (
                <g key={v}>
                  <circle className="ox-tick" cx={q.x} cy={q.y} r={1.6} />
                  {a.gap >= 6 && n % a.every === 0 && !covered(q.x + 4, q.y + 13) && <text className="ox-num" x={q.x + 4} y={q.y + 13}>{writeNumber(v)}</text>}
                </g>
              );
            })}
          </g>
        ))}
        <circle className="ox-origin" cx={origin.x} cy={origin.y} r={3} />
      </g>
      {planes.map(({ it, poly }) => (
        <g key={it.id} {...group(it.id)}>{path([...poly, poly[0]!], 'ox-plane-edge')}</g>
      ))}
      {balls.map(({ it, center, radius }) => (
        <g key={it.id} {...group(it.id)}>
          {path(silhouette(center, radius, proj.eye), 'ox-ball-edge')}
          {path(silhouette(center, radius, [0, 0, 1]), 'ox-equator')}
        </g>
      ))}
      {planes.flatMap(({ it, plane }) =>
        balls.map((b) => {
          const ring = cutCircle(plane, b.center, b.radius);
          return ring.length ? <g key={`${it.id}${b.it.id}`} className="ox-cut" style={colorOf(it.id)} data-testid={T('cut')}>{path(ring, 'ox-cut-edge')}</g> : null;
        }),
      )}
      {rings.map(({ it, ring }) => (
        <g key={it.id} {...group(it.id, 'ox-ring')}>
          {path(ring, 'ox-stroke')}
          <polyline className="ox-hit" points={pts(ring)} />
        </g>
      ))}
      {lines.map(({ it, ends }) => (
        <g key={it.id} {...group(it.id)}>
          {path(ends, 'ox-stroke')}
          <line className="ox-hit" x1={at(ends[0]).x} y1={at(ends[0]).y} x2={at(ends[1]).x} y2={at(ends[1]).y} />
        </g>
      ))}
      {vectors.map(({ it, from, to }) => (
        <g key={it.id} {...group(it.id, 'ox-vec')}>
          {path([from, to], 'ox-stroke')}
          <line className="ox-hit" x1={at(from).x} y1={at(from).y} x2={at(to).x} y2={at(to).y} />
          <polygon className="ox-head" points={head(from, to, 11)} />
        </g>
      ))}
      {guides && points.filter(({ it }) => picked.includes(it.id)).map(({ it, pos: [x, y, z] }) => (
        <g key={`g${it.id}`}>
          <polyline className="ox-guide" points={pts([[x, y, z], [x, y, 0], [x, 0, 0]])} />
          <polyline className="ox-guide" points={pts([[x, y, 0], [0, y, 0]])} />
        </g>
      ))}
      {points.map(({ it, pos }) => (
        <g key={it.id} {...group(it.id)}>
          <circle className="ox-touch" cx={at(pos).x} cy={at(pos).y} r={22} />
          <circle className="ox-dot" cx={at(pos).x} cy={at(pos).y} r={5} />
        </g>
      ))}
      {asks.map((a) => {
        const p = placed.get(a.key)!;
        return (
          <text key={a.key} x={p.x} y={p.y} className={`ox-label ${a.className}`} style={a.id ? colorOf(a.id) : undefined} data-own={a.id ? '' : undefined}>
            {a.text}
          </text>
        );
      })}
    </>
  );
}
