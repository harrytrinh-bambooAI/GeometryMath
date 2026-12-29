#!/usr/bin/env python3
"""Câu gõ tự do của giáo viên -> lớp nhận ra + tầng cần hỏi tiếp + lựa chọn từ kho thật.
Phiên bản: v1.06 · 2026-12-29 · (Dev BE) Justin
Chạy: python3 parse_query.py "câu gõ"
      python3 parse_query.py --eval <tệp.jsonl>   (mỗi dòng {"q": ..., "expect": {lớp: mã}}; --miss để xem câu sai)
Cần nhãn máy (chạy tag_input.py trước). Chuẩn hoá + mẫu dùng chung taxonomy.json qua tag_input.
Lịch sử: v1.00 gồm thêm viết tắt chung và đoán đại lượng con (sau khi chạy QUERY-SET lần 1)
         v1.06 · 2026-12-29 · "ko / k / hok" là "không", "cm" chỉ là "chứng minh" khi có đối tượng hoặc chữ bài / câu, viết tắt loại câu (K-GEOSOL254, R-19, R-22) · Justin
         v1.05 · 2026-12-29 · không dấu "lang tru", thêm cách viết loại lớp, "bỏ lọc lớp" giữa câu (PO-118) · Justin
         v1.04 · 2026-12-29 · bỏ lọc / phủ định lớp, "với / đến", số đếm sau "khối" (PO-116) · Justin
         v1.03 · 2026-12-29 · lớp lọc G: "lớp / toán / khối 11, 12" (PO-110) · Justin
         v1.02 · 2026-12-26 · phủ định dạng câu hỏi / hình vẽ / hình; wishes() (BUG-LEGO-30) · Justin
         v1.01 · 2026-12-26 · bỏ điều kiện bị phủ định (BUG-LEGO-27) · Justin
         v1.00 · 2026-12-25 · bản đầu (bỏ dấu, viết tắt vg / tđ / kc) · Kane
"""
import json, re, sys, unicodedata, collections
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
import tag_input as T

# kho = các LÔ ĐÃ CHỐT (có tệp trong final/), giống lệnh nạp của app; lô đang làm thì bỏ qua
CHOT = sorted(f.stem for f in (T.ITEMS.parent / 'final').glob('*.jsonl'))
def _rows(d):
    return [json.loads(l) for lot in CHOT for l in (d / f'{lot}.jsonl').read_text().splitlines() if l.strip()]
ITEMS = {i['id']: i for i in _rows(T.ITEMS)}
TAGS = _rows(T.TAGS)
NAME = {n[0]: n[1] for f in T.TAX['facets'] for n in f['nodes']}

# viết tắt giáo viên hay gõ (cả dạng có dấu và không dấu)
# "ko", "k" trước động từ mong muốn hay tên loại câu là "không" (R-22); đứng đầu ABBR
PHU_DINH_TAT = [(r'(?i)\b(ko|hok|k0)\b', r'không'),
        (r'(?<!\d)(?<!\d )(?<!số )(?<!so )(?<!(?<![a-zà-ỹ])m )(?<!=)(?<!= )(?<!ìm )(?<!(?<![a-z])tim )\b(kg|k)\b(?= +(?:cần|can|muốn|muon|lấy|lay|dùng|dung|tự luận|tu luan|trắc nghiệm|trac nghiem|chứng minh|chung minh|cmr?\b|đúng sai|trả lời|(?:có|co|ra|cho|làm|chọn|hỏi) (?:bài|bai|câu|cau|dạng|đề|tự|trắc|chứng|cm)))', r'không')]
