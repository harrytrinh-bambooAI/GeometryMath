import { Link } from 'react-router';
import { MathText } from '../../../shared/math/MathText.tsx';
import { Icon } from '../../../shared/ui/Icon.tsx';
import type { LayerRequest } from './types.ts';

const EXAMPLE_SHOWN = 'Tạo bài hình chóp $S.ABC$ đáy tam giác cân, $SA$ vuông góc đáy, $H, K$ là trung điểm $SB, SC$.';
const EXAMPLE = 'Tạo bài hình chóp S.ABC đáy tam giác cân, SA vuông góc đáy, H, K là trung điểm SB, SC.';
const SHAPES: Array<[string, Record<string, string>]> = [
  ['Hình chóp', { H: 'H.CHOP' }],
  ['Lăng trụ', { H: 'H.LT' }],
  ['Hộp / lập phương', { H: 'H.HOP' }],
  ['Trụ, nón, cầu', { M: 'M.TRON-XOAY' }],
];

/** Mở màn (mock s1): gõ điều kiện, tải ảnh (FE-2), chọn từng tầng. */
export function Start({ busy, onExample, onPick }: { busy: boolean; onExample: (text: string) => void; onPick: (body: LayerRequest) => void }) {
  return (
    <div className="lg-starts" data-testid="s2e4-lego-start">
      <section className="card s2e4-card">
        <h2 className="s2e4-h">Gõ điều kiện</h2>
        <p className="lg-small">Viết vào ô "Yêu cầu của thầy cô" như nói với đồng nghiệp: hình gì, đáy gì, vuông góc ở đâu, hỏi gì.</p>
        <p className="lg-example">
          <MathText text={EXAMPLE_SHOWN} inline />
        </p>
        <button type="button" className="btn ghost" onClick={() => onExample(EXAMPLE)} data-testid="s2e4-lego-example">
          <Icon name="pencil" />
          Dùng câu ví dụ
        </button>
        <Link className="lg-link" to="/gv/them-de" data-testid="s2e4-lego-old-add">
          <Icon name="file" />
          Dán chữ / nạp tệp
        </Link>
      </section>
      <section className="card s2e4-card">
        <h2 className="s2e4-h">Tải ảnh đề</h2>
        <p className="lg-small">Một ảnh đề bài, JPG hoặc PNG, tối đa 5 MB.</p>
        <p className="lg-small">Chỉ chụp đề bài, không chụp bài làm hay tên học sinh.</p>
        {/* FE-2: lego/ImageDrop thay nút này. */}
        <button type="button" className="btn ghost" disabled data-testid="s2e4-lego-image">
          <Icon name="camera" />
          Chọn ảnh (sắp có)
        </button>
      </section>
      <section className="card s2e4-card">
        <h2 className="s2e4-h">Chọn từng tầng</h2>
        <p className="lg-small">Bắt đầu từ hình; mỗi lượt hệ thống hỏi thêm một câu.</p>
        {SHAPES.map(([label, layers]) => (
          <button type="button" key={label} className="btn ghost" disabled={busy} onClick={() => onPick({ layers })}>
            <Icon name="cube" />
            {label}
          </button>
        ))}
      </section>
    </div>
  );
}
