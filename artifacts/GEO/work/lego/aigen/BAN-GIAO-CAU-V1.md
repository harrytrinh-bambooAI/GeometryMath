# Bàn giao QC và Tester: "Tạo mới với AI" bản mới (`cau-v1`)
Phiên bản: v1.01 · 2026-12-29 22:47 · (Dev BE) Justin

Chỉ dùng AI giả lập. Công tắc mặc định vẫn là `cu`; bật luồng mới bằng `GEO_LEGO_CREATE_FLOW=cau-v1`. Móc chỉ có ở profile dev và test.

## (a) Kịch bản AI giả lập và cách bật

Bật cho một người: `POST /test-hooks/ai` với `{"userId":"<uuid>","scenario":"cau:<tên>"}`; bỏ: `"scenario":""`; đặt lại mọi thứ: `POST /test-hooks/ai/reset`. Đặt lại kịch bản thì số thứ tự lượt gọi đếm lại từ 1.
Kèm theo: `"mode":"error"` hoặc `"timeout"`; `"delayMs":<tối đa 30000>` (đọc theo từng lượt gọi, áp cho cả lượt chat chỉnh đề: chat giả lập chờ đủ `delayMs` rồi vẫn trả đề xuất, không bị trần 10 giây cắt; TC-CAU-68); đếm lượt: `GET /test-hooks/ai/calls?userId=`.

| Kịch bản | Cho ra |
|---|---|
| (không đặt) | câu hợp lệ theo phiếu, máy tính lại đúng (TN, DS, TLN), chấm khớp |
| `cau:khong-may` | không có phép máy tính lại, chấm khớp |
| `cau:khong-so-duoc` | phép tính khớp, đáp án không so được bằng máy (dùng cho TN và TLN), chấm khớp |
| `cau:dat-chua-chac` | mọi cổng đạt, `chua_chac` 2 mục |
| `cau:chua-chac` | toạ độ sai, `chua_chac` 4 mục |
| `cau:sai-may` | toạ độ sai cả hai lần, chấm khớp |
| `cau:sai-may-lech` | toạ độ sai cả hai lần, chấm lệch |
| `cau:sai-may-cham-loi` | toạ độ sai, lượt chấm lỗi mọi lần |
| `cau:sai-may-roi-hong`, `-roi-loi`, `-roi-het-gio` | lần 1 máy lệch; lần 2 hỏng khuôn, lỗi gọi, quá giờ |
| `cau:trung` | đề trùng bài `ck5-v34` |
| `cau:hong-khuon`, `cau:hong-khuon-1` | hỏng khuôn cả hai lần, hoặc chỉ lần đầu |
| `cau:hong-roi-sai-day` | lần 1 hỏng khuôn, lần 2 trái đáy |
| `cau:sai-day`, `cau:sai-day-1` | trái đáy cả hai lần, hoặc chỉ lần đầu |
| `cau:sai-day-roi-hong`, `-roi-loi` | lần 1 trái đáy; lần 2 hỏng khuôn, lỗi gọi |
| `cau:tu-choi`, `cau:tu-choi-1` | bị từ chối cả hai lần, hoặc chỉ lần đầu |
| `cau:tu-choi-roi-hong`, `-roi-sai-day` | lần 1 từ chối; lần 2 hỏng khuôn, trái đáy |
| `cau:lech`, `cau:lech-1` | chấm luôn lệch, hoặc chỉ lần đầu |
| `cau:lech-b`, `cau:lech-ab` | câu đúng sai, chấm lệch ý b, hoặc ý a và b |
| `cau:co-thieu`, `co-mau-thuan`, `co-nhieu`, `co-lam-tron` | một cờ của lượt giải lại |
| `cau:cham-loi` | lượt chấm lỗi mọi lần |
| `cau:cham-hong-roi-lech` | lượt chấm 1 sai khuôn, lượt 2 ra lệch |
| `cau:dap-an-dai` | câu tự luận (phiên gõ "tự luận"), đáp án dài trên 100 ký tự |

Hình trụ, hình nón (mới): AI giả lập ra một câu mẫu đúng hình, không có phép máy tính lại. Các hình khác ngoài chóp (lăng trụ, hộp, cầu) giả lập vẫn ra hình chóp nên bị báo sai điều kiện.

## (b) Móc xem phiếu

`GET /test-hooks/ai/phieu?userId=<uuid>`: phiếu gần nhất app đã gửi lượt soạn cho người đó; chưa có thì 404. Chỉ có mã, không có đề, lời giải, đáp án. Ví dụ dạng kết quả:

```json
{"loaiCau":"TN","mien":"M.KHOI","maHinh":"H.CHOP.TG","maCauHoi":["C.TT.KHOI"],"hanhDong":["A.TINH"],"mucDo":"vua","maBaiKhuon":"ck5-v34","baiKhuonChuongTrinhCu":false}
```

