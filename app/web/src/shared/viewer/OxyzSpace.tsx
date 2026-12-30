import { useEffect, useMemo, useRef, useState } from 'react';
import type { FormEvent, PointerEvent as RPointerEvent } from 'react';
import { tid } from '../testid.ts';
import { DEFAULT_VIEW, makeProjector, rotateBy, twoFinger, zoomAround, type Projector, type ViewState } from './camera.ts';
import { remove, setHidden, type Doc, type Id } from './doc.ts';
import type { Vec3 } from './geometry.ts';
import { commit, canRedo, canUndo, redo, startHistory, undo, type History } from './history.ts';
import { addOp, brief, compare, describe, emptySpace, items, renameItem, submit, type DragMode, type Kind, type Op, type Sent } from './oxyz.ts';
import { loadSpace, saveSpace } from './oxyzDraft.ts';
import { actions, apply as build, command, readings } from './oxyzBuild.ts';
import { dragStep } from './oxyzDraw.ts';
import { colorOf, Scene } from './OxyzScene.tsx';
import { dragPoint, frameOf, nextFrame, type Frame } from './oxyzView.ts';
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
  ['Mặt qua 3 điểm', '(ABC)'],
  ['Trung điểm', 'M là trung điểm AB'],
  ['Khoảng cách', 'd(A, (P))'],
];
const DRAG_MODES: Array<[DragMode, string]> = [['xy', 'Oxy'], ['xz', 'Oxz'], ['yz', 'Oyz'], ['x', 'x'], ['y', 'y'], ['z', 'z']];
const OPS: Record<Op, string> = { sum: 'Vẽ tổng', diff: 'Vẽ hiệu', cross: 'Vẽ tích có hướng' };

const KINDS: Record<Kind, string> = { point: 'Điểm', vector: 'Vectơ', line: 'Đường', plane: 'Mặt phẳng', sphere: 'Mặt cầu', circle: 'Đường tròn' };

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

