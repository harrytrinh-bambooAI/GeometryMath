/** Mã lí do và câu cho học sinh khi cắt, tách khối (H3-01…03), cùng mẫu `WHY_HINT`. Không trả NaN, không ném lỗi. */
export type CutWhy = 'no-section' | 'one-point' | 'touch-line' | 'on-face' | 'bad-anchor';
/** Mặt cắt vẫn tách được khối nhưng đi qua chỗ đặc biệt. */
export type CutNote = 'through-vertex' | 'through-edge';

export type Cut<T> = { ok: true; v: T } | { ok: false; why: CutWhy };
export const cut = <T>(v: T): Cut<T> => ({ ok: true, v });
export const uncut = (why: CutWhy): { ok: false; why: CutWhy } => ({ ok: false, why });

export const CUT_HINT: Record<CutWhy | CutNote, string> = {
  'no-section': 'Mặt phẳng này không cắt khối. Em kéo nó lại gần khối.',
  'one-point': 'Mặt phẳng này chỉ chạm khối tại một điểm nên không tách được.',
  'touch-line': 'Mặt phẳng này chỉ chạm khối dọc một cạnh nên không tách được.',
  'on-face': 'Mặt phẳng này trùng với một mặt của khối nên không tách được.',
  'bad-anchor': 'Các điểm đã chọn chưa xác định được một mặt phẳng.',
  'through-vertex': 'Mặt cắt đi qua đỉnh của khối.',
  'through-edge': 'Mặt cắt đi qua một cạnh của khối.',
};
