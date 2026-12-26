/**
 * Mốc ngày giờ của ca kiểm, TÍNH TƯƠNG ĐỐI so với lúc chạy: không ghi cứng ngày tương lai trong ca (ghi cứng thì
 * tới ngày đó ca tự trượt "Hạn nộp phải sau thời điểm hiện tại").
 */
const DAY = 86_400_000;
const VN_OFFSET = 7 * 3_600_000;
const iso = (ms: number) => new Date(ms).toISOString().replace('.000Z', 'Z');

/** Ngày (giờ Việt Nam) cách hôm nay n ngày, lúc hh:mm giờ Việt Nam; trả ISO UTC như máy chủ trả ("…T13:00:00Z"). */
export function daysFromNow(n: number, hhmm = '20:00'): string {
  const day = new Date(Date.now() + VN_OFFSET + n * DAY).toISOString().slice(0, 10);
  return iso(Date.parse(`${day}T${hhmm}:00+07:00`));
}

/** Cùng giờ, lệch n ngày so với mốc đã có. */
export const addDays = (at: string, n: number): string => iso(Date.parse(at) + n * DAY);
