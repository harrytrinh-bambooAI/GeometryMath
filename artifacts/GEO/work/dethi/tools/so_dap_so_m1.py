#!/usr/bin/env python3
"""Bộ ca so đáp số trả lời ngắn của M1-STORY.md mục 4. Phiên bản: v1.01 · (BA) Celine (thêm SA-54, SA-55).
Chạy: python3 artifacts/GEO/work/dethi/tools/so_dap_so_m1.py
Cột A = bản chép sang Python của AnswerCompare.value + same (đọc mã Java, KHÔNG chạy Java).
Cột B = gọi thật hàm compare() của solutions/check_solutions.py (CauSoDapAn là bản viết lại Java của nó)."""
import math, os, re, sys
sys.dont_write_bytecode = True
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '../../../materials/input/solutions'))
import check_solutions as cs

D, S, C = 'đúng', 'sai', 'chờ'


def java_value(text):
    """AnswerCompare.value -> AnswerExpr.parse (chỉ lấy đại lượng đầu) -> AnswerMatch.Parser."""
    if not text or not text.strip():
        return None
    parts = [p.strip() for p in text.replace('độ', '°').split(';') if p.strip()]
    if not parts:
        return None
    p = parts[0]
    if p.find('=') > 0:
        p = p[p.find('=') + 1:].strip()
    e = re.sub(r'cm[²³]?|độ|°', '', p).replace(' ', '').strip()
    if re.search(r'(?<![A-Za-z])a(?![A-Za-z])', e):
        return None
    s, i = e.replace(',', '.').replace('−', '-').replace('–', '-'), 0

    def peek():
        return s[i] if i < len(s) else ''

    def expr():
        nonlocal i
        v = term()
        while peek() and peek() in '+-':
            op = s[i]; i += 1
            v = v + term() if op == '+' else v - term()
        return v

    def term():
        nonlocal i
        v = power()
        while peek():
            c = s[i]
            if c in '*·×⋅':
                i += 1; v *= power()
            elif c == '/':
                i += 1; d = power(); v = v / d if d else math.inf
            elif c in '(πa√⅓' or c.isdigit():
                v *= power()
            else:
                break
        return v

    def power():
        nonlocal i
        v = unary()
        while peek() and peek() in '²³^':
            c = s[i]; i += 1
            v = v ** 2 if c == '²' else v ** 3 if c == '³' else v ** unary()
        return v

    def unary():
        nonlocal i
        c = peek()
        if not c:
            raise ValueError
        if c == '-':
            i += 1; return -unary()
        if c == '√':
            i += 1; return math.sqrt(power())
        if c == '(':
            i += 1; v = expr()
            if peek() != ')':
                raise ValueError
            i += 1; return v
        if c in 'π⅓':
            i += 1; return math.pi if c == 'π' else 1 / 3
        st = i
        while peek() and (s[i].isdigit() or s[i] == '.'):
            i += 1
        return float(s[st:i])

    try:
        v = expr()
        return v if i == len(s) and math.isfinite(v) else None
    except (ValueError, OverflowError, TypeError):
        return None


def a_hien(go, key):
    g, k = java_value(go), java_value(key)
    return C if g is None or k is None else D if abs(g - k) <= 0.01 + 1e-9 else S


def b_hien(go, key):
    try:
        st = cs.compare('TLN', go, key)[0]
    except Exception:
        return C
    return {'khop': D, 'lech': S}.get(st, C)


