import { useState, useSyncExternalStore } from 'react';
import { useParams } from 'react-router';
import { getMe } from '../e1/e1Session.ts';
import { tid } from '../../shared/testid.ts';
import { ErrorNotice } from '../../shared/ui/ErrorNotice.tsx';
import { Figure3DViewer } from '../../shared/viewer/Figure3DViewer.tsx';
import { h3dEnabled } from '../../shared/viewer/h3dFlag.ts';
import { LectureProvider } from '../e4/Lecture.tsx';
import { e4Slots } from '../e4/slots.tsx';
import { resolveHighlight, useHelp } from '../e4/useHelp.ts';
import { useToolEvents } from './useToolEvents.ts';
import { useLockState, useWorkspace } from './useWorkspace.ts';
import { WorkspacePanel, type HintState, type PanelSlots, type PanelTab } from './WorkspacePanel.tsx';
import './e3.css';
import { Statement } from '../../shared/ui/Statement.tsx';
import { MathText } from '../../shared/math/MathText.tsx';

/**
 * Không gian làm bài của học sinh `/hs/lam-bai/:id` (bài giao của lớp và bài tự học; US-GEO-301…307).
 * - Hình 3D (bộ xem dùng chung) + trạng thái khóa hỏi lại mỗi 5 giây (US-GEO-305-SC6).
 * - Sự kiện thao tác gom lô (BR-GEO-144: xoay/thu phóng/đặt lại không ghi), sự kiện mở bài một lần.
 * - Bảng Gợi ý / Lời giải / Hỏi: cột phải trên iPad/máy tính, bảng trượt dưới trên điện thoại (BR-GEO-159). Bố cục chỉ
 *   đổi bằng CSS nên xoay máy không mất hình vẽ thêm, tab đang mở hay gợi ý đã xem (TC-GEO-0346).
 * `slots`: chỗ cắm nội dung tab; mặc định là nội dung của E4 (Gợi ý, Lời giải đồng bộ hình, Hỏi đáp; features/e4), bước
 *   lời giải đang chọn tô màu và vẽ thêm trên hình qua `highlight`/`overlays` của bộ xem.
 */
const onResize = (cb: () => void) => {
  window.addEventListener('resize', cb);
  return () => window.removeEventListener('resize', cb);
};

export function WorkspacePage({ slots }: { slots?: PanelSlots }) {
  const { id = '' } = useParams();
  // mỗi bài một trang mới: trạng thái khóa, hình, phần vẽ và số đo của bài trước không đi theo sang bài này
  return <Workspace key={id} id={id} slots={slots} />;
}

function Workspace({ id, slots }: { id: string; slots?: PanelSlots }) {
  const { data, error } = useWorkspace(id);
  const lock = useLockState(id, data !== null);
  const onToolEvent = useToolEvents(data ? id : null);
  const [tab, setTab] = useState<PanelTab>('hint');
  const [sheetOpen, setSheetOpen] = useState(false);
  const [hints, setHints] = useState<HintState>({ shown: [] });
  const help = useHelp(id);
  // công cụ đợt 1: từ 601px bảng "Hình" nằm trên cột Gợi ý / Lời giải của màn
  const [tools] = useState(h3dEnabled);
  const [sheetHost, setSheetHost] = useState<HTMLDivElement | null>(null);
  const wide = useSyncExternalStore(onResize, () => window.innerWidth > 600);

  if (error) return <ErrorNotice error={error} testId={tid('e3', 'workspace', 'error')} />;
  if (!data || !lock) return <p className="muted">Đang tải…</p>;
  const me = getMe();

  const banner = data.scene.verification.warning?.text; // MSG-GEO-16 cố định trên khung hình (BR-GEO-137)
  return (
    <LectureProvider>
    <div className="e3-workspace" data-testid={tid('e3', 'workspace')} data-lock={lock} data-kind={data.kind}>
      <header className="e3-head">
        {tools && (
          <button type="button" className="h3d-back" aria-label="Quay lại" data-testid={tid('e3', 'back')} onClick={() => window.history.back()}>
            ‹
          </button>
        )}
        <div>
        <h2>
          <MathText text={data.title} inline /> <span className="muted small">· {data.subtitle}</span>
        </h2>
        {tools ? (
          <Statement text={data.statement} testId={tid('e3', 'statement')} />
        ) : (
          <p className="e3-statement" data-testid={tid('e3', 'statement')}>
            <MathText text={data.statement} />
          </p>
        )}
        </div>
      </header>
      <div className="e3-main">
        <Figure3DViewer
          solid={data.solid}
          lock={lock}
          draft={me ? { userId: me.userId, lessonId: id } : undefined}
          onToolEvent={onToolEvent}
          banner={banner}
          highlight={resolveHighlight(help.highlight, data.solid)}
          overlays={help.overlays}
          className="e3-viewer"
          sheetHost={wide ? sheetHost : null}
        />
      </div>
      {tools && <div className="h3d-host" ref={setSheetHost} />}
      <WorkspacePanel
        assignmentId={id}
        lock={lock}
        tab={tab}
        onTab={(t) => {
          setTab(t);
          setSheetOpen(true);
        }}
        open={sheetOpen}
        onToggle={() => setSheetOpen((o) => !o)}
        hints={hints}
        onHints={setHints}
        slots={slots ?? e4Slots(id, help)}
        closable={tools}
      />
    </div>
    </LectureProvider>
  );
}
