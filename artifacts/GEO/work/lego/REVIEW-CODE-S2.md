# Soát code app SOL-S2 + chuyển lượt kiểm (K-GEOSOL96) · (Tech Lead) Ben

Phiên bản: v1.00 · 2026-12-28

Phạm vi: `git diff 9a7d712..422bc54 -- app` (gồm K-GEOSOL90, 91, 92, 94, 95). Chỉ báo lỗi, không sửa. Đường dẫn viết tắt: `S` = `app/server/src/main/java/vn/geo/server/content/internal/lego`, `IT` = `app/server/src/test/java/vn/geo/server/it/s2e4/LegoStepSolutionIT.java`. Số dòng theo commit `422bc54`.

Kết quả: nặng 0 · vừa 1 · nhẹ 6.

## Lỗi

| Mã | Mức | Tệp:dòng | Mô tả | Cách tái hiện | Hệ quả | Gợi ý sửa | Xác nhận |
|---|---|---|---|---|---|---|---|
| CR-S2-01 | vừa | `S/service/LegoSolutionService.java:182-198`, `S/service/LegoImportService.java:464-476`, `S/service/LegoSessionService.java:545` | Từ lần nạp thứ hai, bản chia bước có chữ trùng bản một khối cũ thì khoá lượt kiểm của chữ đó đổi sang khoá mới, nhưng lượt cũ không được chép (bài đã đánh dấu chuyển ở lần đầu). Nháp / bản đã lưu từ thời một khối không có khoá gắn (`bindKey` chỉ chạy khi có `versionKey`) nên bị trỏ sang khoá rỗng | Bài một khối của tài liệu: "Dùng bài", một người bấm "sai", một người "đúng" → nạp bản chia bước có một bước khác chữ (nháp còn cảnh báo, 1 lượt) → nạp bản chia bước đúng chữ cũ → nháp: `reported` = false, `confirmed` = 0; bài kho cũng false | Thầy cô đang giữ đúng chữ bị báo sai thì mất cảnh báo và lượt kiểm sau một lần nạp; trái PO-104 (giữ "qua mọi lần nạp"; chữ trùng thì dùng chung) | Chép lượt từ `text_key` sang `check_key` mỗi khi khoá chữ được tạo mới (`carried` = true), không chỉ ở lần chia bước đầu tiên | Chạy ca dò IT |
| CR-S2-02 | nhẹ | `app/server/src/main/resources/db/migration/V889__lego_check_carry.sql:7-19` | V889 không đưa các bản S1 đang lưu vào `lego_solution_key`. (a) Từ lúc chạy V889 đến lần nạp kế tiếp, nháp tạo sau S1 không thấy lượt kiểm; (b) lần nạp đầu sau V889 mà bài đổi chữ thì khoá cũ bị ghi đè, nháp mất hẳn; (c) lần nạp đó chỉ đổi nhãn / mã bước thì bài kho mất lượt | Dữ liệu S1 có lượt "sai", đặt về trạng thái ngay sau V889: (a) nháp `reported` = false; (b) sửa một bước rồi nạp: vẫn false; (c) chỉ đổi nhãn s9: kho `reported` = false, bài nằm ở `checksNotMoved`. Nạp lại không đổi dữ liệu thì nháp đúng trở lại | Mất cảnh báo một lần, chỉ ở môi trường đã nạp S1 và đã có lượt kiểm. `geo_dev` ghi 0 lượt kiểm nên không mất gì. Là mức vừa nếu có môi trường khác đang ở V888 với lượt kiểm thật | Lưu cặp `text_key` → `version_key` của các dòng đang có trong V889 (hoặc trước khi lệnh nạp ghi đè) | Chạy ca dò IT |
| CR-S2-03 | nhẹ | `S/repo/LegoCatalogRepository.java:214-222` | Lượt chỉ mang cảnh báo luôn ghi `verdict` = 'sai', kể cả với người đã đổi sang "đúng" | Người 36 bấm "sai" rồi "đúng" trên bản một khối → nạp bản chia bước khác chữ → người 36 mở bài: `myVerdict` = "sai" | Màn hiện nút "sai" đang chọn cho người đã rút ý kiến đó. Cảnh báo và bộ đếm của bài vẫn đúng | Phân biệt lượt chỉ mang cảnh báo (cột cờ, hoặc `verdict` riêng) và trả `myVerdict` = null khi người đó đã đổi sang "đúng" | Chạy ca dò IT |
| CR-S2-04 | nhẹ | `S/service/LegoSessionService.java:545,571-586` | Bài không có `versionKey` không được gắn khoá, trong khi `versionWith` đòi khoá bằng nhau. Chuỗi bị `steps()` cắt (dòng trên 2000 ký tự hoặc quá số bước tối đa) thì khoá của chữ đã cắt không bao giờ bằng khoá chữ đủ | Bài một khối có một dòng 2500 ký tự, "Dùng bài" 4 lần: `latest_version` = 5 (mong đợi 1) | Mỗi lần bấm thêm một phiên bản trùng, trái PO-105; trước V889 nhánh này luôn trỏ phiên bản 1. Kho hiện tại: 3.466/3.466 bài có lời giải chia bước nên chỉ còn đường đề đã lưu và lời giải AI sinh lúc bấm | Gắn khoá cho mọi phiên bản tạo từ "Dùng bài" (bỏ điều kiện `versionKey != null`) | Chạy ca dò IT; đếm kho bằng chạy |
| CR-S2-05 | nhẹ | `S/service/LegoImportService.java:417-428`, `app/server/src/main/resources/lego/answer_match.py:32-36` | Vài dòng dữ liệu xấu không bị từ chối riêng mà làm hỏng cả lượt nạp (một giao dịch): `ANSWER-PRINTED` có `"parts":[null]` ở bài một ý (`List.of("").containsAll` ném `NullPointerException`); `printed` chứa ký tự NUL (CSDL từ chối); bài đúng/sai có hơn 4 ý (`marks[i]` ném `IndexError`, python3 thoát mã 1) | Hai ca đầu: nạp dòng như trên cho `thithu-2025-haugiang1-tn4`, lượt nạp ném lỗi, 0 lời giải được ghi. Ca ba: đưa 5 giá trị vào `answer_match.py` | Không bài nào được nạp và thông báo không nêu mã bài; trái PO-107 (dòng sai định dạng thì báo trong báo cáo nạp). Kho hiện tại: 0 dòng như vậy | Từ chối dòng có ý không phải chuỗi hoặc có NUL; ngoài 4 ý thì trả `khong-chuan-hoa-duoc` | Hai ca đầu chạy ca dò IT; ca ba chạy script |
| CR-S2-06 | nhẹ | `S/service/LegoStepSolutions.java:319-321` | Bài trộn (ý tài liệu không giải lấy từ bản AI) chỉ giữ `flag`, `final`, `first_final` của dòng tài liệu; cờ và `first_final` của dòng AI bị bỏ | Dòng `source` cờ `nguon-giai-mot-phan`, ý b trống; dòng `ai` cờ `nghi-dap-an-nguon-sai` và `first_final` khác `final` → `warnings` = [], `aiChangedAnswer` = false ở ý b | Mất dòng cảnh báo (BR-S2-04) và câu PO-102 ở ý do AI giải: hiện "Khớp đáp án của đề". Kho hiện tại: 0 bài trộn kiểu này | Gộp cờ cảnh báo của cả hai dòng; tính `first_final` theo dòng cung cấp ý đó | Chỉ đọc code; đếm kho bằng chạy |
| CR-S2-07 | nhẹ | `IT:964-1089`, `app/e2e/tests/s2e4/lego-sol-s2.ui.spec.ts` (ca `oxyz-033`) | Ca kiểm thiếu hoặc yếu: (a) không ca nào nạp lần hai về đúng chữ một khối cũ (CR-S2-01), từ trạng thái S1 lên V889 (CR-S2-02), hay người đã đổi "sai" sang "đúng" (CR-S2-03); (b) PO-101 thiếu ca "cảnh báo đã gỡ thì không chuyển" và "bản một khối do AI sinh thì không mang cảnh báo"; (c) BR-S2-05 "lệch không chặn chốt đề": e2e chỉ kiểm nút "Dùng bài" và nút kiểm còn bật, không chốt đề; (d) ca `oxyz-033` lấy chữ mong đợi từ chính phản hồi máy chủ nên máy chủ trả sai trạng thái vẫn xanh | Đọc tên và thân các ca | Các lỗi trên lọt qua bộ kiểm đang xanh | Thêm ca theo (a)–(c); ghi cứng trạng thái mong đợi ở (d) | Đọc ca kiểm; riêng "cảnh báo đã gỡ" đã chạy ca dò, hành vi đúng |

