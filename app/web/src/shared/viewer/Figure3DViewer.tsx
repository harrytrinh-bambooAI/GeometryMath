import { useCallback, useEffect, useImperativeHandle, useMemo, useRef, useState } from 'react';
import type { ReactNode, PointerEvent as RPointerEvent, Ref } from 'react';
import { tid, uniqueIds } from '../testid.ts';
import { h3dEnabled } from './h3dFlag.ts';
import { homeView } from './homeView.ts';
import { DEFAULT_VIEW, VIEW_PRESETS, faceView, needsRefit, panBy, rotateBy, twoFinger, zoomAround, type ViewState } from './camera.ts';
import { ViewControls } from './ViewControls.tsx';
import { add, dot, norm, scale, sub, unit, type Vec3 } from './geometry.ts';
import { VIEWER_MSG, VIEWER_TEXT } from './messages.ts';
import type { Doc } from './doc.ts';
import { amend, commit as record, redo, startHistory, undo, type History } from './history.ts';
import {
  addPointOn,
  allFaces,
  allLines,
  applyTap,
  clearAll,
  initialState,
  sameSolid,
  setLock,
  toggleAxes,
  withDoc,
  type FigureState,
  type Measure,
  type Notice,
  type Outcome,
} from './model.ts';
import { pick, POINT_RADIUS } from './pick.ts';
import { CurveTraces, path, SurfaceBodies, SurfaceEdges } from './SurfaceLayer.tsx';
import { buildRender, type P2, type RenderModel } from './render.ts';
import { overlayShapes, overlaySnapshot, SolutionOverlay, type ViewerOverlay } from './overlay.tsx';
import { TOOL_EVENT_CODE, type LockState, type ToolId, type ViewerSolid } from './types.ts';
import './viewer.css';
import { labelOffsets } from './labels.ts';
import { rightMarks } from './marks.ts';
import { CutHandle } from './CutControls.tsx';
import { keepOffVertex } from './pointBar.ts';
import { cancelDrag, dragTo, endDrag, handles, startDrag, type Drag, type DragOptions } from './drag.ts';
import { Icon } from '../../shared/ui/Icon.tsx';
import { H3dPart, useH3d, type H3dHost } from './useH3d.tsx';
import { createPortal } from 'react-dom';
import { fitFigure, keepInside } from './fitFigure.ts';
import { loadExplore, saveExplore } from './exploreDraft.ts';
import { loadDraft, restoreFigure, saveDraft } from './figureDraft.ts';
import { kindKey } from './panel.ts';

/**
 * BỘ XEM 3D DÙNG CHUNG (E3; E4 dùng lại cho lời giải đồng bộ hình). API: xem README.md cùng thư mục.
 * Một ngón/chuột kéo để xoay, chụm hai ngón/lăn chuột để thu phóng (BR-GEO-141); hai ngón cùng dời hoặc chuột phải /
 * Shift + kéo để dời khung; chạm theo công cụ đang bật.
 * Bố cục điện thoại (≤ 600px): sáu nút chính + "Thêm" (BR-GEO-161) chỉ đổi bằng CSS để không mất trạng thái khi xoay máy.
 */
export interface ToolEvent {
  tool: ToolId;
  /** Mã công cụ cho event_log.arg (D-GEO-058). */
  code: number;
}
export interface ViewerHighlight {
  points?: string[];
  edges?: string[];
  faces?: string[];
  /** E4: góc được tô, tên ba đỉnh với đỉnh góc ở giữa ("SDA"). */
  angles?: string[];
}
export interface Figure3DViewerProps {
  solid: ViewerSolid;
  /** Trạng thái lời giải: 'locked' thì công cụ đo ẩn đại lượng đề hỏi (BR-GEO-156). Mặc định 'locked'. */
  lock?: LockState;
  /** Gọi mỗi khi có một thao tác trên hình (không gọi khi xoay, thu phóng, đặt lại; BR-GEO-144). */
  onToolEvent?: (e: ToolEvent) => void;
  /** Chỉ xem: xoay, thu phóng, góc nhìn; không có thanh công cụ (ví dụ trang chi tiết đề của giáo viên). */
  readOnly?: boolean;
  /** Thông điệp cố định trên khung hình (ví dụ cảnh báo MSG-GEO-16 của hình do AI dựng). */
  banner?: ReactNode;
  /** Tô màu đối tượng theo tên (E4: bước lời giải). */
  highlight?: ViewerHighlight;
  /** E4: phần vẽ thêm của lời giải (đường phụ, ký hiệu góc vuông, cung góc kèm số đo); xem overlay.tsx. */
  overlays?: ViewerOverlay[];
  /** Tiền tố data-testid (mặc định 'viewer'). */
  testId?: string;
  className?: string;
  /**
   * Cho kéo đỉnh: 'keep' đổi kích thước mà giữ tính chất của hình, 'free' kéo tự do. Mặc định tắt (bài còn khóa chỉ
   * kéo được điểm tự đặt); màn hình mẫu bật.
   */
  dragVertices?: DragOptions['vertices'];
  /** Bài của học sinh: phần vẽ thêm lưu trên máy theo người và bài, tải lại trang vẫn còn (figureDraft.ts). */
  draft?: { userId: string; lessonId: string };
  /** Khám phá hình mẫu: hình đang dựng lưu trên máy theo người và loại hình (exploreDraft.ts). */
  keep?: { userId: string; code: string };
  /** Cho thanh công cụ bên ngoài gọi hoàn tác, làm lại. */
  historyRef?: Ref<ViewerHistory>;
  /** Công cụ đợt 1: ô của màn để đặt bảng "Hình" (từ 601px); không có thì bảng là cột hoặc khối của bộ xem. */
  sheetHost?: HTMLElement | null;
}
export interface ViewerHistory {
  undo: () => void;
  redo: () => void;
}

