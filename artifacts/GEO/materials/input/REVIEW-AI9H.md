# REVIEW-AI9H — soát đợt lời giải AI cuối: 11 bài giải lại, 1 bài b10 cần hình, mẫu 8 bài b10 (K-GEOSOL53)
Phiên bản: v1.00 · 2026-12-28

## Tóm tắt
- Đã soát 20/20 bài. Chỉ báo lỗi, không sửa dữ liệu, không áp tệp vá.
- 11 bài giải lại: đạt 10 · nhẹ 1 · vừa 0 · nặng 0. Kết quả 11/11 đúng theo bản in + hình.
- Bài Thanh Hoá: đạt (cờ `can-hinh` đúng với thân đề hiện có). Hình cho đủ dữ kiện; đáp án ĐSSĐ, trùng khoá in mã 107.
- Mẫu 8 bài b10: đạt 8/8.
- `solfix/REVIEW-AI9H.jsonl`: 3 dòng. `solutions/fix/REVIEW-AI9H.jsonl`: 1 dòng.

## Phạm vi và cách kiểm
- Lời giải `solutions/ai/{redo2,b10}.jsonl`; đề `items/`; bản in: ảnh trang 110 dpi từ `input-raw/` (Thanh Hoá 150 dpi, cắt 220 dpi). Đã mở lại ảnh trang của cả 11 bài.
- Tính lại bằng máy (numpy, sympy) theo bản in; `check_solutions.py --verdict-only ai/redo2.jsonl` (không ghi tệp): 7 KHỚP, 2 KHÔNG CÓ ĐÁP ÁN, 2 KHÔNG SO MÁY, 0 LỆCH.
- Không kiểm các bài sửa bước ở `b5`–`b8`, `redo1`.

## Việc A — 11 bài giải lại
| id | đề mới khớp bản in + hình? | AI ra gì | QC tính ra | đáp án kho | dùng đúng dữ kiện mới? | verdict | lỗi bước |
|---|---|---|---|---|---|---|---|
| `oxd3-17` | khớp (Hồ Nghinh tr. 3) | ĐĐSĐ | ĐĐSĐ; n = (0;4;−5), a+c+d = −5 | ĐĐSĐ | có | đạt | — |
| `oxd5-52` | khớp (ứng dụng tr. 11) | A | (6,72; 10,76; 5,92) → A | A | có | đạt | — |
| `oxd5-55` | khớp (tr. 12) | C | 49,5 triệu | C | có | đạt | — |
| `oxd5-63` | khớp (tr. 14) | C | 445,57 → 446 | C | có | đạt | — |
| `oxd5-67` | khớp (tr. 15); cung α tại A′ giữa A′B′ và A′O′ | A | 68,20° | A | có | đạt | — |
| `l11d4-3` | khớp (tr. in 42, trang tệp 43): đã là A′B′ | B | chỉ B sai | (trống) | có | đạt | — |
| `oxd5-83` | khớp (tr. 21) | null, `de-mau-thuan`, note −2,5 và phương án gần nhất C | a+c = −2,5 | C (in sai, note kho đã cảnh báo) | có | đạt | — |
| `oxd5-28` | khớp (tr. 158) | −5/4 | −1,25 (lời giải in ra −10, sai) | −1,25 | có | đạt | — |
| `thithu-2025-hatinh-ds4` | khớp nhưng thiếu: chưa nói A, C trên trục nào | ĐSSĐ | ĐSSĐ; IK = 9,052, + KH = 9,552 | ĐSSĐ | ý c, d có; ý b tự suy vị trí A | nhẹ | `thithu-2025-hatinh-ds4#b/s1` thiếu căn cứ |
| `thithu3-5` | khớp (Phú Thọ tr. 4): đã có "mục tiêu cố định trên không" | 28,8 | D(23;35;26), CD = 28,79 | (trống) | có (không cần giả định thêm) | đạt | — |
| `thithu3-18` | khớp (Nghệ An tr. 3–4): đã có câu bay thẳng, bỏ qua trọng lực, lực cản | 20 | cùng chiều u: 46,13 km (quá tầm); ngược: 20 km | 20 | có; chiều bay suy từ tầm bắn 30 km | đạt | — |

