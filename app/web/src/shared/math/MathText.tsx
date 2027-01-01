import katex from 'katex';
import 'katex/dist/katex.min.css';
import { createElement, memo } from 'react';
import type { ReactNode } from 'react';
import { latexToPlain, splitMath, spaceRows } from './math.ts';
import { needsBlocks, toBlocks, withoutTables } from './blocks.ts';
import './math.css';

/**
 * T-261128-74 · Component render toán DÙNG CHUNG (KaTeX) cho mọi màn giáo viên + học sinh: đề, phương án, lời giải,
 * gợi ý, kiến thức trọng tâm, giáo án, rubric, thông báo, lỗi sai, trình chiếu... Đoạn `$...$` -> KaTeX; chuỗi là
 * biểu thức trần (phương án "\dfrac{a}{2}") -> KaTeX cả chuỗi; đoạn chữ còn sót lệnh -> ký hiệu Unicode.
 * KaTeX lỗi cú pháp không ném lỗi (throwOnError: false) mà hiện biểu thức màu đỏ; `trust` tắt nên không có HTML lạ.
 * Chỗ không chứa được HTML (<option>, title, aria-label) dùng latexToPlain.
 */
const cache = new Map<string, string>();
function render(src: string, display: boolean): string {
  const key = `${display ? 'D' : 'I'}${src}`;
  let html = cache.get(key);
  if (html === undefined) {
    html = katex.renderToString(spaceRows(src), { throwOnError: false, displayMode: display, strict: 'ignore', output: 'htmlAndMathml' });
    if (cache.size > 2000) cache.clear();
    cache.set(key, html);
  }
  return html;
}

export function mathNodes(text: string | null | undefined): ReactNode[] {
  return splitMath(text).map((s, i) =>
    s.kind === 'text' ? (
      latexToPlain(s.value)
    ) : (
      <span key={i} className={s.display ? 'math math-block' : 'math'} dangerouslySetInnerHTML={{ __html: render(s.value, s.display) }} />
    ),
  );
}

type Props = {
  text: string | null | undefined;
  /** Thẻ bao (mặc định span). */
  as?: 'span' | 'div' | 'p' | 'li' | 'strong' | 'label' | 'h1' | 'h2' | 'h3' | 'h4' | 'td' | 'dd';
  className?: string;
  'data-testid'?: string;
  /**
   * T-261128-79 (UAT-07): nội dung nhiều ý (dòng "1.", "a)", "-"; dãy "1. … 2. …" trong một dòng) hiện thành danh sách
   * (mặc định BẬT). `inline` = giữ một dòng (tiêu đề, nhãn, thẻ đề rút gọn, chỗ chỉ chứa được chữ).
   */
  inline?: boolean;
};

/** Thẻ bao chứa được khối (ul/ol): p/span/strong/label/h* đổi sang div khi nội dung là danh sách. */
const BLOCK_OK = new Set(['div', 'li', 'td', 'dd']);

export const MathText = memo(function MathText({ text, as = 'span', className, inline, ...rest }: Props) {
  const blocks = inline ? null : toBlocks(text);
  if (!blocks || !needsBlocks(blocks)) {
    return createElement(as, { className, 'data-testid': rest['data-testid'] }, ...mathNodes(inline ? withoutTables(text) : text));
  }
  const tag = BLOCK_OK.has(as) ? as : 'div';
  const cls = ['mt-blocks', className].filter(Boolean).join(' ');
  return createElement(
    tag,
    { className: cls, 'data-testid': rest['data-testid'], 'data-blocks': '' },
    ...blocks.map((b, i) =>
      b.kind === 'p' ? (
        <span key={i} className="mt-p">
          {mathNodes(b.text)}{' '}
        </span>
      ) : b.kind === 'table' ? (
        <div key={i} className="mt-table" role="region" aria-label="Bảng số liệu" tabIndex={0}>
          <table>
            <thead>
              <tr>
                {b.head.map((c, j) => (
                  <th key={j} scope="col">
                    <MathText text={c} inline />
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {b.rows.map((r, j) => (
                <tr key={j}>
                  {r.map((c, k) => (
                    <td key={k}>
                      <MathText text={c} inline />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        createElement(
          b.ordered ? 'ol' : 'ul',
          { key: i, className: 'mt-list' },
          ...b.items.map((it, j) => (
            <li key={j}>
              <MathText text={it} />{' '}
            </li>
          )),
        )
      ),
    ),
  );
});

export { latexToPlain, withoutTables };
