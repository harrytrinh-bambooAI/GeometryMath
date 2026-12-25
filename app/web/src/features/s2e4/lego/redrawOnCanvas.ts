/** Vẽ lại ảnh qua canvas (tách khỏi prepareImage.ts để phần thuần chạy được bằng node). */
import { ImageRejected, JPEG_QUALITY, type Redraw } from './prepareImage.ts';

const failed = () => new ImageRejected('Máy không xử lý được ảnh. Hãy gõ lại đề.');

export const redrawOnCanvas: Redraw = async (file, width, height) => {
  const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' });
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d');
  if (!context) throw failed();
  context.fillStyle = '#fff'; // PNG trong suốt thành nền trắng
  context.fillRect(0, 0, width, height);
  context.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(failed())), 'image/jpeg', JPEG_QUALITY);
  });
};
