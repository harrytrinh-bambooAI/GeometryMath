# Soát độc lập luật gắn lớp: 60 bài (SOL-ALL, K-GEOSOL110)
Phiên bản: v1.00 · 2026-12-29 · (QC) Helen · dữ liệu soát: GRADE.jsonl tại commit e774da5 · luật: PO-110, PO-113 (SOL-PROVENANCE-PO v1.06)

## 1. Tóm tắt
1. Nhóm chắc (`sure: true`, 40 bài): đúng 40/40 = 100 %. Với cỡ mẫu này, tỉ lệ sai thật của nhóm vẫn có thể tới khoảng 7 % (cận trên 95 %).
2. Nhóm chưa chắc (`sure: false`, 20 bài): đúng cả bản ghi 18/20 = 90 %, 1 sai (cờ "chương trình cũ"), 1 tranh cãi; riêng lớp (thứ dùng để lọc) khớp 20/20.
3. Dùng làm lọc cứng: ĐƯỢC với phần đã gắn, sau khi vá 3 bài khối tròn xoay đang nằm ở lớp 11 (mẫu M1; không rơi vào mẫu 60, tìm ra khi quét toàn kho).
4. Điều kiện kèm: 85 bài lô bosung1, bosung2 chưa có dòng lớp; nếu nạp vào app khi chưa gắn thì biến mất mỗi lần lọc (M3).
5. PO-113.2 (29/12) chưa áp vào dữ liệu: ít nhất 6 bài còn thẻ "chương trình cũ" (M2); không làm sai kết quả lọc.

## 2. Cách lấy mẫu và cách soát
- Hạt giống 2912; loại 40 bài BA đã soát (GRADE-REPORT §4). Nhóm chắc chia theo tỉ lệ lớp của các bài `sure: true` toàn kho: 29 bài lớp 11, 11 bài lớp 12. Nhóm chưa chắc: 20 bài ngẫu nhiên trong toàn bộ `sure: false`.
- Với mỗi bài: đọc đề đầy đủ và các ý, ghi lớp và lí do vào tệp trước, ghi xong cả 60 rồi mới in kết quả máy.
- Giới hạn độc lập, nói rõ: trước khi soát tôi có thấy phần đầu GRADE-MAP.json (mã chủ đề C.* → 11), 3 dòng đầu GRADE.jsonl (không thuộc mẫu), bảng đếm số bài theo lớp × sure, và PO-113 nêu đích danh vài bài (trong mẫu có oxd5-50, official-2025-tn25-102-tln1). Không thấy lớp máy của bài nào trong mẫu trước khi chốt.
- "(cũ)" = `gradesLegacy: true` (thẻ "chương trình cũ").

Script lấy mẫu (chạy ở gốc repo bằng `python3 -I`, in id và đề, không in `grades` / `basis`; kết quả phụ thuộc bản GRADE.jsonl ở commit e774da5):

```python
# chạy ở gốc repo: python3 -I sample.py  -> in id + đề của 60 bài (không in grades/basis)
import json,glob,random,re
G='artifacts/GEO'
g=[json.loads(l) for l in open(G+'/materials/input/grade/GRADE.jsonl')]
rep=open(G+'/work/lego/GRADE-REPORT.md').read()
sec=rep.split('## 4. ')[1].split('## 5. ')[0]
ba=set(re.findall(r'^\|\s*\d+\s*\|\s*([^|\s]+)\s*\|',sec,re.M))
assert len(ba)==40,len(ba)
pool=sorted((x for x in g if x['id'] not in ba),key=lambda x:x['id'])
sure=[x for x in g if x['sure']]
n11=round(40*sum(11 in x['grades'] for x in sure)/len(sure))
r=random.Random(2912)
s11=r.sample([x['id'] for x in pool if x['sure'] and x['grades']==[11]],n11)
s12=r.sample([x['id'] for x in pool if x['sure'] and x['grades']==[12]],40-n11)
a=s11+s12; r.shuffle(a)
b=r.sample([x['id'] for x in pool if not x['sure']],20)
ids=a+b
json.dump({'sure':a,'unsure':b},open('/tmp/geo110/ids.json','w'))
it={}
for f in sorted(glob.glob(G+'/materials/input/items/*.jsonl')):
    for l in open(f): d=json.loads(l); it[d['id']]=d
for n,i in enumerate(ids,1):
    d=it[i]; print(f"--- {n} {i}\n{d['stem']}")
    for k in ('parts','choices'):
        if d.get(k): print(' ',k,json.dumps(d[k],ensure_ascii=False))
    if not d.get('parts') and not d.get('choices'): print('  (answer:)',str(d.get('answer'))[:200])
```

