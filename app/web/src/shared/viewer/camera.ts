import { OrthographicCamera, Vector3 } from 'three';
import { add, cross, dot, norm, scale, sub, unit, type Vec3 } from './geometry.ts';

/**
 * Góc nhìn của bộ xem: chiếu song song (đúng quy ước vẽ hình không gian ở trường; "Nhìn từ trên" cho S trùng A).
 * Trục z của đề hướng lên. yaw quay quanh trục thẳng đứng, pitch là độ ngẩng, zoom là hệ số phóng,
 * panX/panY là độ dời màn hình (px) khi thu phóng quanh điểm giữa hai ngón hoặc con trỏ.
 * Phép chiếu dùng OrthographicCamera của Three.js (ghim 0.187.0).
 */
export interface ViewState {
  yaw: number;
  pitch: number;
  zoom: number;
  panX: number;
  panY: number;
  /** Lật úp: hình quay 180° quanh hướng nhìn. Không lật thì KHÔNG có khóa này (góc nhìn cũ giữ nguyên dạng). */
  roll?: boolean;
}

/** Góc nhìn lúc mới mở (khung mvp-05: A ở phía sau, SA, AB, AD khuất). */
export const DEFAULT_VIEW: ViewState = { yaw: 30, pitch: 20, zoom: 1, panX: 0, panY: 0 };
export const VIEW_PRESETS = {
  front: { yaw: -90, pitch: 0 },
  back: { yaw: 90, pitch: 0 },
  left: { yaw: 180, pitch: 0 },
  right: { yaw: 0, pitch: 0 },
  top: { yaw: -90, pitch: 90 },
  bottom: { yaw: -90, pitch: -90 },
} as const;
export type ViewPreset = keyof typeof VIEW_PRESETS;
/** Giới hạn thu phóng (D-GEO-117: nguồn không cho số; chọn để ở hai đầu vẫn thấy hình). */
export const ZOOM_MIN = 0.4;
export const ZOOM_MAX = 4;
export const PITCH_LIMIT = 89.9;

const rad = (d: number) => (d * Math.PI) / 180;

/** Hướng từ tâm hình tới mắt nhìn. */
export function eyeDir(v: Pick<ViewState, 'yaw' | 'pitch'>): Vec3 {
  const y = rad(v.yaw);
  const p = rad(v.pitch);
  return [Math.cos(p) * Math.cos(y), Math.cos(p) * Math.sin(y), Math.sin(p)];
}
export function rightDir(v: Pick<ViewState, 'yaw' | 'roll'>): Vec3 {
  const y = rad(v.yaw);
  const k = v.roll ? -1 : 1;
  return [-k * Math.sin(y), k * Math.cos(y), 0];
}
export const upDir = (v: Pick<ViewState, 'yaw' | 'pitch' | 'roll'>): Vec3 => cross(eyeDir(v), rightDir(v));

export const clampZoom = (z: number) => Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, z));
export const clampPitch = (p: number) => Math.min(PITCH_LIMIT, Math.max(-PITCH_LIMIT, p));
export const wrapYaw = (y: number) => ((((y + 180) % 360) + 360) % 360) - 180;

export interface Projector {
  /** Tọa độ màn hình (px, gốc trái trên của khung) và độ sâu (lớn hơn = gần mắt hơn). */
  project(p: Vec3): { x: number; y: number; depth: number };
  eye: Vec3;
  /** Số px cho một đơn vị độ dài ở zoom hiện tại. */
  pxPerUnit: number;
  width: number;
  height: number;
}

/**
 * Dựng phép chiếu cho khung w×h. `center`/`radius`: tâm và bán kính bao của hình gốc (không đổi khi vẽ thêm,
 * để đối tượng vẽ thêm không làm hình nhảy).
 */