ABBR = PHU_DINH_TAT + [(r'\b(vg|v\.g)\b', 'vuông góc'), (r'\b(tđ|td)\b(?! ?= )', 'trung điểm'), (r'\bkc\b', 'khoảng cách'),
        (r'\b(ttích|tt)\b', 'thể tích'), (r'\b(dtích|dt)\b', 'diện tích'), (r'\b(đt|dgt)\b', 'đường thẳng'),
        (r'\bhcn\b', 'hình chữ nhật'), (r'\bhv\b', 'hình vuông'), (r'\bhbh\b', 'hình bình hành'),
        (r'\b(tgv|tg vuông)\b', 'tam giác vuông'), (r'\btg\b', 'tam giác'), (r'\bss\b', 'song song'),
        (r'\bgt\b', 'giao tuyến'), (r'\btdien\b', 'thiết diện'), (r'\b(mc)\b', 'mặt cầu'),
        (r'\blt\b', 'lăng trụ'), (r'\bs(abc[d]?)\b', r's.\1'), (r'\bh ?thoi\b', 'hình thoi'), (r'đáy cn\b', 'đáy hình chữ nhật'),
        (r'\bhc\b', 'hình chiếu'), 
        (r'(?<!\d)\bc/m\b(?![\^\d])', r'chứng minh'),
        (r'\b(câu|ý|phần) ([a-z])\)? cm\b(?![\^\d²³)])', r'\1 \2 chứng minh'),
        (r'\b(bài|câu|ý|phần|dạng|yêu cầu|yc|không|cần|đừng|hỏi|chưa|bắt|bai|cau|phan|dang|yeu cau|khong|can|dung|chua|bat|hoi) cm\b(?![\^\d²³)])(?!(?<=(?:hỏi|cần|hoi|can) cm)\s*(?:=|bằng|bang\b))', r'\1 chứng minh'),
        (r"(?<!\d)(?<!\d )(?<!\()(?<!(?<![a-zà-ỹ])[abhlrxy] )(?<!bằng )(?<!bang )(?<!theo )(?<!đơn vị )(?<!don vi )(?<!là )(?<!la )\bcm\b(?=\s*:?\s*(?:thì (?:không|thôi|khỏi|đừng)|rằng|rang\b|đường|duong\b|mặt|mat\b|mp\b|tam giác|tam giac|tứ giác|tu giac|hình|hinh\b|(?:ba|bốn|bon|các|cac|hai) (?:điểm|diem|đường|duong|đt|mặt|mat|mp|tam|góc|goc|vectơ|đoạn|doan)|điểm|diem\b|góc|goc\b|đẳng thức|dang thuc|hệ thức|he thuc|d ?\(|\((?!dv)[a-z][a-z0-9\']{2,7}\)|[a-z]'?[a-z0-9']{0,5} ?(?:⊥|//|∥|=|[+<>²]|vuông|vuong|song song|thẳng|thang hang|cắt|cat\b|đi qua|di qua|đồng|dong\b|cùng|cung\b|là\b|la\b|bằng|bang\b|, ?[a-z][a-z'](?![a-zà-ỹ])|(?:và|va) [a-z][a-z'](?![a-zà-ỹ]))))", r'chứng minh'),
        (r'(?<!\()\btln\b', r'trả lời ngắn'),
        (r'\btl (?=ngắn|ngan)', r'trả lời '),
        (r'\b(câu|bài|dạng|đề|loại|ra|không|cau|bai|dang|de|loai|khong) tl\b', r'\1 tự luận'),
        (r'\b(câu|bài|dạng|đề|loại|ra|không|cau|bai|dang|de|loai|khong) tn\b(?! ?(?://|∥|⊥|vuông|song))(?!(?<=(?:đề|de) tn) ?(?:(?:19|20)\d\d|thpt))', r'\1 trắc nghiệm'),
        (r'\b(câu|bài|dạng|loại|cau|bai|dang|loai) đ ?/ ?s\b', r'\1 đúng sai'),
        (r'\bđ ?/ ?s\b', 'mệnh đề'), (r'\bvtpt\b', 'vectơ pháp tuyến'),
        (r'\bvtcp\b', 'vectơ chỉ phương'), (r'\bpt\b', 'phương trình'), (r'\bbk\b', 'bán kính'), (r'\bvs\b', 'và'),
        (r'tỉ số v\b', 'tỉ số thể tích'), (r'\bv ?= ?\?', 'thể tích'), (r'\btt (?=[a-z]\b)', 'trung điểm '), (r'\bgiao diem\b', 'giao điểm'), (r'_\|_', '⊥')]