Ghi chú không lập dòng vá: `oxd5-28` `final` viết dạng phân số (đề ở dạng tự luận nên quy ước cho phép biểu thức), máy không so được với −1,25.

## Việc B — `thithu3-scan-thanh-hoa-p2II2`
- Trang 2–3 tệp quét. Kho không gõ thiếu định nghĩa K: bản in cũng không định nghĩa K bằng lời, K chỉ có trên hình.
- Hình cho: O trên đoạn AD (cách A 2 m); tia Ox từ O qua A; tia Oy từ O song song AB, cắt cạnh BC; trục Oz thẳng đứng qua O, cắt cạnh EH tại K; P, Q là đỉnh mái, Q thẳng đứng phía trên T, QT = 7 m.
- Với dữ kiện đó: A(2;0;0), C(−6;6;0), K(0;0;5), trung điểm FG là L(−2;6;5).

| ý | khẳng định | QC | khoá in (mã 107) | AI |
|---|---|---|---|---|
| a | A(2;0;0) | Đ | Đ | null (có điều kiện: Đ) |
| b | vectơ AC = (6;6;0) | S, vì AC = (−8;6;0) | S | S |
| c | tiền ngói 13 960 000 đồng | S | S | S |
| d | dây tối thiểu 5 + 2√10 m | Đ: OK = 5, KL = 2√10 | Đ | null (có điều kiện theo vị trí K) |

- Ý c theo bản in là S: "không kể hao phí do việc cắt và ghép, làm tròn kết quả đến hàng nghìn", 16√13·22·11000 = 13 960 694,5 → 13 961 000. Tính theo số viên nguyên (1 270 viên) ra 13 970 000, vẫn S.
- Verdict: đạt. Lời giải hiện tại không sai toán; sau khi vá đề phải giải lại, kỳ vọng ĐSSĐ.
- Mã đề: tệp không in mã ở trang đề; dòng Câu 2 của mã 107 trong bảng đáp án (trang 5) là Đ-S-S-Đ, khớp kết quả tính.

## Việc C — mẫu 8 bài b10
| id | dạng | verdict | lỗi bước | phép kiểm |
|---|---|---|---|---|
| `t4-cd8-c6` | TN | đạt | không | định nghĩa |
| `t4-nt1-ds1` | Đ/S | đạt | không | u = (0;−1;1); góc với Oy 45° |
| `thithu3-scan-an-giang-p2c11` | TN | đạt | không | thử số: a − b + c |
| `thithu3-scan-an-giang-p2c6` | TN | đạt | không | thử 4 phương án, chỉ A |
| `thithu3-scan-an-giang-p2c8` | TN | đạt | không | (2;−3;4) |
| `thithu3-scan-an-giang-p3II4` | Đ/S | đạt | không | n = (4;−2;4); d = 1/3; sin = 2/3 |
| `thithu3-scan-quang-binh-p1c7` | TN | đạt | không | toạ độ hoá: chỉ (SBC) cùng pháp tuyến |
| `thithu3-scan-quang-binh-p2c10` | TN | đạt | không | FH = BD, soát tay |

Không bước nào trong 20 bài nhắc chuyện nội bộ (quét tự động); không thấy định lí ngoài sách giáo khoa.

## Danh sách vá kho (`solfix/REVIEW-AI9H.jsonl`, chưa áp)
| id | trường | việc |
|---|---|---|
| `thithu3-scan-thanh-hoa-p2II2` | stem | thêm câu "Theo hình vẽ" về hệ trục, đỉnh mái, điểm K |
| `thithu3-scan-thanh-hoa-p2II2` | has_figure | true |
| `thithu-2025-hatinh-ds4` | stem | thay câu "Theo hình vẽ" bằng câu đủ vị trí A, C, M, N, P, Q, K, H |

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-28 | Tạo: soát 20 bài đợt cuối | (QC) Helen |
