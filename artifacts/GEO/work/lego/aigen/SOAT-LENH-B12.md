# Soát lệnh mô tả và lệnh soạn cho đề AI soạn 100 %
Phiên bản: v1.02 · 2026-12-30 · (Tech Lead) Ben · thẻ K-GEOSOL320, K-GEOSOL328, K-GEOSOL330 · Ben không gọi AI, không mở YEU-CAU-TS.jsonl

## 1. Kết luận
- Sửa 9 điểm, giữ 7 điểm. Bản mới: `mo_ta_bai.v1.02` (nay là v1.03, mục 5), `soan_cau.v1.07`, bốn gói `ai_chon`, `dinh_tinh`, `luc`, `mat_cau`. Bản cũ không đổi chữ nào.
- Bốn gói chỉ gửi khi bản mô tả ghi `so_lieu` là "ai-chon". Trên 718 bài T7, với cùng bản mô tả cũ, tin soạn chỉ khác ở 5 bài (H189, H332, H350, H488, H492), đều là "ai-chon". Phần cố định của lệnh soạn đổi 4 cụm chữ.
- **Các chỗ sửa dựa trên đọc lệnh, chưa phải lỗi đã thấy.** Trong 1.281 yêu cầu cũ gần như không có yêu cầu chỉ nêu dạng: 10 bài mang "ai-chon", đều đã cho sẵn điều hỏi cụ thể. Vòng dượt TD là lần đầu biết AI làm thế nào.

## 2. Từng điểm
| # | Chỗ trong lệnh | Vấn đề | Bằng chứng | Đề nghị |
|---|---|---|---|---|
| 1 | Mô tả, `so_lieu` | "du" xét trước, và bài không cần số vẫn là "du". Yêu cầu chỉ nêu dạng định tính (tính chất thừa nhận, song song) dễ thành "du"; khi đó bước soạn không được quyền tự chọn | Đọc lệnh; chưa có lượt nào để kiểm | Sửa: còn phải chọn số, hình, điểm hay mệnh đề thì là "ai-chon" |
| 2 | Mô tả, `van_de` | "Không biết thầy cô hỏi gì" là chỗ hỏng: yêu cầu chỉ nêu dạng có thể bị hỏi lại | Đọc lệnh; bước này từng báo nhầm thiếu ở D026 | Sửa: chỗ để người soạn chọn không phải chỗ hỏng |
| 3 | Mô tả, `hoi`, `dang` | Khuôn bắt phải có điều hỏi và mã hình; không có luật cho lúc thầy cô không nói, nên bước mô tả phải đoán và bước soạn bị buộc theo | Đọc lệnh; ví dụ thứ ba chỉ dạy cho câu đúng / sai | Sửa: ghi theo đúng lời, lớp không nói thì null; thêm một ví dụ (góc hai mặt phẳng, không thuộc bảy dạng đo) |
| 4 | Mức độ | Khuôn mô tả không có trường mức. Mức vẫn tới bước soạn qua `<loi_thay_co>`, nhưng lệnh soạn không nói mức nghĩa là gì | Tìm trong lệnh v1.06: không có chữ nào về mức | Sửa: `y_thay_co` nhắc mức; gói `ai_chon` định nghĩa ba mức. Không thêm trường, để khỏi đổi khuôn và app |
| 5 | Soạn, chọn số | Có luật "đáp số đẹp" và dựng toạ độ, chưa có luật tránh hình suy biến, đủ dữ kiện để chỉ một đáp số, khoảng của điểm thay đổi | Đọc lệnh; chưa có lượt nào để kiểm | Sửa: chọn hình có toạ độ trước rồi đọc số đo ra; số tự chọn hỏng thì đổi, không từ chối |
| 6 | Soạn, dữ kiện thừa | Chỉ nói giữ dữ kiện thừa của thầy cô, không cấm AI tự thêm tham số không dùng | Chưa thấy trong đầu ra cũ; B12 luật 4 đòi | Sửa: một dòng trong gói `ai_chon` |
| 7 | Soạn, `<bai_mau>` | Cấm lấy "số liệu, tên riêng, kết quả", không cấm giữ nguyên hình và điều hỏi rồi đổi số | Đọc lệnh; luật 4 của B12 tính đó là trùng | Sửa: phải khác ở hình, quan hệ chính hoặc điều hỏi |
| 8 | Soạn, câu định tính | Máy không tính lại được; lệnh chưa bắt kiểm từng phương án bằng định lí hay phản ví dụ | H492: phải thêm điều kiện về phương chiếu, và đáp án dựa vào quy ước "đường tròn là elip" | Sửa: gói `dinh_tinh` cho C.VT, C.SS và lí thuyết |
| 9 | Soạn, lực và mặt cầu; danh sách kiến thức | Chưa nói chiều lực, giá trị $g$, cách khai lực vào `kiem_may`. Bước mô tả cho mặt cầu nội tiếp vào chương trình cũ, bước soạn chỉ kể ngoại tiếp | Trong 21 câu lực của PV, chỉ 14 câu có mục để máy tính lại | Sửa: gói `luc`, `mat_cau`; danh sách kiến thức thêm đại cương lớp 11, lực và công, mặt cầu nội tiếp |
| 10 | Không có bài mẫu cùng dạng | Có cần gửi bài dạng gần không | 26 câu đã soạn với 0 bài mẫu (E299, 8 câu T6, 8 câu T7, 9 câu PV): không câu nào sai đáp số | Giữ: không gửi. Kho không có bài dùng được cho C.MC.NOI, C.VT.THUA-NHAN, O.MC |
| 11 | Hai đường song song trong `kiem_may` | kc_dt_dt có tính đúng khi hai đường song song không | `calc.py` có nhánh riêng và ca thử; E130–E132, G001 khai đúng | Giữ |
| 12 | Đơn vị ở đáp số | Trả lời ngắn là số trần, đơn vị nằm trong đề | 0 lỗi khuôn ở câu lực của PV | Giữ |
| 13 | Bốn câu mẫu trong lệnh | Có dạy lệch sang một hình không | Không thấy | Giữ; `kiem_ts.py` dò trùng với chúng |
| 14 | Xin nhiều bài, thiếu loại câu | Đã có luật | Không thấy lỗi | Giữ |
| 15 | Tiếng gõ tắt, không dấu | Đã có luật | Không thấy lỗi ở bộ cũ | Giữ |
| 16 | Các câu cùng dạng giống nhau | Mỗi câu gọi riêng nên AI không biết câu khác; 30 câu một dạng có thể lặp hình quen | Chưa có số | Giữ, chờ số ở TD. Nếu lặp thì sửa ở app (gửi kèm đề đã soạn), không sửa bằng lời lệnh |

