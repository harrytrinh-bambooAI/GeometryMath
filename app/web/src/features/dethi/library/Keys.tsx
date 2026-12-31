import { MathText } from '../../../shared/math/MathText.tsx';
import type { QuestionDto } from '../../s5e2/examApi.ts';

/** Phương án / ý của một câu ở màn duyệt, kèm đáp án bằng chữ (không chỉ màu) khi `show`. */
export function Keys({ q, show }: { q: QuestionDto; show: boolean }) {
  const answer = typeof q.dap_an === 'string' || typeof q.dap_an === 'number' ? String(q.dap_an) : null;
  return (
    <>
      {q.phuong_an && (
        <ul className="s5e2-options" data-math>
          {(['A', 'B', 'C', 'D'] as const).map((k) => (
            <li key={k} className="dt-text">
              <strong>{k}.</strong> <MathText text={q.phuong_an?.[k]} />
              {show && answer === k && <strong className="dt-right"> ✓ Đáp án đúng</strong>}
            </li>
          ))}
        </ul>
      )}
      {q.y && (
        <ul className="s5e2-options" data-math>
          {q.y.map((y) => (
            <li key={y.nhan} className="dt-text">
              {y.nhan}) <MathText text={y.menh_de} />
              {show && typeof y.dung === 'boolean' && (
                <strong className="dt-right">
                  {' '}
                  Đáp án: {y.dung ? 'Đúng' : 'Sai'}
                  {y.ai ? ' (AI giải)' : ''}
                </strong>
              )}
            </li>
          ))}
        </ul>
      )}
      {show && !q.phuong_an && !q.y && answer !== null && (
        <p className="dt-text">
          <strong className="dt-right">Đáp án: </strong>
          <MathText text={answer} />
        </p>
      )}
      {show && q.lam_tron !== undefined && (
        <p className="small muted">
          Làm tròn: {q.lam_tron ? 'Có' : 'Không'}
          {q.lam_tron && q.so_chu_so !== undefined ? ` · Số chữ số thập phân: ${q.so_chu_so}` : ''}
        </p>
      )}
    </>
  );
}
