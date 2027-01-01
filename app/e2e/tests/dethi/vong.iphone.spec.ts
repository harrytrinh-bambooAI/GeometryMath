import { test } from '../../support/fixtures.ts';
import { loop } from './vong.cases.ts';

// WebKit iPhone 13 (390 px): cả ba em theo cấu hình thiết bị của dự án; thầy cô 1280.
for (const source of ['ngan-hang', 'thu-vien'] as const) {
  test(`K-GEOEX106 · trọn vòng đề thi bản 1, kho ${source}, iPhone`, async ({ browser, request }) => {
    test.skip(process.env.GEO_DT_REAL !== '1', 'máy chủ thật');
    test.setTimeout(300_000);
    await loop(source, browser, request, { a: {}, b: {} });
  });
}