## 3. Bảng 60 bài
| # | id | nhóm | lớp QC chọn | lí do | lớp máy | kết luận |
|---|---|---|---|---|---|---|
| 1 | l11d9-4 | chắc | 11 | Thể tích lăng trụ | 11 | Đúng |
| 2 | thithu-2025-binhphuoc1-tn4 | chắc | 12 | Đường thẳng trong Oxyz | 12 | Đúng |
| 3 | oxd3-47 | chắc | 12 | Cả 4 ý trong Oxyz (VTCP, góc, VTPT, mặt cầu) | 12 | Đúng |
| 4 | thithu-2025-hoabinh2-p4-phaniiicau5 | chắc | 11 | Thể tích chóp | 11 | Đúng |
| 5 | l11d9-19 | chắc | 11 | Góc cạnh bên với đáy, thể tích lăng trụ | 11 | Đúng |
| 6 | oxd5-124 | chắc | 12 | Toạ độ điểm trong Oxyz | 12 | Đúng |
| 7 | ck5-o58 | chắc | 12 | Mặt cầu, đường thẳng trong Oxyz | 12 | Đúng |
| 8 | l11d12-35 | chắc | 11 | Khoảng cách trong hình chóp | 11 | Đúng |
| 9 | l11d7-94 | chắc | 11 | Góc đường-mặt, thể tích chóp | 11 | Đúng |
| 10 | t4-bc1001-tln4 | chắc | 12 | Mặt cầu, đường thẳng Oxyz | 12 | Đúng |
| 11 | oxd5-136 | chắc | 12 | Tích có hướng, toạ độ vectơ | 12 | Đúng |
| 12 | thithu-2025-binhphuoc2-p2-phanicau10 | chắc | 11 | Khoảng cách điểm đến mặt | 11 | Đúng |
| 13 | oxd5-117 | chắc | 12 | Toạ độ Oxyz | 12 | Đúng |
| 14 | cd6-cd172-53 | chắc | 11 | Khoảng cách trong tứ diện | 11 | Đúng |
| 15 | lop11-277 | chắc | 11 | Vị trí tương đối đường-mặt | 11 | Đúng |
| 16 | l11d5-58 | chắc | 11 | Góc giữa hai đường thẳng | 11 | Đúng |
| 17 | l11d6-161 | chắc | 11 | Vuông góc, góc trong tứ diện đều | 11 | Đúng |
| 18 | cd6-ss49-145 | chắc | 11 | Song song, thiết diện | 11 | Đúng |
| 19 | oxyz-003 | chắc | 12 | Đường thẳng, mặt cầu Oxyz | 12 | Đúng |
| 20 | l11d6-101 | chắc | 11 | Thiết diện song song | 11 | Đúng |
| 21 | ck5-o32 | chắc | 12 | Phương trình mặt cầu trong Oxyz | 12 | Đúng |
| 22 | thithu-2025-thanhhoa2-p10-phaniiicau5 | chắc | 11 | Thể tích tứ diện (bài thực tế) | 11 | Đúng |
| 23 | l11d3-98 | chắc | 11 | Hình chiếu, góc, mặt vuông góc | 11 | Đúng |
| 24 | cd6-dt60-247 | chắc | 11 | Giao tuyến, song song | 11 | Đúng |
| 25 | l11d4-188 | chắc | 11 | Giao điểm đường với mặt | 11 | Đúng |
| 26 | ck5-t9 | chắc | 11 | Thể tích tứ diện vuông | 11 | Đúng |
| 27 | lop11-172 | chắc | 11 | Giao tuyến hai mặt phẳng | 11 | Đúng |
| 28 | l11d12-40 | chắc | 11 | Giao điểm, thẳng hàng | 11 | Đúng |
| 29 | l11d4-108 | chắc | 11 | Giao điểm, tỉ số trên cạnh | 11 | Đúng |
| 30 | official-2020-tn20-101-tn27 | chắc | 11 | Góc đường-mặt | 11 | Đúng |
| 31 | ck5-o50 | chắc | 12 | Mặt cầu trong Oxyz | 12 | Đúng |
| 32 | ck5-g28 | chắc | 11 | Góc đường-mặt trong lăng trụ | 11 | Đúng |
| 33 | l11d12-62 | chắc | 11 | Thể tích khối đa diện trong lăng trụ | 11 | Đúng |
| 34 | thithu-2025-laichau-tln1 | chắc | 11 | Khoảng cách điểm-mặt | 11 | Đúng |
| 35 | l11d5-115 | chắc | 11 | Phép chiếu song song | 11 | Đúng |
| 36 | thithu-2025-chuyenhungvuong-p3-phaniicau2 | chắc | 12 | Đường thẳng, khoảng cách trong Oxyz | 12 | Đúng |
| 37 | l11d6-46 | chắc | 11 | Quan hệ vuông góc | 11 | Đúng |
| 38 | cd6-tl32-100 | chắc | 11 | Chứng minh vuông góc | 11 | Đúng |
| 39 | ck5-v75 | chắc | 11 | Thể tích khối đa diện; cực trị không thêm lớp 12 (PO-113.3) | 11 | Đúng |
| 40 | ck5-v33b | chắc | 11 | Góc đường-mặt, thể tích chóp | 11 | Đúng |
| 41 | official-2025-tn25-102-tln1 | chưa chắc | 12 | Chóp cụt khoét chỏm cầu; PO-113.2 lớp 12, không "chương trình cũ" | 12 (cũ) | Sai (chỉ cờ chương trình cũ; lớp đúng) |
| 42 | ck5-w19 | chưa chắc | 12 | Vị trí theo hướng, cao độ: mô hình toạ độ không gian | 12 | Tranh cãi (cùng lớp với máy) |
| 43 | l11d13-9 | chưa chắc | 12 (cũ) | Mặt cầu ngoại tiếp, không toạ độ | 12 (cũ) | Đúng |
| 44 | lop11c7-cdmnmtmc-p352-c228chol | chưa chắc | 12 (cũ) | Mặt cầu ngoại tiếp tứ diện | 12 (cũ) | Đúng |
| 45 | oxd5-72 | chưa chắc | 11 | Khoảng cách trong hộp chữ nhật, đề không toạ độ (PO-113.4) | 11 | Đúng |
| 46 | l12d4-42 | chưa chắc | 12 (cũ) | Diện tích xung quanh hình nón | 12 (cũ) | Đúng |
| 47 | l12d4-16 | chưa chắc | 12 (cũ) | Thể tích khối nón (chóp chỉ là dữ kiện) | 12 (cũ) | Đúng |
| 48 | lop11c7-dvdc-p341-cau207 | chưa chắc | 12 (cũ) | Mặt cầu ngoại tiếp hình hộp | 12 (cũ) | Đúng |
| 49 | lop11c7-lvd-p69-rnluync11 | chưa chắc | 12 (cũ) | Mặt cầu ngoại tiếp hình chóp | 12 (cũ) | Đúng |
| 50 | lop11c7-dvdtx-p54-cau37 | chưa chắc | 12 (cũ) | Mặt cầu ngoại tiếp tứ diện | 12 (cũ) | Đúng |
| 51 | l11d14-15 | chưa chắc | 12 (cũ) | Bán kính mặt cầu ngoại tiếp | 12 (cũ) | Đúng |
| 52 | oxd5-50 | chưa chắc | 12 | Độ lớn lực F=ma (PO-113.1 nêu đích danh oxd5-50) | 12 | Đúng |
| 53 | oxd5-71 | chưa chắc | 11 | Chu vi nhỏ nhất trong lập phương, đề không toạ độ (PO-113.4) | 11 | Đúng |
| 54 | l11d14-3 | chưa chắc | 12 (cũ) | Diện tích mặt cầu | 12 (cũ) | Đúng |
| 55 | lop11c7-lvd-p51-dng4b3 | chưa chắc | 12 (cũ) | Mặt cầu ngoại tiếp lập phương | 12 (cũ) | Đúng |
| 56 | official-2021-tn21-101-tn42 | chưa chắc | 12 (cũ) | Diện tích xung quanh hình nón | 12 (cũ) | Đúng |
| 57 | lop11c7-lvd-p48-nhm2b17 | chưa chắc | 12 (cũ) | Mặt cầu ngoại tiếp | 12 (cũ) | Đúng |
| 58 | l11d14-5 | chưa chắc | 12 (cũ) | Tỉ số diện tích hai mặt cầu | 12 (cũ) | Đúng |
| 59 | lop11c7-lvd-p48-nhm2b19 | chưa chắc | 12 (cũ) | Thể tích khối cầu ngoại tiếp | 12 (cũ) | Đúng |
| 60 | l11d14-39 | chưa chắc | 12 (cũ) | Thể tích trụ tròn (lăng trụ là kiến thức lớp dưới dùng kèm) | 12 (cũ) | Đúng |

