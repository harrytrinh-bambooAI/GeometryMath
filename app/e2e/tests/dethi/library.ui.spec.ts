import { test } from '../../support/fixtures.ts';
import { libraryCases } from './library.cases.ts';

// ui-chromium: ba cỡ 390 / 768 / 1280; ui-webkit: cỡ của thiết bị (iPad ngang).
const WIDTHS = [390, 768, 1280];
for (const width of WIDTHS) {
  test.describe(`chọn câu và duyệt đề ${width}`, () => {
    test.beforeEach(async ({ page }, info) => {
      test.skip(info.project.name !== 'ui-chromium' && width !== WIDTHS[0], 'WebKit chạy một lượt ở cỡ thiết bị');
      if (info.project.name === 'ui-chromium') await page.setViewportSize({ width, height: width === 390 ? 664 : 900 });
    });
    libraryCases();
  });
}
