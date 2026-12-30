import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { FormEvent, PointerEvent as RPointerEvent } from 'react';
import { tid } from '../testid.ts';
import { DEFAULT_VIEW, makeProjector, rotateBy, twoFinger, zoomAround, type Projector, type ViewState } from './camera.ts';
import { remove, setHidden, type Doc, type Id } from './doc.ts';
import type { Vec3 } from './geometry.ts';
import { commit, canRedo, canUndo, redo, startHistory, undo, type History } from './history.ts';
import { addOp, compare, describe, emptySpace, items, renameItem, submit, type DragMode, type Item, type Op, type Sent } from './oxyz.ts';
import { axisTicks, clipLine, clipPlane, dragPoint, frameOf, niceStep, nextFrame, REACH, type Frame } from './oxyzView.ts';
import type { LockState } from './types.ts';
import { ViewControls } from './ViewControls.tsx';
import './viewer.css';
import './oxyz.css';

/**
 * Không gian Oxyz trống (đợt 2b): gõ điểm, vectơ, mặt phẳng, đường thẳng, mặt cầu thì hình hiện ra; chạm vật để đọc
 * toạ độ, phương trình; chạm hai vật để xem vị trí tương đối, khoảng cách, góc. `lock = 'locked'`: không ô nhập, không
 * số; chính `oxyz.ts` cũng từ chối.
 */
const T = (...parts: Array<string | number>) => tid('e4', 'oxyz', ...parts);

const SYMBOLS: Array<[string, string, string]> = [['√', '√', 'Chèn căn bậc hai'], ['²', '²', 'Chèn bình phương'], ['−', '−', 'Chèn dấu trừ'], ['vectơ', 'vectơ ', 'Chèn chữ vectơ']];
const EXAMPLES: Array<[string, string]> = [
  ['Điểm', 'A(1; 2; 3)'],
  ['Vectơ', 'u = 2i − j + k'],
  ['Mặt phẳng', '2x − y + 2z − 5 = 0'],
  ['Đường thẳng', 'x = 1 + 2t; y = −t; z = 3'],
  ['Mặt cầu', '(x − 1)² + y² + (z + 2)² = 9'],
];
const DRAG_MODES: Array<[DragMode, string]> = [['xy', 'Oxy'], ['xz', 'Oxz'], ['yz', 'Oyz'], ['x', 'x'], ['y', 'y'], ['z', 'z']];
const OPS: Record<Op, string> = { sum: 'Vẽ tổng', diff: 'Vẽ hiệu', cross: 'Vẽ tích có hướng' };

const writeNumber = (x: number) => String(x).replace('.', ',').replace('-', '−');

interface Press {
  x: number;
  y: number;
  oid: Id | null;
  moved: boolean;
  /** Đang kéo điểm: phép chiếu và tài liệu lúc bắt đầu. */
  drag: { proj: Projector; from: Doc } | null;
  /** Kết quả kéo mới nhất: thả tay có thể tới trước lần vẽ lại. */
  result?: Doc;
}

