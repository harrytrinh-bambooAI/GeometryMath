import { FeatureGate } from '../../shared/flags/useFeatures.tsx';
import type { FeatureModule } from '../types.ts';
import { AssignHub } from './AssignHub.tsx';
import { LibraryPage } from './library/LibraryPage.tsx';
import { ListPage } from './ListPage.tsx';
import { QuizPage } from './QuizPage.tsx';
import { TeacherResultPage } from './TeacherResultPage.tsx';
import './dethi.css';

/**
 * Đề thi bản 1 (K-GEOEX12), công tắc `geo.dethi.quiz.enabled`.
 *   /gv/bai-co-cham          giao bài (mục rail do s5e4 khai, cờ `assign`)
 *   /gv/bai-co-cham/de/:id   kết quả cả lớp, chấm câu trả lời ngắn
 *   /hs/bai-kiem-tra[/:id]   danh sách bài của em, làm bài
 *   /gv/ra-de/thu-vien       chọn câu thư viện, lập / sửa đề nháp (library/; duyệt ở /gv/ra-de/:id của s5e2)
 */
export const feature: FeatureModule = {
  id: 'dethi',
  title: 'Đề thi trắc nghiệm',
  teacherRoutes: [
    { path: 'ra-de/thu-vien', element: <FeatureGate need="quiz"><LibraryPage /></FeatureGate> },
    { path: 'bai-co-cham', element: <FeatureGate need="assign"><AssignHub /></FeatureGate> },
    { path: 'bai-co-cham/de/:id', element: <FeatureGate need="assign"><TeacherResultPage /></FeatureGate> },
  ],
  studentRoutes: [
    { path: 'bai-kiem-tra', element: <FeatureGate need="quiz"><ListPage /></FeatureGate> },
    { path: 'bai-kiem-tra/:id', element: <FeatureGate need="quiz"><QuizPage /></FeatureGate> },
  ],
  studentNav: [{ to: 'bai-kiem-tra', label: 'Bài cần làm', testId: 'dt-nav', icon: 'check', status: 'trial', needs: 'quiz' }],
};