const MAIN_PHONE: ReadonlySet<string> = new Set(['select', 'point', 'line', 'plane', 'angle', 'reset']);
const TOOLS: Array<{ id: ToolId; label: string; icon: string }> = [
  { id: 'select', label: 'Chọn', icon: 'M5 3l13 6-6 2-2 6z' },
  { id: 'point', label: 'Điểm', icon: 'M12 9a3 3 0 1 0 0 6 3 3 0 1 0 0-6z' },
  { id: 'line', label: 'Đường', icon: 'M5 19L19 5M5 19a1.5 1.5 0 1 0 0 .1M19 5a1.5 1.5 0 1 0 0 .1' },
  { id: 'plane', label: 'Mặt phẳng', icon: 'M7 7h13l-3 10H4z' },
  { id: 'extend', label: 'Mở rộng', icon: 'M3 12h18M7 8l-4 4 4 4M17 8l4 4-4 4' },
  { id: 'length', label: 'Đo dài', icon: 'M4 16L16 4l4 4L8 20zM8 12l2 2M11 9l2 2' },
  { id: 'angle', label: 'Đo góc', icon: 'M4 20h16M4 20L15 5M10 20a6 6 0 0 0-2-4.5' },
];

type PointMenu = { lineId: string; t: number; label: string; ends: [string, string] };

