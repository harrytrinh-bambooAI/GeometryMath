import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { ICONS } from './icons.ts';
import { soonProps, UNREADY } from './status.ts';

describe('trạng thái chưa sẵn sàng (K-GEODEMO3)', () => {
  it('mỗi loại có chữ và biểu tượng nằm trong font, không chỉ phân biệt bằng màu', () => {
    assert.equal(UNREADY.soon.label, 'Sắp có');
    assert.equal(UNREADY.trial.label, 'Thử nghiệm');
    assert.notEqual(UNREADY.soon.icon, UNREADY.trial.icon);
    for (const s of Object.values(UNREADY)) assert.ok(ICONS[s.icon] && s.hint.length > 0);
  });

  it('phần tử "Sắp có" mang aria-disabled và chú giải bằng chữ', () => {
    assert.deepEqual(soonProps(), { 'aria-disabled': true, title: UNREADY.soon.hint, 'data-status': 'soon' });
    assert.equal(soonProps('Sắp có: giao bài từ màn này.').title, 'Sắp có: giao bài từ màn này.');
  });
});
