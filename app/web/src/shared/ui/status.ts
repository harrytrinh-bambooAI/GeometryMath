/**
 * Trạng thái chưa sẵn sàng (K-GEODEMO3): chữ, biểu tượng, chú giải. Thuần để chạy `node --test`; phần vẽ ở Soon.tsx.
 * - soon: "Sắp có": chưa làm, KHÔNG bấm được.
 * - trial: "Thử nghiệm": dùng được, còn đang thử (cờ máy chủ tắt mặc định).
 */
export const UNREADY = {
  soon: { label: 'Sắp có', icon: 'schedule', chip: 'chip', hint: 'Sắp có: hiện chưa dùng được.' },
  trial: { label: 'Thử nghiệm', icon: 'info', chip: 'chip yel', hint: 'Thử nghiệm: tính năng còn đang hoàn thiện.' },
} as const;

export type UnreadyKind = keyof typeof UNREADY;

/**
 * Thuộc tính cho phần tử "Sắp có" (nút, mục, thẻ). Dùng aria-disabled thay cho `disabled` để bàn phím và trình đọc
 * màn hình vẫn tới được và đọc chú giải; phần tử mang thuộc tính này KHÔNG được gắn onClick.
 */
export const soonProps = (hint: string = UNREADY.soon.hint) =>
  ({ 'aria-disabled': true, title: hint, 'data-status': 'soon' }) as const;

/** Máy chủ báo đang chạy AI giả lập (K-GEODEMO3 mục 17). */
export const MOCK_AI_NOTE = 'Đang dùng câu trả lời mẫu';