## 3. Lệnh chạy từng vòng
Mô tả bằng Haiku 5.5, soạn bằng Sonnet 5.6, như bộ lệnh chốt. Gọi API là việc của phiên chính.
```
# Dượt trên TD (vòng 3 thay td bằng ts, B12-TD bằng B12-V3)
python3 build_lenh.py build
python3 build_lenh.py in --phep-do mota --bo td --run B12-TD-mota-1
.venv/bin/python run_api.py --run B12-TD-mota-1 --model claude-haiku-5-5 --max-usd 0.5
python3 build_lenh.py in --phep-do soan --tu B12-TD-mota-1 --run B12-TD-soan-1 --vi-tri
.venv/bin/python run_api.py --run B12-TD-soan-1 --model claude-sonnet-5-6 --max-usd 3
python3 kiem_ts.py cham B12-TD-soan-1
python3 kiem_ts.py phieu B12-V3-soan --ra <thư mục cho QC> --khoa <tệp ở nơi khác> --cai <21 câu cài sai>.jsonl --lo 7

# Vòng 1, giấu dạng: 40 bài đã khoá trong T7 (mã liệt kê ở --ma của run_api)
python3 build_lenh.py in --phep-do mota --bo t7 --run B12-V1-mota
.venv/bin/python run_api.py --run B12-V1-mota --model claude-haiku-5-5 --ma <40 mã> --max-usd 0.5
python3 build_lenh.py in --phep-do soan --tu B12-V1-mota --run B12-V1-soan --vi-tri --tru t7 --giau-dang
.venv/bin/python run_api.py --run B12-V1-soan --model claude-sonnet-5-6 --max-usd 2
python3 so_t4.py B12-V1-soan        # đếm trong 40 mã; mã khác hiện là thiếu đầu ra

# Vòng 2: cần BO-T8.jsonl (hoặc BENCH-T8.jsonl), YEU-CAU-T8.jsonl, CHUAN-T8.jsonl, cùng khuôn bộ T7
như vòng 1, với --bo t8, --tru t8, không --giau-dang
```

