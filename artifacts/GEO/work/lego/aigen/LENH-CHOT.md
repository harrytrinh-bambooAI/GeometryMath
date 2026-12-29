# Lệnh chốt cho AI soạn đề (AI-GEN)
Phiên bản: v1.00 · 29/12/2026 13:27 · (Delivery Lead) Jarvis Main

Chốt TRƯỚC lượt thử thật trên 60 bài thử: tới giờ này chưa gọi API lần nào. Từ đây không sửa chữ lệnh theo kết quả của 60 bài thử.

| Vai | Bản lệnh | Tệp nguồn | Tệp gửi model | sha256 của tệp gửi model | Khuôn đầu ra (sha256) |
|---|---|---|---|---|---|
| Soạn câu | `soan_cau.v1.02` | `prompts/soan_cau.v1.02.md` | `prompts/out/soan_cau.v1.02.system.txt` (15.525 ký tự) | `ca7ffde8ee94088836c8ea2144003346f4347858c39d959d01765af8f1eeb610` | `cau.v1.schema.json` (`3ab62e1390e7c701…`) |
| Chấm câu: giải độc lập và gắn nhãn | `cham_cau.v1.01` | `prompts/cham_cau.v1.01.md` | `prompts/out/cham_cau.v1.01.system.txt` (13.574 ký tự) | `085c45fcd4bdb77719eb1ca89dd43a79969761e73c50b750e38f8299d61b088a` | `cham.v1.schema.json` (`bf6b7ff15d199ff7…`) |
| Mốc thấp, chỉ để so, không dùng trong app | `soan_cau.p0` | `prompts/soan_cau.p0.md` | `prompts/out/soan_cau.p0.system.txt` (1.455 ký tự) | `c6c80d29c3b5605890bcb80836939a2c04a6605b170523aa9d623f984fce0747` | `cau.v1.schema.json` |

Bộ mốc: `BENCH-100.jsonl`, bench_key `a36ae0288e37593d9c6b6498c35a17f75d6e6be76f70184dfb87715e094e7886`. Dựng lại tệp gửi model: `python3 build_lenh.py build` (lệnh từ chối dựng lại một bản đã có run nếu chữ khác đi).

## Số đo dẫn tới bản chốt
Đo trên 40 phiếu chỉnh; agent trong phiên đóng vai model (Sonnet soạn, Opus chấm), 0 USD tiền API. Định nghĩa sáu cổng: `../PLAN-AI-SOAN-DE.md` mục B9.10.

| Lượt | Lệnh soạn | Lệnh chấm | Đúng khuôn | Đúng dạng | Máy tính lại | Giải độc lập khớp | Không chép | Ngang bài mốc | Đạt trọn |
|---|---|---|---|---|---|---|---|---|---|
| Vòng 1 | v1.01 | v1.00 | 40 / 40 | 33 / 40 | 20 / 20 | 40 / 40 | 40 / 40 | 40 / 40 | 33 / 40 |
| Câu vòng 1, chấm lại | v1.01 | v1.01 | 40 / 40 | 33 / 40 | 20 / 20 | 40 / 40 | 40 / 40 | 40 / 40 | 33 / 40 |
| Vòng 2 | v1.02 | v1.01 | 40 / 40 | 39 / 40 | 19 / 19 | 40 / 40 | 40 / 40 | 40 / 40 | 39 / 40 |

- Vòng 2 theo nhóm dạng: 9 nhóm đạt 4 / 4; nhóm G05 đạt 3 / 4. Theo loại câu: trắc nghiệm 25 / 26, trả lời ngắn 9 / 9, đúng / sai 5 / 5.
- Độ giống bài kho ở vòng 2: lớn nhất 0,75 (phiếu B057), kế đó 0,655 (B018); trung vị 0,182. Ngưỡng trượt là 0,8.
- Chữ của phương án đúng ở 26 câu trắc nghiệm vòng 2: A 5, B 7, C 7, D 7.

Người chấm giải 40 bài mốc của kho (phép đo 1, Opus):

| Lệnh chấm | Đáp án trùng kho | Nhãn câu hỏi trùng kho | Báo nhầm đề hỏng |
|---|---|---|---|
| v1.00 | 40 / 40 | 34 / 40 | 2 / 40 |
| v1.01 | 40 / 40 | 35 / 40 | 1 / 40 |

Mốc thấp (lệnh một đoạn `soan_cau.p0`) trên 20 phiếu nửa đầu, cùng người soạn là agent Sonnet:

| Lệnh soạn | Đạt trọn trên 20 phiếu | Máy tính lại |
|---|---|---|
| `soan_cau.p0`, nguyên trạng | 10 / 20 (7 câu hỏng khuôn ở trường đơn vị) | 8 / 10 |
| `soan_cau.p0`, đã chuẩn hoá trường đơn vị | 16 / 20 | 15 / 17 |
| `soan_cau.v1.01` | 16 / 20 | 11 / 11 |
| `soan_cau.v1.02` | 19 / 20 | 11 / 11 |

## Luật đã áp
Ghi ở `runs/r1-GHI-CHU.md` trước khi có số vòng 2.
- Giữ `soan_cau.v1.02` nếu đạt trọn lớn hơn 33 / 40. Kết quả 39 / 40: giữ.
- Giữ `cham_cau.v1.01` nếu nhãn câu hỏi lớn hơn 34 / 40, đáp án không tụt quá 1 bài, báo nhầm không tăng. Kết quả 35 / 40, 40 / 40, 1 / 40: giữ. Mức tăng chỉ 1 bài (sửa được B012, B071; lệch thêm B039), nằm trong độ dao động giữa hai lượt chạy.
- Dùng 2 trong tối đa 3 vòng. Không mở vòng 3: câu còn trượt không sửa được bằng chữ lệnh, nên không bản sửa nào qua được luật "số đạt trọn phải tăng".

## Điều chữ lệnh không sửa được
- Phiếu B048 (trượt cổng đúng dạng ở cả hai vòng): phiếu ghi "không có quan hệ đặc biệt", bộ luật gắn nhãn của máy (`tools/tag_input.py`) gặp chữ "tam giác SAB" thì đoán là "cạnh bên vuông góc đáy". Đây là nhầm của thước đo.
- Phép đo 1 còn lệch nhãn ở 5 bài: B010, B039, B077, B085, B093. B085 và B093 là bài kho gắn mảng Oxyz nhưng đề không có toạ độ; B010 và B077 thuộc chỗ kho gắn nhãn không nhất quán.
- Người chấm còn lúng túng ở các nhãn không dùng để tính cổng: nhãn kiểu câu khi phương án là tên hình hoặc tên mặt phẳng, nhãn số đo chỉ xuất hiện trong mệnh đề, nhãn đường chéo mặt bên.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 29/12/2026 13:27 | Chốt hai bản lệnh sau vòng chỉnh 2, trước lượt API | (Delivery Lead) Jarvis Main |