export function makeProjector(view: ViewState, w: number, h: number, center: Vec3, radius: number): Projector {
  const base = (0.4 * Math.min(w, h)) / Math.max(radius, 1e-6);
  const s = base * view.zoom;
  const eye = eyeDir(view);
  const up = upDir(view);
  const cam = new OrthographicCamera(-w / 2 / s, w / 2 / s, h / 2 / s, -h / 2 / s, 0.01, 1000);
  const c = new Vector3(...center);
  cam.up.set(...up);
  cam.position.copy(c).addScaledVector(new Vector3(...eye), 100);
  cam.lookAt(c);
  cam.updateMatrixWorld(true);
  cam.updateProjectionMatrix();
  const v = new Vector3();
  return {
    eye,
    pxPerUnit: s,
    width: w,
    height: h,
    project(p: Vec3) {
      v.set(p[0], p[1], p[2]).project(cam);
      return {
        x: ((v.x + 1) / 2) * w + view.panX,
        y: ((1 - v.y) / 2) * h + view.panY,
        depth: dot(sub(p, center), eye),
      };
    },
  };
}

/**
 * Khung đổi cỡ có cần căn lại hình không (so với cỡ ở lần căn trước, không so từng bước). `foot`: chiều cao phần dưới khung
 * (nhãn số đo, thanh công cụ, câu báo). Phần đó cao thêm vài chục px thì khung thấp đi đúng chừng ấy: căn lại lúc này làm
 * vật nhảy khỏi chỗ em sắp chạm, nên giữ nguyên. Xoay máy, mở bảng, bàn phím (đổi bề ngang hoặc cả hai phần) thì căn lại;
 * phần dưới khung lấn quá 48px (bảng mặt cắt) cũng căn lại để nhãn không bị cắt.
 */
export function needsRefit(last: { w: number; h: number; foot: number }, next: { w: number; h: number; foot: number }): boolean {
  const dh = Math.abs(next.h - last.h);
  return Math.abs(next.w - last.w) > 20 || dh > 48 || (dh > 20 && Math.abs(next.h + next.foot - last.h - last.foot) > 20);
}

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}
/** Nhãn đỉnh: chữ rộng `w`×`h`, lệch (dx, dy) px so với điểm `at` (điểm co giãn theo zoom, chữ thì không). */
export interface FitLabel {
  at: { x: number; y: number };
  dx: number;
  dy: number;
  w: number;
  h: number;
}
const FIT_MIN = 0.1;
/**
 * Căn hình vào khung w×h (UX mục 12). `shape` và `at` là px tính từ tâm khung khi zoom = 1, không dời. Hình vừa phần
 * khung trừ lề; nhãn nào chạm mép hoặc nút (`obstacles`) thì dời trái, chưa đủ thì thu nhỏ từng 4 %. Góc xoay giữ nguyên.
 */
export function fitView(
  shape: ReadonlyArray<{ x: number; y: number }>,
  labels: readonly FitLabel[],
  obstacles: readonly Rect[],
  w: number,
  h: number,
  view: ViewState,
): ViewState {
  if (!shape.length || w <= 0 || h <= 0) return view;
  const side = w <= 420 ? 30 : 60;
  const xs = shape.map((p) => p.x);
  const ys = shape.map((p) => p.y);
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  // căn tự động được thu nhỏ quá mức người dùng tự thu: khối kéo dài có thể to hơn khung nhiều lần
  let zoom = Math.min(ZOOM_MAX, Math.max(FIT_MIN, Math.min((w - 2 * side) / Math.max(x1 - x0, 1), (h - 66) / Math.max(y1 - y0, 1))));
  for (;;) {
    const panX = (-zoom * (x0 + x1)) / 2;
    const panY = (32 - 34) / 2 - (zoom * (y0 + y1)) / 2;
    const boxes = labels.map((l) => ({ x: w / 2 + panX + zoom * l.at.x + l.dx - l.w / 2, y: h / 2 + panY + zoom * l.at.y + l.dy - l.h / 2, w: l.w, h: l.h }));
    // dời trái đủ để nhãn thoát nút và mép phải, miễn không đẩy nhãn khác qua mép trái
    const over = boxes.map((b) => {
      const past = obstacles.filter((o) => b.x < o.x + o.w && o.x < b.x + b.w && b.y < o.y + o.h && o.y < b.y + b.h).map((o) => b.x + b.w - o.x + 1);
      return Math.max(0, b.x + b.w - w, ...past);
    });
    const need = Math.max(0, ...over);
    const room = Math.max(0, Math.min(...boxes.map((b) => b.x), w));
    const inside = boxes.every((b) => b.x >= 0 && b.y >= 0 && b.y + b.h <= h);
    if ((inside && need <= room) || zoom <= FIT_MIN) return { ...view, zoom, panX: panX - Math.min(need, room), panY };
    zoom = Math.max(FIT_MIN, zoom * 0.96);
  }
}

