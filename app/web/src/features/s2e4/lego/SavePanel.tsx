/** FE-3: sau "Chốt đề" (mock s7, d1) và hỏi trước khi lưu bài trùng (d2). */
import { Link } from 'react-router';
import { typesetPlain } from '../../../shared/math/math.ts';
import { MathText } from '../../../shared/math/MathText.tsx';
import { Icon } from '../../../shared/ui/Icon.tsx';
import { btn, SolutionBlock, Statement } from './ItemPanel.tsx';
import { savedPlace, type Primary } from './logic.ts';
import type { Draft, Duplicate, SaveResult } from './types.ts';

export function SavePanel({
  saved,
  draft,
  primary,
  busy,
  onAssign,
  onShare,
  onSimilar,
  onNew,
}: {
  saved: SaveResult;
  draft: Draft;
  primary: Primary;
  busy: boolean;
  onAssign: () => void;
  onShare: () => void;
  onSimilar: () => void;
  onNew: () => void;
}) {
  const pending = saved.form.status === 'moi-cho-soat';
  const place = savedPlace(saved, draft);
  return (
    <>
      <section className="card s2e4-card lg-done" data-testid="s2e4-lego-saved" role="status">
        <div className="s2e4-row">
          <h2 className="s2e4-h">
            <Icon name="check" inline />
            {place.title}
          </h2>
          <span className="s2e4-grow" />
          {pending && <span className="chip yel">Mới, chờ soát</span>}
          <span className="chip grn">
            <Icon name="check" />
            Đề đã chốt
          </span>
        </div>
        <p className="lg-small">
          {!saved.added
            ? 'Bài lấy nguyên từ kho nên không cộng thêm vào số bài của dạng.'
            : saved.form.isNew
              ? 'Dạng này chưa có trong kho. Tôi tạo dạng mới:'
              : 'Đã vào dạng:'}
        </p>
        <div className="lg-layers" data-testid="s2e4-lego-form">
          {saved.form.name.split(' · ').map((x) => (
            <span className="chip" key={x}>
              <MathText text={x} inline />
            </span>
          ))}
        </div>
        {pending && <p className="lg-small">Chỉ thầy cô và người soát nội dung thấy dạng mới và bài này cho tới khi được soát.</p>}
        <Link className="lg-link" to={place.to}>
          <Icon name="layers" />
          {place.link}
        </Link>
      </section>
      <section className="card s2e4-card">
        <Statement stem={draft.stem} parts={draft.parts} />
        {draft.answer && (
          <div className={`lg-answer${draft.machine === 'ok' ? '' : ' unchecked'}`}>
            <b>{draft.machine === 'ok' ? 'Đáp số:' : 'Đáp số (máy chưa kiểm):'}</b> <MathText text={typesetPlain(draft.answer)} inline />
          </div>
        )}
        <SolutionBlock value={draft} checkRef={saved.docId} />
      </section>
      <div className="s2e4-row">
        <button type="button" className={btn(primary === 'assign')} disabled={busy} onClick={onAssign} data-testid="s2e4-lego-assign">
          <Icon name="file" />
          Giao bài (sắp có)
        </button>
        <button type="button" className="btn ghost" disabled={busy} onClick={onShare} data-testid="s2e4-lego-share">
          <Icon name="send" />
          Đề xuất vào Kho chung (sắp có)
        </button>
        <button type="button" className="btn ghost" disabled={busy} onClick={onSimilar} data-testid="s2e4-lego-similar">
          <Icon name="spark" />
          Tạo bài tương tự
        </button>
        <button type="button" className="btn ghost" disabled={busy} onClick={onNew} data-testid="s2e4-lego-new">
          <Icon name="plus" />
          Ra đề mới
        </button>
      </div>
    </>
  );
}

export function DuplicatePanel({
  duplicate,
  draft,
  primary,
  busy,
  onUseExisting,
  onSaveAnyway,
}: {
  duplicate: Duplicate;
  draft: Draft;
  primary: Primary;
  busy: boolean;
  onUseExisting: () => void;
  onSaveAnyway: () => void;
}) {
  return (
    <section className="card s2e4-card" data-testid="s2e4-lego-duplicate">
      <p className="lg-ask">Trùng gần y hệt một bài đã có</p>
      <p className="lg-small">{duplicate.exact ? 'Đề này đã lưu rồi nên không lưu thêm.' : 'Chưa lưu gì. Thầy cô so hai đề rồi chọn.'}</p>
      <div className="lg-pair">
        <div>
          <span className="s2e4-cap">BÀI ĐÃ CÓ</span>
          <Statement stem={duplicate.stem} parts={duplicate.parts} />
        </div>
        <div>
          <span className="s2e4-cap">BÀI MỚI</span>
          <Statement stem={draft.stem} parts={draft.parts} />
        </div>
      </div>
      <div className="s2e4-row">
        <button type="button" className={btn(primary === 'use-existing')} disabled={busy} onClick={onUseExisting} data-testid="s2e4-lego-use-existing">
          <Icon name="check" />
          Dùng bài đã có
        </button>
        {!duplicate.exact && (
          <button type="button" className="btn ghost" disabled={busy} onClick={onSaveAnyway} data-testid="s2e4-lego-save-anyway">
            <Icon name="plus" />
            Vẫn lưu bài mới
          </button>
        )}
      </div>
    </section>
  );
}
