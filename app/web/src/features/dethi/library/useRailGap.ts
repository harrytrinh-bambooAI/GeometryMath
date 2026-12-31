import { useEffect, type RefObject } from 'react';

/**
 * Điện thoại: thanh điều hướng của khung dính đáy, cao tuỳ nhãn. Đo nó để thanh của màn này nằm ngay trên
 * (`--dt-rail`, chỉ dùng trong media ≤ 720 px ở library.css).
 */
export function useRailGap(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const rail = document.querySelector<HTMLElement>('.shell > .rail');
    const el = ref.current;
    if (!rail || !el) return;
    const size = new ResizeObserver(() => el.style.setProperty('--dt-rail', `${rail.offsetHeight}px`));
    size.observe(rail);
    return () => size.disconnect();
  }, [ref]);
}
