# REVIEW-AI1 — soát độc lập lời giải AI đợt b1 + b2 (K-GEOSOL16)
Phiên bản: v1.00 · 2026-12-28

## Tóm tắt
- Đã soát 49/49 bài (9 bắt buộc + 40 mẫu). Chỉ báo lỗi, không sửa dữ liệu.
- Nhóm mẫu 40: nặng 0/40 (0.0%) · vừa 0/40 (0.0%) · nhẹ 2/40 (5.0%) · đạt 38/40 (95.0%).
- Nhóm bắt buộc 9: nặng 0/9 (0.0%) · vừa 1/9 (11.1%) · nhẹ 2/9 (22.2%) · đạt 6/9 (66.7%).
- Không thấy bước sai toán hay kết quả sai do tính. Một bài (`ninhbinh2-tln3`) có đáp số phụ thuộc quy ước.
- Cơ cấu mẫu theo dạng: DS 4, TLN 15, TN 21.
- Tệp vá (chưa áp): `solutions/fix/REVIEW-AI1.jsonl`, 6 dòng.

## Ước lượng trên 200 bài (ƯỚC LƯỢNG, không phải số đếm)
- Nặng: ước lượng điểm 0%. Mẫu 0/40 nên cận trên 95% khoảng 7,5% (quy tắc 3/n).
- Vừa: mẫu 0/40 (cận trên khoảng 7,5%); đã biết chắc 1 bài trong nhóm bắt buộc, tức ít nhất 0,5% của 200.
- Nhẹ: mẫu 2/40 = 5%, khoảng 10 bài trên 200.
- Giới hạn: ngoài nhóm bắt buộc, bài lấy ngẫu nhiên phần nhiều là bài ngắn; chưa soát b3, chưa soát `source/`.

## Bảng 49 bài
Địa chỉ lỗi: `<id>#<part>/<sid>` (bài một ý: `<id>#/<sid>`). Ghi "khớp" ở cột cuối nghĩa là đã tính lại từng bước, không thấy lỗi.

