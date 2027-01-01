/**
 * Lớp công cụ đợt 1 (H1-12), chỉ chạy khi cờ bật: chọn vật trước, thanh dưới theo vật đang chọn, Khám phá, hoàn tác,
 * vật đã vẽ, bảng Hình. Bộ xem giữ trạng thái hình và lịch sử; tệp này chỉ gọi lại.
 */
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { remove, setHidden, baseSolid, type Id, type Step } from './doc.ts';
import { freePoint, slideTo } from './pointBar.ts';
import { PositionBar, RatioBar } from './PointBars.tsx';
import { concealsQuantity } from './conceal.ts';
import { h3dEnabled } from './h3dFlag.ts';
import { addPointOn, allFaces, allLines, atomic, clearAll, renameObject, select, setFigureBase, withDoc, type FigureState, type Outcome, type Target } from './model.ts';
import { ObjectList } from './ObjectList.tsx';
import { kindKey, objectRows, quantities, ratioSliders, sliders, basesFor } from './panel.ts';
import { ParamPanel } from './ParamPanel.tsx';
import { GivenPanel } from './GivenPanel.tsx';
import { GIVEN_HINT } from './given.ts';
import { entriesFor, itemsOf, type Choice } from './stage2Tools.ts';
import { CutBar } from './CutControls.tsx';
import { moreEntries } from './surfaceTools.ts';
import { WHY_HINT } from './construct.ts';
import { addFact, equalEdges, footRule, measOf, solveFacts, staleSetup, type GivenState, type Picked } from './givenPanel.ts';
import { pick, POINT_RADIUS, stackAt } from './pick.ts';
import type { RenderModel } from './render.ts';
import type { SolidSpec } from './solids.ts';
import { ToolDock } from './ToolDock.tsx';
import { action, FREE_AT, pickTarget, runAction, type ActionId } from './tools.ts';
import type { Vec3 } from './geometry.ts';
import './h3d.css';

export interface H3dHost {
  fig: FigureState;
  /** Ghi một thao tác: trạng thái, lịch sử, thông báo, sự kiện. */
  commit: (o: Outcome) => void;
  /** Thay kết quả của thao tác vừa ghi, không thêm bước hoàn tác. */
  amend: (o: Outcome) => void;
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
  const ring = fig.circles.find((c) => c.step === id) ?? fig.spheres.find((c) => c.step === id);
  if (ring) return { kind: 'face', id: ring.id };
  for (const kind of ['point', 'line', 'face'] as const) for (const [name, x] of fig.ids[kind]) if (x === id) return { kind, id: name };
  return null;
};

