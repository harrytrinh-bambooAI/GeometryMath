import { FeatureGate } from '../../shared/flags/useFeatures.tsx';
import type { FeatureModule } from '../types.ts';
import { GradedPage } from './assign/GradedPage.tsx';
import { RubricPage } from './rubric/RubricPage.tsx';
import { SubmitPage } from './submit/SubmitPage.tsx';
import { QueuePage } from './queue/QueuePage.tsx';
import { ReviewPage } from './review/ReviewPage.tsx';
import { ResultPage } from './return/ResultPage.tsx';
import './rubric/s5e4.css';

/**
 * S5-E4 — Rubric, bài có chấm, nộp bài viết tay, chấm tay, trả bài. Chỗ cắm rỗng do T-261128-51 tạo; chủ: T-261128-57, 59, 60 (cờ geo.s5.grading.enabled) (PLAN_code-s5 §5).
 *   /gv/rubric          C5-02 "Rubric" (US-S5E4-01) — T-261128-57
 *   /gv/bai-co-cham     C5-01 "Bài có chấm" (US-S5E4-02) — T-261128-57
 *   /hs/nop-bai         C5-03 "Nộp bài" (US-S5E4-03, 09) — T-261128-59
 *   /gv/hang-cho        C5-04 "Hàng chờ chấm" + Trả bài / Thu hồi (US-S5E4-05, 07) — T-261128-60
 *   /gv/cham/:id        C5-05 "Chấm tay" (US-S5E4-06) — T-261128-60
 *   /hs/ket-qua         C5-06 "Kết quả" (US-S5E4-07) — T-261128-60
 * Cờ tắt ở máy chủ: mục rail ẩn, mở thẳng đường dẫn thì hiện "Tính năng chưa bật" (shared/flags); cờ bật thì gắn
 * nhãn "Thử nghiệm" (K-GEODEMO3 mục 15).
 * Thêm màn: khai báo route/mục rail ở đây (path tương đối của /gv hoặc /hs), data-testid bắt đầu bằng 's5e4-'.
 * Không sửa features/index.ts, types.ts, router.tsx.
 */
export const feature: FeatureModule = {
  id: 's5e4',
  title: 'Rubric, bài có chấm, nộp bài viết tay, chấm tay, trả bài',
  teacherRoutes: [
    { path: 'rubric', element: <FeatureGate need="grading"><RubricPage /></FeatureGate> },
    { path: 'bai-co-cham', element: <FeatureGate need="grading"><GradedPage /></FeatureGate> },
    { path: 'hang-cho', element: <FeatureGate need="grading"><QueuePage /></FeatureGate> },
    { path: 'cham/:id', element: <FeatureGate need="grading"><ReviewPage /></FeatureGate> },
  ],
  studentRoutes: [
    { path: 'nop-bai', element: <FeatureGate need="grading"><SubmitPage /></FeatureGate> },
    { path: 'ket-qua', element: <FeatureGate need="grading"><ResultPage /></FeatureGate> },
  ],
  teacherNav: [
    { to: 'rubric', label: 'Rubric', testId: 's5e4-nav-rubric', icon: 'check', status: 'trial', needs: 'grading' },
    { to: 'bai-co-cham', label: 'Bài chấm', testId: 's5e4-nav-bai-co-cham', icon: 'assign', status: 'trial', needs: 'grading' },
    { to: 'hang-cho', label: 'Hàng chờ', testId: 's5e4-nav-hang-cho', icon: 'pencil', status: 'trial', needs: 'grading' },
  ],
  studentNav: [
    { to: 'nop-bai', label: 'Nộp bài', testId: 's5e4-nav-nop-bai', icon: 'camera', status: 'trial', needs: 'grading' },
    { to: 'ket-qua', label: 'Kết quả', testId: 's5e4-nav-ket-qua', icon: 'chart', status: 'trial', needs: 'grading' },
  ],
};
