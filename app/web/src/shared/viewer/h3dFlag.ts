/** Cờ các công cụ đợt 1 (H1-12), mặc định tắt. Bật trên máy: `localStorage.setItem('geo.h3d', '1')` rồi tải lại. */
export function h3dEnabled(): boolean {
  try {
    return globalThis.localStorage?.getItem('geo.h3d') === '1';
  } catch {
    return false;
  }
}
