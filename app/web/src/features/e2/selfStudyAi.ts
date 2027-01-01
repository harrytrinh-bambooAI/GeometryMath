import { ApiError } from '../../shared/api/errors.ts';
import type { Features } from '../../shared/flags/flags.ts';
import { formatVnTime } from '../../shared/time/vnTime.ts';

/**
 * Bài tự học do AI mô tả: công tắc và trần lượt của máy chủ (PO-155, SCENE-CONTRACT §4).
 * features: undefined = đang đọc (chưa hiện ô nhập); null = đọc hỏng (vẫn hiện, máy chủ chặn).
 */
export const showAiInput = (f: Features | null | undefined): boolean => f !== undefined && f?.selfStudyAiEnabled !== false;

/** Câu cho 403 (tắt giữa chừng) và 429 (hết lượt, kèm giờ thử lại theo Retry-After); null = lỗi khác. */
export function aiRefusalText(e: unknown, now = Date.now()): string | null {
  if (!(e instanceof ApiError) || (e.code !== 'FORBIDDEN' && e.code !== 'RATE_LIMITED')) return null;
  if (e.code === 'FORBIDDEN' || !e.retryAfterSeconds) return e.message;
  // làm tròn lên phút, chừa 5 giây lệch đồng hồ
  const at = formatVnTime(new Date(Math.ceil((now + e.retryAfterSeconds * 1000 - 5000) / 60000) * 60000));
  return e.message.includes(at) ? e.message : `${e.message} Em thử lại được từ ${at}.`;
}
