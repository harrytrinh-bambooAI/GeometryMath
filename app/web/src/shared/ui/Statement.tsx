import { useLayoutEffect, useRef, useState } from 'react';
import { MathText } from '../math/MathText.tsx';

/**
 * Đề bài trên màn làm bài (công cụ đợt 1): CSS quyết định số dòng được hiện; đề bị cắt thì có nút "Xem đủ đề".
 * Câu hỏi nằm cuối đề nên không được mất mà không có lối xem.
 */
export function Statement({ text, testId }: { text: string; testId: string }) {
  const box = useRef<HTMLDivElement | null>(null);
  const [full, setFull] = useState(false);
  const [clipped, setClipped] = useState(false);
  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const check = () => {
      if (el.dataset.full !== 'true') setClipped(el.scrollHeight > el.clientHeight + 2);
    };
    check();
    const size = new ResizeObserver(check);
    size.observe(el);
    // công thức nạp sau đổi nội dung mà không đổi cỡ khung đã kịch trần
    const content = new MutationObserver(check);
    content.observe(el, { childList: true, subtree: true, characterData: true });
    return () => {
      size.disconnect();
      content.disconnect();
    };
  }, [text]);
  return (
    <div className={`h3d-statement${full ? ' h3d-full' : ''}`}>
      <div ref={box} className="e3-statement" data-full={full} data-testid={testId} onClick={clipped ? () => setFull(!full) : undefined}>
        <MathText text={text} />
      </div>
      {(clipped || full) && (
        <button type="button" className="h3d-more-text" aria-expanded={full} data-testid={`${testId}-more`} onClick={() => setFull(!full)}>
          {full ? 'Thu gọn' : 'Xem đủ đề'}
        </button>
      )}
    </div>
  );
}
