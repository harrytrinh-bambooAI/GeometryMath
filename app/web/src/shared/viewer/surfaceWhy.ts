/**
 * Mã lí do và câu cho học sinh của các phép dựng trên mặt cong (H4-01…05), cùng mẫu `WHY_HINT` của `construct.ts`.
 * Không phép nào trả NaN hay ném lỗi: hình suy biến luôn ra `{ ok: false, why }`.
 */
export type SurfaceWhy =
  | 'inside'
  | 'on-surface'
  | 'off-surface'
  | 'apex'
  | 'on-base'
  | 'cuts'
  | 'impossible'
  | 'sphere-only'
  | 'no-generator'
  | 'same'
  | 'not-unique'
  | 'no-section'
  | 'one-point'
  | 'touch-line';

export type OnSurface<T> = { ok: true; v: T } | { ok: false; why: SurfaceWhy };
export const got = <T>(v: T): OnSurface<T> => ({ ok: true, v });
export const no = (why: SurfaceWhy): { ok: false; why: SurfaceWhy } => ({ ok: false, why });

export const SURFACE_HINT: Record<SurfaceWhy, string> = {
  inside: 'Điểm này nằm bên trong mặt nên không kẻ được tiếp tuyến hay tiếp diện từ nó.',
  'on-surface': 'Điểm này đang nằm trên mặt. Em dùng tiếp diện tại điểm, hoặc chọn điểm ở ngoài.',
  'off-surface': 'Điểm này không nằm trên mặt đã chọn.',
  apex: 'Tại đỉnh nón có vô số đường sinh nên không xác định được một tiếp diện hay đường sinh.',
  'on-base': 'Điểm này nằm trên mặt đáy, không nằm trên mặt xung quanh.',
  cuts: 'Đường thẳng này cắt vào trong mặt nên không có tiếp diện nào chứa nó.',
  impossible: 'Không có mặt phẳng tiếp xúc nào chứa đường thẳng này.',
  'sphere-only': 'Chỉ mặt cầu mới có đường tròn tiếp điểm. Với nón và trụ, em dựng tiếp diện qua điểm.',
  'no-generator': 'Mặt cầu không có đường sinh.',
  same: 'Hai điểm này đang trùng nhau.',
  'not-unique': 'Hai điểm này đối nhau qua tâm nên có vô số đường tròn lớn đi qua.',
  'no-section': 'Mặt phẳng này không cắt khối.',
  'one-point': 'Mặt phẳng này chỉ chạm khối tại một điểm.',
  'touch-line': 'Mặt phẳng này chỉ chạm khối dọc một đoạn thẳng.',
};