Tổng: 58 Đúng · 1 Sai · 1 Tranh cãi.

## 4. Bài sai
### Trong mẫu
- #41 official-2025-tn25-102-tln1: máy `[12]`, `gradesLegacy: true`; PO-113.2 yêu cầu `false`. Lọc lớp vẫn đúng, chỉ sai thẻ. Nguyên nhân: dữ liệu gắn theo PO v1.05, PO-113 ra sau.
- Tranh cãi #42 ck5-w19 (hai khinh khí cầu, tổng khoảng cách nhỏ nhất): đề không có toạ độ, vectơ; phải tự dựng mô hình toạ độ. PO-110 không nói rõ, PO-113.4 chỉ nói "bài hình khối". Tôi chọn 12, máy 12.

### Ngoài mẫu (quét toàn kho, đã đọc tay): lọc sai thật, bài lọt vào danh sách lớp 11
| id | đề đang hỏi | máy | QC | vì sao máy trượt |
|---|---|---|---|---|
| l12d4-8 | góc SAO của hình nón, biết tỉ số diện tích xung quanh / đáy | 11 | 12 (cũ) | nhãn có M.TRON-XOAY, H.NON nhưng mã câu hỏi là C.GOC; quy tắc TRON-XOAY không bắt |
| l12d4-7 | diện tích xung quanh hình nón ngoại tiếp tứ diện đều | 11 | 12 (cũ) | nhãn ghi hình là H.TUDIEN, M.KHOI (nhãn sai) |
| thithu-2025-quangninh-p4-phaniiicau5 | thể tích keo = hộp lập phương trừ 9 quả cầu | 11 | 12 (cũ) | nhãn hình là H.HOP.LP; khối cầu nằm trong đề không được xét |

