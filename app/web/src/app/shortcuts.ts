/**
 * Lối tắt ở trang đầu mỗi vùng (/gv, /hs): CHỈ tính năng "Sẵn sàng" trong artifacts/GEO/demo/FEATURE-GUIDE.md,
 * viết bằng lời thường (K-GEODEMO3 mục 1).
 */
import type { IconName } from '../shared/ui/icons.ts';

export interface Shortcut {
  /** Đường dẫn tương đối trong vùng. */
  to: string;
  title: string;
  note: string;
  icon: IconName;
}

export const SHORTCUTS: Record<'gv' | 'hs', Shortcut[]> = {
  gv: [
    { to: 'kho-de', title: 'Kho đề', note: 'Chọn đề mẫu, xem lời giải và giao cho lớp.', icon: 'file' },
    { to: 'theo-doi', title: 'Theo dõi bài đã giao', note: 'Xem tiến độ của từng em.', icon: 'chart' },
    { to: 'lop-hoc', title: 'Lớp học', note: 'Tạo lớp, phát mã, duyệt học sinh.', icon: 'users' },
    { to: 'bo-bai', title: 'Bộ bài', note: 'Ghép nhiều bài, hẹn giờ mở lời giải.', icon: 'layers' },
    { to: 'ket-qua-lop', title: 'Kết quả lớp', note: 'Bảng kết quả theo học sinh và theo bài.', icon: 'chart' },
    { to: 'bai-luyen', title: 'Bài luyện', note: 'Soạn bài điền đáp số, trắc nghiệm.', icon: 'pencil' },
    { to: 'kho-de-cua-toi', title: 'Kho của tôi', note: 'Đề của thầy cô và Kho chung.', icon: 'layers' },
    { to: 'de-cua-toi', title: 'Đề của tôi', note: 'Các bản nháp đang soạn.', icon: 'file' },
  ],
  hs: [
    { to: 'bai-cua-em', title: 'Bài của em', note: 'Làm bài được giao trên hình 3D.', icon: 'assign' },
    { to: 'bai-luyen', title: 'Bài luyện', note: 'Điền đáp số, trắc nghiệm, xem kết quả.', icon: 'pencil' },
    { to: 'lop-cua-em', title: 'Lớp của em', note: 'Xin vào lớp bằng mã lớp.', icon: 'users' },
    { to: 'bo-bai', title: 'Bộ bài', note: 'Bộ bài của lớp, có hạn nộp.', icon: 'layers' },
    { to: 'thong-bao', title: 'Thông báo', note: 'Tin từ thầy cô và lịch mở lời giải.', icon: 'info' },
    { to: 'lich-su', title: 'Lịch sử hỏi đáp', note: 'Xem lại câu em đã hỏi trợ lý.', icon: 'clock' },
  ],
};
