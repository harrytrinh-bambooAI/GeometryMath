import { useEffect, useRef, type DragEvent } from 'react';

/**
 * T-261128-78 (UAT-11): dán ảnh từ clipboard (Ctrl/Cmd + V) và kéo-thả ảnh vào ô tải ảnh. Dùng chung cho mọi ô tải
 * ảnh (GV Thêm đề, HS nộp bài S5-E4).
 */

export const PASTE_HINT =
  'Có thể dán ảnh (Ctrl/Cmd+V) hoặc kéo thả ảnh vào đây';

interface ClipLike {
  files?: ArrayLike<File> | null;
  items?: ArrayLike<{
    kind: string;
    type: string;
    getAsFile: () => File | null;
  }> | null;
  types?: ReadonlyArray<string> | null;
}

/** Ảnh đầu tiên trong dữ liệu dán / thả; null khi không có ảnh. */
export function imageFrom(data: ClipLike | null | undefined): File | null {
  if (!data) return null;
  for (const f of Array.from(data.files ?? []))
    if (f.type.startsWith('image/')) return f;
  for (const it of Array.from(data.items ?? [])) {
    if (it.kind === 'file' && it.type.startsWith('image/')) {
      const f = it.getAsFile();
      if (f) return f;
    }
  }
  return null;
}

/** Dữ liệu dán chỉ có chữ (không có ảnh). */
export function textOnly(data: ClipLike | null | undefined): boolean {
  if (!data || imageFrom(data)) return false;
  return Array.from(data.types ?? []).some(
    (t) => t === 'text/plain' || t === 'text/html',
  );
}

/**
 * Nghe sự kiện dán trên cả trang khi {@code enabled}: có ảnh thì gọi {@code onImage} (chặn hành vi mặc định); chỉ có
 * chữ thì gọi {@code onText} nếu có (để báo nhẹ), không chặn — dán chữ vào ô nhập vẫn bình thường.
 */
export function usePasteImage(
  enabled: boolean,
  onImage: (file: File) => void,
  onText?: (target: EventTarget | null) => void,
): void {
  const cb = useRef({ onImage, onText });
  useEffect(() => {
    cb.current = { onImage, onText };
  });
  useEffect(() => {
    if (!enabled) return;
    const h = (e: ClipboardEvent) => {
      const f = imageFrom(e.clipboardData);
      if (f) {
        e.preventDefault();
        cb.current.onImage(f);
      } else if (textOnly(e.clipboardData)) {
        cb.current.onText?.(e.target);
      }
    };
    window.addEventListener('paste', h);
    return () => window.removeEventListener('paste', h);
  }, [enabled]);
}

/** Thuộc tính kéo-thả cho vùng tải ảnh: thả tệp thì gọi {@code onFiles}. */
export function dropProps(
  onFiles: (files: File[]) => void,
  setOver?: (over: boolean) => void,
) {
  return {
    onDragOver: (e: DragEvent) => {
      e.preventDefault();
      setOver?.(true);
    },
    onDragLeave: () => setOver?.(false),
    onDrop: (e: DragEvent) => {
      e.preventDefault();
      setOver?.(false);
      const files = Array.from(e.dataTransfer?.files ?? []);
      if (files.length > 0) onFiles(files);
    },
  };
}
