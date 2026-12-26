import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { ICONS } from '../shared/ui/icons.ts';
import { SHORTCUTS } from './shortcuts.ts';

describe('lối tắt trang Tổng quan /gv, /hs (K-GEODEMO3)', () => {
  it('không lộ mã nội bộ, không số màn', () => {
    for (const s of [...SHORTCUTS.gv, ...SHORTCUTS.hs]) {
      assert.doesNotMatch(`${s.title} ${s.note}`, /\bE[1-7]\b|S\d-?E\d|\bUS-|\d+ màn|chặng/i);
    }
  });

  it('mỗi vùng có lối tắt, đường dẫn không trùng, biểu tượng có trong font', () => {
    for (const list of [SHORTCUTS.gv, SHORTCUTS.hs]) {
      assert.ok(list.length >= 4);
      assert.equal(new Set(list.map((s) => s.to)).size, list.length);
      for (const s of list) assert.ok(ICONS[s.icon] && s.title && s.note);
    }
  });
});