# cách nói tắt -> cách nói của mẫu taxonomy
PHRASE = [(r'^(nón|trụ|cầu)\b', r'hình \1'), (r'^hộp\b', 'hình hộp'), (r'(?<!hình )(?<!khối )\bchóp\b', 'hình chóp'), (r'đáy (là )?(?=(vuông|chữ nhật|thoi|bình hành|thang)\b)', 'đáy là hình '),
          (r'đáy (là )?(tam giác )?(đều|cân|vuông cân)\b', r'đáy là tam giác \3'),
          (r'đáy (là )?tam giác vuông\b', 'đáy là tam giác vuông'),
          (r'hình (chóp )?đỉnh s\b', 'hình chóp đỉnh s'), (r'(mặt )?đáy abcd?\b(?= |,|$)', r'\g<0>'),
          (r'((hình học|phương pháp) )?(tọa|toạ) độ ((trong|trọng) )?không gian', 'oxyz')]  # BUG-LEGO-25 ("trọng": câu không dấu khôi phục ra vậy)

# BUG-LEGO-27: điều giáo viên nói KHÔNG muốn thì bỏ khỏi câu trước khi đọc ("không dùng toạ độ", "đừng ra bài vẽ thêm điểm").
# "không" của hình học (không gian, không vuông góc, không đổi…) giữ nguyên: phải có động từ mong muốn, chữ "bài / đề",
# hoặc đối tượng chỉ có nghĩa là yêu cầu (thực tế, toạ độ, dạng câu hỏi, hình vẽ).
# BUG-LEGO-30: dạng câu hỏi (viết được cả khi khôi phục dấu chưa đúng: "trac nghiệm", "tứ luận", "tra lồi ngắn").
KIND = (r'(?:(?:tr[aắ]c ngh?i[eệ]m )?(?:đ[uú]ng ?[-/]? ?sai|dung ?[-/]? ?sai|tr[aả] l[oờồ]i ng[aắ]n)'
        r'|tr[aắ]c ngh?i[eệ]m(?: (?:khách quan|nhiều lựa chọn|nhiều phương án))?|t[uựứ] lu[aậ]n)')
FIGURE = r'(?:(?:có |kèm )?hình vẽ(?! thêm)|(?:có|kèm) hình(?! (?:chóp|chiếu|lăng|hộp|nón|trụ|cầu|vuông|chữ|thoi|bình|thang|lập)))'
OXYZ = r'(?:(?:(?:phương pháp|hệ(?: trục)?) )?(?:tọa|toạ) độ|oxyz)'
REAL = r'(?:thực tế|thực tiễn|đời sống)'
SHAPE = (r'(?:(?:(?:hình|khối) )?(?:chóp|lăng trụ|hộp|lập phương|tứ diện|nón|trụ)(?: (?:đều|đứng|xiên|cụt|tam giác|tứ giác))*'
         r'|(?:hình|khối|mặt) cầu|(?:đáy (?:là )?)?hình (?:vuông|chữ nhật|thoi|bình hành|thang)'
         r'|đáy (?:là )?(?:hình )?tam giác(?: (?:đều|cân|vuông cân|vuông))?|lý thuyết|mệnh đề)')
