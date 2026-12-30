/**
 * Lớp công cụ đợt 1 (H1-12), chỉ chạy khi cờ bật: chọn vật trước, thanh dưới theo vật đang chọn, Khám phá, hoàn tác,
 * vật đã vẽ, bảng Hình. Bộ xem giữ trạng thái hình và lịch sử; tệp này chỉ gọi lại.
 */
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { remove, rename, setHidden, baseSolid, type Id } from './doc.ts';
import { formatDecimal } from './format.ts';
import { concealsAnything, concealsQuantity } from './conceal.ts';
import { h3dEnabled } from './h3dFlag.ts';
import { allFaces, allLines, clearAll, select, setFigureBase, toggleAxes, withDoc, type FigureState, type Outcome, type Target } from './model.ts';
import { ObjectList } from './ObjectList.tsx';
import { kindKey, objectRows, quantities, sliders, validName } from './panel.ts';
import { ParamPanel } from './ParamPanel.tsx';
import { pick, stackAt } from './pick.ts';
import type { RenderModel } from './render.ts';
import type { SolidSpec } from './solids.ts';
import { ToolDock } from './ToolDock.tsx';
import { action, pickTarget, runAction, type ActionId } from './tools.ts';
import type { Vec3 } from './geometry.ts';
import './h3d.css';

export interface H3dHost {
  fig: FigureState;
  /** Ghi một thao tác: trạng thái, lịch sử, thông báo, sự kiện. */
  commit: (o: Outcome) => void;
  /** Đổi hình đang hiện mà chưa ghi lịch sử (đang giữ thanh trượt). */
  preview: (s: FigureState) => void;
  undo: () => void;
  redo: () => void;
  back: number;
  forward: number;
  notify: (text: string) => void;
  openPointMenu: (lineId: string, t: number) => void;
  lookAt: (poly: readonly Vec3[]) => void;
  T: (...p: Array<string | number>) => string;
}

/** Mã vật trong tài liệu của một đối tượng đang hiện, và ngược lại. */
const idOf = (fig: FigureState, t: Target) => fig.ids[t.kind].get(t.id);
const targetOf = (fig: FigureState, id: Id): Target | null => {
  for (const kind of ['point', 'line', 'face'] as const) for (const [name, x] of fig.ids[kind]) if (x === id) return { kind, id: name };
  return null;
};

export function useH3d(readOnly: boolean, template: boolean) {
  const [on] = useState(() => !readOnly && h3dEnabled());
  const [explore, setExplore] = useState(false);
  const [picked, setPicked] = useState<Target[]>([]);
  const [armed, setArmed] = useState<ActionId | null>(null);
  // các vật chồng nhau ở chỗ vừa chạm, vật đang chọn đứng đầu ("Chọn vật phía sau")
  const [stack, setStack] = useState<Target[]>([]);
  const [sheet, setSheet] = useState<'params' | 'objects' | null>(null);
  // kéo đỉnh: giữ tính chất (mặc định) hoặc tự do; "Lên xuống" chỉ có nghĩa khi tự do
  const [free, setFree] = useState(false);
  const [vertical, setVertical] = useState(false);
  const saved = useRef<FigureState['doc']['base'] | null>(null);
  const stash = useRef(new Map<string, FigureState['doc']['steps']>());

  const reset = () => {
    setStack([]);
    setPicked([]);
    setArmed(null);
  };
  /** Chạy công cụ rồi tự chọn vật vừa dựng để nối thao tác được. */
  const run = (h: H3dHost, id: ActionId, targets: Target[]) => {
    if (id === 'ratio' || (id === 'point' && targets[0])) {
      h.openPointMenu(targets[0]!.id, 0.4);
      return reset();
    }
    const out = runAction(h.fig, id, targets);
    h.commit(out);
    const last = out.state.doc.steps.at(-1);
    const made = last && !h.fig.doc.steps.some((s) => s.id === last.id) ? targetOf(out.state, last.id) : null;
    setPicked(made ? [made] : []);
    setArmed(null);
  };

  const tap = (h: H3dHost, rm: RenderModel, x: number, y: number) => {
    const tool = armed ? action(armed) : null;
    const hit = pick(rm, x, y, { points: true, lines: true, faces: armed !== 'point', surfaces: !tool, planes: armed !== 'extend' });
    const t = hit?.target ?? null;
    if (tool) {
      if (!t || !tool.accepts(picked, t)) return;
      if (armed === 'point') {
        h.openPointMenu(t.id, hit!.t ?? 0.5);
        return reset();
      }
      const next = [...picked.filter((p) => p.id !== t.id || p.kind !== t.kind), t];
      if (next.length < tool.steps.length) return setPicked(next);
      return run(h, armed!, next);
    }
    const next = pickTarget(picked, t);
    setPicked(next);
    setStack(t && next.some((p) => p.id === t.id && p.kind === t.kind) ? stackAt(rm, x, y, t) : []);
    // vật vừa thêm được chọn trong mô hình (nhãn, tô sáng, sự kiện "Chọn")
    h.commit(select(h.fig, t && next.some((p) => p.id === t.id && p.kind === t.kind) ? t : (next.at(-1) ?? null)));
  };

  const changeSpec = (h: H3dHost, current: SolidSpec | null, spec: SolidSpec, keep: boolean) => {
    let fig = h.fig;
    if (current && kindKey(current) !== kindKey(spec)) {
      // phần vẽ thêm cất theo loại hình cũ, đổi về là thấy lại
      stash.current.set(kindKey(current), fig.doc.steps);
      fig = withDoc(fig, { ...fig.doc, steps: stash.current.get(kindKey(spec)) ?? [] });
      reset();
    }
    const out = setFigureBase(fig, { k: 'spec', spec });
    if (keep) h.preview(out.state);
    else h.commit(out);
  };

  const toggleExplore = (h: H3dHost, next: boolean) => {
    if (next === explore) return;
    if (!next) saved.current = h.fig.doc.base;
    h.commit(setFigureBase(h.fig, next ? (saved.current ?? { k: 'given' }) : { k: 'given' }));
    setExplore(next);
    reset();
  };

  /** Đổi vật vừa chạm thành vật kế phía sau nó; hết thì quay về vật trước. */
  const behind = (h: H3dHost) => {
    const [current, next] = stack;
    if (!current || !next) return;
    const picks = picked.map((p) => (p.kind === current.kind && p.id === current.id ? next : p));
    setPicked(picks.filter((p, i) => picks.findIndex((q) => q.kind === p.kind && q.id === p.id) === i));
    setStack([...stack.slice(1), current]);
    h.commit(select(h.fig, next));
  };

  return { on, template, explore, stack, behind, picked, setPicked, armed, setArmed, sheet, setSheet, free, setFree, vertical, setVertical, reset, tap, run, changeSpec, toggleExplore };
}
export type H3d = ReturnType<typeof useH3d>;