export function OxyzSpace({ lock, userId }: { lock: LockState; userId?: string }) {
  const open = lock === 'open';
  const [past, setPast] = useState<History<Doc>>(() => startHistory((userId && loadSpace(userId)) || emptySpace()));
  const [preview, setPreview] = useState<Doc | null>(null);
  const [frame, setFrame] = useState<Frame>(() => frameOf(past.present));
  const [view, setView] = useState<ViewState>(DEFAULT_VIEW);
  const [size, setSize] = useState({ w: 0, h: 0 });
  const [picked, setPicked] = useState<Id[]>([]);
  const [text, setText] = useState('');
  const [error, setError] = useState<{ message: string; at: number; text: string } | null>(null);
  const [said, setSaid] = useState('');
  const [viewsOpen, setViewsOpen] = useState(false);
  const [rotateOnly, setRotateOnly] = useState(false);
  const [mode, setMode] = useState<DragMode>('xy');
  /** Câu trả lời của lệnh đo đã gõ, ví dụ "d(A, (P)) = 3". */
  const [answer, setAnswer] = useState('');
  const [renaming, setRenaming] = useState<{ id: Id; name: string } | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const sideRef = useRef<HTMLDivElement | null>(null);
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
    if (userId) saveSpace(userId, past.present);
  }, [userId, past.present]);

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

  // toàn điểm thì giữ tới bốn (tam giác, tứ diện); một điểm với hai đường giữ ba; còn lại giữ hai vật chạm sau cùng
  const choose = (id: Id) => {
    setAnswer('');
    setPicked((p) => {
      if (p.includes(id)) return p.filter((x) => x !== id);
      const next = [...p, id];
      const kinds = next.slice(-3).map((x) => all.find((i) => i.id === x)?.kind);
      if (kinds.length === 3 && kinds.filter((k) => k === 'point').length === 1 && kinds.filter((k) => k === 'line').length === 2) return next.slice(-3);
      return next.slice(next.every((x) => all.find((i) => i.id === x)?.kind === 'point') ? -4 : -2);
    });
  };

  // ---------------------------------------------------------------- nhập
  const send = (r: Sent, from: string) => {
    if (!r.ok) {
      setError({ message: r.message, at: r.at, text: from });
      inputRef.current?.focus();
      inputRef.current?.setSelectionRange(r.at, Math.min(from.length, r.at + 1));
      return false;
    }
    setError(null);
    setAnswer('');
    record(r.doc);
    setPicked([r.select]);
    setSaid(`Đã thêm ${items(r.doc).find((i) => i.id === r.select)?.label ?? ''}.`);
    return true;
  };
  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    const said = command(past.present, text, lock);
    if (!said) {
      if (send(submit(past.present, text, lock), text)) setText('');
      return;
    }
    if (!said.ok) {
      send(said, text);
      return;
    }
    setError(null);
    if (said.doc !== past.present) record(said.doc);
    setPicked(said.pick);
    setAnswer(said.said);
    setSaid(said.said);
    setText('');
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
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      /* con trỏ đã nhấc hoặc do kịch bản tạo: kéo vẫn chạy trong khung */
    }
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
      p.result = dragPoint(p.drag.from, p.oid, mode, screen, at.x - p.x, at.y - p.y, dragStep(p.drag.proj.pxPerUnit), lock);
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
    } else if (p.oid) {
      choose(p.oid);
      // chạm trên hình: đưa bảng việc làm được vào tầm mắt
      if (sideRef.current) sideRef.current.scrollTop = 0;
    } else {
      setPicked([]);
      setAnswer('');
    }
  };
  const onCancel = (e: RPointerEvent) => {
    pointers.current.delete(e.pointerId);
    press.current = null;
    setPreview(null);
  };

  const onePoint = chosen.length === 1 && all.find((i) => i.id === chosen[0])?.def.t === 'xyz';
  const single = chosen.length === 1 ? describe(doc, chosen[0]!, lock) : null;
  const pair = chosen.length === 2 ? compare(doc, chosen[0]!, chosen[1]!, lock) : null;
  const todo = actions(doc, chosen, lock);
  const facts = single?.rows ?? [...(pair?.rows ?? []), ...readings(doc, chosen, lock)];
  const label = (id: Id) => all.find((i) => i.id === id)?.label ?? '';
  /** Đúng một vật đang chọn: hàng Đổi tên / Ẩn / Xoá hiện một lần ở thanh đầu cột. */
  const edit = chosen.length === 1 ? all.find((i) => i.id === chosen[0]) : undefined;

  return (
    <div className="ox" data-testid={T()} data-lock={lock} data-radius={frame.radius}>
      {open && (
        <div className="ox-input card">
          <form className="ox-line" onSubmit={onSubmit}>
            <input
              ref={inputRef}
              value={text}
              onChange={(e) => (setText(e.target.value), setError(null))}
              aria-label="Nhập điểm, vectơ, mặt phẳng, đường thẳng hoặc mặt cầu"
              placeholder="A(1; 2; 3) hoặc x + y = 1"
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
        <p className={said.startsWith('Đã xoá') ? 'small muted ox-said' : 'sr-only'} role="status">{said}</p>
        {/* thanh đầu cột đứng ngoài phần cuộn nên không che nút nào */}
        {(todo.length > 0 || (pair && pair.ops.length > 0)) && (
          <div className="ox-row ox-todo" role="group" aria-label="Việc làm được" data-testid={T('todo')}>
            {todo.map((a) => (
              <button key={a.key} type="button" className="btn ghost" data-testid={T('do', a.key)} onClick={() => send(build(past.present, chosen, a.key, lock), '')}>{a.label}</button>
            ))}
            {pair?.ops.map((op) => (
              <button key={op} type="button" className="btn ghost" data-testid={T('op', op)} onClick={() => send(addOp(past.present, chosen[0]!, chosen[1]!, op, lock), '')}>{OPS[op]}</button>
            ))}
          </div>
        )}
        {edit && (renaming?.id === edit.id ? (
          <form className="ox-line" onSubmit={(e) => {
            e.preventDefault();
            const next = renameItem(past.present, edit.id, renaming.name.trim());
            if (typeof next === 'string') setSaid(next);
            else {
              record(next);
              setRenaming(null);
              setSaid('');
            }
          }}
          >
            <input aria-label={`Tên mới của ${edit.label}`} value={renaming.name} autoFocus onChange={(e) => setRenaming({ id: edit.id, name: e.target.value })} data-testid={T('rename', 'input')} />
            <button type="submit" className="btn" data-testid={T('rename', 'ok')}>Lưu</button>
            <span className="small ox-error">{said}</span>
          </form>
        ) : (
          <div className="ox-row ox-actions" role="group" aria-label={`Sửa ${edit.label}`}>
            <button type="button" className="btn ghost" aria-label={`Đổi tên ${edit.label}`} onClick={() => {
              setSaid('');
              setRenaming({ id: edit.id, name: edit.label.replace(/[()]/g, '') });
            }} data-testid={T('rename', edit.id)}
            >
              Đổi tên
            </button>
            <button type="button" className="btn ghost" aria-label={`${edit.hidden ? 'Hiện' : 'Ẩn'} ${edit.label}`} onClick={() => record(setHidden(past.present, edit.id, !edit.hidden))} data-testid={T('hide', edit.id)}>
              {edit.hidden ? 'Hiện' : 'Ẩn'}
            </button>
            <button type="button" className="btn ghost" aria-label={`Xoá ${edit.label}`} onClick={() => {
              const gone = remove(past.present, edit.id);
              record(gone.doc);
              const more = gone.removed.length - 1;
              setSaid(`Đã xoá ${edit.label}${more ? ` và ${more} vật dựng từ nó` : ''}. Bấm Hoàn tác để lấy lại.`);
            }} data-testid={T('delete', edit.id)}
            >
              Xoá
            </button>
          </div>
        ))}
        <div className="ox-body" ref={sideRef}>
          {answer && chosen.length > 0 && <p className="ox-answer" data-testid={T('answer')}>{answer}</p>}
          {chosen.length > 0 && (
            <section className="card ox-info" data-testid={T('info')} aria-live="polite">
              <h3>{single ? single.title : chosen.map(label).join(' và ')}</h3>
              {!open ? <p>Đang khoá.</p> : null}
              <dl>
                {facts.map((r) => (
                  <div key={r.label}>
                    <dt>{r.label}</dt>
                    <dd>{r.text}</dd>
                  </div>
                ))}
              </dl>
              {open && chosen.length === 2 && !pair && todo.length === 0 && <p>Hai vật này không so được. Em chọn hai vectơ, hoặc hai vật không phải vectơ.</p>}
            </section>
          )}
          <div className="ox-row">
            <button type="button" className="btn ghost" disabled={!canUndo(past)} onClick={() => apply(undo(past))} data-testid={T('undo')}>Hoàn tác</button>
            <button type="button" className="btn ghost" disabled={!canRedo(past)} onClick={() => apply(redo(past))} data-testid={T('redo')}>Làm lại</button>
            <button type="button" className="btn ghost" disabled={all.length === 0} data-testid={T('clear')} onClick={() => {
              record({ ...emptySpace(), nextId: past.present.nextId });
              setPicked([]);
              setRenaming(null);
              setSaid('Đã xoá hết. Bấm Hoàn tác để lấy lại.');
            }}
            >
              Xoá hết
            </button>
            {chosen.length > 0 && (
              <button type="button" className="btn ghost" onClick={() => (setPicked([]), setAnswer(''))} data-testid={T('unpick')}>Bỏ chọn</button>
            )}
          </div>
          {onePoint && open && (
            <div className="ox-drags" role="group" aria-label="Kéo điểm theo" data-testid={T('drags')}>
              <span className="muted small">Kéo theo</span>
              {DRAG_MODES.map(([m, name]) => (
                <button key={m} type="button" className="btn ghost" aria-pressed={mode === m} onClick={() => setMode(m)} data-testid={T('drag', m)}>{name}</button>
              ))}
            </div>
          )}
          {all.length === 0 ? (
            <p className="muted" data-testid={T('empty')}>Chưa có vật nào. {open ? 'Em nhập vào ô phía trên.' : ''}</p>
          ) : (
            <ul className="ox-list" aria-label="Vật đã vẽ" data-testid={T('list')}>
              {all.map((it) => (
                <li key={it.id} className={it.hidden ? 'ox-off' : ''} data-testid={T('item', it.id)}>
                  <button type="button" className="btn ghost ox-name" aria-pressed={chosen.includes(it.id)} onClick={() => choose(it.id)} data-testid={T('pick', it.id)}>
                    <span className="ox-swatch" style={colorOf(it.id)} aria-hidden="true" />
                    <span>{`${it.def.t === 'seg' ? 'Đoạn' : KINDS[it.kind]} ${it.label}`}</span>{' '}
                    <span className="ox-brief">{it.val ? brief(it, lock) : '(không còn xác định)'}</span>
                    {it.hidden && <span className="ox-brief">(ẩn)</span>}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