## 4. Lưu ý khi chạy
- Vòng 1: đừng chọn C.GOC.DT-DT, C.KC.CHEO, C.KC.DIEM-MP, C.VG.MP-MP, O.KC, O.MP.VTPT, O.VTTD. Bốn câu mẫu nằm sẵn trong lệnh có các dạng này, nên giấu không trọn.
- `--giau-dang` bỏ mọi bài có ý mang mã dạng của bài gốc. Nếu bước mô tả ghi mã khác thì vẫn có bài mẫu của mã khác ấy: thử trên T7, 557 bài không có bài mẫu, 161 bài có ba bài mẫu dạng khác.
- Bộ T8 lấy từ sách: `in/` của run chứa lời yêu cầu, và mọi run đang được git theo dõi. Kiểm trước khi commit để chữ sách không vào git.
- Trước khi thay bản chốt trong app: chạy lượt kiểm ở mục 6. Số 707/710 đo bằng bản cũ, không tự chuyển sang bản mới.
- App giữ bản riêng của lệnh và luật chọn gói; thẻ này không sửa app.
- `kiem_ts.py` không chấm mức độ và đúng dạng. Đáp án lệch `kiem_may` chỉ vào nhóm cần đọc: thử trên T7, 3 trong 204 câu so được bị báo lệch mà đáp án đều đúng.

## 5. Lượt dượt 1 (B12-TD-mota-1, B12-TD-soan-1) và `mo_ta_bai.v1.03`
Máy: qua 36, cần đọc 2, trượt 4 trên 42. Cả bốn câu trượt hỏng ở bước mô tả. v1.03 chưa gọi AI.

| Câu | Thấy gì | Nguyên nhân trong lệnh v1.02 | Cách xử lý |
|---|---|---|---|
| TD35, TD39 | Chỉ nêu dạng, bị ghi "thieu", bước soạn từ chối | Ranh giới "ai-chon" và "thieu" dựa vào "hỏi một điều cụ thể", mà câu nêu dạng cũng hỏi cụ thể | Ranh giới mới: lời đang tả kiểu bài hay đã là một đề cụ thể (có số liệu, hoặc hình có tên đỉnh). Chữ "cho trước", "cố định" không làm nó thành thiếu |
| TD18, TD29 | Bị ghi ngoài phạm vi | Bài thực tế chỉ được kể cho phần vectơ lớp 12 | Bài về đồ vật, công trình có ý chính là kiến thức không gian lớp 11 là trong phạm vi. Hình phẳng thuần tuý, bài lớp 10 trở xuống vẫn ở ngoài |
| TD27 | Đọc "nam diem" thành 4 điểm; bước soạn đọc lời gốc nên vẫn ra 5 | Không có luật cho số viết chữ thiếu dấu | Một câu trong `<doc_loi>` |
| TD11 | "ai-chon" mà vẫn nêu thiếu đại lượng cần hỏi | Hai câu trong lệnh còn hở | "ai-chon" thì không dùng loại "thieu" |
| TD07, TD12, TD27 | Ghi "du" nên không nhận gói luật | Không phải lỗi: cả ba đã đủ hình và điều hỏi, chỉ có một đáp số, bước soạn ra đúng (a/2, π/6, 10) | Giữ "du". Ép thành "ai-chon" thì dễ kéo theo bài thật không có số: T7 có 160 trong 697 bài "du" không có dữ kiện số nào |
| TD09 | `kiem_ts.py` báo lệch oan: đáp án là diện tích, `kiem_may` khai bán kính | Lỗi công cụ | `kiem_ts.py` v1.01 coi là không so được. Máy tính ra khác số AI khai thì vẫn báo |

**Chỗ phải giữ:** ba bài bẫy F002, F035, F043 không có số nào mà vẫn là "thieu" (điểm có tên nhưng chưa biết ở đâu, hoặc chưa định nghĩa). Vì vậy không dùng luật "không có số thì là ai-chon"; v1.02 đã viết gần như thế nên có thể đã hỏng ở đây.

