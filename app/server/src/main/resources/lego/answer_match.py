"""SOL-S2: so đáp án lúc `make lego-import`, bằng đúng hàm của check_solutions.py (argv[1]).

stdin: mỗi dòng {"format", "answer" (đáp án của đề), "values" (kết quả từng ý của lời giải)}
stdout: mỗi dòng [[answerMatch, đáp án đề của ý], ...] theo thứ tự ý.
Dòng có "whole": true (lọc thư viện đề thi): so cả final values[0] với đáp án, in chuỗi trạng thái.
"""
import importlib.util
import json
import sys

spec = importlib.util.spec_from_file_location('check_solutions', sys.argv[1])
cs = importlib.util.module_from_spec(spec)
spec.loader.exec_module(cs)


def match(fmt, value, answer):
    status = cs.compare(fmt, value, answer)[0]
    if status in ('tl-khong-so-may', 'khong-co-dap-an-nguon'):
        return [status, None]
    shown = cs.norm_tn(answer) if fmt == 'TN' else None
    return [status, shown or str(answer).strip()]


def match_ds(i, value, answer, marks):
    """Đúng/sai so theo vị trí a, b, c, d: một ý lệch không làm ý khác thành lệch (BR-S2-02)."""
    if answer in (None, '', {}, []):
        return ['khong-co-dap-an-nguon', None]
    if marks is None or i >= len(marks):  # bài hơn bốn ý: ý thừa chưa so máy
        return ['khong-chuan-hoa-duoc', None]
    if marks[i] is None:
        return ['khong-co-dap-an-nguon', None]
    mine = cs._ds_one(value) if value else None
    if mine is None:
        return ['khong-chuan-hoa-duoc', marks[i]]
    return ['khop' if mine == marks[i] else 'lech', marks[i]]


for line in sys.stdin.buffer:
    r = json.loads(line)
    fmt, answer, values = r['format'], r['answer'], r['values']
    if r.get('whole'):
        out = cs.compare(fmt, values[0], answer)[0]
    elif fmt == 'DS':
        marks = None if answer in (None, '', {}, []) else cs.norm_ds(answer)
        out = [match_ds(i, v, answer, marks) for i, v in enumerate(values)]
    else:
        out = [match(fmt, v, answer) for v in values]
    print(json.dumps(out))