| # | id | nhóm | dạng | verdict | bước lỗi | mô tả / phép kiểm |
|---|---|---|---|---|---|---|
| 1 | `thithu-2025-haugiang1-ds2` | bắt buộc | DS | đạt | — | u·n=2, sin=√6/9, cos=5√3/9; (4;−3;5)·u=0, ·n=0, qua A |
| 2 | `thithu-2025-ninhbinh2-tln3` | bắt buộc | TLN | vừa | `thithu-2025-ninhbinh2-tln3#/s2`, `thithu-2025-ninhbinh2-tln3#/s7` | s2 nhảy cóc; s7 chọn đáp số không căn cứ. Đếm lưới: 2 lục giác, 6 và 14 điểm |
| 3 | `thithu-2025-namdinhhk2-ds4` | bắt buộc | DS | đạt | — | t=5; 85; 80√2 km; 2,977 phút |
| 4 | `thithu-2025-phuyen-p2-phaniicau2` | bắt buộc | DS | đạt | — | ME=17,71 (c=6), 21,94 (c=−6); đã xem hình |
| 5 | `t4-td4-ds2` | bắt buộc | DS | đạt | — | d=30/19; cos=289/361; R=√38/2 |
| 6 | `t4-td4-ds3` | bắt buộc | DS | đạt | — | tích hỗn tạp 15; góc 84,89° |
| 7 | `t4-td4-tln3` | bắt buộc | TLN | đạt | — | t=0,1537; 0,4511; hiệu 0,2974 |
| 8 | `t4-td5-ds4` | bắt buộc | DS | nhẹ | `t4-td5-ds4#d/s1` | d/s1 không nói rõ cách hiểu M; t0=810/13; d=49,61; 63,54 s |
| 9 | `t4-td6-tn7` | bắt buộc | TN | nhẹ | `t4-td6-tn7#/s2` | /s2 không nói M∈(P); u=(1;1;−2) |
| 10 | `thithu-2025-tiengiang-p4-phaniiicau3` | mẫu | TLN | đạt | — | H(2;2√3), HM=3, V=9 |
| 11 | `thithu-2025-khanhhoa-p1-phanicau7` | mẫu | TN | đạt | — | khớp |
| 12 | `t4-td3-tn2` | mẫu | TN | đạt | — | khớp |
| 13 | `t4-td6-tn4` | mẫu | TN | đạt | — | khớp |
| 14 | `thithu-2025-haiphong-tn9` | mẫu | TN | đạt | — | khớp |
| 15 | `t4-td6-tln6` | mẫu | TLN | đạt | — | khớp |
| 16 | `t4-td2-tn7` | mẫu | TN | đạt | — | khớp |
| 17 | `t4-td2-ds1` | mẫu | DS | đạt | — | khớp |
| 18 | `t4-td2-tn5` | mẫu | TN | đạt | — | khớp |
| 19 | `thithu-2025-tiengiang-p4-phaniiicau5` | mẫu | TLN | đạt | — | 6371·arccos = 1523,66 |
| 20 | `thithu-2025-namdinhhk2-tn3` | mẫu | TN | đạt | — | khớp |
| 21 | `thithu-2025-namdinhhk2-tn10` | mẫu | TN | đạt | — | khớp |
| 22 | `thithu-2025-camau-p3-phaniiicau1` | mẫu | TLN | nhẹ | `thithu-2025-camau-p3-phaniiicau1#/s5` | /s5 làm tròn giữa chừng rồi sửa ở s6; AB=760,51 |
| 23 | `t4-td7-tln6` | mẫu | TLN | đạt | — | khớp |
| 24 | `thithu-2025-chuyenhungvuong-p4-phaniiicau5` | mẫu | TLN | đạt | — | cos BHD=−36/(h²+36)=−1/2 → h=6 |
| 25 | `thithu-2025-thainguyen2-p1-phanicau4` | mẫu | TN | đạt | — | khớp |
| 26 | `thithu-2025-chuyenhungvuong-p3-phaniicau2` | mẫu | DS | đạt | — | t=4; 9; min 294,92 |
| 27 | `thithu-2025-haugiang2-tn8` | mẫu | TN | đạt | — | khớp |
| 28 | `t4-td6-tn6` | mẫu | TN | đạt | — | khớp |
| 29 | `thithu-2025-ninhbinh2-tn1` | mẫu | TN | đạt | — | khớp |
| 30 | `thithu-2025-laocai-p3-phaniicau3` | mẫu | DS | đạt | — | OM min 0,944 |
| 31 | `thithu-2025-khanhhoa-p1-phanicau5` | mẫu | TN | đạt | — | khớp |
| 32 | `thithu-2025-camau-p2-phanicau7` | mẫu | TN | đạt | — | khớp |
| 33 | `t4-td3-tln3` | mẫu | TLN | đạt | — | khớp |
| 34 | `thithu-2025-vinhphuc1-tln2` | mẫu | TLN | đạt | — | đạo hàm riêng: a=−1/6, b=1/12, T=−1 |
| 35 | `t4-td7-tn11` | mẫu | TN | đạt | — | khớp |
| 36 | `t4-td7-tn1` | mẫu | TN | đạt | — | khớp |
| 37 | `t4-td5-tn4` | mẫu | TN | đạt | — | khớp |
| 38 | `thithu-2025-chuyenhungvuong-p2-phanicau8` | mẫu | TN | đạt | — | khớp |
| 39 | `thithu-2025-camau-p2-phanicau6` | mẫu | TN | nhẹ | `thithu-2025-camau-p2-phanicau6#/s3` | /s3 loại N, Q không có phép kiểm |
| 40 | `thithu-2025-namdinhhk2-tln5` | mẫu | TLN | đạt | — | khớp |
| 41 | `thithu-2025-daklak-p1-phanicau1` | mẫu | TN | đạt | — | khớp |
| 42 | `thithu-2025-haugiang1-tln5` | mẫu | TLN | đạt | — | khớp |
| 43 | `thithu-2025-thainguyen2-p3-phaniiicau1` | mẫu | TLN | đạt | — | đạo hàm: b=c=4, S=9,798 |
| 44 | `thithu-2025-namdinhhk2-ds3` | mẫu | DS | đạt | — | khớp |
| 45 | `thithu-2025-thainguyen1-tln2` | mẫu | TLN | đạt | — | d=1,3720 |
| 46 | `t4-td5-tln1` | mẫu | TLN | đạt | — | khớp |
| 47 | `thithu-2025-ninhbinh2-tln1` | mẫu | TLN | đạt | — | V=8411,70 |
| 48 | `thithu-2025-vinhphuc1-tln3` | mẫu | TLN | đạt | — | EF∥BG; d=2/9 |
| 49 | `t4-td4-tn1` | mẫu | TN | đạt | — | khớp |

