import { FeatureGate } from '../../shared/flags/useFeatures.tsx';
import type { FeatureModule } from '../types.ts';
import { NoticePage } from './NoticePage.tsx';
import { ClassErrorsPage } from './insights/ClassErrorsPage.tsx';
import './s5e5.css';

/**
 * S5-E5 — Thông báo do trợ lý soạn, lỗi sai của lớp, công tắc và hạn mức AI. Chỗ cắm rỗng do T-261128-51 tạo; chủ: T-261128-55, 64 (insights/) (PLAN_code-s5 §5).
 *   /gv/tro-ly/thong-bao   "Trợ lý · Thông báo" (US-S5E5-01) + AI của lớp: công tắc, lượt 30 ngày (US-S5E5-04) — T-261128-55
 *   /gv/bai-co-cham/:id/loi-cua-lop   "Cả lớp hay sai ở đâu" + "Nên nhắc lại trên lớp" (US-S5E5-02, 03) — T-261128-64
 * Thêm màn: khai báo route/mục rail ở đây (path tương đối của /gv hoặc /hs), data-testid bắt đầu bằng 's5e5-'.
 * Không sửa features/index.ts, types.ts, router.tsx.
 */
export const feature: FeatureModule = {
  id: 's5e5',
  title: 'Thông báo do trợ lý soạn, lỗi sai của lớp, công tắc và hạn mức AI',
  teacherRoutes: [
    { path: 'tro-ly/thong-bao', element: <NoticePage /> },
    { path: 'bai-co-cham/:id/loi-cua-lop', element: <FeatureGate need="grading"><ClassErrorsPage /></FeatureGate> },
  ],
  studentRoutes: [],
  teacherNav: [{ to: 'tro-ly/thong-bao', label: 'Thông báo', testId: 's5e5-nav-thong-bao', icon: 'send' }],
  studentNav: [],
};