NEG_WORD = r'(?:(?<![a-zà-ỹ])(?:không|đừng|chẳng|chả|khỏi)|(?<![a-zà-ỹ])(?<!sử )(?<!áp )(?<!tác )d[uụ]ng(?= (?:ra|cho|lấy) ))'
NEG_VERB = r'(?:(?:cần|cân|muốn|dùng|sử dụng|lấy|ra|cho|yêu cầu|thích|đưa|chọn|làm|hỏi|phải|nên) )'
NEG_FILL = r'(?:(?:bài|đề|câu|bai|cau|toán|loại|dạng|phần|gì|về|đến|tới|là|có|các|một|yếu tố|bối cảnh|ý|phải|tính) )*'
KINDS = KIND + r'(?: (?:và|hay|hãy|hoặc|lẫn) (?:(?:bài|câu|dạng|loại) )?' + KIND + r')*'
NEG_PLAIN = r'(?:' + REAL + '|' + OXYZ + '|' + KINDS + '|' + FIGURE + r')'
NEG_OBJ = (r'(?:' + NEG_PLAIN + r'|(?:(?:hình|đỉnh|điểm) )?(?:vẽ|dựng) thêm(?: (?:một )?(?:đỉnh|điểm))?|(?:đỉnh|điểm) (?:vẽ|dựng) thêm'
           r'|trung điểm|trọng tâm|thể tích|khoảng cách|diện tích|góc|thiết diện|giao tuyến|chứng minh|(?:[a-z]{2} )?vuông góc(?: với)?(?: mặt)? đáy'
           r'|' + SHAPE + r'|mặt bên|mặt đáy|mặt chéo|số đo|số liệu|tham số|làm tròn|hướng giải|vectơ)')
NEGATED = re.compile(r'(?:' + NEG_WORD + r' (?:' + NEG_VERB + r'{1,3}' + NEG_FILL + NEG_OBJ + r'|(?:bài|đề) ' + NEG_FILL + NEG_OBJ + r'|' + NEG_PLAIN + r')'
                     r'|(?<![a-zà-ỹ])(?:đừng|bỏ|tránh|thay vì) ' + NEG_FILL + NEG_OBJ
                     + r'|(?<![a-zà-ỹ])' + KINDS + r' thì (?:không|đừng|khỏi|thôi)(?: (?:cần|lấy|ra))?|'
                     + NEG_WORD + r' (?:(?:cần|cân|phải|có|muốn|lấy|ra|cho|dùng|chọn|làm|hỏi|bắt|yêu cầu|theo) )*'
                     r'(?:(?:bài|đề|câu hỏi|câu|bai|cau|loại|dạng|phần|ý|là|kiểu|hình thức) )*' + KINDS + r')(?![a-zà-ỹ])')
# nhóm 1: lời phủ định; nhóm 2: dạng câu / hình vẽ được nhắc theo nghĩa muốn
WISH = re.compile(r'(' + NEGATED.pattern + r')|(' + KIND + r'|(?:có|kèm) hình vẽ(?! thêm)|(?:có|kèm) hình(?! (?:chóp|chiếu|lăng|hộp|nón|trụ|cầu|vuông|chữ|thoi|bình|thang|lập)))(?![a-zà-ỹ])')
TERM = re.compile(KIND + '|' + FIGURE + '|' + OXYZ)

def kind_code(term):
    for pat, code in (('sai', 'DS'), (r'ng[aắ]n', 'TLN'), (r'lu[aậ]n', 'TL'), ('ngh', 'TN'), ('hình', 'X.HINH-VE')):
        if re.search(pat, term):
            return code
    return 'M.OXYZ'

def strip_accents(s):
    return ''.join(c for c in unicodedata.normalize('NFD', s) if not unicodedata.combining(c)).replace('đ', 'd')

_VOCAB = None
def vocab():
    """cụm không dấu -> cụm có dấu hay gặp nhất trong kho (1–3 từ)"""
    global _VOCAB
    if _VOCAB is None:
        c = collections.defaultdict(collections.Counter)
        texts = [' '.join([i.get('stem') or ''] + [p['text'] for p in i.get('parts') or []]) for i in ITEMS.values()]
        texts += [n for n in NAME.values()]
        for t in texts:
            w = re.findall(r'[^\W\d_]+', T.norm(t))
            for k in (1, 2, 3):
                for j in range(len(w) - k + 1):
                    g = ' '.join(w[j:j + k]); c[strip_accents(g)][g] += 1
        _VOCAB = {k: v.most_common(1)[0][0] for k, v in c.items() if sum(v.values()) >= 2}
    return _VOCAB

