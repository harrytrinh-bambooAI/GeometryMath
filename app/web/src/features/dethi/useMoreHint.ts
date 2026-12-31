import { useEffect, type RefObject } from 'react';

/** Công thức dài cuộn ngang: đánh dấu phía còn bị che (`data-more`), CSS làm mờ mép phía đó. */
export function useMoreHint(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const mark = () => {
      for (const el of root.querySelectorAll<HTMLElement>('.math')) {
        const left = el.scrollLeft > 1;
        const right = el.scrollWidth - el.clientWidth - el.scrollLeft > 1;
        const more = left && right ? 'both' : left ? 'left' : right ? 'right' : undefined;
        if (more) el.dataset.more = more;
        else delete el.dataset.more;
      }
    };
    mark();
    void document.fonts.ready.then(mark); // phông KaTeX tải sau làm đổi bề rộng
    root.addEventListener('scroll', mark, true);
    const size = new ResizeObserver(mark);
    size.observe(root);
    const content = new MutationObserver(mark);
    content.observe(root, { childList: true, subtree: true });
    return () => {
      root.removeEventListener('scroll', mark, true);
      size.disconnect();
      content.disconnect();
    };
  }, [ref]);
}
