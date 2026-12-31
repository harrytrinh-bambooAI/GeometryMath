#!/usr/bin/env python3
"""Đếm phủ tiêu chí SC/FC của M1-STORY.md bằng ca trong TC-M1.md. Phiên bản: v1.00 · (QC) Alice.
Chạy từ gốc repo: python3 artifacts/GEO/work/dethi/tools/phu_tc.py [--ghi]
--ghi viết lại mục 4 của TC-M1.md. Thoát 0 khi thiếu: 0 và không có lỗi khác."""
import collections, glob, os, re, sys

D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
APP = os.path.join(D, '../../../../app')
read = lambda p: open(p, encoding='utf-8').read()

story, tc = read(os.path.join(D, 'M1-STORY.md')), read(os.path.join(D, 'TC-M1.md'))
crit = re.findall(r'^- \*\*([A-F]\d\d-(?:SC|FC)\d+)\*\*', story, re.M)
later = set(re.findall(r'^\| ([A-F]\d\d-(?:SC|FC)\d+) \| Bản \d', story, re.M))

errors, cover, ids, ks = [], collections.defaultdict(list), [], set()
for line in tc.splitlines():
    if not line.startswith('| TC-DT-'):
        continue
    c = [x.strip() for x in line.strip().strip('|').split('|')]
    if len(c) != 7:
        errors.append(f'{c[0]}: {len(c)} cột, cần 7')
        continue
    ids.append(c[0])
    ks.update(re.findall(r"\bK\d\d\b", c[3]))
    if not c[5]:
        errors.append(f'{c[0]}: trống cột mong đợi')
    for code in re.split(r',\s*', c[1]):
        if code not in crit:
            errors.append(f'{c[0]}: tiêu chí lạ {code}')
        elif code in later and c[2] != 'Bản 2':
            errors.append(f'{c[0]}: {code} để sau nhưng ưu tiên không phải "Bản 2"')
        cover[code].append(c[0])
errors += [f'trùng mã {i}' for i, n in collections.Counter(ids).items() if n > 1]
errors += [f'thiếu đường K{n:02d}' for n in range(1, 21) if f'K{n:02d}' not in ks]

# tên ca tự động `Lớp#hàm` phải có thật trong mã
java = {os.path.basename(f)[:-5]: f for f in glob.glob(APP + '/server/src/test/java/**/*.java', recursive=True)}
cls = None
for name, method in re.findall(r'`(\w*)#(\w+)`', tc):
    cls = name or cls
    if cls == 'Lớp':
        continue
    if cls not in java or not re.search(rf'void\s+{method}\s*\(', read(java[cls])):
        errors.append(f'ca tự động không có: {cls}#{method}')

missing = [k for k in crit if k not in cover]
table = ['| Tiêu chí | Bản | Ca |', '|---|---|---|'] + [
    f"| {k} | {'2' if k in later else '1'} | {', '.join(cover[k]) or 'THIẾU'} |" for k in sorted(crit, key=lambda k: (k[:3], k[4:6], int(k[6:])))]
block = '\n'.join(table)
if '--ghi' in sys.argv:
    tc = re.sub(r'(## 4\. Bảng phủ[^\n]*\n).*?(?=\n## 5\.)', lambda m: m.group(1) + block + '\n', tc, flags=re.S)
    open(os.path.join(D, 'TC-M1.md'), 'w', encoding='utf-8').write(tc)
elif block not in tc:
    errors.append('bảng phủ ở mục 4 đã cũ: chạy lại với --ghi')

for e in errors:
    print('lỗi:', e)
if missing:
    print('chưa phủ:', ', '.join(missing))
now = [k for k in crit if k not in later]
print(f'tiêu chí: {len(crit)} (bản 1: {len(now)}, để sau: {len(crit) - len(now)}) · ca: {len(ids)} · '
      f'bản 1 đã phủ: {sum(bool(cover.get(k)) for k in now)}/{len(now)}')
print(f'thiếu: {len(missing)}')
sys.exit(1 if missing or errors else 0)