export function Figure3DViewer({
  solid,
  lock = 'locked',
  onToolEvent,
  readOnly = false,
  banner,
  highlight,
  overlays,
  testId = 'viewer',
  className,
  dragVertices,
  historyRef,
  sheetHost,
  draft,
  keep,
}: Figure3DViewerProps) {
  const T = useCallback((...parts: Array<string | number>) => tid(testId, ...parts), [testId]);
  const [explored] = useState(() => (keep ? loadExplore(keep.userId, keep.code, solid) : null));
  const load = (): FigureState => {
    const fresh = initialState(solid, lock);
    const saved = explored?.doc ?? (draft && loadDraft(draft.userId, draft.lessonId, solid));
    try {
      return saved ? restoreFigure(fresh, saved) : fresh;
    } catch {
      return fresh; // nháp đúng dạng mà không dựng được: mở hình mới, không trắng màn
    }
  };
  const [fig, setFig] = useState<FigureState>(load);
  const [solidRef, setSolidRef] = useState(solid);
  // lịch sử tài liệu dựng: chưa có nút hoàn tác (thẻ sau), móc kiểm thử đọc số bước
  const [past, setPast] = useState<History<Doc>>(() => startHistory(fig.doc));
  if (solidRef !== solid) {
    // đổi đề: dựng lại mô hình (React cho phép đặt state khi render để đồng bộ theo prop)
    setSolidRef(solid);
    if (!sameSolid(solidRef, solid)) {
      const next = load();
      setFig(next);
      setPast(startHistory(next.doc));
    }
  }
  const userId = draft?.userId;
  const lessonId = draft?.lessonId;
  useEffect(() => {
    if (!userId || !lessonId) return;
    const { base } = past.present;
    // đang khám phá khối LOẠI khác: phần vẽ đó thuộc khối kia, giữ nháp của hình đề
    if (base.k === 'spec' && !(solid.model && kindKey(base.spec) === kindKey(solid.model))) return;
    saveDraft(userId, lessonId, solid, past.present);
  }, [past.present, solid, userId, lessonId]);
  // công cụ đợt 1: hình bị chồng đỉnh, cạnh ở góc quen thì mở bằng góc gần nhất không chồng (homeView.ts)
  const [view, setView] = useState<ViewState>(() => (!readOnly && h3dEnabled() ? homeView(fig) : DEFAULT_VIEW));
  const [tool, setTool] = useState<ToolId>('free');
  const [size, setSize] = useState<{ w: number; h: number }>({ w: 0, h: 0 });
  const [toast, setToast] = useState<Notice | null>(null);
  const [menu, setMenu] = useState<PointMenu | null>(null);
  const [more, setMore] = useState(false);
  const [opCount, setOpCount] = useState(0);
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);
  const toastTimer = useRef<number | undefined>(undefined);

  const figL = useMemo(() => setLock(fig, lock), [fig, lock]);
  // công cụ đợt 1 (H1-12) sau cờ; màn hình mẫu (cho kéo đỉnh) được đổi hình thẳng, bài giao phải vào Khám phá
  const h3d = useH3d(readOnly, !!dragVertices, explored?.kept);
  const keepUser = keep?.userId;
  const keepCode = keep?.code;
  useEffect(() => {
    if (keepUser && keepCode) saveExplore(keepUser, keepCode, solid, past.present, h3d.stash.current);
  }, [past.present, solid, keepUser, keepCode, h3d.stash]);
  const allowed = dragVertices ?? (h3d.explore ? 'keep' : undefined);
  const vertices = allowed && h3d.free ? 'free' : allowed;
  const dragOptions = useMemo((): DragOptions => ({ vertices, vertical: h3d.vertical }), [vertices, h3d.vertical]);
  // ---------------------------------------------------------------- kéo (drag.ts): chỉ ở công cụ Chọn và Xoay tự do
  const drag = useRef<Drag | null>(null);
  // kéo trên hình thuộc công cụ đợt 1: cờ tắt thì một ngón chỉ xoay như trước
  const canDrag = h3d.on && !h3d.armed && (tool === 'free' || tool === 'select');
  const grips = useMemo(() => (canDrag ? handles(figL, dragOptions) : []), [figL, canDrag, dragOptions]);
  const rm = useMemo<RenderModel | null>(
    () => (size.w > 0 && size.h > 0 ? buildRender(figL, view, size.w, size.h, !h3d.on) : null),
    [figL, view, size, h3d.on],
  );

  // ---------------------------------------------------------------- kích thước khung
  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => {
      const r = el.getBoundingClientRect();
      const h = r.height - (parseFloat(getComputedStyle(el).paddingBottom) || 0); // chỗ chừa cho hàng thẻ số đo nằm dưới hình
      setSize((s) => (Math.abs(s.w - r.width) < 0.5 && Math.abs(s.h - h) < 0.5 ? s : { w: r.width, h }));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // ---------------------------------------------------------------- móc kiểm thử (PO-52)
  const shapes = useMemo(() => (rm ? overlayShapes(rm, highlight?.angles, overlays) : []), [rm, highlight, overlays]);
  const hookData = useRef<{
    fig: FigureState;
    rm: RenderModel | null;
    view: ViewState;
    tool: ToolId;
    opCount: number;
    menu: PointMenu | null;
    shapes: ReturnType<typeof overlayShapes>;
    highlight?: ViewerHighlight;
    past: History<Doc>;
    grips: string[];
  }>(null);
  useEffect(() => {
    hookData.current = { fig: figL, rm, view, tool, opCount, menu, shapes, highlight, past, grips };
  });
  useEffect(() => {
    // Điều kiện viết trực tiếp (không qua hàm) + import động: bản production thay hằng false, Vite bỏ cả nhánh và
    // không sinh tệp sceneHook (kiểm: scripts/check-dist.mjs quét tên móc trong dist).
    if (!(import.meta.env.DEV || import.meta.env.VITE_GEO_TEST_HOOKS === '1')) return;
    let off: (() => void) | undefined;
    let gone = false;
    void import('./sceneHook.ts').then(({ installSceneHook, snapshot }) => {
      if (gone) return;
      off = installSceneHook(() => {
        const d = hookData.current;
        if (!d?.rm || !svgRef.current) return undefined;
        const r = svgRef.current.getBoundingClientRect();
        return snapshot(d.fig, d.rm, d.view, d.tool, { left: r.left, top: r.top }, {
          ready: true,
          opCount: d.opCount,
          history: { back: d.past.past.length, forward: d.past.future.length },
          handles: d.grips,
          pointMenu: d.menu ? { line: d.menu.lineId, t: d.menu.t } : null,
          solution: overlaySnapshot(d.rm, d.shapes, d.highlight, { left: r.left, top: r.top }),
        });
      });
    });
    return () => {
      gone = true;
      off?.();
    };
  }, []);

  // ---------------------------------------------------------------- thông báo
  const notify = useCallback((n: Notice | undefined) => {
    if (!n) return;
    setToast(n);
    window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 5000);
  }, []);
  useEffect(() => () => window.clearTimeout(toastTimer.current), []);

  const commit = useCallback(
    (made: Outcome, replace = false) => {
      const o = { ...made, ...keepOffVertex(made.state) };
      setFig(o.state);
      setPast((h) => (replace ? amend(h, o.state.doc) : record(h, o.state.doc)));
      notify(o.notice);
      if (o.op && !replace) {
        setOpCount((c) => c + 1);
        const code = TOOL_EVENT_CODE[o.op];
        if (code && onToolEvent) onToolEvent({ tool: o.op, code });
      }
    },
    [notify, onToolEvent],
  );

  const step = (move: typeof undo) => {
    const next = move(past);
    if (next === past) return;
    setPast(next);
    setFig((s) => withDoc(s, next.present));
    setMenu(null);
  };
  useImperativeHandle(historyRef, () => ({ undo: () => step(undo), redo: () => step(redo) }));

  /** Những gì lớp công cụ đợt 1 cần ở bộ xem. */
  const host = (): H3dHost => ({
    fig: figL,
    commit,
    amend: (o) => commit(o, true),
    preview: setFig,
    undo: () => step(undo),
    redo: () => step(redo),
    back: past.past.length,
    forward: past.future.length,
    notify: (text) => notify({ kind: 'toast', text }),
    openPointMenu: (lineId, t) => {
      const line = allLines(figL).find((l) => l.id === lineId && l.kind !== 'extended');
      if (line) setMenu({ lineId, t, label: line.label, ends: line.ends });
    },
    lookAt: (poly) => setView((v) => faceView(v, [...poly], fig.base.center)),
    T,
  });

  // ---------------------------------------------------------------- chạm theo công cụ
  const onTap = (
    (x: number, y: number) => {
      if (!rm || readOnly) return;
      if (h3d.on) return h3d.tap(host(), rm, x, y);
      const cur = setLock(fig, lock);
      if (tool === 'free') return;
      if (tool === 'point') {
        const hit = pick(rm, x, y, { points: false, lines: true, faces: false });
        const line = hit && allLines(cur).find((l) => l.id === hit.target.id && l.kind !== 'extended');
        if (!hit || !line) {
          setMenu(null);
          notify({ kind: 'toast', text: VIEWER_TEXT.pickLine });
          return;
        }
        setMenu({ lineId: line.id, t: hit.t ?? 0.5, label: line.label, ends: line.ends });
        return;
      }
      const opts =
        tool === 'extend'
          ? { points: false, lines: true, faces: true, planes: false }
          : tool === 'plane' || tool === 'angle'
            ? { points: true, lines: false, faces: false }
            : tool === 'line'
              ? { points: true, lines: true, faces: false }
              : { points: true, lines: true, faces: true };
      const hit = pick(rm, x, y, opts);
      commit(applyTap(cur, tool, hit?.target ?? null));
    }
  );

  // ---------------------------------------------------------------- cử chỉ: kéo xoay, chụm thu phóng, chạm
  const ptrs = useRef(new Map<number, { x: number; y: number }>());
  const gesture = useRef<{ sx: number; sy: number; moved: boolean; multi: boolean; pan: boolean; lastDist: number; lastMid: P2 } | null>(null);
  const [viewsOpen, setViewsOpen] = useState(false);
  const local = (e: { clientX: number; clientY: number }) => {
    const r = svgRef.current!.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };
  /** Đặt tay đúng vòng tròn (trong bán kính chạm) thì nắm điểm đó; chỗ khác vẫn là xoay. */
  const grab = (model: RenderModel, p: { x: number; y: number }): Drag | null => {
    const near = model.points
      .filter((q) => grips.includes(q.name))
      .map((q) => ({ name: q.name, d: Math.hypot(q.x - p.x, q.y - p.y) }))
      .filter((q) => q.d <= POINT_RADIUS)
      .sort((a, b) => a.d - b.d)[0];
    return near ? startDrag(figL, near.name, p.x, p.y, { view, width: size.w, height: size.h }, dragOptions) : null;
  };
  const dropDrag = () => {
    const d = drag.current;
    drag.current = null;
    if (!d || d.state === d.from) return;
    setFig(cancelDrag(d));
    setView(d.ctx.view);
  };
  /** Chỗ các nút nổi trên khung hình, để hình và nhãn tránh ra khi căn. */
  const buttonRects = () => {
    const stage = wrapRef.current?.getBoundingClientRect();
    if (!stage) return [];
    return [...wrapRef.current!.querySelectorAll('.gv-ctl > button, .gv-ctl > div > button')]
      .map((b) => b.getBoundingClientRect())
      .filter((r) => r.width > 0)
      .map((r) => ({ x: r.left - stage.left, y: r.top - stage.top, w: r.width, h: r.height }));
  };
  /** Vừa thả tay sau một lần kéo: tới lần chạm kế, hình hay khung đổi cỡ thì không để đỉnh nào ra ngoài. */
  const justDragged = useRef(false);
  // đếm lần thả: lúc thả, hình thường đã là đúng đối tượng đang vẽ nên không đổi gì để effect tự chạy
  const [drops, setDrops] = useState(0);
  /** Một lần kéo: một bước lịch sử, một sự kiện thao tác. */
  const finishDrag = (d: Drag) => {
    const out = endDrag(d);
    const after = { ...d.ctx.view, panX: d.ctx.view.panX + out.pan.x, panY: d.ctx.view.panY + out.pan.y };
    setView(after);
    justDragged.current = !!out.op;
    setDrops((n) => n + 1);
    commit(out);
  };
  const onPointerDown = (e: RPointerEvent<SVGSVGElement>) => {
    setViewsOpen(false);
    justDragged.current = false;
    const p = local(e);
    ptrs.current.set(e.pointerId, p);
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      /* sự kiện giả lập không có con trỏ thật */
    }
    if (ptrs.current.size === 1) {
      drag.current = canDrag && rm && e.button === 0 && !e.shiftKey ? grab(rm, p) : null;
      gesture.current = { sx: p.x, sy: p.y, moved: false, multi: false, pan: e.button === 2 || e.shiftKey, lastDist: 0, lastMid: p };
    } else if (gesture.current) {
      dropDrag(); // ngón thứ hai: trả vật về chỗ cũ, chuyển sang thu phóng
      gesture.current.multi = true;
      const [a, b] = [...ptrs.current.values()] as [{ x: number; y: number }, { x: number; y: number }];
      gesture.current.lastDist = Math.hypot(a.x - b.x, a.y - b.y);
      gesture.current.lastMid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
    }
  };
  const onPointerMove = (e: RPointerEvent<SVGSVGElement>) => {
    const prev = ptrs.current.get(e.pointerId);
    const g = gesture.current;
    if (!prev || !g) return;
    const p = local(e);
    ptrs.current.set(e.pointerId, p);
    if (ptrs.current.size >= 2) {
      const [a, b] = [...ptrs.current.values()] as [{ x: number; y: number }, { x: number; y: number }];
      const d = Math.hypot(a.x - b.x, a.y - b.y);
      const from = g.lastMid;
      const to = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
      const f = g.lastDist > 0 && d > 0 ? d / g.lastDist : 1;
      setView((v) => twoFinger(v, from, to, f, size.w, size.h));
      g.lastDist = d;
      g.lastMid = to;
      g.moved = true;
      return;
    }
    if (g.multi) return;
    if (!g.moved && Math.hypot(p.x - g.sx, p.y - g.sy) < 6) return;
    g.moved = true;
    const d = drag.current;
    if (d) {
      const next = dragTo(d, p.x, p.y);
      if (next.blocked && !d.blocked) notify({ kind: 'toast', text: VIEWER_TEXT.hardDirection });
      drag.current = next;
      setFig(next.state);
      setView({ ...next.ctx.view, panX: next.ctx.view.panX + next.pan.x, panY: next.ctx.view.panY + next.pan.y });
      return;
    }
    const dx = p.x - prev.x;
    const dy = p.y - prev.y;
    setView((v) => (g.pan ? panBy(v, dx, dy, size.w, size.h) : rotateBy(v, dx, dy)));
  };
  const onPointerUp = (e: RPointerEvent<SVGSVGElement>) => {
    const g = gesture.current;
    const had = ptrs.current.delete(e.pointerId);
    if (ptrs.current.size > 0) return;
    gesture.current = null;
    if (e.type === 'pointercancel') dropDrag();
    else if (drag.current && g?.moved) finishDrag(drag.current);
    drag.current = null;
    if (!had || !g || g.moved || g.multi || e.button === 2 || e.type === 'pointercancel') return;
    const p = local(e);
    onTap(p.x, p.y);
  };

  useEffect(() => {
    const el = svgRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault(); // trang không cuộn, không phóng (US-GEO-301-SC3)
      const r = el.getBoundingClientRect();
      const f = Math.exp(-e.deltaY * 0.0015);
      setView((v) => zoomAround(v, f, e.clientX - r.left, e.clientY - r.top, r.width, r.height));
    };
    const stop = (e: Event) => e.preventDefault(); // Safari: chụm ngón trên hình không phóng cả trang
    el.addEventListener('wheel', onWheel, { passive: false });
    el.addEventListener('gesturestart', stop);
    el.addEventListener('gesturechange', stop);
    el.addEventListener('touchmove', stop, { passive: false });
    return () => {
      el.removeEventListener('wheel', onWheel);
      el.removeEventListener('gesturestart', stop);
      el.removeEventListener('gesturechange', stop);
      el.removeEventListener('touchmove', stop);
    };
  }, [rm === null]); // eslint-disable-line react-hooks/exhaustive-deps

  // ---------------------------------------------------------------- lệnh thanh công cụ
  const chooseTool = (t: ToolId) => {
    setTool((cur) => (cur === t ? 'free' : t));
    setFig((s) => ({ ...s, pending: [] }));
    setMenu(null);
  };
  /** Căn hình vào khung, chừa nhãn đỉnh khỏi mép và nút (công cụ đợt 1). Góc xoay giữ nguyên. */
  const fit = useCallback(() => {
    if (!wrapRef.current || !size.w) return;
    setView((v) => fitFigure(figL, v, size.w, size.h, buttonRects()));
  }, [figL, size]);
  // gọi lúc mở, đổi khối hoặc thanh trượt, khung đổi cỡ nhiều; đang kéo đỉnh thì không, học sinh tự xoay, phóng cũng không
  const shape = figL.doc.base.k === 'spec' ? JSON.stringify(figL.doc.base.spec) : figL.doc.base.k;
  const fitted = useRef<{ shape: string; w: number; h: number; foot: number } | null>(null);
  useEffect(() => {
    const last = fitted.current;
    if (!h3d.on || drag.current || !size.w) return;
    const next = { shape, ...size, foot: wrapRef.current?.closest('.gv-viewer')?.querySelector<HTMLElement>('.h3d-foot')?.offsetHeight ?? 0 };
    if (last?.shape === shape && !needsRefit(last, next)) return;
    fitted.current = next;
    fit();
  }, [h3d.on, shape, size]); // eslint-disable-line react-hooks/exhaustive-deps

  // khung thấp đi ngay trong lúc kéo (thêm nhãn "Khác đề", thanh công cụ cao lên) nên phải xét lại sau khi thả, theo cỡ mới
  useEffect(() => {
    if (!justDragged.current || drag.current || !size.w) return;
    setView((v) => keepInside(figL, v, size.w, size.h, buttonRects()));
  }, [drops, size]); // eslint-disable-line react-hooks/exhaustive-deps

  // vật MỚI (đường tròn, mặt cầu, điểm) tràn khung: khung nhìn tự thu vừa, chạy mượt, không xoay hình
  const rounds = [...figL.circles, ...figL.spheres].map((c) => c.id);
  const names = [...rounds, ...figL.userPoints.map((p) => p.name)];
  const seen = useRef<string[]>([]);
  useEffect(() => {
    const fresh = new Set(names.filter((n) => !seen.current.includes(n)));
    seen.current = names;
    if (!h3d.on || !fresh.size || !rm || !wrapRef.current || drag.current) return;
    const spill = (x: number, y: number) => x < 4 || y < 4 || x > size.w - 4 || y > size.h - 4;
    const over =
      rm.points.some((p) => fresh.has(p.name) && spill(p.x, p.y)) ||
      rm.circles.some((c) => fresh.has(c.id) && c.pts.some((p) => spill(p.x, p.y))) ||
      rm.surfaces.some((s) => fresh.has(s.id) && s.ball && (spill(s.ball.x - s.ball.r, s.ball.y - s.ball.r) || spill(s.ball.x + s.ball.r, s.ball.y + s.ball.r)));
    if (!over) return;
    const from = view;
    const to = fitFigure(figL, from, size.w, size.h, buttonRects());
    const start = performance.now();
    let frame = 0;
    const step = (now: number) => {
      const k = Math.min(1, Math.max(0, (now - start) / 240));
      const mix = (a: number, b: number) => a + (b - a) * k;
      setView((v) => ({ ...v, zoom: mix(from.zoom, to.zoom), panX: mix(from.panX, to.panX), panY: mix(from.panY, to.panY) }));
      if (k < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [names.join()]); // eslint-disable-line react-hooks/exhaustive-deps

  const home = () => (h3d.on ? homeView(figL) : DEFAULT_VIEW);
  const resetView = () => setView(home()); // BR-GEO-143: không xóa đối tượng vẽ thêm
  // đổi loại hình khi chưa tự xoay: lấy góc mở đầu của hình mới
  const kind = figL.doc.base.k === 'spec' ? kindKey(figL.doc.base.spec) : 'given';
  const homeRef = useRef(view);
  useEffect(() => {
    if (!h3d.on) return;
    const was = homeRef.current;
    const next = homeView(figL);
    homeRef.current = next;
    setView((v) => (v.yaw === was.yaw && v.pitch === was.pitch ? { ...v, yaw: next.yaw, pitch: next.pitch } : v));
  }, [kind]); // eslint-disable-line react-hooks/exhaustive-deps
  const freeRotate = () => {
    setTool('free');
    setMenu(null);
    setFig((s) => ({ ...s, pending: [] }));
  };

  // ---------------------------------------------------------------- vẽ
  const hl = useMemo(() => {
    const ids = (kind: string) => h3d.picked.filter((t) => t.kind === kind).map((t) => t.id);
    return {
      p: new Set([...(highlight?.points ?? []), ...ids('point')]),
      e: new Set([...(highlight?.edges ?? []), ...ids('line')]),
      f: new Set([...(highlight?.faces ?? []), ...ids('face')]),
    };
  }, [highlight, h3d.picked]);
  // lớp công cụ đợt 1: chỉ tô vật còn trong nhóm đang chọn (nhãn của nó nằm ở thanh dưới)
  const sel = !h3d.on || h3d.picked.some((t) => t.id === figL.selection?.id) ? figL.selection : null;
  // mặt / mặt phẳng đang chọn: nhìn thẳng vào được
  const face = sel ? allFaces(figL).find((f) => f.id === sel.id) : undefined;

  // mặt cắt đang chọn: có nút kéo trên hình
  const cutPicked = (() => {
    const id = h3d.picked.length === 1 ? figL.ids.face.get(h3d.picked[0]!.id) : undefined;
    return figL.doc.steps.some((x) => x.id === id && x.def.t === 'cut') ? id : undefined;
  })();

  const chips = (
    <Chips
      solid={solid}
      stale={figL.doc.base.k !== 'given'}
      measures={figL.measures}
      // dựng hình: số đo mới nhất đứng đầu hàng; chạm ổ khoá thì câu giải thích hiện lại (điện thoại không xem được title)
      onLocked={h3d.on ? (m) => notify({ kind: 'toast', text: m.note ?? VIEWER_MSG['24'], ...(m.note ? {} : { code: '24' as const }) }) : undefined}
      T={T}
    />
  );
  const note = toast && (
    <div className="gv-toast" role="status" data-testid={T('toast')} data-code={toast.code ? `MSG-GEO-${toast.code}` : ''}><Icon name="info" />
      {toast.text}
    </div>
  );
  // bảng đóng: câu báo nằm trong hàng đầu thanh công cụ, không che hình
  const noteInDock = h3d.on && !readOnly && !h3d.sheet;
  return (
    <div className={`gv-viewer ${className ?? ''}${h3d.on ? ' h3d-on' : ''}${h3d.explore ? ' h3d-explore' : ''}`} data-testid={T()} data-tool={tool}>
      {h3d.on && <H3dPart part="bar" h3d={h3d} host={host()} />}
      {banner && (
        <div className="gv-banner" data-testid={T('banner')}>
          {banner}
        </div>
      )}
      <div className="gv-stage" ref={wrapRef}>
        <svg
          ref={svgRef}
          className="gv-canvas"
          data-testid={T('canvas')}
          width={size.w}
          height={size.h}
          role="img"
          aria-label="Hình không gian"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          onContextMenu={(e) => e.preventDefault()} // chuột phải kéo là dời khung
        >
          {rm && <Scene rm={rm} fig={figL} sel={sel} hl={hl} T={T} textbook={h3d.on} rings={new Set(grips)} />}
          {rm &&
            rm.points
              .filter((p) => grips.includes(p.name))
              .map((p) => (
                // vòng tròn quanh điểm kéo được; không chắn chạm
                <circle key={p.name} cx={p.x} cy={p.y} r={11} fill="none" stroke="var(--pur)" strokeWidth={2} pointerEvents="none" data-testid={T('handle', p.name)} />
              ))}
          {rm && shapes.length > 0 && <SolutionOverlay rm={rm} shapes={shapes} T={T} />}
        </svg>
        {h3d.on && rm && cutPicked && <CutHandle rm={rm} rings={new Set(grips)} fig={figL} id={cutPicked} preview={setFig} done={() => host().commit({ state: figL })} T={T} />}
        {sel && !h3d.on && (
          <div className="gv-selection chip" data-testid={T('selection')} data-kind={sel.kind} data-id={sel.id}>
            {sel.label}
          </div>
        )}
        {!h3d.on && (
          <div className="gv-old-views">
            <button type="button" className="gv-view" data-testid={T('view', 'front')} onClick={() => setView((v) => ({ ...v, ...VIEW_PRESETS.front }))}>
              Nhìn từ trước
            </button>
            <button type="button" className="gv-view" data-testid={T('view', 'top')} onClick={() => setView((v) => ({ ...v, ...VIEW_PRESETS.top }))}>
              Nhìn từ trên
            </button>
            <button type="button" className="gv-view" data-testid={T('view', 'free')} aria-pressed={tool === 'free'} onClick={freeRotate}>
              Xoay tự do
            </button>
          </div>
        )}
        {h3d.on && <ViewControls
          open={viewsOpen}
          onOpenChange={setViewsOpen}
          flipped={!!view.roll}
          free={tool === 'free'}
          onView={(next) => setView(next)}
          onHome={resetView}
          onFree={freeRotate}
          onZoom={(factor) => setView((v) => zoomAround(v, factor, size.w / 2, size.h / 2, size.w, size.h))}
          onFace={face ? () => setView((v) => faceView(v, face.poly, fig.base.center)) : undefined}
          axes={h3d.on ? { on: figL.axes, toggle: () => setFig((s) => toggleAxes(s)) } : undefined}
          onFit={h3d.on ? fit : undefined}
          T={T}
        />}
        {!h3d.on && chips}
        {!h3d.on && note}
        {menu && (
          <PointMenuBox
            key={`${menu.lineId}-${menu.t}`}
            menu={menu}
            T={T}
            onClose={() => setMenu(null)}
            onPick={(mode) => {
              const o = addPointOn(setLock(fig, lock), menu.lineId, mode);
              if (o.notice?.kind === 'inline') return o.notice.text;
              commit(o);
              setMenu(null);
              return null;
            }}
          />
        )}
      </div>
      {h3d.on && (
        <div className="h3d-foot">
          {!h3d.template && figL.doc.base.k !== 'given' && (
            <span className="gv-chip" data-testid={T('differs')}>
              Khác đề
            </span>
          )}
          {chips}
          <H3dPart part="dock" h3d={h3d} host={host()} note={noteInDock ? note : null} />
          {!noteInDock && note}
        </div>
      )}
      {h3d.on && (sheetHost ? createPortal(<H3dPart part="side" h3d={h3d} host={host()} />, sheetHost) : <H3dPart part="side" h3d={h3d} host={host()} />)}
      {!readOnly && !h3d.on && (
        <div className={`gv-toolbar${more ? ' gv-more-open' : ''}`} role="toolbar" aria-label="Công cụ hình" data-testid={T('toolbar')}>
          {TOOLS.map((t) => (
            <ToolButton
              key={t.id}
              id={t.id}
              label={t.label}
              icon={t.icon}
              on={tool === t.id}
              main={MAIN_PHONE.has(t.id)}
              T={T}
              onClick={() => chooseTool(t.id)}
            />
          ))}
          <ToolButton
            id="axes"
            label="Oxyz"
            icon="M5 19V4M5 19h15M5 19l-3 3"
            on={figL.axes}
            main={false}
            T={T}
            onClick={() => setFig((s) => toggleAxes(s))}
          />
          <ToolButton id="reset" label="Đặt lại" icon="M4 12a8 8 0 1 0 2.3-5.6M4 4v4h4" main T={T} onClick={resetView} />
          <ToolButton
            id="clear"
            label="Xóa hết"
            icon="M5 7h14M10 7V5h4v2M7 7l1 13h8l1-13"
            main={false}
            T={T}
            onClick={() => {
              const next = clearAll(fig);
              setFig(next);
              setPast((h) => record(h, next.doc));
              setMenu(null);
            }}
          />
          <button
            type="button"
            className="gv-tool gv-tool-more"
            data-testid={T('tool', 'more')}
            aria-expanded={more}
            aria-label="Thêm"
            onClick={() => setMore((m) => !m)}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M6 12h.01M12 12h.01M18 12h.01" />
            </svg>
            <span>Thêm</span>
          </button>
        </div>
      )}
    </div>
  );
}

function ToolButton(props: {
  id: string;
  label: string;
  icon: string;
  on?: boolean;
  main: boolean;
  T: (...p: Array<string | number>) => string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      className={`gv-tool${props.main ? ' gv-main' : ' gv-extra'}`}
      data-testid={props.T('tool', props.id)}
      aria-pressed={props.on ?? undefined}
      aria-label={props.label}
      title={props.label}
      onClick={props.onClick}
    >
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d={props.icon} />
      </svg>
      <span>{props.label}</span>
    </button>
  );
}

/** `stale`: hình đã đổi so với đề nên dữ kiện của đề gạch ngang. */
function Chips({ solid, stale, measures, onLocked, T }: { solid: ViewerSolid; stale: boolean; measures: Measure[]; onLocked?: (m: Measure) => void; T: (...p: Array<string | number>) => string }) {
  if (!solid.chips?.length && !measures.length) return null;
  const chipIds = uniqueIds((solid.chips ?? []).map((c) => T('chip', c)));
  const data = (solid.chips ?? []).map((c, i) => (
    <span key={chipIds[i]} className="gv-chip" data-testid={chipIds[i]} style={stale ? { textDecoration: 'line-through' } : undefined}>
      {c}
    </span>
  ));
  const taken = (onLocked ? [...measures].reverse() : measures).map((m) => {
    const props = { className: `gv-chip gv-measure${m.hidden ? ' gv-hidden' : ''}`, 'data-testid': T('measure', m.id), 'data-hidden': m.hidden };
    if (m.hidden && onLocked)
      return (
        <button key={m.id} type="button" {...props} aria-label={`${m.label}, đang khoá`} onClick={() => onLocked(m)}>
          {m.label} 🔒
        </button>
      );
    return (
      <span key={m.id} {...props} title={m.hidden ? (m.note ?? VIEWER_MSG['24']) : undefined}>
        {m.hidden ? `${m.label} 🔒` : `${m.label} = ${m.text}`}
      </span>
    );
  });
  return (
    <div className="gv-chips" data-testid={T('chips')}>
      {onLocked ? [...taken, ...data] : [...data, ...taken]}
    </div>
  );
}

type PointMode = Parameters<typeof addPointOn>[2];
function PointMenuBox({
  menu,
  T,
  onPick,
  onClose,
}: {
  menu: PointMenu;
  T: (...p: Array<string | number>) => string;
  onPick: (m: PointMode) => string | null;
  onClose: () => void;
}) {
  const [ratio, setRatio] = useState(false);
  const [m, setM] = useState('1');
  const [n, setN] = useState('1');
  const [from, setFrom] = useState(menu.ends[0]);
  const [err, setErr] = useState<string | null>(null);
  const num = (s: string) => {
    const t = s.trim().replace(/[−–]/g, '-').replace(',', '.');
    return t === '' ? NaN : Number(t);
  };
  return (
    <div className="gv-menu card" data-testid={T('point-menu')} role="dialog" aria-label={`Thêm điểm trên ${menu.label}`}>
      <div className="gv-menu-title">{menu.label}</div>
      <div className="gv-menu-row">
        <button type="button" className="btn" data-testid={T('point', 'mid')} onClick={() => onPick({ kind: 'mid' })}>
          Trung điểm
        </button>
        <button type="button" className="btn" data-testid={T('point', 'ratio')} aria-pressed={ratio} onClick={() => setRatio(true)}>
          Chia tỉ lệ
        </button>
        <button type="button" className="btn" data-testid={T('point', 'free')} onClick={() => onPick({ kind: 'free', t: menu.t })}>
          Điểm tự do
        </button>
        <button type="button" className="btn ghost" aria-label="Đóng" data-testid={T('point', 'close')} onClick={onClose}>
          ✕
        </button>
      </div>
      {ratio && (
        <form
          className="gv-menu-row"
          onSubmit={(e) => {
            e.preventDefault();
            setErr(onPick({ kind: 'ratio', m: num(m), n: num(n), from }));
          }}
        >
          <label>
            Tính từ{' '}
            <select data-testid={T('ratio', 'from')} value={from} onChange={(e) => setFrom(e.target.value)}>
              {menu.ends.map((x) => (
                <option key={x} value={x}>
                  {x}
                </option>
              ))}
            </select>
          </label>
          <input aria-label="m" inputMode="decimal" className="gv-ratio" data-testid={T('ratio', 'm')} value={m} onChange={(e) => setM(e.target.value)} />
          <span>:</span>
          <input aria-label="n" inputMode="decimal" className="gv-ratio" data-testid={T('ratio', 'n')} value={n} onChange={(e) => setN(e.target.value)} />
          <button type="submit" className="btn primary" data-testid={T('ratio', 'ok')}>
            Thêm điểm
          </button>
        </form>
      )}
      {err && (
        <div className="gv-inline-error" role="alert" data-testid={T('ratio', 'error')}>
          {err}
        </div>
      )}
    </div>
  );
}

// ---------------------------------------------------------------- lớp SVG
const at = (a: P2, b: P2, t: number): P2 => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });

function Scene({
  rm,
  fig,
  sel,
  hl,
  T,
  textbook,
  rings,
}: {
  rings: ReadonlySet<string>;
  /** Nét vẽ kiểu sách giáo khoa (lớp công cụ đợt 1): tia của góc, ô vuông ở chân, mảng liền, nhãn né nhau. */
  textbook: boolean;
  rm: RenderModel;
  fig: FigureState;
  sel: FigureState['selection'];
  hl: { p: Set<string>; e: Set<string>; f: Set<string> };
  T: (...p: Array<string | number>) => string;
}) {
  const center = rm.proj.project(fig.base.center);
  const pr = (v: Vec3) => {
    const q = rm.proj.project(v);
    return { x: q.x, y: q.y };
  };
  const dodged = textbook ? labelOffsets(rm.points, center, rings) : null;
  return (
    <g>
      {rm.axes.map((a) => (
        <g key={a.axis} data-testid={T('axis', a.axis)} className="gv-axis">
          <line x1={a.from.x} y1={a.from.y} x2={a.to.x} y2={a.to.y} />
          <text x={a.to.x + 6} y={a.to.y - 6}>
            {a.axis}
          </text>
        </g>
      ))}
      {textbook && <SurfaceBodies surfaces={rm.surfaces} selected={sel?.id} T={T} />}
      {rm.faces.map((f) => {
        const selected = sel?.id === f.id;
        const cls =
          f.kind === 'face' ? 'gv-face' : f.kind === 'plane' ? 'gv-plane' : 'gv-extface';
        // tô theo tam giác thì viền lộ thành nan quạt: mặt phẳng dựng thêm vẽ một đường bao
        const fill =
          textbook && f.kind !== 'face' ? `${path(f.pts)} Z` : f.tris.map(([i, j, k]) => `${path([f.pts[i]!, f.pts[j]!, f.pts[k]!])} Z`).join(' ');
        return (
          <path
            key={f.id}
            d={fill}
            className={`${cls}${selected ? ' gv-selected' : ''}${hl.f.has(f.id) ? ' gv-hl' : ''}`}
            data-testid={T('face', f.id)}
            data-selected={selected}
          />
        );
      })}
      {textbook ? (
        <SurfaceEdges circles={rm.circles} surfaces={rm.surfaces} picked={hl.f} />
      ) : (
        rm.circles.map((c) => <path key={c.id} d={`${path(c.pts)} Z`} className="gv-circle" />)
      )}
      {rm.lines.map((l) => {
        const selected = sel?.id === l.id;
        const cls = `gv-line gv-${l.kind}${selected ? ' gv-selected' : ''}${hl.e.has(l.id) ? ' gv-hl' : ''}`;
        return (
          <g key={l.id} className={cls} data-testid={T('line', l.id)} data-style={l.style} data-selected={selected}>
            {l.runs.map((r, i) => {
              const a = at(l.a, l.b, r.from);
              const b = at(l.a, l.b, r.to);
              return <line key={i} x1={a.x} y1={a.y} x2={b.x} y2={b.y} className={r.hidden ? 'gv-dash' : 'gv-solid'} />;
            })}
          </g>
        );
      })}
      <CurveTraces traces={rm.traces} T={T} />
      {rm.traces.filter((t) => !t.face.startsWith('b:s:')).map((t) => (
        <g key={t.id} className="gv-trace" data-testid={T('trace', t.id)}>
          {t.runs.map((r, i) => {
            const a = at(t.a, t.b, r.from);
            const b = at(t.a, t.b, r.to);
            return <line key={i} x1={a.x} y1={a.y} x2={b.x} y2={b.y} className={r.hidden ? 'gv-dash' : 'gv-solid'} />;
          })}
        </g>
      ))}
      {fig.measures.map((m) => (
        <MeasureDraw key={m.id} m={m} pr={pr} T={T} rays={textbook} />
      ))}
      {textbook &&
        rightMarks(fig, pr).map((mark, i) => <path key={i} className="gv-right" data-testid={T('right', i)} d={path([pr(mark[0]!), pr(mark[1]!), pr(mark[2]!)])} />)}
      {rm.points.map((p, i) => {
        const selected = sel?.kind === 'point' && sel.id === p.name;
        let dx = p.x - center.x;
        let dy = p.y - center.y;
        const l = Math.hypot(dx, dy) || 1;
        dx = (dx / l) * 16;
        dy = (dy / l) * 16;
        if (dodged) ({ dx, dy } = dodged[i]!);
        return (
          <g
            key={p.name}
            className={`gv-point${p.user ? ' gv-user' : ''}${selected ? ' gv-selected' : ''}${hl.p.has(p.name) ? ' gv-hl' : ''}`}
            data-testid={T('point', p.name)}
            data-selected={selected}
          >
            <circle cx={p.x} cy={p.y} r={selected ? 7.5 : 5} />
            <text x={p.x + dx} y={p.y + dy} textAnchor="middle" dominantBaseline="central" data-testid={T('label', p.name)}>
              {p.name}
            </text>
          </g>
        );
      })}
    </g>
  );
}