/** Một phần của lớp công cụ: thanh trên (kèm phím tắt), thanh dưới, hoặc bảng bên trong khung hình. */
export function H3dPart({ part, h3d, host: h }: { part: 'bar' | 'dock' | 'side'; h3d: H3d; host: H3dHost }) {
    const { template, explore, stack, behind, picked, setPicked, armed, setArmed, sheet, setSheet, free, setFree, vertical, setVertical, reset, run, changeSpec, toggleExplore } = h3d;
    useEffect(() => {
      if (part !== 'bar') return;
      const key = (e: KeyboardEvent) => {
        if (e.target instanceof HTMLElement && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
        if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
          e.preventDefault();
          if (e.shiftKey) h.redo();
          else h.undo();
        } else if (e.key === 'Escape') {
          reset();
          setSheet(null);
        }
      };
      window.addEventListener('keydown', key);
      return () => window.removeEventListener('keydown', key);
    });
    const { fig, T } = h;
    const editable = template || explore;
    const solid = baseSolid(fig.doc.base, fig.given);
    const spec = fig.doc.base.k === 'spec' ? fig.doc.base.spec : (fig.given.model ?? null);
    // vật đã chọn mà không còn (hoàn tác, xoá) thì bỏ khỏi nhóm
    const live = picked.filter((t) => select(fig, t).state.selection);
    const labels = live.map((t) => select(fig, t).state.selection!.label);
    const one = live.length === 1 ? idOf(fig, live[0]!) : undefined;
    const own = one && !one.startsWith('b:') ? { renamable: live[0]!.kind === 'point' } : null;
    const face = live.length === 1 && live[0]!.kind === 'face' ? allFaces(fig).find((f) => f.id === live[0]!.id) : undefined;
    const rows = objectRows(fig.doc);
    const drop = (id: Id) => {
      const gone = remove(fig.doc, id);
      const names = rows.filter((r) => gone.removed.includes(r.id)).map((r) => r.how);
      h.commit({ state: withDoc(fig, gone.doc), notice: { kind: 'toast', text: `Đã xóa: ${names.join(', ')}. Bấm ↶ để hoàn tác.` } });
      reset();
    };
    const hide = (id: Id, hidden: boolean) => {
      h.commit({ state: withDoc(fig, setHidden(fig.doc, id, hidden)) });
      reset();
    };

    const locked = fig.lock === 'locked';
    // bài còn khóa: thanh trượt chỉ ghi tỉ lệ so với hình của đề, không ghi kích thước thật
    const relative = !template && locked && concealsAnything(fig.base.conceal);
    const initial = new Map(fig.given.model ? sliders(fig.given.model).map((s) => [s.key, s.value]) : []);
    const bars = spec
      ? sliders(spec, locked && concealsQuantity(fig.base.conceal, 'radius')).map((s) =>
          relative && s.text !== null ? { ...s, text: `×${formatDecimal(s.value / (initial.get(s.key) ?? s.value))}` } : s,
        )
      : [];
    const setValue = (key: string, value: number) => {
      if (!spec || (spec.k !== 'pyramid' && spec.k !== 'prism')) return changeSpec(h, spec, { ...spec!, [key]: value } as SolidSpec, true);
      const base = key === 'h' ? spec.base : ({ ...spec.base, [key === 'h0' ? 'h' : key]: value } as typeof spec.base);
      changeSpec(h, spec, key === 'h' ? { ...spec, h: value } : { ...spec, base }, true);
    };

    const button = (id: string, label: ReactNode, name: string, onClick: () => void, extra: { pressed?: boolean; disabled?: boolean } = {}) => (
      <button type="button" className="h3d-mini" data-testid={T('bar', id)} aria-label={name} aria-pressed={extra.pressed} disabled={extra.disabled} onClick={onClick}>
        {label}
      </button>
    );
    if (part === 'bar') return (
      <div className="h3d-bar" data-testid={T('bar')}>
        {!template && (
          <>
            {button('given', 'Hình của đề', 'Về hình của đề', () => toggleExplore(h, false), { pressed: !explore })}
            {button('explore', 'Khám phá', 'Khám phá', () => toggleExplore(h, true), { pressed: explore })}
          </>
        )}
        <span className="h3d-gap" />
        {button('undo', '↶', 'Hoàn tác', h.undo, { disabled: !h.back })}
        {button('redo', '↷', 'Làm lại', h.redo, { disabled: !h.forward })}
        {button('axes', 'Oxyz', 'Hiện hệ trục', () => h.preview(toggleAxes(fig)), { pressed: fig.axes })}
        {button('params', 'Hình', 'Bảng Hình', () => setSheet((s) => (s === 'params' ? null : 'params')), { pressed: sheet === 'params' })}
        {button('objects', <><span className="h3d-long">Vật đã vẽ</span><span className="h3d-short">Vật</span> {rows.length}</>, 'Vật đã vẽ', () => setSheet((s) => (s === 'objects' ? null : 'objects')), { pressed: sheet === 'objects' })}
        {!template && explore && (
          <div className="h3d-banner" data-testid={T('explore-banner')}>
            Em đang khám phá, hình có thể khác đề.
          </div>
        )}
      </div>
    );
    if (part === 'dock') return (
      <ToolDock
        picked={live}
        labels={labels}
        armed={armed}
        own={own}
        offerExplore={!editable && live.some((t) => t.kind === 'point' && idOf(fig, t)?.startsWith('b:'))}
        onAction={(id) => run(h, id, live)}
        onArm={(id) => {
          setArmed(id);
          setPicked([]);
          h.commit(select(fig, null));
        }}
        onUnpick={(i) => setPicked(live.filter((_, k) => k !== i))}
        onBehind={stack.length > 1 && live.some((t) => t.kind === stack[0]!.kind && t.id === stack[0]!.id) ? () => behind(h) : undefined}
        onRename={(name) => {
          const used = new Set([...allLines(fig).flatMap((l) => l.ends), ...fig.base.points.map((p) => p.name), ...fig.userPoints.map((p) => p.name)]);
          if (!one || !validName(name, used)) return false;
          h.commit({ state: withDoc(fig, rename(fig.doc, one, name)) });
          setPicked([{ kind: 'point', id: name }]);
          return true;
        }}
        onHide={() => one && hide(one, true)}
        onDelete={() => one && drop(one)}
        onExplore={() => toggleExplore(h, true)}
        onFaceView={face ? () => h.lookAt(face.poly) : undefined}
        drag={
          editable && live.some((t) => t.kind === 'point' && idOf(fig, t)?.startsWith('b:'))
            ? { free, vertical, onFree: () => setFree(!free), onVertical: () => setVertical(!vertical) }
            : null
        }
        T={T}
      />
    );
    return sheet && (
      <div className="h3d-sheet" data-testid={T('sheet', sheet)}>
        <button type="button" className="h3d-mini" aria-label="Đóng bảng" data-testid={T('sheet', 'close')} onClick={() => setSheet(null)}>
          ✕
        </button>
        {sheet === 'params' ? (
          <ParamPanel
            spec={spec}
            sliders={bars}
            quantities={quantities(solid, fig.base.conceal, fig.lock)}
            editable={editable}
            onParam={setValue}
            onCommit={() => h.commit({ state: h.fig })}
            onSpec={(next) => changeSpec(h, spec, next, false)}
            T={T}
          />
        ) : (
          <>
            <ObjectList
              rows={rows}
              onSelect={(id) => {
                const t = targetOf(fig, id);
                if (!t) return;
                setPicked([t]);
                h.commit(select(fig, t));
              }}
              onToggle={hide}
              onDelete={drop}
              T={T}
            />
            {rows.length > 0 && button('clear', 'Xóa hết', 'Xóa hết', () => (h.commit({ state: clearAll(fig) }), reset()))}
          </>
        )}
      </div>
    );
}