/** `kept`: phần vẽ của loại hình khác đã lưu trên máy (exploreDraft.ts). */
export function useH3d(readOnly: boolean, template: boolean, kept?: ReadonlyMap<string, Step[]>) {
  const [on] = useState(() => !readOnly && h3dEnabled());
  const [explore, setExplore] = useState(false);
  const [picked, setPicked] = useState<Target[]>([]);
  /** Chỗ chạm đã chọn mặt đang đứng một mình: chạm lại đúng đó mới là bỏ chọn (xem `tap`). */
  const pickedAt = useRef<{ x: number; y: number } | null>(null);
  const [armed, setArmed] = useState<ActionId | null>(null);
  // các vật chồng nhau ở chỗ vừa chạm, vật đang chọn đứng đầu ("Chọn vật phía sau")
  const [stack, setStack] = useState<Target[]>([]);
  // công cụ đã chạy ngay bằng vật gần mắt: nhớ để "Chọn vật phía sau" dựng lại bằng vật kế (`stack[0]` là vật đã dùng)
  const [again, setAgain] = useState<{ id: ActionId; before: FigureState; doc: FigureState['doc']; picks: Target[] } | null>(null);
  const [sheet, setSheet] = useState<'params' | null>(() => (template && window.innerWidth > 600 ? 'params' : null));
  // kéo đỉnh: giữ tính chất (mặc định) hoặc tự do; "Lên xuống" chỉ có nghĩa khi tự do
  const [free, setFree] = useState(false);
  const [vertical, setVertical] = useState(false);
  const saved = useRef<FigureState['doc']['base'] | null>(null);
  const stash = useRef(new Map<string, Step[]>(kept));

  // "Đặt theo đề": dữ kiện gắn với đúng mô tả hình đã giải ra, nên hoàn tác, làm lại đưa danh sách về theo
  const [solved] = useState(() => new WeakMap<object, GivenState>());
  const [refused, setRefused] = useState<{ base: object; message: string } | null>(null);
  const [foot, setFoot] = useState('');
  // phép đợt 2 đang chờ chọn cách (đỉnh nào, loại nào)
  const [asked, setAsked] = useState<string | null>(null);

  const reset = () => {
    setStack([]);
    setAgain(null);
    setAsked(null);
    setPicked([]);
    setArmed(null);
  };
  /** Chạy công cụ rồi tự chọn vật vừa dựng để nối thao tác được. */
  const run = (h: H3dHost, id: ActionId, targets: Target[]) => {
    // ô tỉ số hiện ngay trên thanh công cụ, cạnh vẫn đang chọn
    if (id === 'ratio') return setAsked('ratio');
    if (id === 'point' && targets[0]) {
      h.openPointMenu(targets[0]!.id, FREE_AT);
      return reset();
    }
    const out = runAction(h.fig, id, targets);
    h.commit(out);
    const last = out.state.doc.steps.at(-1);
    const made = last && !h.fig.doc.steps.some((s) => s.id === last.id) ? targetOf(out.state, last.id) : null;
    setPicked(made ? [made] : []);
    setArmed(null);
    return out;
  };

  const tap = (h: H3dHost, rm: RenderModel, x: number, y: number) => {
    const tool = armed ? action(armed) : null;
    const opt = { points: true, lines: true, faces: armed !== 'point', surfaces: !tool, planes: armed !== 'extend' };
    let hit = pick(rm, x, y, { ...opt, seen: true });
    let t = hit?.target ?? null;
    setAgain(null);
    if (tool) {
      // công cụ đang chờ đúng loại vật: vật đang thấy không hợp thì lấy vật hợp ở ngay chỗ đó (cạnh khuất, mặt đáy)
      if (t && !tool.accepts(picked, t)) {
        const seen = t;
        const other = pick(rm, x, y, { ...opt, faces: false });
        const behind = other && tool.accepts(picked, other.target) ? other.target : stackAt(rm, x, y, seen).find((s) => tool.accepts(picked, s));
        hit = behind === other?.target ? other : hit;
        t = behind ?? null;
      }
      if (!t || !tool.accepts(picked, t)) return;
      if (armed === 'point') {
        h.openPointMenu(t.id, hit!.t ?? 0.5);
        return reset();
      }
      const got = t;
      const next = [...picked.filter((p) => p.id !== got.id || p.kind !== got.kind), got];
      // công cụ đang chờ cũng đổi được sang vật bị che (UX mục 3 luật 4), chỉ trong các vật công cụ nhận
      const under = stackAt(rm, x, y, got).filter((s, i) => i === 0 || tool.accepts(picked, s));
      setStack(under);
      if (next.length < tool.steps.length) return setPicked(next);
      const out = run(h, armed!, next);
      if (out && under.length > 1) setAgain({ id: armed!, before: h.fig, doc: out.state.doc, picks: next });
      return;
    }
    setAsked(null);
    // mặt của khối che nhau: đang chọn một mặt mà chạm chỗ khác vẫn trúng chính nó thì ý là mặt khuất phía sau (K-GEOEX70)
    const alone = picked.length === 1 && t?.kind === 'face' && picked[0]!.kind === 'face' && picked[0]!.id === t.id;
    const was = pickedAt.current;
    if (alone && was && Math.hypot(x - was.x, y - was.y) > POINT_RADIUS) t = stackAt(rm, x, y, t!)[1] ?? t;
    pickedAt.current = { x, y };
    const next = pickTarget(picked, t, (group) => {
      const items = itemsOf(h.fig, group);
      return entriesFor(h.fig, items).length > 0 || moreEntries(h.fig, items).length > 0;
    });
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
    // màn rộng có chỗ cho bảng nên mở sẵn khi vào Khám phá; điện thoại thì không che hình
    if (next && window.innerWidth > 600) setSheet('params');
    reset();
  };

  /** Đổi vật vừa chạm thành vật kế phía sau nó; hết thì quay về vật trước. */
  const behind = (h: H3dHost) => {
    // bỏ qua vật đã nằm trong nhóm: đổi trúng nó thì nhóm mất một vật
    const current = stack[0];
    const at = stack.findIndex((t, i) => i > 0 && !picked.some((p) => p.kind === t.kind && p.id === t.id));
    const next = stack[at];
    if (!current || at < 0 || !next) return;
    const picks = picked.map((p) => (p.kind === current.kind && p.id === current.id ? next : p));
    setPicked(picks.filter((p, i) => picks.findIndex((q) => q.kind === p.kind && q.id === p.id) === i));
    setStack([...stack.slice(at), ...stack.slice(0, at)]);
    h.commit(select(h.fig, next));
  };

  /** Công cụ đã chạy: dựng lại bằng vật kế phía sau, thay kết quả cũ. */
  const redoBehind = (h: H3dHost) => {
    const [used, next, ...rest] = stack;
    if (!again || !used || !next) return;
    const picks = again.picks.map((p) => (p.kind === used.kind && p.id === used.id ? next : p));
    const before = { ...again.before, lock: h.fig.lock };
    const out = runAction(before, again.id, picks);
    // lần trước không đổi hình (chỉ báo) thì lịch sử chưa có bước nào để thay
    (again.doc === before.doc ? h.commit : h.amend)(out);
    const last = out.state.doc.steps.at(-1);
    const made = last && !before.doc.steps.some((s) => s.id === last.id) ? targetOf(out.state, last.id) : null;
    setPicked(made ? [made] : []);
    setStack([next, ...rest, used]);
    setAgain({ ...again, doc: out.state.doc, picks });
  };

  /** Đổi hình theo kết quả giải (một bước hoàn tác); không có hình mới thì chỉ báo. */
  const setUp = (h: H3dHost, out: GivenState) => {
    if (!out.spec) return setRefused({ base: h.fig.doc.base, message: out.message });
    const next = setFigureBase(h.fig, { k: 'spec', spec: out.spec });
    solved.set(next.state.doc.base, out);
    setRefused(null);
    h.commit(next);
  };

  /** Chạy một phép đợt 2 rồi chọn vật vừa dựng (không chọn đoạn nối phụ). */
  const build = (h: H3dHost, runIt: Choice['run']) => {
    const out = atomic(runIt)(h.fig); // chốt chung cho mọi nút, kể cả nút khai ở nơi khác
    h.commit(out);
    const added = out.state.doc.steps.slice(h.fig.doc.steps.length);
    const made = added.find((x) => x.def.t !== 'seg') ?? added[0];
    // ra đúng điểm đã có thì chọn điểm đó
    const t: Target | null = out.existing !== undefined ? { kind: 'point', id: out.existing } : made ? targetOf(out.state, made.id) : null;
    setAsked(null);
    setStack([]);
    setPicked(t ? [t] : []);
  };

  return { stash, asked, setAsked, build, solved, refused, setRefused, foot, setFoot, setUp, on, template, explore, stack, behind, again, redoBehind, picked, setPicked, armed, setArmed, sheet, setSheet, free, setFree, vertical, setVertical, reset, tap, run, changeSpec, toggleExplore };
}
export type H3d = ReturnType<typeof useH3d>;

