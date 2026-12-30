# Yêu cầu và đáp án chuẩn lô T7 c, H207–H309 (K-GEOSOL295)

Phiên bản: v1.00 · 2026-12-30

Dữ liệu: `YEU-CAU-T7-c.jsonl` (103 dòng), `CHUAN-T7-c.jsonl` (103 dòng). Luật viết: `YEU-CAU.md` v1.01.

## Lệnh kiểm
`python3 kiem_yeu_cau.py BENCH-T7.jsonl YEU-CAU-T7-c.jsonl H207 H309`

`số yêu cầu 103 · kiểu gõ {'du_dau': 63, 'viet_tat': 25, 'khong_dau': 15} · trùng liền dài nhất 11 chữ · lỗi 1`

**Lỗi còn lại: `H274: thiếu số ['78']`, chưa đạt "lỗi 0".** 78 là số hiệu hình ("Hình 78"), bị ghi vào `so_lieu` của bộ bài. Brief cấm nhắc số hiệu hình; lệnh kiểm chỉ miễn riêng D028. Không sửa bộ bài hay công cụ (ngoài phạm vi). Cách xử lí đề xuất: miễn thêm H274 trong `kiem_yeu_cau.py`, hoặc bỏ "78" khỏi `so_lieu`.

## Đáp án chuẩn: giữ 94 · sửa 6 · bỏ 3
Cả 103 bài đã giải lại theo đề (bài chứng minh / dựng hình: kiểm kết luận và điểm dựng). Đây không phải soát mù.

| Mã | Trạng thái | Phép tính |
|---|---|---|
| H223 | sửa (ý c: Đúng thành Sai) | Menelaus tam giác SAN, K-G-J: SK/KA · 4 · 1/2 = 1 nên KA = 2KS, không phải KA = KS/2. Tọa độ: AK/AS = 2/3 |
| H227 | sửa (ý c: Đúng thành Sai) | Cùng đề với H223 |
| H228 | sửa (ý c: MNPI thành IPND) | M không thuộc (IDN). K = DN∩AB, P = IK∩SB, thiết diện IPND |
| H233 | sửa (B thành C) | d qua M song song AD nên "d // AD" đúng; d không cắt SA (khoảng cách d, SA khác 0) |
| H273 | sửa (thêm ý c) | Tài liệu chỉ ghi a, b. d(BD,SC) = OK = d(A,SC)/2 = a/2 |
| H300 | sửa (ý d: a√30/5 thành a√21/7) | (SBD) với a = 1: x + y + z/√3 = 1; d(C) = 1/√(7/3) = √21/7 |
| H261 | bỏ | d(SA,BC) = a√3/2, đề không cho a mà đòi số. Tài liệu 0,87 ngầm lấy a = 1 |
| H267 | bỏ | d = a√3/(2√(a²+3)), đề không cho a. Tài liệu 0,4 ngầm lấy a = 1 |
| H290 | bỏ | d = a√3/√(a²+3), đề không cho a. Tài liệu 0,87 ngầm lấy a = 1 |

## Bổ sung hoặc bớt trong yêu cầu
| Mã | Vấn đề đề gốc | Đã làm |
|---|---|---|
| H220 | Điểm I không được định nghĩa | Ghi (α) cắt BC tại I |
| H221 | Đường d không được định nghĩa | Ghi d là giao tuyến (MNP) với đáy |
| H222 | Một phương án thiếu tên mặt phẳng | Ghi (ABD); mặt nào thì khẳng định cũng sai |
| H223 | Điểm N không được định nghĩa | Ghi N là trung điểm AD |
| H227 | Điểm N không được định nghĩa | Ghi N là trung điểm AD |
| H228 | Ý c hỏi (IDN), hai ý trước dùng (IMN); có thể in nhầm | Giữ (IDN), giải được |
| H274 | "Hình 78" | Bỏ |
| H276 | In "A'B'CD'" | Ghi A'B'C'D' |

Câu đúng / sai: các ý trong yêu cầu đã đảo thứ tự, không ghi chữ cái; chữ a–d trong `CHUAN` theo thứ tự đề gốc. Người chấm cần khớp theo nội dung.

## Bài gần trùng trong lô
| Cặp | Mức trùng |
|---|---|
| H210, H217 | cùng đề |
| H223, H227 | cùng đề |
| H239, H250 | cùng đề |
| H240, H244 | cùng đề |
| H245, H247 | gần như cùng đề (H247 thêm tâm O) |
| H220, H222 | cùng hình, khác dạng câu |
| H256, H268 | đổi AB thành AC, cùng đáp số |

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-30 | Bản đầu: 103 yêu cầu, 103 đáp án chuẩn | (QC) June |
