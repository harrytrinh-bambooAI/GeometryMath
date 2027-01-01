import { useLayoutEffect, useRef, useState } from 'react';
import { latexToPlain, MathText, withoutTables } from '../math/MathText.tsx';
import './clamp.css';

/**
 * T-261128-79 · UAT-14 (owner UAT 28/11 21:47): thẻ đề hiện 2–3 dòng đầu của đề (giữ xuống dòng, KaTeX), quá dài thì
 * kết thúc bằng "…"; rê chuột / focus (bàn phím) hiện khung xem nhanh toàn văn; `title` mang toàn văn dạng chữ thường để
 * công cụ hỗ trợ đọc được. Dùng chung cho mọi danh sách đề (Kho của tôi, Kho chung, Đề của tôi, Kho đề…).
 */
export function ClampText({
  text,
  lines = 3,
  className,
  testId,
}: {
  text: string | null | undefined;
  lines?: 2 | 3;
  className?: string;
  testId?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const [clamped, setClamped] = useState(false);
  const full = text ?? '';
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    // bảng chỉ dựng được trong khung xem nhanh (dòng tóm tắt ghi "(bảng số liệu)")
    const measure = () => setClamped(el.scrollHeight - el.clientHeight > 2 || full.endsWith('…') || withoutTables(full) !== full);
    measure();
    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [full]);
  if (!full.trim()) return null;
  const plain = latexToPlain(withoutTables(full));
  return (
    <span
      className={['clamp', className].filter(Boolean).join(' ')}
      title={plain}
      data-testid={testId}
      data-clamped={clamped ? 'true' : 'false'}
      tabIndex={clamped ? 0 : undefined}
      aria-label={clamped ? plain : undefined}
    >
      <span ref={ref} className={`clamp-text clamp-${lines}`}>
        <MathText text={full} inline />
      </span>
      {clamped ? (
        <span className="clamp-tip" role="tooltip" data-testid={testId ? `${testId}-tip` : undefined}>
          <MathText text={full} />
        </span>
      ) : null}
    </span>
  );
}
