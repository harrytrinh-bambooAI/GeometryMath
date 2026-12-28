/**
 * PO-112: icon nguồn của bước, vẽ SVG ngay trong trang (không phụ thuộc phông icon tải được hay không), hai hình khác
 * hẳn nhau: ngôi sao lấp lánh = AI, tờ giấy gấp góc = tài liệu. Màu theo `currentColor` của chip.
 */
import { ORIGIN_TEXT } from './solution.ts';
import type { StepOrigin } from './types.ts';

const PATH: Record<StepOrigin, string> = {
  ai: 'M9 3l2 6.5L17.5 12 11 14.5 9 21l-2-6.5L.5 12 7 9.5zM18.5 1l1.1 3.4L23 5.5l-3.4 1.1L18.5 10l-1.1-3.4L14 5.5l3.4-1.1z',
  source: 'M5 2h9l6 6v14H5zM13 3.5V9h5.5zM8 12v2h9v-2zM8 16v2h9v-2z',
};

/** Hình trang trí; nghĩa do chữ bên cạnh mang. */
export function OriginGlyph({ origin }: { origin: StepOrigin }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false" data-glyph={origin}>
      <path d={PATH[origin]} fillRule="evenodd" />
    </svg>
  );
}

/** Icon đứng một mình ở bước và dòng kết quả: có nhãn trợ năng và chú thích khi rê chuột. */
export function OriginIcon({ origin }: { origin: StepOrigin }) {
  return (
    <span
      className={`chip ${origin === 'source' ? 'grn' : 'yel'} lg-origin-ic`}
      role="img"
      aria-label={ORIGIN_TEXT[origin]}
      title={ORIGIN_TEXT[origin]}
      data-testid="s2e4-lego-step-origin"
      data-origin={origin}
    >
      <OriginGlyph origin={origin} />
    </span>
  );
}