def restore(s, sizes):
    tok = re.findall(r"[^\W\d_]+|[\W\d_]+", s)
    out, i, V = [], 0, vocab()
    while i < len(tok):
        for k in sizes:
            seg = tok[i:i + 2 * k - 1]
            if len(seg) == 2 * k - 1 and all(x.isalpha() for x in seg[::2]) and all(x == ' ' for x in seg[1::2]) and ' '.join(seg[::2]) in V:
                out.append(V[' '.join(seg[::2])]); i += 2 * k - 1
                break
        else:
            out.append(tok[i]); i += 1
    return ''.join(out)

def restored(q):
    """chuẩn hoá, mở viết tắt, khôi phục dấu; còn nguyên lời phủ định"""
    s = T.norm(q)
    plain = s == strip_accents(s).replace('⊥', '⊥')
    for a, b in ABBR:
        s = re.sub(a, strip_accents(b) if plain else b, s)
    s = restore(s, (3, 2, 1) if plain else (3, 2))  # câu trộn có / không dấu: chỉ khôi phục cụm từ 2 chữ
    for a, b in PHRASE:
        s = re.sub(a, b, s)
    return s

def clean(q):
    return NEGATED.sub(' ', restored(q))

ASK = r"\b(hỏi|câu hỏi|yêu cầu|tính|tìm(?! tòi)|chứng minh|cmr|xác định|dựng(?! thêm))\b"
QTY = r"(?<!biết )(?<!cho )\b(thể tích|khoảng cách|góc giữa|góc nhị diện|diện tích|bán kính|độ dài|(?<!vuông )(?<!lục )góc(?! vuông)|giao tuyến|giao điểm|thiết diện|tỉ số)\b(?![^,;]{0,30}(bằng|=))"
def split(s):
    """(dữ kiện, câu hỏi)"""
    m = list(re.finditer(ASK, s))
    if m:
        at = m[0].start()
    else:
        m = re.search(QTY, s)
        if not m:
            return s, ''
        at = m.start()
    head, ask = s[:at], s[at:]
    if at < 25:  # câu hỏi nói trước: dữ kiện lấy cả câu, câu hỏi cắt ở mệnh đề đầu
        end = re.search(r"[,;.] | (có|biết|với|cho) (?!bao)", ask)
        return s, ask[:end.start()] if end else ask
    return head, ask

def child(c, t):
    """câu gõ chỉ ra đại lượng cha: đoán con theo loại đối tượng gọi tên bằng chữ"""
    rules = {'C.KC': [('chéo nhau', 'CHEO'), (r'điểm ?(-|–|đến|tới) ?(mặt|mp)', 'DIEM-MP')],
             'C.GOC': [(r'(đường|cạnh)[^,.]{0,30}(và|với) (mặt đáy|đáy|mặt phẳng)', 'DT-MP'), ('hai mặt', 'MP-MP'),
                       (r"hai đường thẳng|góc [a-z]'?[a-z] và [a-z]'?[a-z]\b", 'DT-DT')],
             'C.VG': [(r'(vuông góc|⊥) (với )?mặt', 'DT-MP'), ('hai mặt', 'MP-MP'), (r'hai (cạnh|đường)', 'DT-DT')],
             'C.SS': [(r'(song song|∥) (với )?mặt', 'DT-MP'), ('hai mặt', 'MP-MP'), ('hai đường', 'DT-DT')]}
    return next((f'{c}.{k}' for pat, k in rules.get(c, []) if re.search(pat, t)), c)

