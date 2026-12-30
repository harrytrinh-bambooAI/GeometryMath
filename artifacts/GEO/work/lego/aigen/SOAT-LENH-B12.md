# Soát lệnh mô tả và lệnh soạn cho đề AI soạn 100 %
Phiên bản: v1.00 · 2026-12-30 · (Tech Lead) Ben · thẻ K-GEOSOL320 · chưa gọi AI, không mở YEU-CAU-TS.jsonl

## 1. Kết luận
- Sửa 9 điểm, giữ 7 điểm. Bản mới: `mo_ta_bai.v1.02`, `soan_cau.v1.07`, bốn gói `ai_chon`, `dinh_tinh`, `luc`, `mat_cau`. Bản cũ không đổi chữ nào.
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
- Trước khi thay bản chốt trong app: chạy lại bước mô tả v1.02 trên T4C, BAY, PV (168 lượt Haiku) và 50 yêu cầu của CHANG1.json qua cả hai bước. Số 707/710 đo bằng bản cũ, không tự chuyển sang bản mới.
- App giữ bản riêng của lệnh và luật chọn gói; thẻ này không sửa app.
- `kiem_ts.py` không chấm mức độ và đúng dạng. Đáp án lệch `kiem_may` chỉ vào nhóm cần đọc: thử trên T7, 3 trong 204 câu so được bị báo lệch mà đáp án đều đúng.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-30 | Bản đầu | (Tech Lead) Ben |