## 6. Kiểm v1.03 không hỏng phần cũ
```
python3 build_lenh.py build
# bước mô tả: 168 lượt Haiku, khoảng 0,2 USD
for b in t4c bay pv; do
  python3 build_lenh.py in --phep-do mota --bo $b --run B12-K-mota-$b
  .venv/bin/python run_api.py --run B12-K-mota-$b --model claude-haiku-5-5 --max-usd 0.3
done
python3 so_mota.py B10-C6b-mota-t4c B12-K-mota-t4c
python3 so_mota.py B10-C6b-mota-bay B12-K-mota-bay
python3 so_mota.py B10-C6-mota-pv   B12-K-mota-pv
# bước soạn: 50 bài bẫy và 50 yêu cầu CHANG1, khoảng 0,8 + 1,5 USD
python3 build_lenh.py in --phep-do soan --tu B12-K-mota-bay --run B12-K-soan-bay --vi-tri --tru t4
.venv/bin/python run_api.py --run B12-K-soan-bay --model claude-sonnet-5-6 --max-usd 1.5
python3 build_lenh.py in --phep-do soan --tu B12-K-mota-t4c --run B12-K-soan-chang1 --vi-tri --tru t4
.venv/bin/python run_api.py --run B12-K-soan-chang1 --model claude-sonnet-5-6 --max-usd 2.5 --ma $(python3 -c "import json;print(','.join(json.load(open('CHANG1.json'))['ma']))")
python3 so_t4.py B12-K-soan-chang1     # so với runs/B10-C4-soan-1/SO-T4.md; mã ngoài CHANG1 hiện là thiếu đầu ra
```
Đọc kết quả:
- PV: "sai 0" so với `CHUAN-PV.jsonl`. Đây là chỗ dễ hỏng nhất vì phạm vi vừa nới.
- BAY: không bài thiếu dữ kiện nào được đổi sang "ai-chon". Nếu có, bước soạn được phép tự bịa số. Kết luận ở bước soạn phải đúng 50 / 50 như `B10-C5-soan-hai`.
- T4C: đọc từng bài `so_mota.py` in ra. Hai lần chạy cũ v1.00 và v1.01 đã khác nhau sẵn, nên có dòng in ra chưa phải là hỏng; hỏng là đổi phạm vi, đổi "du" thành "ai-chon" ở bài đã có đề cụ thể, hoặc mất số thầy cô cho.
- CHANG1: 50 / 50 đúng đáp số, không thêm bài trượt so với lần trước.

## 7. Mức độ, sau khi QC đọc 38 câu (QC-TD1.md) và gói `ai_chon.v1.01`
QC giải mù khớp đáp án 38 / 38, lời giải đúng 38 / 38. Sáu câu thấp hơn mức xin: xin vận dụng cao chỉ đạt 2 / 7, một câu xin vận dụng ra thông hiểu. Gói mới chưa gọi AI.

| Thấy gì | Nguyên nhân trong gói v1.00 | Cách sửa |
|---|---|---|
| TD05, TD34, TD41, TD23, TD17: có cực trị, quỹ tích, ba lực, điều kiện cần và đủ, nhưng giải theo quy trình quen | Gói kể "tìm cực trị, xét điểm thay đổi" làm ví dụ cho vận dụng cao, nên AI chỉ cần có mặt các thứ ấy là coi như đủ | Định nghĩa bước mấu chốt và nói rõ những gì không phải bước mấu chốt; vận dụng cao cần một bước như vậy cộng ghép mảng hoặc biện luận; tự thử giải bằng quy trình quen trước khi viết đề |
| TD27: xin vận dụng ra thông hiểu | Lời thầy cô đã định gần hết bài | Nâng ở phần chưa nói; không được thì soạn đúng lời và ghi vào `chua_chac` |
| TD11, TD31: phương án nhiễu bị loại ngay | Luật nhiễu ở phần cố định chưa cấm phương án loại được bằng ước lượng | Thêm một dòng |
| TD22, TD40: số không có thật, điều hỏi luôn đúng | Chưa có luật | Thêm một dòng |

- Phần cố định `soan_cau.v1.07` không đổi, nên lượt kiểm bài thật vẫn dùng được. Trên T7, tin soạn chỉ khác ở năm bài "ai-chon".
- TD27 được bước mô tả ghi "du", nên không nhận gói này; dòng sửa ở trên chỉ có tác dụng với câu "ai-chon".
- Rủi ro: bài khó hơn thì dễ sai đáp án hơn. Gói đặt đáp án đúng trên mức độ, nhưng phải đo: ở lượt dượt 2, QC giải mù cả bảy câu vận dụng cao, xem cả mức lẫn đáp án, và xem câu nhận biết có bị nâng lên không.
- Người chấm mức là một QC, một lượt. TD23 sát ranh, nên 2 / 7 có thể xê dịch một câu.
- Chạy lại chỉ cần bước soạn: `in --phep-do soan --tu <run mô tả> --run B12-TD-soan-2 --vi-tri`.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.02 | 2026-12-30 | Thêm mục 7: mức độ sau khi QC đọc lượt dượt 1, gói ai_chon v1.01 | (Tech Lead) Ben |
| v1.01 | 2026-12-30 | Thêm mục 5 (lỗi ở lượt dượt 1, mo_ta_bai v1.03) và mục 6 (kiểm không hỏng phần cũ, `so_mota.py`) | (Tech Lead) Ben |
| v1.00 | 2026-12-30 | Bản đầu | (Tech Lead) Ben |