/** Thu phóng quanh điểm (fx, fy) của khung: điểm dưới ngón tay/con trỏ đứng yên. */
export function zoomAround(view: ViewState, factor: number, fx: number, fy: number, w: number, h: number): ViewState {
  const z = clampZoom(view.zoom * factor);
  const k = z / view.zoom;
  if (k === 1) return view;
  // vị trí màn hình = tâm khung + pan + zoom * (tọa độ chưa phóng): giữ (fx, fy) cố định
  const cx = w / 2 + view.panX;
  const cy = h / 2 + view.panY;
  let panX = fx - (fx - cx) * k - w / 2;
  let panY = fy - (fy - cy) * k - h / 2;
  // giữ tâm hình trong khung (US-GEO-301-FC1: ở hai đầu vẫn thấy một phần hình)
  panX = Math.max(-w / 2, Math.min(w / 2, panX));
  panY = Math.max(-h / 2, Math.min(h / 2, panY));
  return { ...view, zoom: z, panX, panY };
}

function upright(v: ViewState): ViewState {
  const c = { ...v };
  delete c.roll;
  return c;
}

/** Một trong sáu hướng nhìn: bỏ lật, giữ thu phóng và độ dời. */
export const presetView = (v: ViewState, k: ViewPreset): ViewState => ({ ...upright(v), ...VIEW_PRESETS[k] });

/** Lật úp / lật lại: cả độ dời cũng đổi dấu nên hình quay đúng 180° quanh giữa khung, lật hai lần về như cũ. */
export function flipView(v: ViewState): ViewState {
  const flipped = { ...upright(v), panX: 0 - v.panX, panY: 0 - v.panY };
  return v.roll ? flipped : { ...flipped, roll: true };
}

/** Kéo một ngón (dx, dy px): xoay; khi hình đang lật thì đảo chiều để vẫn đi theo ngón tay. */
export function rotateBy(v: ViewState, dx: number, dy: number): ViewState {
  const k = v.roll ? -0.4 : 0.4;
  return { ...v, yaw: wrapYaw(v.yaw - dx * k), pitch: clampPitch(v.pitch + dy * k) };
}

/** Dời khung; tâm hình luôn còn trong khung. */
export function panBy(v: ViewState, dx: number, dy: number, w: number, h: number): ViewState {
  const clamp = (x: number, m: number) => Math.min(m, Math.max(-m, x));
  return { ...v, panX: clamp(v.panX + dx, w / 2), panY: clamp(v.panY + dy, h / 2) };
}

/** Hai ngón: điểm giữa đi từ `from` tới `to` (dời khung) và khoảng cách nhân `factor` (thu phóng quanh `to`). */
export function twoFinger(v: ViewState, from: { x: number; y: number }, to: { x: number; y: number }, factor: number, w: number, h: number): ViewState {
  return zoomAround(panBy(v, to.x - from.x, to.y - from.y, w, h), factor, to.x, to.y, w, h);
}

/**
 * Nhìn thẳng một mặt (đa giác `poly`): hướng nhìn trùng pháp tuyến, đứng ở phía ngoài khối (`center`: tâm hình);
 * mặt đi qua tâm thì giữ phía đang đứng. Độ dời về 0 để hình nằm giữa khung.
 */
export function faceView(v: ViewState, poly: Vec3[], center: Vec3): ViewState {
  // pháp tuyến Newell: đúng cả với mặt lõm và khi ba đỉnh đầu thẳng hàng
  let n: Vec3 = [0, 0, 0];
  for (let i = 0; i < poly.length; i++) n = add(n, cross(sub(poly[i]!, center), sub(poly[(i + 1) % poly.length]!, center)));
  if (norm(n) < 1e-12) return v;
  n = unit(n);
  let side = dot(n, sub(poly[0]!, center));
  if (Math.abs(side) < 1e-9) side = dot(n, eyeDir(v));
  if (side < 0) n = scale(n, -1);
  const flat = Math.hypot(n[0], n[1]);
  const deg = 180 / Math.PI;
  return { ...upright(v), yaw: flat < 1e-9 ? -90 : Math.atan2(n[1], n[0]) * deg, pitch: Math.atan2(n[2], flat) * deg, panX: 0, panY: 0 };
}
