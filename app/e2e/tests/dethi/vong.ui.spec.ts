import { test } from '../../support/fixtures.ts';
import { loop } from './vong.cases.ts';

// ui-chromium: em A điện thoại 390, em B máy tính 1280. ui-webkit (iPad) bỏ qua; WebKit iPhone ở vong.iphone.spec.ts.
for (const source of ['ngan-hang', 'thu-vien'] as const) {
  test(`K-GEOEX106 · trọn vòng đề thi bản 1, kho ${source}`, async ({ browser, request }, info) => {
    test.skip(process.env.GEO_DT_REAL !== '1' || info.project.name !== 'ui-chromium', 'máy chủ thật, Chromium');
    test.setTimeout(240_000);
    await loop(source, browser, request, {
      a: { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true },
      b: { viewport: { width: 1280, height: 900 } },
    });
  });
}