## 9 bài bắt buộc
| id | AI ra | đề ghi | QC tính | kết luận | cờ / first_final |
|---|---|---|---|---|---|
| `thithu-2025-haugiang1-ds2` | ĐĐSĐ | ĐSSĐ | ĐĐSĐ (A thay vào d: 0=0=0) | AI đúng, đáp án đề sai ý b (REVIEW-SOL2 C: đề gõ đúng bản in) | cờ đúng loại |
| `thithu-2025-ninhbinh2-tln3` | 6 (lần đầu 14) | 6 | 6 hoặc 14, cả hai đường dài 27√2 | chưa rõ: đề không xác định duy nhất; câu chữ không ưu tiên 6 hay 14 | cờ `nhieu-dap-an` đúng loại |
| `thithu-2025-namdinhhk2-ds4` | ĐĐSS (lần đầu ĐĐSĐ) | ĐĐSS | ý d: 2,977 phút | AI đúng theo giá trị chính xác; lần sau hợp lý hơn vì đề không ghi "xấp xỉ" | cờ đúng loại |
| `thithu-2025-phuyen-p2-phaniicau2` | ĐĐSS | ĐĐSS | ĐĐSS theo số đề (E cao 7 m) | AI đúng; đề tự mâu thuẫn (AA'=4, E cao 7) | cờ `de-mau-thuan` đúng loại |
| `t4-td4-ds2` | SĐĐS | SĐĐĐ | SĐĐS (R=√38/2) | AI đúng, đề sai ý d | cờ đúng loại |
| `t4-td4-ds3` | ĐĐĐS | ĐĐSĐ | ĐĐĐS (tích hỗn tạp 15; 84,89°) | AI đúng, đề sai ý c, d | cờ đúng loại |
| `t4-td4-tln3` | 0,3 | 0,63 | 0,297 → 0,3 | AI đúng, đáp án đề sai (0,63 không phải dạng làm tròn hàng phần mười) | cờ đúng loại |
| `t4-td5-ds4` | ĐĐSS (lần đầu ĐĐSĐ) | ĐĐSS | ý d: 63,54 s (hình chiếu) hoặc 50,99 s (điểm vào cầu) | AI và đề khớp; lần sau hợp lý hơn: "M gần khu vực nhất" hiểu là gần tâm mới xác định một điểm | cờ `nhieu-dap-an` chấp nhận được |
| `t4-td6-tn7` | C | C | C, u=(1;1;−2) | AI đúng = đề; M∈(P) nên đề mâu thuẫn nhẹ | cờ `de-mau-thuan` đúng loại |

- Lệnh kiểm chính (sympy): `u.cross(n)`, `solve(P.dot(P)-R**2,t)` cho bài giao mặt cầu, `a.cross(b).dot(M1M2)` cho hai đường chéo nhau; đếm lưới `itertools.product(range(1,10),repeat=3)` cho bài con kiến.

## Loại lỗi lặp lại (nhắc người soạn đợt sau)
- Cách hiểu / quy ước dùng để chốt đáp số chỉ nằm ở `note`, bước hiển thị viết như suy ra được (`ninhbinh2-tln3`, `t4-td5-ds4`, `t4-td6-tn7`).
- Chứng minh nằm ở `check.note` mà không nằm trong bước (`ninhbinh2-tln3` s2).
- Loại phương án sai bằng nhận xét thay vì phép thay số (`camau-p2-phanicau6`).
- Làm tròn giữa chừng đúng ở ranh .5 (`camau-p3-phaniiicau1`).

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-28 | Soát độc lập 49 bài, tệp vá 6 dòng | (QC) Helen |
