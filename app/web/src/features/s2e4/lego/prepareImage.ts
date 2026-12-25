/**
 * Chuẩn bị ảnh đề trước khi tải lên (TECH-LEGO-UX §3(e)). Máy chủ xoá EXIF mà không xoay điểm ảnh, nên ảnh có hướng
 * EXIF khác 1 hoặc cạnh dài quá 2576 px được vẽ lại ĐÚNG CHIỀU thành JPEG; ảnh khác giữ NGUYÊN byte (vẽ lại mọi ảnh
 * sẽ xoá dấu dùng cho AI giả lập trong e2e).
 */
import { MAX_IMAGE_BYTES, MSG } from '../../s2e3/logic.ts';

export const MAX_EDGE = 2576;
export const JPEG_QUALITY = 0.9;

export class ImageRejected extends Error {}

export interface ImageInfo {
  type: 'image/jpeg' | 'image/png';
  width: number;
  height: number;
}

/** Vẽ lại ảnh (đã áp hướng EXIF) ở kích thước đích. */
export type Redraw = (file: Blob, width: number, height: number) => Promise<Blob>;

/** Các đoạn đầu của JPEG (đến SOS / EOI): [mã, vị trí dữ liệu, độ dài dữ liệu]. */
function segments(b: Uint8Array): Array<[number, number, number]> {
  const out: Array<[number, number, number]> = [];
  if (b[0] !== 0xff || b[1] !== 0xd8) return out;
  let i = 2;
  while (i + 4 <= b.length && b[i] === 0xff) {
    const marker = b[i + 1]!;
    if (marker === 0xff) {
      i += 1; // byte đệm
      continue;
    }
    if (marker === 0xd9 || marker === 0xda) break;
    const length = (b[i + 2]! << 8) | b[i + 3]!;
    out.push([marker, i + 4, length - 2]);
    i += 2 + length;
  }
  return out;
}

/** Thẻ Orientation (0x0112) trong IFD0 của khối Exif; không có thì 1. */
export function readExifOrientation(b: Uint8Array): number {
  for (const [marker, at, length] of segments(b)) {
    if (marker !== 0xe1 || length < 14 || String.fromCharCode(...b.subarray(at, at + 4)) !== 'Exif') continue;
    const tiff = at + 6;
    const little = b[tiff] === 0x49;
    const view = new DataView(b.buffer, b.byteOffset, b.byteLength);
    try {
      const ifd = tiff + view.getUint32(tiff + 4, little);
      const count = view.getUint16(ifd, little);
      for (let n = 0; n < count; n++) {
        const entry = ifd + 2 + n * 12;
        if (view.getUint16(entry, little) !== 0x0112) continue;
        const value = view.getUint16(entry + 8, little);
        return value >= 1 && value <= 8 ? value : 1;
      }
    } catch {
      return 1; // khối Exif bị cắt
    }
  }
  return 1;
}

const isPng = (b: Uint8Array) => b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47;

/** Loại và kích thước lưu trong tệp (chưa áp hướng); null = không phải JPG / PNG đọc được. */
export function imageInfo(b: Uint8Array): ImageInfo | null {
  if (isPng(b) && b.length >= 24) {
    const view = new DataView(b.buffer, b.byteOffset, b.byteLength);
    return { type: 'image/png', width: view.getUint32(16), height: view.getUint32(20) };
  }
  // SOF0…SOF15, trừ DHT (C4), JPG (C8), DAC (CC)
  const sof = segments(b).find(([m]) => m >= 0xc0 && m <= 0xcf && m !== 0xc4 && m !== 0xc8 && m !== 0xcc);
  if (!sof) return null;
  const at = sof[1];
  return { type: 'image/jpeg', height: (b[at + 1]! << 8) | b[at + 2]!, width: (b[at + 3]! << 8) | b[at + 4]! };
}

const megabytes = (n: number) => (Math.ceil((n / 1_048_576) * 10) / 10).toFixed(1).replace('.', ',');

export async function prepareImage(file: Blob, redraw: Redraw): Promise<Blob> {
  if (file.size > MAX_IMAGE_BYTES) throw new ImageRejected(`Ảnh ${megabytes(file.size)} MB, quá giới hạn 5 MB nên chưa được gửi.`);
  const bytes = new Uint8Array(await file.arrayBuffer());
  const info = imageInfo(bytes);
  if (!info) {
    const jpegOrPng = isPng(bytes) || (bytes[0] === 0xff && bytes[1] === 0xd8);
    throw new ImageRejected(jpegOrPng ? 'Ảnh bị hỏng, không đọc được. Hãy chọn ảnh khác.' : `${MSG.badType}.`);
  }
  const orientation = info.type === 'image/jpeg' ? readExifOrientation(bytes) : 1;
  const scale = Math.min(1, MAX_EDGE / Math.max(info.width, info.height));
  if (orientation === 1 && scale === 1) return file;
  const sideways = orientation >= 5;
  const width = Math.round((sideways ? info.height : info.width) * scale);
  const height = Math.round((sideways ? info.width : info.height) * scale);
  return redraw(file, width, height);
}
