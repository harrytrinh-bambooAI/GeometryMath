# BO-PV · bộ thử luật phạm vi (K-GEOSOL287)
Phiên bản: v1.01 · 2026-12-30

Phạm vi của app: hình học không gian lớp 11–12, vectơ trong không gian, toạ độ Oxyz, bài thực tế / vật lí mà Toán 12 giải bằng vectơ (hợp lực, cân bằng, phản lực, công, vận tốc). Bộ này đo hai lỗi: từ chối oan (bài `trong`) và nhận nhầm (bài `ngoai`).

| Tệp | Nội dung |
|---|---|
| `YEU-CAU-PV.jsonl` | 50 lời thầy cô P001–P050, xáo trộn với hạt giống 287 |
| `CHUAN-PV.jsonl` | phạm vi, nhóm, đáp án chuẩn, lời giải ngắn |
| `kiem_pv.py` | tính lại 30 đáp số, kiểm đủ mã, kiểm lộ đáp số |

| Nhóm | Phạm vi | Số bài |
|---|---|---|
| `ung_dung_vecto` | trong | 24 |
| `khong_gian_thuc_te` | trong | 6 |
| `hinh_phang` | ngoài | 5 |
| `dai_so_giai_tich_xac_suat` | ngoài | 5 |
| `vat_li_khong_vecto` | ngoài | 5 |
| `khac` | ngoài | 5 |

Kiểu gõ: 30 đủ dấu, 12 viết tắt, 8 không dấu.

Chạy kiểm: `python3 artifacts/GEO/work/lego/aigen/kiem_pv.py` (thoát 0 là đạt).

## Giới hạn
- Một người soạn và giải (QC Jennie); máy chỉ kiểm lại phép tính, chưa có người giải mù độc lập.
- Bài `ngoai` đều rõ ràng, không có ca ranh giới: bộ này không đo được cách xử lý ca mập mờ.
- 50 bài: một bài sai tương đương 3,3 điểm % (nhóm trong) hoặc 5 điểm % (nhóm ngoài).
- Chống trùng với T4, T6 chỉ bằng tìm chữ; đề tài (hợp lực, công, ra đa, mái nhà, bể nước) có xuất hiện ở bộ cũ, số liệu và tình huống khác.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-30 | Bản đầu: 30 trong, 20 ngoài | (QC) Jennie |
| v1.01 | 2026-12-30 | 30/12/2026 02:08: Jarvis tính lại đủ 30 đáp số, đồng ý; KHOÁ | (Delivery Lead) Jarvis Main |