Tranh cãi ngoài mẫu (cần PO): lop11c7-cdmnmtmc-p439-c17choh (tứ diện trong hình trụ, hỏi góc với đáy khi thể tích lớn nhất; theo dòng "khối trụ → 12" tôi nghiêng về 12) và l11d14-40 (xếp viên phấn hình trụ vào hộp, thực chất là đếm).

## 5. Mẫu lỗi và số bài ảnh hưởng toàn kho (3.466 bài đã gắn)
| mã | mẫu | số bài | 5 id ví dụ (hoặc đủ) | tác động lọc cứng |
|---|---|---|---|---|
| M1 | khối tròn xoay / mặt cầu bị gắn chỉ lớp 11 | 3 sai + 2 tranh cãi (5 ứng viên) | l12d4-8, l12d4-7, thithu-2025-quangninh-p4-phaniiicau5, lop11c7-cdmnmtmc-p439-c17choh, l11d14-40 | CÓ: bài lớp 12 hiện khi lọc lớp 11, ẩn khi lọc lớp 12 |
| M2 | PO-113.2 chưa áp (còn "chương trình cũ") | ít nhất 6 | l11d14-10, l11d14-12, l11d14-13, l11d14-14, official-2025-tn25-101-tln6 (và 102-tln1) | không (chỉ thẻ) |
| M3 | bài chưa có dòng lớp | 85 (bosung1 64, bosung2 21) | bs1-0, bs1-11, bs1-12, bs1-13, bs1-14 | CÓ nếu đã nạp: ẩn ở mọi lựa chọn lớp |

