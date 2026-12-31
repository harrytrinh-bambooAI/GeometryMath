import { useState } from 'react';
import { useFeatures } from '../../shared/flags/useFeatures.tsx';
import { GradedPage } from '../s5e4/assign/GradedPage.tsx';
import { AssignPage } from './AssignPage.tsx';

/** Màn giao bài dùng chung: trắc nghiệm (cờ quiz) và bài viết tay (cờ chấm ảnh). Cả hai bật mới có tab; mở sẵn "Bài viết tay" để màn đang có không đổi (TC-S5E3-26). */
export function AssignHub() {
  const features = useFeatures();
  const [tab, setTab] = useState<'quiz' | 'paper'>('paper');
  const quiz = !!features?.quizEnabled;
  const paper = !!features?.gradingEnabled;
  if (quiz && paper) {
    return (
      <div className="dt-page">
        <div role="tablist" aria-label="Loại bài" className="dt-row">
          {(
            [
              ['quiz', 'Trắc nghiệm'],
              ['paper', 'Bài viết tay'],
            ] as const
          ).map(([id, label]) => (
            <button key={id} type="button" role="tab" aria-selected={tab === id} className={tab === id ? 'btn dt-touch' : 'btn ghost dt-touch'} onClick={() => setTab(id)} data-testid={`dt-tab-${id}`}>
              {label}
            </button>
          ))}
        </div>
        {tab === 'quiz' ? <AssignPage /> : <GradedPage />}
      </div>
    );
  }
  // không đọc được cờ: giữ màn cũ, máy chủ vẫn chặn
  return quiz ? <AssignPage /> : <GradedPage />;
}
