/**
 * FE-2: tải một ảnh đề (chọn tệp / kéo-thả / dán Ctrl+V) và soát chữ đọc được (mock v1.01 s6, t1, e5–e7).
 */
import { useEffect, useRef, useState } from 'react';
import { typesetPlain } from '../../../shared/math/math.ts';
import { ErrorNotice } from '../../../shared/ui/ErrorNotice.tsx';
import { Icon } from '../../../shared/ui/Icon.tsx';
import { dropProps, PASTE_HINT, usePasteImage } from '../../../shared/ui/pasteImage.ts';
import { ImageCells } from '../../s2e3/ImageCells.tsx';
import { charCount, MAX_IMAGE_CHARS, pickImage } from '../../s2e3/logic.ts';
import { btn } from './ItemPanel.tsx';
import { imageOverflow, imageText, type Primary } from './logic.ts';
import type { ImageRead } from './types.ts';

export function ImageDrop({
  error,
  primary,
  busy,
  onFile,
  onTypeInstead,
}: {
  /** Lý do ảnh vừa rồi không dùng được. */
  error: string | null;
  primary: Primary;
  busy: boolean;
  onFile: (file: File) => void;
  onTypeInstead: () => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  const alert = useRef<HTMLDivElement>(null);
  const [over, setOver] = useState(false);
  const [many, setMany] = useState<string | null>(null);
  const take = (files: File[]) => {
    if (busy || files.length === 0) return;
    // Một ảnh mỗi lần; cỡ và loại do prepareImage kiểm để báo đúng lý do.
    setMany(files.length > 1 ? pickImage(files.map(() => ({ size: 0 }))).message : null);
    onFile(files[0]!);
  };
  usePasteImage(!busy, (f) => take([f]));
  // DQ-LEGO-27: ở điện thoại dải lỗi nằm dưới thẻ đầu, phải cuộn tới.
  useEffect(() => {
    if (!error) return;
    alert.current?.focus({ preventScroll: true });
    alert.current?.scrollIntoView({ block: 'center' });
  }, [error]);
  return (
    <section className={`card s2e4-card lg-drop${over ? ' over' : ''}`} {...dropProps(take, setOver)} data-testid="s2e4-lego-drop">
      <h2 className="s2e4-h">Tải ảnh đề</h2>
      <p className="lg-small">Một ảnh đề bài, JPG hoặc PNG, tối đa 5 MB. {PASTE_HINT}.</p>
      <p className="lg-small">Chỉ chụp đề bài, không chụp bài làm hay tên học sinh.</p>
      {error && (
        <div ref={alert} className="alert" role="alert" tabIndex={-1} data-testid="s2e4-lego-image-error">
          <Icon name="warn" />
          {error}
        </div>
      )}
      {many && <p className="lg-small">{many}</p>}
      <input
        ref={input}
        type="file"
        accept="image/jpeg,image/png"
        className="s2e4-file"
        tabIndex={-1}
        aria-hidden="true"
        onChange={(e) => {
          take(Array.from(e.target.files ?? []));
          e.target.value = '';
        }}
        data-testid="s2e4-lego-file"
      />
      <button type="button" className={btn(primary === 'image')} disabled={busy} onClick={() => input.current?.click()} data-testid="s2e4-lego-image">
        <Icon name="camera" />
        {error ? 'Tải ảnh khác' : 'Chọn ảnh'}
      </button>
      {error && (
        <button type="button" className="btn ghost" onClick={onTypeInstead} data-testid="s2e4-lego-type">
          <Icon name="pencil" />
          Tự gõ đề
        </button>
      )}
    </section>
  );
}

export function ImageReview({
  read,
  url,
  primary,
  busy,
  aiMock,
  failed,
  onCells,
  onStatement,
  onConfirm,
  onOther,
}: {
  read: ImageRead;
  url: string;
  primary: Primary;
  busy: boolean;
  aiMock?: boolean;
  failed: { error: unknown; retry: () => void } | null;
  onCells: (cells: Array<{ text: string; state?: string }>) => void;
  onStatement: (statement: string) => void;
  onConfirm: () => void;
  onOther: () => void;
}) {
  const [editing, setEditing] = useState<string | null>(null);
  const zoom = useRef<HTMLDialogElement>(null);
  const unsure = read.cells.filter((c) => c.state === 'unsure').length;
  const max = read.maxChars ?? MAX_IMAGE_CHARS;
  const overflow = imageOverflow(read.cells, max);
  const warning = read.notice ?? overflow;
  const editedChars = editing === null ? 0 : charCount(editing);
  return (
    <>
      {failed && <ErrorNotice error={failed.error} onRetry={failed.retry} primary={primary === 'retry'} testId="s2e4-lego-error" />}
      <div className="lg-photo">
        <section className="card s2e4-card">
          <h2 className="s2e4-h">Ảnh đã tải</h2>
          <button type="button" className="lg-thumb" aria-label="Phóng to ảnh đề" onClick={() => zoom.current?.showModal()}>
            <img src={url} alt="Ảnh đề đã tải" />
          </button>
          <p className="lg-small">Bấm vào ảnh để phóng to.</p>
          <dialog ref={zoom} className="lg-big">
            <img src={url} alt="Ảnh đề đã tải, phóng to" />
            <form method="dialog">
              <button type="submit" className="btn ghost">
                Đóng
              </button>
            </form>
          </dialog>
        </section>
        <section className="card s2e4-card" data-testid="s2e4-lego-ocr">
          <div className="s2e4-row">
            <h2 className="s2e4-h">Đề tôi đọc được</h2>
            <span className="s2e4-grow" />
            {unsure > 0 && <span className="chip yel">{unsure} chỗ chưa chắc</span>}
            {aiMock && <span className="chip yel">Đọc ảnh giả lập</span>}
          </div>
          {warning && (
            <div className="alert" role="alert" data-testid="s2e4-lego-ocr-notice">
              <Icon name="warn" />
              {warning}
            </div>
          )}
          {editing === null ? (
            <ImageCells cells={read.cells} busy={busy} onChange={onCells} format={typesetPlain} />
          ) : (
            <>
              <label className="s2e4-cap" htmlFor="s2e4-lego-ocr-text">
                Đề đã chép lại
              </label>
              <textarea id="s2e4-lego-ocr-text" rows={8} maxLength={max} value={editing} onChange={(e) => setEditing(e.target.value)} data-math />
              <p className={`s2e4-sub${editedChars > max ? ' bad' : ' muted'}`} data-testid="s2e4-lego-ocr-count">
                {editedChars}/{max} ký tự
              </p>
              <div className="s2e4-row">
                <button
                  type="button"
                  className={btn(primary === 'confirm-image')}
                  disabled={busy || !editing.trim() || editedChars > max}
                  onClick={() => {
                    onStatement(editing.trim());
                    setEditing(null);
                  }}
                >
                  <Icon name="check" />
                  Lưu sửa
                </button>
                <button type="button" className="btn ghost" onClick={() => setEditing(null)}>
                  <Icon name="x" />
                  Huỷ
                </button>
              </div>
            </>
          )}
        </section>
      </div>
      {editing === null && (
        <div className="s2e4-row">
          <button type="button" className={btn(primary === 'confirm-image' && !overflow)} disabled={busy || unsure > 0 || !!overflow} onClick={onConfirm} data-testid="s2e4-lego-confirm-image">
            <Icon name="check" />
            Đúng, tìm bài
          </button>
          <button type="button" className={btn(primary === 'confirm-image' && !!overflow)} disabled={busy} onClick={() => setEditing(imageText(read.cells))} data-testid="s2e4-lego-fix-text">
            <Icon name="pencil" />
            Sửa chữ
          </button>
          <button type="button" className="btn ghost" disabled={busy} onClick={onOther} data-testid="s2e4-lego-other-image">
            <Icon name="camera" />
            Tải ảnh khác
          </button>
          {unsure > 0 && <span className="lg-small">Còn {unsure} chỗ cần soát</span>}
        </div>
      )}
    </>
  );
}