/** Một phần của lớp công cụ: thanh trên (kèm phím tắt), thanh dưới, hoặc bảng bên trong khung hình. */
export function H3dPart({ part, h3d, host: h, note }: { part: 'bar' | 'dock' | 'side'; h3d: H3d; host: H3dHost; note?: ReactNode }) {
    const { asked, setAsked, build, solved, refused, setRefused, foot, setFoot, setUp, template, explore, stack, behind, again, redoBehind, picked, setPicked, armed, setArmed, sheet, setSheet, free, setFree, vertical, setVertical, reset, run, changeSpec, toggleExplore } = h3d;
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
    // bài khóa lại (hoặc hoàn tác về hình đã đặt khi còn mở): về hình của đề, không ghi vào lịch sử
    const stale = part === 'bar' && staleSetup(fig.lock === 'locked', fig.doc.base, solved);
    useEffect(() => {
      if (stale) h.preview(setFigureBase(h.fig, { k: 'given' }).state);
    }, [stale]); // eslint-disable-line react-hooks/exhaustive-deps
    const editable = template || explore;
    const solid = baseSolid(fig.doc.base, fig.given);
    const spec = fig.doc.base.k === 'spec' ? fig.doc.base.spec : (fig.given.model ?? null);
    // vật đã chọn mà không còn (hoàn tác, xoá) thì bỏ khỏi nhóm
    const labelFor = (t: Target) => select(fig, t).state.selection?.label ?? fig.circles.find((c) => c.id === t.id)?.label;
    const live = picked.filter((t) => labelFor(t));
    const labels = live.map((t) => labelFor(t)!);
    const items = itemsOf(fig, live);
    const one = live.length === 1 ? items[0]?.id : undefined;
    const step = fig.doc.steps.find((x) => x.id === one);
    const own = step ? { renamable: !['measure', 'seg', 'by3', 'extend'].includes(step.def.t) } : null;
    const entries = items.length === live.length ? [...entriesFor(fig, items), ...moreEntries(fig, items)] : [];
    const pending = entries.find((e) => e.id === asked);
    const face = live.length === 1 && live[0]!.kind === 'face' ? allFaces(fig).find((f) => f.id === live[0]!.id) : undefined;
    // vật đang mất nghĩa (kéo tới chỗ suy biến) vẫn ở trong danh sách, mờ, kèm lí do
    const rows = objectRows(fig.doc).map((r) => {
      const gone = fig.broken.find((b) => b.id === r.id);
      return gone ? { ...r, hidden: true, how: `${r.how}. ${WHY_HINT[gone.why as keyof typeof WHY_HINT] ?? 'Đang không dựng được.'}` } : r;
    });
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
    const dividing = asked === 'ratio' && live.length === 1 ? allLines(fig).find((l) => l.id === live[0]!.id) : undefined;
    const sliding = live.length === 1 && live[0]!.kind === 'point' ? freePoint(fig, live[0]!.id) : null;
    // bài còn khóa: thanh trượt chỉ mang tỉ lệ so với hình của đề, cả trong thuộc tính DOM
    const hideRadius = locked && concealsQuantity(fig.base.conceal, 'radius');
    const scaled = spec && !template && locked ? ratioSliders(spec, fig.given.model, hideRadius) : null;
    const bars = scaled ?? (spec ? sliders(spec, hideRadius) : []);

    const at = locked ? undefined : solved.get(fig.doc.base);
    const facts = at?.facts ?? [];
    const chosen = live.flatMap((t): Picked[] => {
      if (t.kind === 'point') return [{ kind: 'point', id: t.id }];
      if (t.kind === 'line') return allLines(fig).filter((l) => l.id === t.id).map((l) => ({ kind: 'line', ends: l.ends }));
      return allFaces(fig).filter((f) => f.id === t.id && f.names.length >= 3).map((f) => ({ kind: 'face', names: f.names }));
    });
    const on = chosen.length === live.length ? measOf(chosen) : null;
    const baseNames = solid.faces[0] ?? [];
    const feet: Array<[string, string]> =
      spec?.k === 'pyramid'
        ? [
            ['', 'Như đang hiện'],
            ['center', 'Tâm đáy'],
            ...baseNames.map((v): [string, string] => [`v:${v}`, `Đỉnh ${v}`]),
            ...baseNames.map((v, i): [string, string] => {
              const w = baseNames[(i + 1) % baseNames.length]!;
              return [`m:${v} ${w}`, `Trung điểm ${v}${w}`];
            }),
            ...(['centroid', 'ortho'] as const).map((at): [string, string] => [
              `${at}:${baseNames.slice(0, 3).join(' ')}`,
              `${at === 'centroid' ? 'Trọng tâm' : 'Trực tâm'} ${baseNames.slice(0, 3).join('')}`,
            ]),
            ['free', 'Chưa biết'],
          ]
        : [];
    const options = (value: string) => ({ foot: footRule(value), lock: { locked, given: fig.given } });
    // còn khóa thì không có bảng này, kể cả trong Khám phá
    const setup = !locked && editable && spec && (
      <GivenPanel
        target={on?.label ?? null}
        facts={facts.map((f) => f.label)}
        message={refused?.base === fig.doc.base ? refused.message : (at?.message ?? '')}
        tone={refused?.base === fig.doc.base ? 'error' : at && at.message !== GIVEN_HINT.missing ? 'ok' : undefined}
        feet={feet}
        foot={foot}
        onFoot={(value) => {
          setFoot(value);
          if (value) setUp(h, solveFacts(spec, facts, options(value)));
        }}
        onAdd={(text) => {
          if (!on) return false;
          const out = addFact(spec, facts, on, text, options(foot));
          if (out.facts.length === facts.length) {
            setRefused({ base: fig.doc.base, message: out.message });
            return false;
          }
          setUp(h, out);
          reset();
          return true;
        }}
        onRemove={(i) => setUp(h, solveFacts(spec, facts.filter((_, k) => k !== i), options(foot)))}
        onEqual={spec.k === 'pyramid' || spec.k === 'prism' ? () => setUp(h, equalEdges(spec, facts, options(foot))) : undefined}
        onOther={
          at?.others.length
            ? () => {
                const [next, ...rest] = at.others;
                setUp(h, { ...at, spec: next, others: [...rest, spec] });
              }
            : undefined
        }
        T={T}
      />
    );
    const setValue = (key: string, shown: number) => {
      const value = shown * (scaled?.find((x) => x.key === key)?.ref ?? 1);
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
        {button('params', 'Hình', 'Bảng Hình', () => setSheet((s) => (s === 'params' ? null : 'params')), { pressed: sheet === 'params' })}
      </div>
    );
    if (part === 'dock') return (
      <ToolDock
        note={note}
        picked={live}
        labels={labels}
        armed={armed}
        own={own}
        head={
          dividing ? (
            <RatioBar
              key={dividing.id}
              ends={dividing.ends}
              onAdd={(m, n, from) => {
                const out = addPointOn({ ...fig, pending: [] }, dividing.id, { kind: 'ratio', m, n, from });
                if (out.notice?.kind === 'inline') return out.notice.text;
                build(h, () => out);
                return null;
              }}
              T={T}
            />
          ) : sliding ? (
            <PositionBar at={sliding} locked={locked} onMove={(u) => h.preview(slideTo(fig, sliding.step, u))} onDone={() => h.commit({ state: h.fig })} T={T} />
          ) : step?.def.t === 'cut' ? (
            <CutBar fig={fig} id={step.id} preview={h.preview} done={() => h.commit({ state: h.fig })} T={T} />
          ) : undefined
        }
        offerExplore={!editable && live.some((t) => t.kind === 'point' && idOf(fig, t)?.startsWith('b:'))}
        onAction={(id) => run(h, id, live)}
        extra={[
          ...entries.map((e) => ({ id: e.id, label: e.label, onClick: () => (e.run ? build(h, e.run) : setAsked(e.id)) })),
          // một điểm (vừa dựng như H, A′, E, M, hoặc điểm sẵn có) luôn có đường đi tiếp: nối, đo tới vật chạm kế
          ...(items.length === 1 && items[0]!.t === 'point'
            ? [
                { id: 'join', label: 'Nối', onClick: () => setArmed('segment') },
                { id: 'distance', label: 'Đo khoảng cách', onClick: () => setArmed('length') },
              ]
            : []),
        ]}
        asking={pending?.choices && { text: pending.ask!, choices: pending.choices.map((c) => ({ label: c.label, onClick: () => build(h, c.run) })), onCancel: () => setAsked(null) }}
        onArm={(id) => {
          setArmed(id);
          setPicked([]);
          h.commit(select(fig, null));
        }}
        onUnpick={(i) => setPicked(live.filter((_, k) => k !== i))}
        onBehind={
          again && again.doc === fig.doc
            ? () => redoBehind(h)
            : stack.length > 1 && live.some((t) => t.kind === stack[0]!.kind && t.id === stack[0]!.id)
              ? () => behind(h)
              : undefined
        }
        onRename={(name) => {
          // ô nhập viết hoa sẵn; tên đường ghi chữ thường
          const next = one ? (renameObject(fig, one, name) ?? renameObject(fig, one, name.toLowerCase())) : null;
          if (!next) return false;
          h.commit({ state: next });
          const t = targetOf(next, one!);
          setPicked(t ? [t] : []);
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
        <ParamPanel
          bases={template && spec ? basesFor(fig.given.model, spec) : undefined}
          spec={spec}
          sliders={bars}
          // dữ kiện đề cho chỉ đúng với hình của đề; hình đã đổi mà còn khóa thì không ghi số nào
          quantities={quantities(solid, fig.base.conceal, fig.lock, fig.doc.base.k === 'given' ? fig.given.chips : [])}
          locked={locked}
          editable={editable}
          onExplore={template ? undefined : () => toggleExplore(h, true)}
          given={template ? undefined : { active: fig.doc.base.k === 'given', spec: fig.given.model ?? null, onPick: () => h.commit(setFigureBase(fig, { k: 'given' })) }}
          setup={setup || undefined}
          objectCount={rows.length}
          objects={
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
          }
          onParam={setValue}
          onCommit={() => h.commit({ state: h.fig })}
          onSpec={(next) => changeSpec(h, spec, next, false)}
          onClose={() => setSheet(null)}
          T={T}
        />
      </div>
    );
}
