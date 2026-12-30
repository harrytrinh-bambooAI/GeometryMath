/** Thông điệp của bộ xem (nguyên văn `work/05_dictionary.md`, chép trong `E3/stories_ac.md`). */
export const VIEWER_MSG = {
  '19': 'Giá trị phải là số lớn hơn 0.',
  '23': 'Hai đường thẳng này chéo nhau nên không có giao điểm.',
  '24': 'Đây là số đề hỏi, em tự tính nhé. Số sẽ hiện khi lời giải mở.',
  '25': 'Ba điểm thẳng hàng nên chưa xác định được mặt phẳng.',
  '26': 'Điểm này đã có trên hình.',
} as const;
export type ViewerMsgCode = keyof typeof VIEWER_MSG;

/** Câu không có mã trong từ điển (hướng dẫn thao tác, không phải lỗi nghiệp vụ). */
export const VIEWER_TEXT = {
  hardDirection: 'Hướng này khó kéo. Em xoay hình một chút rồi kéo tiếp.',
  oneTangent: 'Qua điểm ngoài cầu có vô số tiếp tuyến; máy vẽ một đường, chạm cầu ở phía trên cao nhất.',
  /** Cạnh ổ khoá: còn đo được gì. */
  lockedKind: (angle: boolean, length: boolean): string =>
    angle && length
      ? 'Góc và độ dài đang khoá để em tự tính. Số sẽ hiện khi lời giải mở.'
      : angle
        ? 'Số đo góc đang khoá để em tự tính. Em vẫn đo được độ dài.'
        : length
          ? 'Độ dài đang khoá để em tự tính. Em vẫn đo được góc.'
          : 'Lời giải còn khoá nên số này chưa hiện.',
  unknownAsked: 'Chưa xác định được đại lượng đề hỏi nên số đo được giữ kín đến khi lời giải mở.',
  parallel: 'Hai đường thẳng này song song nên không có giao điểm.',
  pickTwoPoints: 'Chạm điểm thứ hai để vẽ đoạn, hoặc chạm hai đường để tìm giao điểm.',
  pickLine: 'Chạm một cạnh hoặc đoạn để thêm điểm trên đó.',
  angleNeedsPoints: 'Đo góc: chạm lần lượt ba điểm, điểm giữa là đỉnh góc.',
  renamed: (list: string) => `Đỉnh mới trùng tên điểm bạn đã đặt: đổi ${list}.`,
} as const;
