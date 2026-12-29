# Chặng 1 và phần đầu chặng 2 của B10: kết quả
Phiên bản: v1.00 · 2026-12-30 · (Delivery Lead) Jarvis Main · 30/12/2026 01:08

## Kết quả (bước 4 luôn là Sonnet 5.6)
| Model bước 3 | Đáp số khớp chuẩn | Máy tự cho đạt | Lỗi khuôn | Báo nhầm thiếu dữ kiện ở bước 3 | USD mỗi câu, cả hai bước |
|---|---|---|---|---|---|
| Haiku 5.5 | 50 / 50 | 23 | 1 (D044) | 1 (D026) | 0,0289 |
| Sonnet 5.6 | 50 / 50 | 23 | 1 (D044) | 0 | 0,0387 |
| Opus 5.6 | 50 / 50 | 24 | 1 (D044) | 0 | 0,0468 |

- **Chọn Haiku 5.5 cho bước 3**, theo luật khoá trong `CHANG1.json`. Ba model ngang nhau ở đáp số, vì bước 4 đọc cả lời gốc của thầy cô; bộ này không đủ khó để phân biệt chúng.
- Thêm 16 yêu cầu còn lại của T4C chạy Haiku + Sonnet (`B10-C2a`): 16 / 16 khớp chuẩn, gồm D066 (AI ra 60°, tài liệu ghi 45°). Lỗi khuôn: D009.
- D068 (đề mâu thuẫn): Haiku chỉ ra đúng chỗ mâu thuẫn, nhưng `build_lenh.py` không dựng được tin soạn, nên chưa có kết luận của bước 4.
- Tiền: chạy thử 0,1990; chặng 1 5,7212; phần đầu chặng 2 0,3715. Sổ cộng dồn 13,9953 USD.

## Chưa kiểm
- "Khớp chuẩn" chỉ xét đáp số, do Jarvis đọc và biết tên model; các ý chứng minh và từng bước lời giải CHƯA ai đọc.
- 50 câu này trải 35 dạng; các dạng còn lại chưa có trong bộ chỉnh.

## Quyết định
- Bước 3 không chặn: nó chỉ dừng khi yêu cầu ngoài phạm vi. Kết luận "thiếu dữ kiện" hay "không có đáp án" lấy ở bước 4, vì bước 3 có thể báo nhầm (D026).

## Phải sửa trước chặng 3
1. Số đo góc trong tự luận ghi kiểu "so" kèm dấu độ, sai khuôn (D009, D044).
2. `build_lenh.py` phải nhận mọi loại `van_de` khi `so_lieu` là "thieu" (D068).
3. `so_t4.py` so với `CHUAN-*.jsonl`, và tự so được nhiều hơn: 27 / 50 câu phải đọc tay.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-30 | Bản đầu | (Delivery Lead) Jarvis Main |