# (chữ em gõ, đáp án kho, đề yêu cầu làm tròn?, mong đợi, lý do)
CASES = [
    ('1/2', '0,5', 0, D, 'phân số bằng đúng số thập phân'),
    ('0,5', '0,5', 0, D, 'dấu phẩy thập phân'),
    ('0.5', '0,5', 0, D, 'dấu chấm thập phân'),
    ('0,50', '0,5', 0, D, 'số 0 thừa cuối'),
    ('00,5', '0,5', 0, D, 'số 0 thừa đầu'),
    (',5', '0,5', 0, D, 'thiếu số 0 trước phẩy'),
    ('2/4', '0,5', 0, D, 'phân số chưa rút gọn'),
    (' 1 / 2 ', '0,5', 0, D, 'khoảng trắng thừa'),
    ('$0{,}5$', '0,5', 0, D, 'chữ dán có ký hiệu LaTeX'),
    ('0,33', '1/3', 0, C, 'gần đúng, đề không cho làm tròn'),
    ('0,333333333', '1/3', 0, C, 'rất gần nhưng vẫn là số làm tròn'),
    ('2/6', '1/3', 0, D, 'phân số tương đương'),
    ('0,51', '0,5', 0, S, 'lệch 0,01 là số khác'),
    ('1,41', '1,41', 1, D, 'đúng số làm tròn'),
    ('1,4142', '1,41', 1, S, 'thừa chữ số khi đề yêu cầu làm tròn'),
    ('1,42', '1,41', 1, S, 'làm tròn sai'),
    ('1,40', '1,41', 1, S, 'sai ở chữ số cuối'),
    ('2,50', '2,5', 1, D, 'số 0 thêm không đổi giá trị'),
    ('√2', '1,41', 1, C, 'biểu thức đúng nhưng chưa làm tròn'),
    ('1.41', '1,41', 1, D, 'dấu chấm thập phân, có làm tròn'),
    ('√2/2', '√2/2', 0, D, 'căn trên mẫu'),
    ('1/√2', '√2/2', 0, D, 'khác dạng, cùng giá trị'),
    ('sqrt(2)/2', '√2/2', 0, D, 'gõ bằng bàn phím thường'),
    ('0,707', '√2/2', 0, C, 'xấp xỉ, đề không cho làm tròn'),
    ('2√3', '√12', 0, D, 'căn đã rút gọn'),
    ('a√2/2', 'a√2/2', 0, D, 'đáp án theo a'),
    ('√2a/2', 'a√2/2', 0, D, 'đổi thứ tự thừa số'),
    ('a*√2/2', 'a√2/2', 0, D, 'có dấu nhân'),
    ('a/√2', 'a√2/2', 0, D, 'khác dạng, cùng biểu thức theo a'),
    ('√2/2', 'a√2/2', 0, C, 'thiếu a: hỏi thầy cô, không tự cho 0'),
    ('2a³/3', '(2a^3)/3', 0, D, 'số mũ viết hai cách'),
    ('-3', '-3', 0, D, 'số âm'),
    ('−3', '-3', 0, D, 'dấu trừ dài (bàn phím iOS)'),
    ('3', '-3', 0, S, 'thiếu dấu âm'),
    ('-1/2', '-0,5', 0, D, 'phân số âm'),
    ('12 cm', '12', 0, D, 'đơn vị cm thừa'),
    ('12cm3', '12', 0, D, 'cm3 gõ số thường'),
    ('12 cm^3', '12', 0, D, 'cm mũ 3'),
    ('12 m', '12', 0, D, 'đơn vị mét'),
    ('45°', '45', 0, D, 'ký hiệu độ'),
    ('45 độ', '45', 0, D, 'chữ độ'),
    ('V = 12', '12', 0, D, 'có vế trái'),
    ('12;5', '12', 0, C, 'hai giá trị cho một ô'),
    ('1 1/2', '1,5', 0, C, 'hỗn số: không đoán'),
    ('1 2', '12', 0, C, 'hai số cách nhau: không dính lại'),
    ('1.000', '1000', 0, C, 'chấm có thể là phân cách nghìn'),
    ('1,2,3', '1,23', 0, C, 'sai cú pháp'),
    ('√(2', '√2', 0, C, 'thiếu ngoặc'),
    ('1/0', '0', 0, C, 'chia cho 0'),
    ('hai', '2', 0, C, 'viết bằng chữ'),
    ('50%', '0,5', 0, C, 'phần trăm: thầy cô quyết'),
    ('2π', '6,28', 1, C, 'biểu thức π chưa làm tròn'),
    ('', '2', 0, S, 'bỏ trống: 0 điểm'),
    ('12 cm3', '12', 0, D, 'cm3 có khoảng trắng: mã Java hiện đọc thành 123'),
    ('12cm^3', '12', 0, D, 'cm^3 viết liền: mã Java hiện đọc thành 12^3 = 1728'),
]

if __name__ == '__main__':
    miss_a = miss_b = 0
    print('| # | Em gõ | Đáp án | Tròn | Mong đợi | A | B | Lý do |\n|---|---|---|---|---|---|---|---|')
    for n, (go, key, r, exp, why) in enumerate(CASES, 1):
        ra, rb = (S, S) if go == '' else (a_hien(go, key), b_hien(go, key))
        miss_a += ra != exp
        miss_b += rb != exp
        mark = lambda x: x if x == exp else f'**{x}**'
        print(f"| SA-{n:02d} | `{go}` | `{key}` | {'có' if r else ''} | {exp} | {mark(ra)} | {mark(rb)} | {why} |")
    print(f'\ntổng {len(CASES)} ca · A chưa đáp ứng {miss_a} · B chưa đáp ứng {miss_b}')
