import assert from 'node:assert/strict';
import { test } from 'node:test';
import { imageInfo, MAX_EDGE, prepareImage, readExifOrientation } from './prepareImage.ts';

const u16 = (n: number) => [(n >> 8) & 255, n & 255];
const ascii = (s: string) => [...s].map((c) => c.charCodeAt(0));

/** JPEG tối thiểu: SOI, APP1 Exif (tuỳ chọn, TIFF big/little-endian), SOF0, EOI. */
function jpeg(w: number, h: number, orientation?: number, little = false): Uint8Array<ArrayBuffer> {
  const out = [0xff, 0xd8];
  if (orientation !== undefined) {
    const s = (n: number) => (little ? u16(n).reverse() : u16(n));
    const l = (n: number) => (little ? [n & 255, (n >> 8) & 255, 0, 0] : [0, 0, (n >> 8) & 255, n & 255]);
    const tiff = [...ascii(little ? 'II' : 'MM'), ...s(42), ...l(8), ...s(1), ...s(0x0112), ...s(3), ...l(1), ...s(orientation), 0, 0, ...l(0)];
    const body = [...ascii('Exif'), 0, 0, ...tiff];
    out.push(0xff, 0xe1, ...u16(body.length + 2), ...body);
  }
  out.push(0xff, 0xc0, ...u16(11), 8, ...u16(h), ...u16(w), 1, 1, 0x11, 0, 0xff, 0xd9);
  return new Uint8Array(out);
}
const png = (w: number, h: number) =>
  new Uint8Array([0x89, ...ascii('PNG'), 13, 10, 26, 10, 0, 0, 0, 13, ...ascii('IHDR'), 0, 0, ...u16(w), 0, 0, ...u16(h), 8, 2, 0, 0, 0]);

const never = () => Promise.reject(new Error('không được vẽ lại'));

test('đọc hướng EXIF 1, 3, 6, 8 (cả hai thứ tự byte); không có EXIF là 1', () => {
  for (const o of [1, 3, 6, 8]) {
    assert.equal(readExifOrientation(jpeg(10, 20, o)), o);
    assert.equal(readExifOrientation(jpeg(10, 20, o, true)), o);
  }
  assert.equal(readExifOrientation(jpeg(10, 20)), 1);
  assert.equal(readExifOrientation(png(10, 20)), 1);
});

test('đọc loại và cỡ ảnh từ byte; tệp khác loại trả null', () => {
  assert.deepEqual(imageInfo(jpeg(640, 480, 6)), { type: 'image/jpeg', width: 640, height: 480 });
  assert.deepEqual(imageInfo(png(300, 200)), { type: 'image/png', width: 300, height: 200 });
  assert.equal(imageInfo(new Uint8Array(ascii('%PDF-1.7'))), null);
});

test('ảnh nhỏ, đúng chiều: giữ nguyên byte (không vẽ lại)', async () => {
  for (const bytes of [jpeg(1200, 900), jpeg(1200, 900, 1), png(MAX_EDGE, 100)]) {
    const file = new Blob([bytes]);
    assert.equal(await prepareImage(file, never), file);
  }
});

test('ảnh xoay hoặc quá cỡ cạnh dài: vẽ lại đúng chiều, đúng kích thước', async () => {
  const calls: Array<[number, number]> = [];
  const redraw = (_f: Blob, w: number, h: number) => {
    calls.push([w, h]);
    return Promise.resolve(new Blob(['x']));
  };
  await prepareImage(new Blob([jpeg(4000, 3000, 6)]), redraw); // xoay 90°: đổi rộng, cao
  await prepareImage(new Blob([jpeg(800, 600, 8)]), redraw);
  await prepareImage(new Blob([jpeg(800, 600, 3)]), redraw);
  await prepareImage(new Blob([png(5152, 1000)]), redraw);
  assert.deepEqual(calls, [[1932, 2576], [600, 800], [800, 600], [2576, 500]]);
});

test('tệp sai loại, quá 5 MB, hỏng: từ chối với câu cụ thể', async () => {
  await assert.rejects(prepareImage(new Blob(['%PDF-1.7']), never), { message: 'Chỉ nhận ảnh JPG hoặc PNG.' });
  await assert.rejects(prepareImage(new Blob([new Uint8Array(7_549_747)]), never), {
    message: 'Ảnh 7,2 MB, quá giới hạn 5 MB nên chưa được gửi.',
  });
  await assert.rejects(prepareImage(new Blob([new Uint8Array([0xff, 0xd8, 0xff])]), never), { message: 'Ảnh bị hỏng, không đọc được. Hãy chọn ảnh khác.' });
});
