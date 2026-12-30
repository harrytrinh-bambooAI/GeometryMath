/**
 * Điểm và vectơ theo toạ độ, kéo điểm theo trục (H2b-02). Thuần: không DOM.
 */
import { parsePoly, splitTop, type Parsed } from './expr.ts';
import type { Vec3 } from './geometry.ts';

export const MAX_COORD = 100_000;
export type Axis = 'x' | 'y' | 'z';

/** Một ô số: "−3/2", "1,5", "2√3". */
export function parseNumber(text: string, offset = 0): Parsed<number> {
  const p = parsePoly(text, offset);
  if (!p.ok) return p;
  if ([...p.v].some(([k, v]) => k !== '' && v !== 0) || /[xyzt]/.test(text)) return { ok: false, why: 'variable', at: offset + text.search(/[xyzt]/) };
  return { ok: true, v: p.v.get('') ?? 0 };
}

/** "A(1; 2; 3)", "u = (1; 0; −1)", "(1,5; 0; 2)", "1; 2; 3". Toạ độ cách nhau bằng ";" hoặc ", ". */
export function parseCoords(text: string): Parsed<{ name?: string; p: Vec3 }> {
  const head = /^\s*(?:([A-Za-z][0-9]*[′']*)\s*=?\s*(?=\())?/.exec(text)!;
  let from = head[0].length;
  let to = text.trimEnd().length;
  if (text[from] === '(') {
    if (text[to - 1] !== ')') return { ok: false, why: 'unclosed', at: from };
    from++;
    to--;
  }
  const parts = splitTop(text.slice(from, to), ';,', from);
  if (parts.length !== 3) return { ok: false, why: 'coords', at: 0 };
  const p: number[] = [];
  for (const part of parts) {
    const n = parseNumber(part.text, part.at);
    if (!n.ok) return n;
    if (Math.abs(n.v) > MAX_COORD) return { ok: false, why: 'too-far', at: part.at };
    p.push(n.v);
  }
  return { ok: true, v: { ...(head[1] ? { name: head[1] } : {}), p: p as unknown as Vec3 } };
}

/**
 * Kéo điểm dọc một trục: chỉ toạ độ đó đổi, lấy phần của độ dời con trỏ (dx, dy trên màn) dọc theo ảnh của trục.
 * `screen`: phép chiếu song song đang dùng. `step`: bắt dính vào bội của bước.
 */
export function dragAlongAxis(p: Vec3, axis: Axis, screen: (q: Vec3) => readonly [number, number], dx: number, dy: number, step?: number): Parsed<Vec3> {
  const k = axis === 'x' ? 0 : axis === 'y' ? 1 : 2;
  const moved = p.map((v, i) => (i === k ? v + 1 : v)) as unknown as Vec3;
  const [a, b] = [screen(p), screen(moved)];
  const [ax, ay] = [b[0] - a[0], b[1] - a[1]];
  const length2 = ax * ax + ay * ay;
  if (length2 < 1e-6) return { ok: false, why: 'axis-on-eye', at: 0 };
  let value = p[k]! + (dx * ax + dy * ay) / length2;
  if (step) value = Math.round(value / step) * step;
  value = Math.min(MAX_COORD, Math.max(-MAX_COORD, value));
  return { ok: true, v: p.map((v, i) => (i === k ? value : v)) as unknown as Vec3 };
}