export function OxyzSpace({ lock }: { lock: LockState }) {
  const open = lock === 'open';
  const [past, setPast] = useState<History<Doc>>(() => startHistory(emptySpace()));
  const [preview, setPreview] = useState<Doc | null>(null);
  const [frame, setFrame] = useState<Frame>(() => frameOf(emptySpace()));
  const [view, setView] = useState<ViewState>(DEFAULT_VIEW);
  const [size, setSize] = useState({ w: 0, h: 0 });
  const [picked, setPicked] = useState<Id[]>([]);
  const [text, setText] = useState('');
  const [error, setError] = useState<{ message: string; at: number; text: string } | null>(null);
  const [said, setSaid] = useState('');
  const [viewsOpen, setViewsOpen] = useState(false);
  const [rotateOnly, setRotateOnly] = useState(false);
  const [mode, setMode] = useState<DragMode>('xy');
  const [renaming, setRenaming] = useState<{ id: Id; name: string } | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const press = useRef<Press | null>(null);

  const doc = preview ?? past.present;
  const all = useMemo(() => items(doc), [doc]);
  const chosen = picked.filter((id) => all.some((i) => i.id === id));
  const proj = useMemo(() => (size.w > 0 && size.h > 0 ? makeProjector(view, size.w, size.h, frame.center, frame.radius) : null), [view, size, frame]);

  /** Mọi thay đổi tài liệu đi qua đây: ghi lịch sử, chỉnh khung khi vật ra ngoài. */
  const apply = (next: History<Doc>) => {
    setPast(next);
    setFrame((f) => nextFrame(f, next.present));
  };
  const record = (next: Doc) => apply(commit(past, next));

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => {
      const r = el.getBoundingClientRect();
      setSize((s) => (Math.abs(s.w - r.width) < 0.5 && Math.abs(s.h - r.height) < 0.5 ? s : { w: r.width, h: r.height }));
    });
    ro.observe(el);
    const wheel = (e: WheelEvent) => {
      e.preventDefault();
      const r = el.getBoundingClientRect();
      setView((v) => zoomAround(v, Math.exp(-e.deltaY * 0.0015), e.clientX - r.left, e.clientY - r.top, r.width, r.height));
    };
    el.addEventListener('wheel', wheel, { passive: false });
    return () => {
      ro.disconnect();
      el.removeEventListener('wheel', wheel);
    };
  }, []);

  const choose = useCallback((id: Id) => setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id].slice(-2))), []);

  // ---------------------------------------------------------------- nhập
  const send = (r: Sent, from: string) => {
    if (!r.ok) {
      setError({ message: r.message, at: r.at, text: from });
      inputRef.current?.focus();
      inputRef.current?.setSelectionRange(r.at, Math.min(from.length, r.at + 1));
      return false;
    }
    setError(null);
    record(r.doc);
    setPicked([r.select]);
    setSaid(`Đã thêm ${items(r.doc).find((i) => i.id === r.select)?.label ?? ''}.`);
    return true;
  };
  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (send(submit(past.present, text, lock), text)) setText('');
  };
  const insert = (piece: string) => {
    const el = inputRef.current;
    const from = el?.selectionStart ?? text.length;
    const to = el?.selectionEnd ?? from;
    setText(text.slice(0, from) + piece + text.slice(to));
    requestAnimationFrame(() => {
      el?.focus();
      el?.setSelectionRange(from + piece.length, from + piece.length);
    });
  };

  // ---------------------------------------------------------------- chạm, xoay, kéo
  const local = (e: RPointerEvent) => {
    const r = stageRef.current!.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };
  const onDown = (e: RPointerEvent<SVGSVGElement>) => {
    const at = local(e);
    e.currentTarget.setPointerCapture(e.pointerId);
    pointers.current.set(e.pointerId, at);
    if (pointers.current.size > 1) {
      // ngón thứ hai: bỏ việc đang làm, chuyển sang thu phóng
      press.current = null;
      setPreview(null);
      return;
    }
    const oid = (e.target as Element).closest('[data-oid]')?.getAttribute('data-oid') ?? null;
    const movable = open && !rotateOnly && proj && oid && past.present.steps.find((s) => s.id === oid)?.def.t === 'xyz';
    press.current = { ...at, oid, moved: false, drag: movable ? { proj, from: past.present } : null };
  };
  const onMove = (e: RPointerEvent) => {
    const before = pointers.current.get(e.pointerId);
    if (!before) return;
    const at = local(e);
    const others = [...pointers.current].filter(([id]) => id !== e.pointerId).map(([, p]) => p);
    pointers.current.set(e.pointerId, at);
    if (others.length) {
      const o = others[0]!;
      const mid = (p: { x: number; y: number }) => ({ x: (p.x + o.x) / 2, y: (p.y + o.y) / 2 });
      const span = Math.hypot(before.x - o.x, before.y - o.y);
      setView((v) => twoFinger(v, mid(before), mid(at), span ? Math.hypot(at.x - o.x, at.y - o.y) / span : 1, size.w, size.h));
      return;
    }
    const p = press.current;
    if (!p) return;
    if (!p.moved && Math.hypot(at.x - p.x, at.y - p.y) < 6) return;
    p.moved = true;
    if (p.drag && p.oid) {
      const screen = (q: Vec3) => {
        const s = p.drag!.proj.project(q);
        return [s.x, s.y] as const;
      };
      p.result = dragPoint(p.drag.from, p.oid, mode, screen, at.x - p.x, at.y - p.y, niceStep(frame.radius / 30), lock);
      setPreview(p.result);
    } else setView((v) => rotateBy(v, at.x - before.x, at.y - before.y));
  };
  const onUp = (e: RPointerEvent) => {
    pointers.current.delete(e.pointerId);
    const p = press.current;
    press.current = null;
    if (!p) return;
    if (p.moved) {
      if (p.result) {
        record(p.result);
        setPicked([p.oid!]);
      }
      setPreview(null);
    } else if (p.oid) choose(p.oid);
    else setPicked([]);
  };
  const onCancel = (e: RPointerEvent) => {
    pointers.current.delete(e.pointerId);
    press.current = null;
    setPreview(null);
  };

  const onePoint = chosen.length === 1 && all.find((i) => i.id === chosen[0])?.def.t === 'xyz';
  const single = chosen.length === 1 ? describe(doc, chosen[0]!, lock) : null;
  const pair = chosen.length === 2 ? compare(doc, chosen[0]!, chosen[1]!, lock) : null;
  const label = (id: Id) => all.find((i) => i.id === id)?.label ?? '';

  return (
    <div className="ox" data-testid={T()} data-lock={lock} data-radius={frame.radius}>
      {open && (
        <div className="ox-input card">
          <form className="ox-line" onSubmit={onSubmit}>
            <input
              ref={inputRef}
              value={text}
              onChange={(e) => setText(e.target.value)}
              aria-label="Nhập điểm, vectơ, mặt phẳng, đường thẳng hoặc mặt cầu"
              placeholder="A(1; 2; 3) hoặc 2x − y + z = 1"
              autoComplete="off"
              autoCapitalize="off"
              spellCheck={false}
              enterKeyHint="done"
              data-testid={T('input')}
            />
            <button type="submit" className="btn primary" data-testid={T('add')}>Thêm</button>
          </form>
          <div className="ox-row">
            {SYMBOLS.map(([face, piece, name]) => (
              <button key={face} type="button" className="btn ghost" aria-label={name} data-testid={T('symbol', face === 'vectơ' ? 'vec' : face === '√' ? 'can' : face === '²' ? 'vuong' : 'tru')}
                onPointerDown={(e) => e.preventDefault()} onClick={() => insert(piece)}>
                {face}
              </button>
            ))}
            <details className="ox-examples">
              <summary data-testid={T('examples')}>Ví dụ</summary>
              <div className="ox-row">
                {EXAMPLES.map(([name, sample], i) => (
                  <button key={name} type="button" className="btn ghost" data-testid={T('example', i)} onClick={(e) => {
                    setText(sample);
                    setError(null);
                    e.currentTarget.closest('details')?.removeAttribute('open');
                    inputRef.current?.focus();
                  }}
                  >
                    {name}: {sample}
                  </button>
                ))}
              </div>
            </details>
          </div>
          {error && (
            <p className="ox-error" role="alert" data-testid={T('error')}>
              {error.message}
              {error.text && (
                <code>
                  {error.text.slice(0, error.at)}
                  <mark data-testid={T('error', 'mark')}>{error.text[error.at] ?? '␣'}</mark>
                  {error.text.slice(error.at + 1)}
                </code>
              )}
            </p>
          )}
        </div>
      )}

      <div className="gv-viewer" data-tool="free">
        <div className="gv-stage" ref={stageRef} data-testid={T('stage')}>
          <svg className="gv-canvas ox-svg" role="img" aria-label="Không gian Oxyz" onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onCancel}>
            {proj && <Scene proj={proj} frame={frame} items={all} picked={chosen} guides={open} />}
          </svg>
          <ViewControls
            open={viewsOpen}
            onOpenChange={setViewsOpen}
            flipped={!!view.roll}
            free={rotateOnly}
            onView={setView}
            onHome={() => setView(DEFAULT_VIEW)}
            onFree={() => setRotateOnly((v) => !v)}
            onZoom={(f) => setView((v) => zoomAround(v, f, size.w / 2, size.h / 2, size.w, size.h))}
            onFit={() => {
              setFrame(frameOf(doc));
              setView((v) => ({ ...v, zoom: 1, panX: 0, panY: 0 }));
            }}
            T={T}
          />
        </div>
      </div>

      <div className="ox-side">
        <p className="sr-only" role="status">{said}</p>
        <div className="ox-row">
          <button type="button" className="btn ghost" disabled={!canUndo(past)} onClick={() => apply(undo(past))} data-testid={T('undo')}>Hoàn tác</button>
          <button type="button" className="btn ghost" disabled={!canRedo(past)} onClick={() => apply(redo(past))} data-testid={T('redo')}>Làm lại</button>
        </div>
        {onePoint && open && (
          <div className="ox-row" role="group" aria-label="Kéo điểm theo">
            <span className="muted small">Kéo theo</span>
            {DRAG_MODES.map(([m, name]) => (
              <button key={m} type="button" className="btn ghost" aria-pressed={mode === m} onClick={() => setMode(m)} data-testid={T('drag', m)}>{name}</button>
            ))}
          </div>
        )}
        {chosen.length > 0 && (
          <section className="card ox-info" data-testid={T('info')} aria-live="polite">
            <h3>{single ? single.title : chosen.map(label).join(' và ')}</h3>
            {!open ? <p>Đang khoá.</p> : null}
            <dl>
              {(single?.rows ?? pair?.rows ?? []).map((r) => (
                <div key={r.label}>
                  <dt>{r.label}</dt>
                  <dd>{r.text}</dd>
                </div>
              ))}
            </dl>
            {open && chosen.length === 2 && !pair && <p>Hai vật này không so được. Em chọn hai vectơ, hoặc hai vật không phải vectơ.</p>}
            {pair && pair.ops.length > 0 && (
              <div className="ox-row">
                {pair.ops.map((op) => (
                  <button key={op} type="button" className="btn ghost" data-testid={T('op', op)} onClick={() => send(addOp(past.present, chosen[0]!, chosen[1]!, op, lock), '')}>{OPS[op]}</button>
                ))}
              </div>
            )}
          </section>
        )}
        {all.length === 0 ? (
          <p className="muted" data-testid={T('empty')}>Chưa có vật nào. {open ? 'Em nhập vào ô phía trên.' : ''}</p>
        ) : (
          <ul className="ox-list" aria-label="Vật đã vẽ" data-testid={T('list')}>
            {all.map((it) => (
              <li key={it.id} className={it.hidden ? 'ox-off' : ''} data-testid={T('item', it.id)}>
                {renaming?.id === it.id ? (
                  <form className="ox-line" onSubmit={(e) => {
                    e.preventDefault();
                    const next = renameItem(past.present, it.id, renaming.name.trim());
                    if (typeof next === 'string') setSaid(next);
                    else {
                      record(next);
                      setRenaming(null);
                      setSaid('');
                    }
                  }}
                  >
                    <input aria-label={`Tên mới của ${it.label}`} value={renaming.name} autoFocus onChange={(e) => setRenaming({ id: it.id, name: e.target.value })} data-testid={T('rename', 'input')} />
                    <button type="submit" className="btn" data-testid={T('rename', 'ok')}>Lưu</button>
                    <span className="small ox-error">{said}</span>
                  </form>
                ) : (
                  <>
                    <button type="button" className="btn ghost ox-name" aria-pressed={chosen.includes(it.id)} onClick={() => choose(it.id)} data-testid={T('pick', it.id)}>
                      {{ point: 'Điểm', vector: 'Vectơ', line: 'Đường', plane: 'Mặt phẳng', sphere: 'Mặt cầu' }[it.kind]} {it.label}
                    </button>
                    <button type="button" className="btn ghost" aria-label={`Đổi tên ${it.label}`} onClick={() => {
                      setSaid('');
                      setRenaming({ id: it.id, name: it.label.replace(/[()]/g, '') });
                    }} data-testid={T('rename', it.id)}
                    >
                      Tên
                    </button>
                    <button type="button" className="btn ghost" aria-label={`${it.hidden ? 'Hiện' : 'Ẩn'} ${it.label}`} onClick={() => record(setHidden(past.present, it.id, !it.hidden))} data-testid={T('hide', it.id)}>
                      {it.hidden ? 'Hiện' : 'Ẩn'}
                    </button>
                    <button type="button" className="btn ghost" aria-label={`Xoá ${it.label}`} onClick={() => {
                      record(remove(past.present, it.id).doc);
                      setSaid(`Đã xoá ${it.label}. Bấm Hoàn tác để lấy lại.`);
                    }} data-testid={T('delete', it.id)}
                    >
                      Xoá
                    </button>
                  </>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

// ------------------------------------------------------------------ hình
function Scene({ proj, frame, items: all, picked, guides }: { proj: Projector; frame: Frame; items: Item[]; picked: Id[]; guides: boolean }) {
  const at = (p: Vec3) => proj.project(p);
  const pts = (ps: Vec3[]) => ps.map((p) => `${at(p).x},${at(p).y}`).join(' ');
  const seg = (a: Vec3, b: Vec3) => {
    const [p, q] = [at(a), at(b)];
    return { x1: p.x, y1: p.y, x2: q.x, y2: q.y };
  };
  const cls = (id: Id, extra: string) => `${extra}${picked.includes(id) ? ' ox-sel' : ''}`;
  const shown = all.filter((i) => !i.hidden && i.val);
  const text = (p: Vec3, s: string, key?: string, className = '') => {
    const q = at(p);
    return <text key={key} x={q.x + 8} y={q.y - 8} className={className}>{s}</text>;
  };
  const axes = [0, 1, 2].map((i) => {
    const lo = Math.min(0, frame.center[i]! - REACH * frame.radius);
    const hi = Math.max(0, frame.center[i]! + REACH * frame.radius);
    const on = (v: number) => [0, 1, 2].map((k) => (k === i ? v : 0)) as unknown as Vec3;
    const { step, values } = axisTicks(lo, hi);
    const [o, one] = [at(on(0)), at(on(step))];
    // trục gần chĩa vào mắt thì số chồng nhau: bỏ số, giữ vạch
    const gap = Math.hypot(one.x - o.x, one.y - o.y);
    const wide = 7 * Math.max(...values.map((v) => writeNumber(v).length), 1);
    const every = Math.max(1, Math.ceil(wide / Math.max(gap, 1e-9)));
    return (
      <g key={i}>
        <line className="ox-axis ox-neg" {...seg(on(lo), on(0))} />
        <line className="ox-axis" {...seg(on(0), on(hi))} />
        {values.map((v, n) => {
          const q = at(on(v));
          return (
            <g key={v}>
              <circle className="ox-tick" cx={q.x} cy={q.y} r={1.6} />
              {gap >= 6 && n % every === 0 && <text className="ox-num" x={q.x + 4} y={q.y + 13}>{writeNumber(v)}</text>}
            </g>
          );
        })}
        {text(on(hi), 'xyz'[i]!, 'name', 'ox-axis-name')}
      </g>
    );
  });
  const origin = at([0, 0, 0]);
  return (
    <>
      {shown.map((it) => {
        const v = it.val!;
        if (v.kind === 'plane') {
          const poly = clipPlane(v.plane, frame);
          return poly.length ? (
            <g key={it.id} data-oid={it.id} data-testid={T('obj', it.id)} className={cls(it.id, '')}>
              <polygon className="ox-plane" points={pts(poly)} />
              {text(poly[0]!, it.label)}
            </g>
          ) : null;
        }
        if (v.kind === 'surface') {
          const s = v.surface as { center: Vec3; radius: number };
          const c = at(s.center);
          const ring = Array.from({ length: 49 }, (_, i): Vec3 => [s.center[0] + s.radius * Math.cos((i * Math.PI) / 24), s.center[1] + s.radius * Math.sin((i * Math.PI) / 24), s.center[2]]);
          return (
            <g key={it.id} data-oid={it.id} data-testid={T('obj', it.id)} className={cls(it.id, '')}>
              <circle className="ox-ball" cx={c.x} cy={c.y} r={s.radius * proj.pxPerUnit} />
              <polyline className="ox-equator" points={pts(ring)} />
              {text([s.center[0], s.center[1], s.center[2] + s.radius], it.label)}
            </g>
          );
        }
        return null;
      })}
      {axes}
      <circle className="ox-dot" cx={origin.x} cy={origin.y} r={3} />
      <text x={origin.x - 14} y={origin.y + 14}>O</text>
      {shown.map((it) => {
        const v = it.val!;
        if (v.kind === 'line') {
          const ends = clipLine(v.a, [v.b[0] - v.a[0], v.b[1] - v.a[1], v.b[2] - v.a[2]], frame);
          return ends ? (
            <g key={it.id} data-oid={it.id} data-testid={T('obj', it.id)} className={cls(it.id, '')}>
              <line className="ox-stroke" {...seg(...ends)} />
              <line className="ox-hit" {...seg(...ends)} />
              {text(ends[1], it.label)}
            </g>
          ) : null;
        }
        if (v.kind === 'vector') {
          const [a, b] = [at(v.from), at(v.to)];
          const turn = Math.atan2(b.y - a.y, b.x - a.x);
          const wing = (d: number) => `${b.x - 11 * Math.cos(turn + d)},${b.y - 11 * Math.sin(turn + d)}`;
          return (
            <g key={it.id} data-oid={it.id} data-testid={T('obj', it.id)} className={cls(it.id, 'ox-vec')}>
              <line className="ox-stroke" {...seg(v.from, v.to)} />
              <line className="ox-hit" {...seg(v.from, v.to)} />
              <polygon className="ox-head" points={`${b.x},${b.y} ${wing(0.4)} ${wing(-0.4)}`} />
              <text className="ox-vname" x={(a.x + b.x) / 2 + 8} y={(a.y + b.y) / 2 - 8}>{it.label}</text>
            </g>
          );
        }
        return null;
      })}
      {guides && shown.map((it) => {
        const v = it.val!;
        if (v.kind !== 'point' || !picked.includes(it.id)) return null;
        const [x, y, z] = v.pos;
        return (
          <g key={`g${it.id}`}>
            <polyline className="ox-guide" points={pts([[x, y, z], [x, y, 0], [x, 0, 0]])} />
            <polyline className="ox-guide" points={pts([[x, y, 0], [0, y, 0]])} />
          </g>
        );
      })}
      {shown.map((it) => {
        const v = it.val!;
        if (v.kind !== 'point') return null;
        const q = at(v.pos);
        return (
          <g key={it.id} data-oid={it.id} data-testid={T('obj', it.id)} className={cls(it.id, '')}>
            <circle className="ox-touch" cx={q.x} cy={q.y} r={22} />
            <circle className="ox-dot" cx={q.x} cy={q.y} r={5} />
            <text x={q.x + 8} y={q.y - 8}>{it.label}</text>
          </g>
        );
      })}
    </>
  );
}
