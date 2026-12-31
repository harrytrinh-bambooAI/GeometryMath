/**
 * Cờ màn dựng hình 3D (H1-12), mặc định BẬT (PO duyệt 31/12, K-GEOH3D75). Tắt trên từng máy:
 * `localStorage.setItem('geo.h3d', '0')` rồi tải lại. Trình duyệt chặn localStorage thì vẫn bật.
 */
export function h3dEnabled(): boolean {
  try {
    return globalThis.localStorage?.getItem('geo.h3d') !== '0';
  } catch {
    return true;
  }
}