SOLID_ROUND = ('H.TRU', 'H.NON', 'H.CAU')
# PO-110 · "lớp 11 / toán 11 / khối 11" (và số nối tiếp) là lớp lọc G; số đo không phải lớp. Giống LegoGrades.java
_WORD = r'(?:l[ớo]p|to[áa]n|kh[ốo]i)'
_UNIT = r'(?:cm|mm|dm|m(?![^\W\d_])|°|√|mặt đều|mat deu)'
# số đếm sau "khối" (mặt, cạnh, đỉnh, lít) không phải lớp; "mặt cầu / nón / trụ / phẳng" thì không phải số đếm
_COUNT = r'(?:mặt(?!\s+(?:cầu|nón|trụ|phẳng|đáy|bên))|mat(?!\s+(?:cau|non|tru|phang|day|ben))|cạnh|canh|đỉnh|dinh|lít|lit)'
_HEAD = r'(?:l[ớo]p|to[áa]n|kh[ốo]i(?!\s*1[012]\s*' + _COUNT + r'(?![^\W\d_])))'
_LIST = (_HEAD + r'\s*1[012](?![^\W_])(?![.,]\d|\s*' + _UNIT + r')'
         r'(?:\s*(?:,|/|-|–|&|\+|và|va|hoặc|hoac|hay|với|voi|đến|den|tới|toi|lẫn|lan)\s*(?:' + _WORD + r'\s*)?1[012](?![^\W_])(?![.,]\d|\s*(?:' + _UNIT + r'|bài|bai|câu|cau|đề)))*')
MENTION = re.compile(r'(?<![^\W_])' + _LIST, re.I)
# PO-116 điểm 1, PO-118 điểm 1-3: (a) bỏ lọc; (b) loại lớp N. Giống LegoGrades.java
_GRADE_WORD = r'l[ớo]p(?![^\W_])'
DROP = re.compile(r'(?<![^\W\d_])(?:(?:bỏ|bo|thôi|thoi|không|khong|đừng|dung|không cần|khong can)\s+(?:lọc|loc)\s+(?:' + _LIST + r'|' + _GRADE_WORD + r')'
                  r'|(?<!loại )(?<!loai )(?:bỏ|bo)\s+(?:' + _LIST + r'|' + _GRADE_WORD + r'(?=\s*(?:$|[,.;!?]|đi\b|nhé\b))))', re.I)
EXCLUDE = re.compile(r'(?<![^\W\d_])(?:không lấy|khong lay|đừng lấy|dung lay|không cần|khong can|không muốn|khong muon|không phải|khong phai|tránh|tranh|ngoại trừ|ngoai tru|trừ|loại bỏ|loai bo|bỏ'
                     # "các loại bài lớp 12": "loại" là danh từ
                     r'|(?<!các )(?<!cac )(?<!những )(?<!nhung )(?<!mấy )(?<!may )(?<!một )(?<!mot )(?<!phân )(?<!phan )(?<!thể )(?<!the )(?<!dạng )(?<!dang )(?:loại|loai)'
                     # không dấu "bo de / bo cau hoi / bo bai tap" là "bộ ..."
                     r'|bo(?!\s+(?:de|cau|bai tap)(?![^\W\d_]))'
                     # gõ không dấu: "lang / khoi / hinh / mat tru" là trụ
                     r'|(?<!lang )(?<!lăng )(?<!khoi )(?<!hinh )(?<!mat )(?<!khối )(?<!hình )(?<!mặt )tru)'
                     r'(?:\s+(?:lấy|lay|chọn|chon|các|cac|những|nhung|bài tập|bai tap|bài|bai|đề thi|de thi|đề|de|câu hỏi|cau hoi|câu|cau|là|la)(?![^\W\d_])){0,3}\s+' + _LIST, re.I)
# "không lấy lớp 12, lớp 11 thôi": lớp đứng trước "thôi" là lớp được chọn, không thuộc lời loại
ONLY_THAT = re.compile(r',(?=\s*' + _WORD + r'\s*1[012]\s*(?:thôi|thoi)(?![^\W\d_]))', re.I)

def grade_said(q):
    '''(lớp được chọn, lớp bị loại, có bỏ lọc, phần còn lại của câu)'''
    raw = s = unicodedata.normalize('NFC', q)
    for a, b in PHU_DINH_TAT:  # R-31
        s = re.sub(a, b, s)
    if raw == strip_accents(raw):
        s = s.replace('không', 'khong')
    s = ONLY_THAT.sub(';', s)
    s, dropped = DROP.subn(' ', s)
    excluded = {int(n) for m in EXCLUDE.finditer(s) for n in re.findall('1[012]', m.group())}
    s = EXCLUDE.sub(' ', s)
    chosen = {int(n) for m in MENTION.finditer(s) for n in re.findall('1[012]', m.group())}
    return chosen, excluded, bool(dropped), MENTION.sub(' ', s)