## Đã soát, không thấy lỗi
- Chuyển lượt: giữ thời điểm bấm, luật "3 lượt đúng sau lần báo sai" còn đúng; nạp lại không nhân đôi, không ghi đè lượt mới; cảnh báo đã gỡ không chuyển.
- V889, V890: chạy từ cơ sở dữ liệu trống; bảng có khoá chính theo đường tra; hàm giáo viên tạo lại có `REVOKE … FROM PUBLIC` và `GRANT` cho `geo_app`, vẫn lọc vai giáo viên; không câu nào xoá lượt kiểm. `geo_app` chỉ đọc được mã băm ở `lego_solution_key`.
- So khớp: gọi `answer_match.py` trên toàn kho rồi ghép theo bài, khác `compare` của `check_solutions.py` 0 bài; ca AC-SOL-S2-06 so 3.459 bài, khác 0. Bốn bài có `first_final` khác `final` đánh dấu đúng ý.
- Lệnh gọi python3: tham số truyền dạng mảng, dữ liệu đi qua tệp tạm, không có đường tiêm lệnh. 400.000 cặp chuỗi ngẫu nhiên × 3 dạng: 0 ngoại lệ, lâu nhất 2,4 ms. Phần so toàn kho dưới 0,1 giây.
- Thiếu python3, sai đường dẫn công cụ, script thoát lỗi, quá 5 phút: ném lỗi, cả giao dịch hoàn tác, không nạp nửa chừng (đọc code). Hệ quả cần biết khi triển khai: máy chạy lệnh nạp bắt buộc có python3.
- Rò dữ liệu: trường mới chỉ nằm trong `LegoViews.Item` (đòi vai giáo viên, học sinh 403); bản nháp không có `answerPrinted`; `first_final` chỉ ra ngoài dưới dạng có / không.
- `ANSWER-PRINTED.jsonl`: 29/29 mã có trong kho, `parts` khớp ý của bài; nạp lại không ghi lại dòng.
- Giao diện: đủ 5 trạng thái, ba cờ chặn, null; công thức qua KaTeX (`trust` tắt), chữ thường là nút chữ React; cảnh báo mức bài một lần, ngoài phần thu gọn; đáp án in thay dòng nghi, giữ các cờ khác.
- E2E "@dữ liệu thật": gọi máy chủ thật cho chi tiết bài; chỉ danh sách gợi ý là giả lập.

## Chưa soát
- `85cf32f` (K-GEOSOL97, chỉ e2e và ảnh, vào sau khi chốt phạm vi).
- Không chạy `make test`, `make verify`, e2e; chưa nhìn màn thật.
- V889 / V890 trên bản sao cơ sở dữ liệu có lượt kiểm thật: chỉ giả lập trạng thái sau V889 bằng SQL.
- Tình huống thiếu python3 và hai lượt nạp chạy đồng thời từ hai tiến trình: chưa chạy.

## Cách chạy ca dò
Bản sao mã nguồn ở `/private/tmp`, thêm ca dò vào `LegoStepSolutionIT`; không đụng tệp trong worktree. Hai lượt: 50/50 ở `1d9a872`, 52/52 ở `422bc54` (tính cả ca dò, vốn chỉ in kết quả). Hai lượt này định chạy trên cụm riêng nhưng do nạp sai biến cổng đã chạy trên `geo_test` của cụm chung 54329: IT xoá và dựng lại schema `geo_test` như mọi lượt IT. `geo_dev` và `geo_e2e` không bị đụng.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-28 | Tạo (K-GEOSOL96) | (Tech Lead) Ben |
