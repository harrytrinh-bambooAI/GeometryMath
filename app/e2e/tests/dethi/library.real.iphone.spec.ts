import { test } from '../../support/fixtures.ts';
import { libraryRealOff, libraryRealOn } from './library.real.cases.ts';

test.describe('thư viện, máy chủ thật, iPhone', () => {
  test.describe('công tắc bật', libraryRealOn);
  test.describe('công tắc tắt', libraryRealOff);
});