def grade_filter(chosen, excluded, dropped):
    if chosen & {11, 12}:
        picked = chosen & {11, 12}
    elif not dropped and len(excluded & {11, 12}) == 1:
        picked = {11, 12} - excluded
    else:
        return None
    return f'G.{picked.pop()}' if len(picked) == 1 else None

def parse(q):
    chosen, excluded, dropped, rest = grade_said(q)
    g = bool(chosen or excluded or dropped)
    s = clean(rest)
    given, ask = split(s)
    r = {}
    oxyz = T.first('M.OXYZ', s) is not None
    h = T.pick_h(given) or T.pick_h(s)
    if h in ('H.CHOP', 'H.LT', None):
        shape = re.search(r'đáy (là )?(một )?(hình )?(vuông|chữ nhật|thoi|bình hành|thang)', s)
        tri = re.search(r'đáy (là )?(một )?tam giác', s)
        if h and (shape or tri):
            h += '.TUG' if shape else '.TG'
    if oxyz:
        r['M'] = 'M.OXYZ'
    elif h:
        r['M'] = 'M.TRON-XOAY' if h in SOLID_ROUND else 'M.KHOI'
    elif T.first('M.LY-THUYET', s) is not None:
        r['M'] = 'M.LY-THUYET'
    if h:
        r['H'] = h
        d = T.pick_d(h, given) if h not in SOLID_ROUND else None
        d = d or {'H.HOP.LP': 'D.TUG.VUONG', 'H.HOP.CN': 'D.TUG.CN'}.get(h)
        if d:
            r['D'] = d
        qq = T.pick_q(h, given) if h not in SOLID_ROUND else None
        if not qq and h in ('H.HOP.LP', 'H.HOP.CN'):
            qq = 'Q.DUNG'
        if qq:
            r['Q'] = qq
    nm = T.names_of(s, h)
    e = T.extract_e(re.sub(r"hình chiếu (vuông góc )?của (đỉnh )?(s|a') [^,;]*?(là|trùng)", ' ', given), nm, False, r.get('D'))
    if e:
        r['E'] = sorted({c for c, _ in e})
    target = ask or ''
    a = T.pick_a(target) if target else None
    if oxyz:
        o = 'O.VEC.LUC' if T.first('O.VEC.LUC', s) is not None else T.pick_o(target or s)
        if o:
            r['O'] = o
    else:
        c = T.pick_c(target, a == 'A.CM') if target else None
        if c in ('C.GOC', 'C.KC'):
            c = T.by_objects(c, target, nm) or c
        if c == 'C.TT':
            c = 'C.TT.KHOI'
        for k in ('C.VEC.LUC', 'C.VT.THUA-NHAN'):  # tên bài nói rõ dạng, không cần động từ hỏi
            if c in (None, k.rsplit('.', 1)[0]) and T.first(k, s) is not None:
                c = k
        if c:
            r['C'] = child(c, target)
    # PO-110 vd 4: câu nói lớp mà không có động từ hỏi, tên mặt cầu ngoại / nội tiếp là điều kiện
    if not oxyz and not r.get('C') and not ask and g:
        k = next((k for k in ('C.MC.NGOAI', 'C.MC.NOI') if T.first(k, s) is not None), None)
        if k:
            r['C'] = k
    if a or r.get('C') or r.get('O'):
        r['A'] = a or 'A.TINH'
    if grade_filter(chosen, excluded, dropped):
        r['G'] = grade_filter(chosen, excluded, dropped)
    return r

def wishes(q):
    """dạng câu / hình vẽ / toạ độ -> muốn (True) hay không muốn (False); lần nhắc sau cùng thắng.
    Không thu hẹp kho, chỉ đổi thứ tự gợi ý (LegoSessionService.ranked)."""
    out = {}
    for line in q.split('\n'):
        for m in WISH.finditer(restored(line)):
            if m.group(1):
                out.update({kind_code(t): False for t in TERM.findall(m.group(1))})
            else:
                out[kind_code(m.group(2))] = True
    return out