Đã quét, không thấy lỗi: bài chỉ lớp 11 có toạ độ / vectơ (6 bài, vectơ chỉ để đặt điểm); bài chỉ lớp 12 không có toạ độ / vectơ / khối tròn (30 bài, đọc lướt đầu đề: lực, toạ độ viết dạng phương trình, mặt cầu viết hoa đầu câu); "chương trình cũ" mà đề có Oxyz (0); 8 bài PO-113.1 đều `[12]`. Cả kho có 0 bài `[11,12]`; quét bài nhiều ý (một ý vectơ hoặc khối tròn, ý khác thuộc lớp 11) không ra ứng viên, nhưng đây là quét theo từ khoá, không phải đọc hết.

Script đếm (chạy ở gốc repo bằng `python3 -I`):

```python
# chạy ở gốc repo: python3 -I count.py  (đếm 3 mẫu lỗi trên toàn kho)
import json,glob,re,collections
G='artifacts/GEO/materials/input'
g={(d:=json.loads(l))['id']:d for l in open(G+'/grade/GRADE.jsonl')}
it={}
for f in sorted(glob.glob(G+'/items/*.jsonl')):
    for l in open(f): d=json.loads(l); it[d['id']]=d
def txt(d):
    return d['stem']+' '+' '.join(p.get('text','') if isinstance(p,dict) else str(p) for k in ('parts','choices') for p in d.get(k) or [])
def show(n,ids): print(n,len(ids),sorted(ids)[:8])
ROUND=r'mặt (cầu|nón|trụ)|khối (cầu|nón|trụ)|hình (cầu|nón|trụ)|quả (cầu|bóng)|chỏm cầu|trụ tròn|tròn xoay'
show('M1 ứng viên: chỉ lớp 11 mà đề có khối tròn (đọc tay)',[i for i,x in g.items() if x['grades']==[11] and re.search(ROUND,txt(it[i]),re.I)])
show('M2 PO-113.2 chưa áp',[i for i,x in g.items() if x['gradesLegacy'] and (x['basis']=='TRON-XOAY(C.TT.CAT)→12' and 'cầu' in txt(it[i]) or re.search(r'tn25-(101-tln6|102-tln1)$',i))])
miss=[i for i in it if i not in g]
show('M3 chưa có lớp',miss); print(collections.Counter(it[i]['lot'] for i in miss))
show('lớp [11,12]',[i for i,x in g.items() if len(x['grades'])>1])
```

## 6. Đề nghị cho BA (QC không sửa dữ liệu)
1. Quy tắc TRON-XOAY bắt theo cả nhãn hình / mạch (M.TRON-XOAY, H.NON, H.TRU, H.CAU) và chữ đề (không phân biệt hoa thường), không chỉ theo mã C.DT / C.TT. Sửa l12d4-7, l12d4-8, quangninh-p4-phaniiicau5; rà nhãn hình của l12d4-7.
2. Thêm cổng kiểm: đề có "nón / trụ / cầu" mà kết quả chỉ `[11]` thì đẩy vào `sure: false` để đọc tay.
3. Áp PO-113.2 (`gradesLegacy: false`) cho 2 đề 2025 và nhóm cắt khối cầu.
4. Gắn lớp cho bosung1, bosung2 trước khi nạp; cổng kiểm: số dòng GRADE = số bài được nạp.
5. PO chốt: c17choh, l11d14-40, và quy tắc cho bài thực tế phải tự dựng toạ độ (ck5-w19 và nhóm OXYZ-KHONG-HINH-KHOI).

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-29 | Soát độc lập 60 bài (hạt giống 2912) và quét mẫu lỗi toàn kho (K-GEOSOL110) | (QC) Helen |
