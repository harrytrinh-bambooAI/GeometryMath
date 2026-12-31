import { test } from '../../support/fixtures.ts';
import { libraryRealOff, libraryRealOn } from './library.real.cases.ts';

// ui-chromium: 390 và 1280; ui-webkit: cỡ của thiết bị (iPad ngang).
const WIDTHS = [390, 1280];
for (const width of WIDTHS) {
  test.describe(`thư viện, máy chủ thật ${width}`, () => {
    test.beforeEach(async ({ page }, info) => {
      test.skip(info.project.name !== 'ui-chromium' && width !== WIDTHS[0], 'WebKit chạy một lượt ở cỡ thiết bị');
      if (info.project.name === 'ui-chromium') await page.setViewportSize({ width, height: width === 390 ? 664 : 900 });
    });
    test.describe('công tắc bật', libraryRealOn); // test.skip của mỗi lượt chỉ có hiệu lực trong khối của nó
    test.describe('công tắc tắt', libraryRealOff);
  });
}