function MeasureDraw({ m, pr, T, rays }: { m: Measure; pr: (v: Vec3) => P2; T: (...p: Array<string | number>) => string; rays: boolean }) {
  const d = m.draw;
  if (d.kind === 'segment') {
    const a = pr(d.a);
    const b = pr(d.b);
    return <line className="gv-mline" data-testid={T('mdraw', m.id)} x1={a.x} y1={a.y} x2={b.x} y2={b.y} />;
  }
  if (d.kind === 'perp') {
    const a = pr(d.from);
    const b = pr(d.foot);
    return <line className="gv-mline gv-perp" data-testid={T('mdraw', m.id)} x1={a.x} y1={a.y} x2={b.x} y2={b.y} />;
  }
  if (d.kind === 'angle') {
    if (d.along) return <path className="gv-arc gv-along" data-testid={T('mdraw', m.id)} d={path(d.along.map(pr))} />;
    const u = unit(sub(d.a, d.o));
    const vb = sub(d.b, d.o);
    const w0 = sub(vb, scale(u, dot(vb, u)));
    if (norm(w0) < 1e-9) return null;
    const w = unit(w0);
    const r = 0.25 * Math.min(norm(sub(d.a, d.o)), norm(vb));
    const ang = Math.acos(Math.max(-1, Math.min(1, dot(u, unit(vb)))));
    const pts: P2[] = [];
    for (let i = 0; i <= 24; i++) {
      const t = (ang * i) / 24;
      pts.push(pr(add(d.o, add(scale(u, r * Math.cos(t)), scale(w, r * Math.sin(t))))));
    }
    const arc = <path className="gv-arc" data-testid={T('mdraw', m.id)} d={path(pts)} />;
    if (!rays || !d.rays) return arc;
    return (
      <>
        <path className="gv-ray" data-testid={T('rays', m.id)} d={path([pr(d.a), pr(d.o), pr(d.b)])} />
        {arc}
      </>
    );
  }
  return null;
}