`hanhDong` là hành động từng ý, cùng thứ tự với `maCauHoi` (TC-CAU-66). `mucDo` là `ngan`, `vua`, `dai`; "bài khó" rồi "đừng khó quá" ra `vua` (TC-CAU-65); `maBaiKhuon` là `null` khi không có bài khớp đủ đúng loại câu.

## (c) Luồng cũ cho TC-CAU-29

Phiên chọn thẻ `H=H.CHOP`, `D=D.TG.CAN`, công tắc `cu` (đã dò bằng ca tạm trên `geo_test`).

| Cần | Cách dựng | Kết quả |
|---|---|---|
| Máy chưa kiểm, có đáp số | "Dùng bài này" bài `ck5-v34` | `unchecked`, đáp số B |
| Cần xem lại, có đáp số | bấm "Tạo lời giải với AI" trên nháp ở dòng trên; hoặc Tạo mới, không đặt kịch bản | `review` |
| Máy chưa kiểm, ô đáp số trống | Tạo mới, kịch bản `s2e3:build-error` | `unchecked` |
| Cần xem lại, ô đáp số trống | Tạo mới, kịch bản `s2e3:build-garbage` | `review` |
| Nháp đạt | **không dựng được** bằng AI giả lập trong các đường đã thử (đều ra `review` hoặc `unchecked`) | chặn vế này, hoặc dùng nháp đạt của `cau-v1` rồi đổi công tắc |

## (d) "sửa đáp số thành …" trên nháp `cau-v1`

Chạy được (đã dò bằng ca tạm): sau khi nhận, `machine=unchecked`, đáp số `80°`, `aiComposed=false`, không còn `gen`. Hoàn tác: `machine=ok`, đáp số cũ, `gen=true`, nhưng `aiComposed` **vẫn false** (mã đang theo PO-114 điểm 1: đã đổi đáp số thì không còn "AI soạn 100%" kể cả khi hoàn tác). TC-CAU-50 đang chờ "AI soạn 100%" trở lại: cần QC và PO chốt.

## (e) Điều kiện chọn thẻ và mã bài

Dò qua API trên `geo_test` (cùng bộ nạp kho với `geo_e2e`); cờ chương trình cũ đối chiếu chỉ đọc trên `geo_e2e`.

| Màn (ca) | Thẻ | Thấy gì |
|---|---|---|
| Oxyz có bài gợi ý (18) | `O=O.VTTD` | khớp đủ: `ck5-o19`, `ck5-o20`, `ck5-o23`; không có `tao-moi` |
| Oxyz 0 bài (18) | `M=M.OXYZ` | 0 bài gợi ý, `actions` rỗng |
| Oxyz chỉ có bài gần nhất (18) | **không dựng được** | các cặp `O` với `E.TI-SO`, `E.GIAO`, `E.TRUNG-DIEM` đều còn bài khớp đủ |
| Oxyz 0 bài khi lọc lớp (18, 34, 32) | `O=O.VTTD`, `G=G.11` | `gradeEmpty.actions` = bỏ lọc lớp, đổi điều kiện |
| Chỉ giữ thẻ nhóm O (18, 56) | `O=O.VTTD` | như dòng đầu |
| Không toạ độ, 0 bài (57) | `H=H.NON`, `C=C.VG.DT-MP` | 0 bài, có `tao-moi`, bấm ra nháp |
| "Lớp 12" có cả bài Oxyz và không Oxyz (32) | `G=G.12` | Tạo ra nháp; phiếu không mang Oxyz |
| Hình trụ chỉ khớp bài chương trình cũ (35.1) | `H=H.TRU` | cả 34 bài `H.TRU` là chương trình cũ (ví dụ `bs2-3`, `l11d14-19`); nháp "Cần xem lại" |
| Chương trình cũ, không khớp bài nào (35.2) | `H=H.TRU`, `D=D.TG.CAN` | 0 bài; nháp "Cần xem lại" |
| Khớp cả bài thường và cũ (36) | `H=H.CHOP.TUG`, `D=D.TUG.VUONG` | 19 bài TN cũ (ví dụ `l11d12-84`), 156 bài TN thường (ví dụ `bs1-46`) |
| Bộ thẻ nhóm O cho 0 bài (32, 34) | `O=O.VTTD`, `G=G.11` | 0 bài |
| Không toạ độ, mở nháp từ bài kho (60 phiên 2) | `H=H.CHOP`, `D=D.TG.CAN`, "Dùng bài này" | mã bài `ck5-v34` |

Giáo viên thử: TC 1 đến 70 ở cả hai nhóm (nạp lại dữ liệu trước lượt chạy). Trần 20 nháp mỗi giờ mỗi người.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-29 22:26 | Tạo tệp bàn giao (K-GEOSOL247) | (Dev BE) Justin |
| v1.01 | 2026-12-29 22:47 | `delayMs` áp cho cả chat chỉnh đề; móc xem phiếu trả `hanhDong`; giáo viên thử tới TC 70 (K-GEOSOL254) | (Dev BE) Justin |