# ---------- tầng kế tiếp ----------
ORDER = ['M', 'H', 'C', 'D', 'Q', 'E']
under = lambda val, want: val is not None and (val == want or val.startswith(want + '.'))

def match(t, r, skip=None):
    for k, v in r.items():
        if k == skip:
            continue
        if k in 'MHDQ':
            if not under(t[k], v):
                return False
        elif k == 'E':
            if not set(v) <= {e for e, _ in t['E']}:
                return False
    ask = {k: v for k, v in r.items() if k in 'ACO' and k != skip}
    return not ask or any(all(under(p[k], v) for k, v in ask.items()) for p in t['parts'])

def applicable(layer, r):
    if layer == 'M':
        return True
    if r.get('M') == 'M.OXYZ':
        return layer == 'C'  # Oxyz: chỉ hỏi dạng toán (O)
    if layer in ('D', 'Q') and (r.get('H') in SOLID_ROUND or r.get('M') == 'M.LY-THUYET'):
        return False
    return not (layer == 'H' and r.get('M') == 'M.LY-THUYET')

def next_step(r):
    for layer in ORDER:
        key = 'O' if layer == 'C' and r.get('M') == 'M.OXYZ' else layer
        if key in r or not applicable(layer, r):
            continue
        pool = [t for t in TAGS if match(t, r)]
        cnt = collections.Counter()
        for t in pool:
            if key in ('C', 'O'):
                cnt.update({p[key] for p in t['parts'] if p[key]})
            elif key == 'E':
                cnt.update({e for e, _ in t['E']})
            elif t[key]:
                cnt[t[key]] += 1
        forms = {(t['H'], t['D'], t['Q'], p['C'] or p['O']) for t in pool for p in t['parts'] if match({**t, 'parts': [p]}, r)}
        return {'layer': key, 'options': [{'code': c, 'name': NAME.get(c, c), 'items': n} for c, n in cnt.most_common(6)],
                'items': len(pool), 'forms': len(forms)}
    pool = [t for t in TAGS if match(t, r)]
    return {'layer': None, 'options': [], 'items': len(pool),
            'forms': len({(t['H'], t['D'], t['Q'], p['C'] or p['O']) for t in pool for p in t['parts'] if match({**t, 'parts': [p]}, r)})}

def evaluate(path, show):
    rows = [json.loads(l) for l in Path(path).read_text().splitlines() if l.strip().startswith('{')]
    ok, n, whole = collections.Counter(), collections.Counter(), 0
    norm_v = lambda v: sorted({x[0] if isinstance(x, list) else x for x in v}) if isinstance(v, list) else v
    for row in rows:
        got = parse(row['q'])
        if 'wish' in row['expect']:
            got['wish'] = wishes(row['q'])
        good = True
        for k, v in row['expect'].items():
            n[k] += 1
            w, g = norm_v(v), got.get(k)
            if k == 'E':
                w, g = sorted([w] if isinstance(w, str) else w or []), g or []
            same = g == w if k == 'wish' else (g or None) == (w or None)
            ok[k] += same
            good &= same
            if show and not same:
                print(f"SAI {k}: mong {w} · ra {g} · {row['q']}")
        whole += good
    print(f'{len(rows)} câu · đúng mọi lớp {whole}/{len(rows)} = {100 * whole / max(len(rows), 1):.1f} %')
    for k in 'M H D Q E A C O wish'.split():
        if n[k]:
            print(f'  {k}: {ok[k]}/{n[k]} = {100 * ok[k] / n[k]:.1f} %')

if __name__ == '__main__':
    if '--eval' in sys.argv:
        evaluate(sys.argv[sys.argv.index('--eval') + 1], '--miss' in sys.argv)
    elif len(sys.argv) > 1:
        r = parse(' '.join(a for a in sys.argv[1:] if not a.startswith('--')))
        print(json.dumps({'layers': r, 'next': next_step(r)}, ensure_ascii=False, indent=1))
    else:
        sys.exit(__doc__)
