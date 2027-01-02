# Ca kiểm soạn đề có AI và tự luận trong đề (S1–S5): US-DT-A07…A13, A05, B06, D03
Phiên bản: v1.01 · 02/01/2027 · (QC) Alice · thẻ K-GEOEX118 (bản đầu K-GEOEX113) · nguồn: `AI-SOAN-DEVREADY.md` v1.01 (chính), `UX-TU-LUAN.md` v1.00 (S5), `AI-SOAN-STORY.md` v1.00, `KE-HOACH-AI-SOAN-CHAM.md` v1.01 mục 4 · chỉ thiết kế, chưa chạy ca nào, chưa được QC lead duyệt

## 0. Cách đọc
- 147 ca cho 61 AC (High 108, Medium 39). S5 ở cuối mục 2 (từ TC-AIS-090).
- **Tầng:** UT = đơn vị · IT = tích hợp máy chủ · E2E = web · ĐO = đo AI. **AI:** `không` = ca không cần AI · `mock` = AI giả lập · `thật` = gọi AI thật (chỉ A13).
- Mã HTTP / MSG theo DEVREADY mục 1. Mặc định TẠM Q1–Q7 (DEVREADY mục 8) được dùng làm kỳ vọng; chỗ DEVREADY chưa nói: H1–H11 ở mục 5.
- "lượt +0" = số lượt soạn trong ngày của GV-1 không đổi; "`ai_call_log` +0" = không có dòng mới (không gọi AI). Hai việc kiểm riêng: lượt gọi lỗi có thể có dòng log mà không tính lượt.
- Mọi ca "không ghi": đọc lại đề, so JSON và `version` với trước khi gọi.

## 1. Dữ liệu và bản giả
- **Tài khoản:** GV-1 (chủ lớp `11A-thử`), GV-2, HS-1, HS-2.
- **Đề:** `Đ-2` thư viện, câu đội tự viết: C1 `tn4` đáp án B · C2 TLN `6` · C3 TLN `2√3`; QC thêm C6 TLN `0` (quy tắc không đủ), C8 `dung-sai`, C9 TLN đáp án câu văn. `Đ-3` ngân hàng 1 mã, ma trận `TN-THPT-764`. Mỗi ca dựng đề mới, tổng 10 khi cần duyệt.
- **S5:** `Đ-5` thư viện (đội tự viết), tổng 10: C1 `tn4` 3,0 · C2 TLN 3,0 · C4 tự luận 2,0, lời giải 3 bước · C5 tự luận 2,0. HS-3, HS-4, HS-5 thêm vào `11A-thử` khi ca cần. Ảnh trang sinh bằng mã trong ca (canvas / thư viện ảnh), không commit png / jpg. Công tắc `geo.dethi.essay-photo.enabled` chỉ bật ở môi trường thử. Giờ: dời hạn / giờ công bố bằng SQL trong cơ sở dữ liệu thử riêng hoặc đồng hồ giả.
- **Tệp e2e S5:** đặt tên `*.p0m.ui.spec.ts` trong `app/e2e/tests/dethi/` để chạy cả `mobile-iphone` (WebKit, iPhone 13, 390 px) và `mobile-pixel`. Máy không cài WebKit thì dự án iPhone **bị bỏ lặng**: kết quả phải in số ca của `mobile-iphone` > 0, không thì ghi TBD.
- **Mock AI** (Dev thêm biến thể, chọn được từ test): M-khop, M-lech, M-khonghinh, M-lodapso, M-khaclop, M-trungde, M-hongjson, M-thieutruong, M-loi, M-timeout; phương án sai: hợp lệ, trùng đáp án, sai đơn vị, âm, trùng nhau.

## 2. Ca kiểm
### US-DT-A07 · Sửa câu trong đề
| Mã | AC | Mức | Tầng | AI | Dữ liệu | Bước | Mong đợi (đo được) |
|---|---|---|---|---|---|---|---|
| TC-AIS-001 | AC-A07-01 | High | IT | không | Đ-2 nháp, version=1; ghi lại JSON mọi câu và bản câu trong kho | PATCH `de_bai` câu 2, `version`=1; GET đề; đọc câu trong kho | 200; chữ mới; `version`=2; câu kho không đổi; JSON các câu khác trùng từng byte |
| TC-AIS-002 | AC-A07-01 | High | IT | không | Đ-3 (ngân hàng) chưa có cột version (đề cũ) | GET đề; PATCH câu 1 với `version`=1 | GET trả `version`=1; PATCH 200, `version`=2 |
| TC-AIS-003 | AC-A07-02 | High | IT | không | Đ-3, câu có đáp số máy `2√3` | PATCH chỉ `dap_an`=`√12`; đọc lại; PATCH `dap_an`=`3` | Lần 1: `nhan_may`=`da-kiem-chung`. Lần 2: `can-xem-lai`, đáp án lưu đúng `3` (máy không đổi lại) |
| TC-AIS-004 | AC-A07-03 | High | IT | không | Đ-3, một câu `da-kiem-chung` | Đếm `ai_call_log`; PATCH `de_bai`; đếm lại | `tu-kiem`; số dòng `ai_call_log` không đổi; lượt soạn không đổi |
| TC-AIS-005 | AC-A07-02, AC-A07-03 | Medium | IT | không | câu không có đáp số máy (Đ-2 C2); câu có đáp số máy (Đ-3) | (c) đổi đáp án C2; (d) chỉ đổi `loi_giai` câu Đ-3 | (c) `tu-kiem`. (d) nhãn giữ nguyên |
| TC-AIS-006 | AC-A07-04 | High | IT | không | Đ-2 C1 `tn4`; chụp JSON câu (gồm nhãn) trước khi sửa | PATCH 2 lần (lần 1 đổi chữ, lần 2 đổi đáp án + lời giải); `restore`; `restore` lần nữa | Sau restore lần 1: chữ, phương án, đáp án, lời giải, nhãn bằng ảnh chụp đầu (không phải bản sau sửa lần 1). Lần 2: 409 `MSG-DT-58` |
| TC-AIS-007 | AC-A07-04 | Medium | IT | không | câu chưa sửa lần nào | `restore` | 409 `MSG-DT-58`, đề không đổi |
| TC-AIS-008 | AC-A07-05 | High | IT | không | Đ-2 C1: phương án A=`1/2` | PATCH `phuong_an.B`=`0,5` | 400 `MSG-DT-53` nêu A và B; không ghi; `version` giữ nguyên |
| TC-AIS-009 | AC-A07-05 | High | IT | không | Đ-2 C1: A=`√12` | PATCH B=`2√3`; rồi B=`2√3 + 1` | Lần 1: 400 `MSG-DT-53`. Lần 2: 200 |
| TC-AIS-010 | AC-A07-05 | Medium | IT | không | Đ-2 C1 | PATCH: `de_bai`=`"   "`; `dap_an`=`""`; `dap_an`=`E`; bỏ phương án D; chỉ có `version`, không trường sửa | 5 lần đều 400, không ghi; 2 lần đầu `MSG-DT-52` |
| TC-AIS-011 | AC-A07-06 | High | IT | không | Đ-2 đã duyệt; Đ-2b nháp; GV-2; HS-1; không token | Gọi PATCH, restore, distractors, variant, accept trên đề đã duyệt; PATCH đề nháp bằng GV-2, HS-1, không token | Đề đã duyệt: 409 `MSG-DT-42`. GV-2: 404. HS-1: 403. Không token: 401. Không lượt nào ghi |
| TC-AIS-012 | AC-A07-06 | High | IT | không | Đ-2 nháp, version=3 | PATCH với `version`=2; thiếu `version`; `version`=`"3"` | Cả ba 409 `version`/`STALE` `MSG-DT-48`, không ghi |
| TC-AIS-013 | AC-A07-06 | High | IT | không | Đ-2 nháp | PATCH thân thêm `nhan_may`; `nhan_nguon`; đổi `loai_cau`/`diem` | 400 (trường lạ); đề không đổi |
| TC-AIS-014 | AC-A07-06 | High | IT | không | `geo.dethi.quiz.enabled`=false; đề thư viện và ngân hàng | Gọi 5 đường mới trên cả hai đề | Cả 10 lượt: 404 |
| TC-AIS-015 | AC-A07-07 | High | IT | không | câu đáp án AI đã đánh dấu kiểm, đề tổng 10 | PATCH đổi đáp án; đọc dấu; duyệt | Người và giờ kiểm rỗng; duyệt 409 `MSG-DT-15`, đề vẫn nháp |
| TC-AIS-016 | AC-A07-07 | Medium | IT | không | câu `tn4`, đáp án B | PATCH đáp án B→C | Thứ tự và chữ A–D không đổi; dấu đã kiểm bị xoá |
| TC-AIS-017 | AC-A07-01, AC-A07-04 | Medium | IT | không | Đ-3: câu đã sửa | "Thay câu" (API thay có sẵn); rồi `restore` | Câu mới trọn vẹn; `restore` 409 `MSG-DT-58` (bản gốc cũ đã bỏ) |
| TC-AIS-018 | AC-A07-01, AC-A07-03 | High | E2E | không | Đ-2, màn duyệt, 390 và 1280 px | Bấm Sửa câu 2, đổi chữ, lưu, tải lại trang | Chữ mới còn; nhãn "Thầy cô tự kiểm"; không cuộn ngang ở 390 |

### US-DT-A08 · Ba phương án sai
| Mã | AC | Mức | Tầng | AI | Dữ liệu | Bước | Mong đợi (đo được) |
|---|---|---|---|---|---|---|---|
| TC-AIS-019 | AC-A08-01 | High | UT | không | đáp án `6` | Chạy bộ quy tắc hai lần | Đúng 3 phương án, đôi một khác nhau và khác `6` (BR-G06), mỗi mục `nguon`="rule" + mã `loi` thuộc R1–R5; hai lần trùng nhau (chữ và thứ tự) |
| TC-AIS-020 | AC-A08-01 | High | IT | mock | Đ-2 C2 (`6`), công tắc bật | POST `distractors`; GET đề; đếm `ai_call_log` | 200, `candidateId` + 3 mục rule; câu trong đề vẫn `tra-loi-ngan`, `version` không đổi; `ai_call_log` +0; lượt +0 |
| TC-AIS-021 | AC-A08-01 | High | UT | không | đáp án `4` (bỏ căn ra `2` trùng ÷2), `1` (√1 trùng đáp án) | Chạy quy tắc | Không có mục nào trùng nhau hoặc trùng đáp án đúng. Bản sai bị bắt: không khử trùng giữa R1 và R2 |
| TC-AIS-022 | AC-A08-01 | Medium | UT | không | đáp án `0,33` (đề yêu cầu làm tròn 2 chữ số), `3π`, `1/2`, `5 cm` | Chạy quy tắc | Làm tròn: đúng 2 chữ số thập phân; `3π`: phương án có π; không phương án âm hoặc 0; `5 cm`: mọi phương án cùng `cm` |
| TC-AIS-023 | AC-A08-02 | High | UT | mock | đáp án `2√3`; mock trả `√12`, `√(4·3)`, `4√3` | Chạy quy tắc + lọc bù | Không mục nào bằng `√12` hay cách viết khác; mục AI trùng bị bỏ |
| TC-AIS-024 | AC-A08-03 | High | IT | mock | Đ-2 thêm C6 đáp án `0`; mock trả 3 phương án hợp lệ; còn 30 lượt | POST `distractors` | 200, đúng 3 mục hợp lệ, mục bù `nguon`="ai"; đúng 1 dòng `ai_call_log` task `exam_distractor`; lượt +1 |
| TC-AIS-025 | AC-A08-04 | High | IT | mock | C6; mock trả: 1 trùng đáp án đúng, 1 sai đơn vị, 1 hợp lệ | POST `distractors` | 409 `options`/`NOT_ENOUGH` `MSG-DT-54`; câu vẫn `tra-loi-ngan`; lượt +0; gọi AI đúng 1 lần (không gọi lại) |
| TC-AIS-026 | AC-A08-04 | High | IT | mock | C6; mock: (a) JSON hỏng; (b) ném lỗi 500; (c) quá giờ (`geo.ai.timeout` ngắn) | POST `distractors` từng biến thể | (a)–(c): 503/504 hoặc `MSG-DT-54`, không 500 lộ chi tiết; đề không đổi; không có ứng viên nhận được; lượt +0 |
| TC-AIS-027 | AC-A08-04 | Medium | IT | mock | đáp án `5`; mock: 3 mục đôi một trùng nhau (`10`, `10,0`, `20/2`); đáp án dương, mock trả số âm; đáp số làm tròn, mock trả 3 chữ số | POST `distractors` | Mục không hợp lệ bị bỏ; không đệm; thiếu thì 409 |
| TC-AIS-028 | AC-A08-05 | High | IT | không | công tắc `ai-distractor` tắt; C6 (quy tắc thiếu); C2 (đủ) | POST `distractors` cả hai | C6: 409 `MSG-DT-54`, `ai_call_log` +0, lượt +0. C2: 200 |
| TC-AIS-029 | AC-A08-05 | Medium | IT | không | tắt khẩn bật; C2 và C6 | POST `distractors` | C2: 200 (chỉ quy tắc). C6: không gọi AI, 403 `MSG-DT-64` (mặc định TẠM H3) |
| TC-AIS-030 | AC-A08-06 | High | IT | mock | ứng viên của C2 | `accept` kèm `options` đã sửa (3 chuỗi mới) | 200; câu `tn4` 4 phương án, đúng 1 đúng là `6`; lưu nguyên chữ thầy cô sửa |
| TC-AIS-031 | AC-A08-06 | High | IT | không | ứng viên của C2 | `accept` options: (a) hai mục trùng nhau; (b) một mục `12/2`; (c) chỉ 2 mục; (d) một mục rỗng | Cả bốn 400 (a, b: `MSG-DT-53`), câu không đổi |
| TC-AIS-032 | AC-A08-06 | High | IT | không | ứng viên C2; ứng viên C3; đề khác; version cũ | `accept` mã ứng viên lạ; của câu khác; của đề khác; sau khi PATCH câu | 404, 404, 404, 409 `STALE`; không ghi |
| TC-AIS-033 | AC-A08-07 | High | UT | không | mã đề có câu đúng A=3, B=1, C=2, D=1 | Nhận phương án cho câu TLN | Đáp án đúng ở B (hoà B–D thì B) |
| TC-AIS-034 | AC-A08-07 | Medium | IT | không | Đ-2; đề không có điểm loại `tn4`; đề có điểm `tn4` làm tổng lệch 10 | `accept`; duyệt; `restore` | Không có điểm loại: giữ điểm câu. Tổng lệch: duyệt 409 `MSG-DT-02`. `restore`: về `tra-loi-ngan`, đáp án và điểm cũ |
| TC-AIS-035 | AC-A08-08 | High | IT | mock | GV-1 đã dùng 30 lượt trong ngày | POST `distractors` C6 rồi C2 | C6: 429 `MSG_COMPOSE`, `ai_call_log` +0. C2: 200 |
| TC-AIS-036 | AC-A08-03, AC-A08-06 | Medium | IT | mock | C6 (bù AI) và C2 (chỉ rule) | `accept`, đọc `nhan_nguon` | C6: `AI soạn`. C2: không có `nhan_nguon` |
| TC-AIS-037 | AC-A08-01, AC-A08-06 | Medium | E2E | mock | Đ-2; thêm C8 `dung-sai`, C9 TLN đáp án câu văn, câu `tu-luan`, `tn4` | Mở màn duyệt; xem nút từng câu; bấm phương án sai ở C2, sửa 1 mục, nhận; gọi API `distractors` cho C8, C9, tn4 | Nút chỉ có ở C2/C3; API cho 3 câu kia từ chối 4xx; sau nhận C2 hiện 4 phương án |

### US-DT-A09 · Đổi số
| Mã | AC | Mức | Tầng | AI | Dữ liệu | Bước | Mong đợi (đo được) |
|---|---|---|---|---|---|---|---|
| TC-AIS-038 | AC-A09-01 | High | IT | không | Đ-3, câu ngân hàng có nhóm cùng `mau_cau`+loại còn câu chưa dùng | POST `variant` `mode:"numbers"` | 200; chữ đề khác; cùng `mau_cau`, `loai_cau`, chủ đề, dạng, mức, điểm; `da-kiem-chung`, `preselected`=true, không `AI soạn`; `ai_call_log` +0, lượt +0; câu trong đề chưa đổi; ứng viên không trùng câu nào đã có trong mã đề |
| TC-AIS-039 | AC-A09-01 | Medium | IT | không | câu ngân hàng `tn4` đáp án C | `variant` numbers, `accept` | Đáp án đúng vẫn ở C |
| TC-AIS-040 | AC-A09-02 | High | IT | không | ứng viên đổi số Đ-3 | `accept`; `restore` | Câu được thay; `restore` trả đúng JSON câu cũ |
| TC-AIS-041 | AC-A09-03 | High | IT | không | câu thư viện không mô tả dựng; câu ngân hàng mà cả nhóm đã nằm trong đề | `variant` numbers cả hai | 409 `variant`/`UNSUPPORTED` `MSG-DT-55`; lý do lần lượt "Câu không có mô tả dựng hình", "Không còn bộ số khác"; đề không đổi |
| TC-AIS-042 | AC-A09-03 | Medium | UT | không | figure: `coords` (dạng lạ); hình không có dữ kiện số | Đổi số | Từ chối với "Dạng này chưa hỗ trợ biến thể" / "Đề này không có số liệu để đổi" |
| TC-AIS-043 | AC-A09-04 | High | IT | không | D-F1 (mục 4): chữ nhật AB=6, AD=8, hỏi AC | `variant` numbers 5 lần | (AB, AD) ≠ (6, 8), trong 1–100; đáp số = √(AB²+AD²) do ca tự tính độc lập; chữ đề chứa đúng số mới, không còn số cũ sai chỗ |
| TC-AIS-044 | AC-A09-04 | Medium | IT | không | D-F2 tam giác đều cạnh 4, hỏi diện tích; D-F3 tam giác 5–12–13 | `variant` numbers | D-F2: đáp số = a²√3/4. D-F3: chỉ nhận bộ số dựng được tam giác; không đủ thì `MSG-DT-55`, không trả hình hỏng |
| TC-AIS-045 | AC-A09-05 | High | IT | không | cả hai công tắc AI tắt + tắt khẩn; GV-1 hết 30 lượt | `variant` numbers câu đổi được | 200 |
| TC-AIS-046 | AC-A09-03, AC-A09-05 | Medium | E2E | mock | câu không đổi số được | Bấm Đổi số khi công tắc `ai-similar` bật, rồi tắt | Bật: lý do + nút "Viết câu tương tự bằng AI". Tắt: chỉ lý do, không nút |

### US-DT-A10 · AI viết câu tương tự
| Mã | AC | Mức | Tầng | AI | Dữ liệu | Bước | Mong đợi (đo được) |
|---|---|---|---|---|---|---|---|
| TC-AIS-047 | AC-A10-01 | High | IT | mock | Đ-2 C1 `tn4`; mock M-khop (có mô tả dựng, đáp số đúng) | `variant` `mode:"ai"` | 200; `AI soạn`, `da-kiem-chung`, `preselected`=true; `dap_an` = đáp số máy (mock viết dạng khác, vd `√100` thì lưu dạng máy); đề chưa đổi; 1 dòng `exam_similar`; lượt +1 |
| TC-AIS-048 | AC-A10-02 | High | IT | mock | M-lech; M-khonghinh | `variant` ai từng biến thể | `can-xem-lai`, `preselected`=false, `dap_an_ai`=true; `reason` "đáp số AI khác máy tính" / "máy không dựng được hình" |
| TC-AIS-049 | AC-A10-02 | High | IT | mock | M-lodapso: đáp số máy khớp nhưng xuất hiện nguyên trong chữ đề | `variant` ai | `can-xem-lai`, `reason`="đề có chứa đáp số" |
| TC-AIS-050 | AC-A10-03 | High | IT | mock | ứng viên `Cần xem lại` từ M-lech; đề tổng 10 | `accept`; duyệt; đánh dấu "Tôi đã kiểm đáp án"; duyệt | accept 200; duyệt 1: 409 `MSG-DT-57` n=1; đánh dấu 200; duyệt 2: 200 |
| TC-AIS-051 | AC-A10-04 | High | IT | mock | câu gốc `tn4`; mock M-khaclop (ghi chủ đề, dạng, mức, loại, điểm khác; chèn `nhan_may`) | `variant` ai; `accept` | Các trường bằng câu gốc; `nhan_may` do máy chủ đặt, không theo mock |
| TC-AIS-052 | AC-A10-04 | Medium | IT | mock | câu gốc `tn4`; mock trả 1 phương án sai hợp lệ, quy tắc ra dưới 2 | `variant` ai | Ứng viên `tra-loi-ngan`, kèm `MSG-DT-54`; không đệm phương án |
| TC-AIS-053 | AC-A10-05 | High | IT | mock | M-trungde (đúng chữ câu gốc); biến thể khác hoa/thường + thêm khoảng trắng + NFD; trùng câu khác trong đề | `variant` ai | 503 `MSG-DT-56`; đề không đổi; lượt +0 |
| TC-AIS-054 | AC-A10-05 | High | IT | mock | M-hongjson; M-thieutruong (thiếu chữ đề / đáp số / lời giải, từng cái) | `variant` ai | 503 `MSG-DT-56`; đề không đổi; lượt +0; không có ứng viên |
| TC-AIS-055 | AC-A10-05 | High | IT | mock | M-loi (nhà cung cấp 500, 429 sau hết thử lại); M-timeout | `variant` ai | 503 / 504 câu chung hoặc `MSG-DT-56`; đề không đổi; lượt +0; bấm lại được, không treo "Đang viết…" |
| TC-AIS-056 | AC-A10-06 | High | IT | mock | GV-1 tên dễ dò (`ZZGiaoVien`), lớp `11A-thử`, HS-1, HS-2, mã tổ chức; đề đã giao đề khác cho lớp | Bắt yêu cầu tới cổng AI của `exam_similar` và `exam_distractor` | Quét cả system + user: không có tên, mã người, mã lớp, mã tổ chức, bài làm; chỉ trường BR-G11 của đúng 1 câu |
| TC-AIS-057 | AC-A10-07 | High | IT | mock | công tắc `ai-similar` tắt; tắt khẩn; hết lượt | `variant` ai từng trạng thái | 404; 403 `MSG-DT-64`; 429 `MSG_COMPOSE`; `ai_call_log` +0 cả ba |
| TC-AIS-058 | AC-A10-07 | Medium | IT | mock | GV-1 ở lượt 30; gửi 2 yêu cầu AI song song | Hai `variant` ai cùng lúc | Đúng 1 thành công, 1 là 429; lượt = 30 |
| TC-AIS-059 | AC-A10-08 | High | IT | mock | ứng viên tạo ở `version` 3 | PATCH đúng câu đó (v4); `accept` với `version`=3 rồi `version`=4 | Cả hai 409 `STALE`, không ghi |
| TC-AIS-060 | AC-A10-08 | Medium | IT | mock | một ứng viên đã nhận | `accept` lại cùng `candidateId`, version mới | 4xx (409 `STALE` hoặc 404), không nhân đôi câu, không ghi |
| TC-AIS-061 | AC-A10-01, AC-A10-03 | High | IT | mock | một ứng viên bỏ đi, một ứng viên nhận | Đếm kho "Của tôi" của GV-1 và GV-2 trước/sau | Bỏ: kho không đổi. Nhận: GV-1 +1, GV-2 không thấy |
| TC-AIS-062 | AC-A10-01 | Medium | IT | không | câu `dung-sai`; câu `tu-luan` (khi S5 tắt) | `variant` mode ai; mode lạ `abc` | 4xx, không gọi AI, lượt +0 |
| TC-AIS-063 | AC-A10-01, AC-A10-02 | Medium | E2E | mock | Đ-2 | Bấm "Tạo câu tương tự", xem hộp ứng viên M-khop rồi M-lech; bỏ 1, nhận 1 | Đang chờ: "Đang viết…", khoá nút câu đó, câu cũ còn; M-khop chọn sẵn, M-lech không; câu đổi chỉ sau khi nhận |

### US-DT-A11 · Nhãn, xem trước, công tắc
| Mã | AC | Mức | Tầng | AI | Dữ liệu | Bước | Mong đợi (đo được) |
|---|---|---|---|---|---|---|---|
| TC-AIS-064 | AC-A11-01 | High | E2E | mock | đề 4 câu: đủ 3 nhãn máy + 1 câu `AI soạn` | Mở màn duyệt ở 390 và 1280 px | Mỗi câu đúng 1 nhãn máy (chữ), câu AI thêm "AI soạn"; ở 390: `scrollWidth` của nhãn ≤ khung, không bị cắt |
| TC-AIS-065 | AC-A11-02 | High | IT | không | đề 2 câu `can-xem-lai` chưa đánh dấu + 1 câu đáp án AI chưa kiểm; đề ngân hàng tương tự | Duyệt bằng API | 409 `MSG-DT-57` với n=2 (ưu tiên hơn `MSG-DT-15`); đề nháp. Đánh dấu đủ 2 câu: còn 409 `MSG-DT-15` |
| TC-AIS-066 | AC-A11-02 | Medium | IT | không | đề có câu `tu-kiem`, không có `can-xem-lai` | Duyệt | 200 (`Thầy cô tự kiểm` không chặn) |
| TC-AIS-067 | AC-A11-02 | Medium | E2E | mock | đề 2 câu `Cần xem lại` | Bấm Duyệt | Hiện `MSG-DT-57` "Còn 2 câu…", đề vẫn nháp |
| TC-AIS-068 | AC-A11-03 | High | E2E | mock | đề có đáp án và lời giải chứa chuỗi dò `ZZDAPAN`, `ZZLOIGIAI` | Bấm "Xem trước như học sinh"; quét DOM toàn trang và phản hồi mạng của màn xem trước | Không có chuỗi dò, "AI soạn", 3 nhãn máy trong DOM (kể cả phần tử ẩn, thuộc tính) |
| TC-AIS-069 | AC-A11-04 | High | IT | không | đề đã giao, chưa công bố; có câu đã sửa (bản gốc) và ứng viên còn treo | HS-1 gọi mọi API bài (danh sách, mở, làm, nộp, xem lại); quét đệ quy khoá và giá trị JSON | Không đáp án, lời giải, `nhan_may`, `nhan_nguon`, bản gốc, ứng viên |
| TC-AIS-070 | AC-A11-04 | High | IT | không | HS-1 | Gọi PATCH, restore, distractors, variant, accept, duyệt | 403 cả sáu; đề không đổi; `ai_call_log` +0 |
| TC-AIS-071 | AC-A11-04 | Medium | IT | không | bài đã công bố | HS-1 xem kết quả | Câu AI có `AI soạn`; không có `nhan_may`, bản gốc, ứng viên |
| TC-AIS-072 | AC-A11-05 | High | E2E | không | `aiSimilarEnabled`=false, `aiDistractorEnabled`=false | Mở màn duyệt; bấm Sửa, Đổi số, Phương án sai (C2), Đổi câu, Duyệt, Giao | Không có nút "Viết câu tương tự bằng AI"; các nút còn lại chạy được |
| TC-AIS-073 | AC-A11-05 | High | IT | không | hai công tắc tắt | GET `/api/v1/account/features`; POST `variant` mode ai | Hai cờ false; 404 |
| TC-AIS-074 | AC-A11-05 | Medium | IT | mock | bật lần lượt từng công tắc, cái kia tắt | features + gọi hai đường AI | Mỗi cờ chỉ mở đường của nó; cấu hình mặc định bản vận hành: cả hai tắt |

### US-DT-A12 · Bộ đo 60 câu (kiểm script)
| Mã | AC | Mức | Tầng | AI | Dữ liệu | Bước | Mong đợi (đo được) |
|---|---|---|---|---|---|---|---|
| TC-AIS-075 | AC-A12-01 | High | UT | không | kho `artifacts/GEO/materials/input` | Chạy lệnh chọn hai lần, ở hai thư mục làm việc | Hai tệp trùng từng byte; 60 mã không lặp = 30 TN + 30 TL; mỗi mã: `solution` không rỗng, `has_figure`=false |
| TC-AIS-076 | AC-A12-02 | High | UT | không | tệp 60 mã | Đếm theo chuyên đề `M` từng loại | Chênh số câu giữa hai chuyên đề còn câu để lấy ≤ 1 |
| TC-AIS-077 | AC-A12-03 | High | UT | mock | tệp kết quả mock: 59 dòng đúng, 1 phương án trùng đáp án viết khác (`√12`/`2√3`) | Chạy script chấm; chạy lại trên tệp sạch | Bẩn: M1 > 0, in đúng mã câu, mã thoát ≠ 0. Sạch: M1 = 0, mã thoát 0 |
| TC-AIS-078 | AC-A12-03 | Medium | UT | mock | tệp mock cấy lỗi từng chỉ số: phương án lệch đơn vị (M2), đáp số lệch (M4), lộ đáp số, trùng câu gốc (M6), thang cộng sai (M7); 0 câu dựng được | Chạy script chấm | Mỗi lỗi hiện đúng chỉ số và mã câu; 0 câu dựng được: M4 "chưa đo được" = chưa đạt; thiếu dòng kết quả không được tính là đạt |
| TC-AIS-079 | AC-A12-04 | High | IT | mock | `env -u GEO_AI_API_KEY`, provider mock | Chạy trọn: chọn → sinh → chấm | Mã thoát 0; in đủ M1, M2, M4, M6, M7 (tổng), M9; 0 yêu cầu ra ngoài |
| TC-AIS-080 | AC-A12-05 | High | UT | không | diff của lát S3 | `git diff --name-only` + quét diff tìm 30 ký tự đầu của `stem` và `solution` của 60 câu | 0 khớp; tệp bộ đo chỉ có mã, chuyên đề, loại |
| TC-AIS-081 | AC-A12-06 | High | E2E | mock | Đ-2 / Đ-3, GV-1, HS-1 | Đổi câu → Sửa → phương án sai → câu tương tự → duyệt → giao → HS-1 làm, nộp; chạy cho `tn4` và `tra-loi-ngan` | Cả hai loại xong; bài HS-1 đúng nội dung bản chụp đã nhận |
| TC-AIS-082 | AC-A12-06 | High | E2E | mock | tạo ứng viên phương án sai và câu tương tự mang chuỗi dò, KHÔNG nhận; ứng viên thứ hai bỏ | Duyệt, giao, HS-1 mở bài và quét DOM + JSON | 0 chuỗi dò (chỉ số M8 = 0) |
| TC-AIS-147 | AC-A12-04 | High | IT | mock | 30 câu `TL` của bộ đo, lời giải máy viết (mock), điểm câu 2,0; kèm 1 thang mock cấy lệch | chạy chấm M7: dựng thang nháp bằng bộ dựng A05 (BR-A05-3) cho từng câu | 30/30 tổng = 2,0, 1–8 tiêu chí bội 0,25, `ai_call_log` +0 khi dựng thang; thang cấy lệch bị báo đúng mã câu, mã thoát ≠ 0; S5 chưa có mã thì ghi "chưa đo được", không ghi đạt |

### US-DT-A13 · Đo AI thật
| Mã | AC | Mức | Tầng | AI | Dữ liệu | Bước | Mong đợi (đo được) |
|---|---|---|---|---|---|---|---|
| TC-AIS-083 | AC-A13-01 | High | ĐO | thật | bộ 60 câu, cấu hình theo mục 3.4 | Chạy đo; đọc báo cáo | Mỗi cấu hình và lệnh mốc `soan_cau` có 3 lượt (xem H2), đủ M1–M9, mỗi chỉ số ghi đạt / không so ngưỡng; dòng đầu là tỉ lệ dựng được; lượt xấu nhất quyết định công tắc |
| TC-AIS-084 | AC-A13-02 | High | IT | mock | trần thử 0,01 USD (mock tính 0,12 USD/lượt) | Chạy script | Dừng trước lượt vượt trần (có thể 0 lượt); ghi "dừng do chạm trần"; vẫn xuất bảng; mã thoát phân biệt với lỗi |
| TC-AIS-085 | AC-A13-02 | High | IT | mock | trần thử 0,30 USD | Chạy script | Đúng 2 lượt gọi (0,24), dừng trước lượt 3; bảng có 2 dòng đủ số |
| TC-AIS-086 | AC-A13-02 | High | ĐO | thật | `ai_call_log` của đợt | Cộng tiền theo task trong khoảng giờ đợt đo (gồm chạy thử 3 câu, lượt lỗi, thử lại) | Tổng ≤ 5,00 USD và bằng số script báo (lệch ≤ 0,01) |
| TC-AIS-087 | AC-A13-03 | Medium | E2E | mock | hướng dẫn bấm thử, khung 390 px | Làm đúng từng bước theo tài liệu từ khách giáo viên | Đủ các bước của AC (đăng nhập khách → Soạn đề → Đổi câu → Sửa → phương án sai → câu tương tự → nhãn → Xem trước → duyệt → giao); không bước nào kẹt; không cuộn ngang |
| TC-AIS-088 | AC-A13-04 | High | ĐO | không | báo cáo đợt đo | Đối chiếu bảng chỉ số với đề nghị công tắc | Nêu từng công tắc bật / giữ tắt + lý do; công tắc có ≥ 1 chỉ số không đạt hoặc chưa đo ở lượt xấu nhất thì ghi "giữ tắt" |
| TC-AIS-089 | AC-A13-01, AC-A13-04 | High | ĐO | không | khoá AI, cấu hình máy chủ, báo cáo và log | Kiểm `GEO_AI_BASE_URL` để mặc định; quét repo, log, báo cáo tìm `sk-ant-` | Gọi thẳng nhà cung cấp, không proxy; 0 khớp khoá; báo cáo trong repo không có chữ sách |

### US-DT-A05 · Câu tự luận và thang điểm
| Mã | AC | Mức | Tầng | AI | Dữ liệu | Bước | Mong đợi (đo được) |
|---|---|---|---|---|---|---|---|
| TC-AIS-090 | AC-A05-01 | High | UT | không | câu 2,0 điểm, lời giải 3 bước | dựng thang nháp hai lần | đúng `0,50 / 0,50 / 1,00` (dư dồn cuối), `chua-duyet`, hai lần trùng nhau, `ai_call_log` +0 |
| TC-AIS-091 | AC-A05-01 | Medium | UT | không | (a) 1,0 điểm 3 bước; (b) 2,0 điểm 12 bước; (c) 0,5 điểm 5 bước; (d) lời giải một đoạn không tách được; (e) lời giải rỗng | dựng thang từng bộ | (a) `0,25 / 0,25 / 0,50`; (b) 8 tiêu chí mỗi cái 0,25, bước 8–12 gộp vào tiêu chí cuối; (c) 2 tiêu chí 0,25; (d), (e) đúng 1 tiêu chí bằng cả điểm câu; mọi bộ: tổng = điểm câu |
| TC-AIS-092 | AC-A05-01 | High | IT | không | kho có câu `TL` thiếu đáp án | nạp kho; GET `library/questions?type=tu-luan`; POST đề gồm `tn4` + TLN + 2 câu tự luận, `points` có khoá `tu-luan` | danh sách có câu `TL`, JSON không có đáp án, lời giải; 201/200, đề trộn đủ 3 loại; mỗi câu tự luận có `thang` `chua-duyet`; `ai_call_log` +0 |
| TC-AIS-093 | AC-A05-02 | High | IT | không | Đ-5 nháp, C4 2,0 điểm | PUT `rubric` (`approve:true`): (a) tổng 1,75; (b) tổng 2,25 | 400, `MSG-DT-60` (nêu 2,0), `field`=`criteria`; thang và `version` không đổi (bắt bản sai: thang tổng khác điểm câu vẫn lưu) |
| TC-AIS-094 | AC-A05-02 | High | IT | không | Đ-5 nháp, C4 | PUT: (a) điểm `0,3` và `1,7` (tổng vẫn 2,0); (b) một dòng `0`; (c) một dòng âm; (d) `0,1`+`1,9` | cả bốn 400 `MSG-DT-65`, `field` trỏ đúng `criteria[i].points`; không ghi, không tự làm tròn |
| TC-AIS-095 | AC-A05-02 | High | IT | không | C4 2,0 điểm; câu tự luận 0,5 điểm | PUT: 11 tiêu chí; 0 tiêu chí; 9 tiêu chí cho câu 2,0; 3 tiêu chí cho câu 0,5; chữ chỉ có dấu cách; chữ 501 ký tự; rồi 500 ký tự kèm dấu cách hai đầu | 400 lần lượt: `MSG-DT-67` (4 lần đầu), `MSG-DT-66`, `MSG-DT-68`; lần cuối 200 |
| TC-AIS-096 | AC-A05-02 | Medium | IT | không | C4 | PUT `approve:false` thang hợp lệ; rồi `approve:true`; rồi `rubric/rebuild` | lần 1: lưu, `chua-duyet`; lần 2: `da-duyet` có `approvedBy`, `approvedAt`, `version` +1; lần 3: thang dựng lại từ lời giải, `chua-duyet`, không còn người duyệt |
| TC-AIS-097 | AC-A05-02 | High | IT | không | Đ-5 nháp và đã duyệt; Đ-3 ngân hàng; GV-2; HS-1; không token; công tắc quiz | gọi PUT `rubric` và `rebuild` theo từng tình huống; thêm câu `tn4`, mã câu lạ, `version` cũ | theo thứ tự PO-138: không token 401; công tắc tắt 404; HS-1 403; GV-2 404; đã duyệt 409 `MSG-DT-42`; ngân hàng 409 `MSG-DT-43`; `version` cũ 409 `MSG-DT-48`; câu `tn4` 400 `idCau`; câu lạ 404. Không lượt nào ghi |
| TC-AIS-098 | AC-A05-03 | High | IT | không | C4 thang `da-duyet` | mỗi lần dựng lại thang đã duyệt rồi làm một việc: PATCH `loi_giai`; PATCH `de_bai`; PATCH `dap_an`; `restore`; `variant` numbers + `accept` (câu có nhóm dùng được); nhận câu AI (mock); PUT đề đổi điểm `tu-luan` | sau mỗi việc: `thang.status`=`chua-duyet`; tổng khác điểm câu mới thì duyệt đề vẫn bị chặn; câu khác giữ `da-duyet` (bắt bản sai: chỉ hạ thang khi đổi lời giải) |
| TC-AIS-099 | AC-A05-03 | Medium | IT | không | C4 thang `da-duyet` | PUT đề: chỉ thêm / bỏ / đổi thứ tự câu khác | thang C4 giữ nguyên chữ, điểm, `da-duyet` |
| TC-AIS-100 | AC-A05-04 | High | IT | không | Đ-5: C4 đã duyệt thang, C5 chưa | POST `approve`; duyệt thang C5; POST `approve` | lần 1: 409 `rubric`/`NOT_APPROVED`, đúng 1 dòng `MSG-DT-59` câu 5, đề nháp; lần 2: 200 |
| TC-AIS-101 | AC-A05-04 | High | E2E | không | Đ-5, câu C4 gắn `AI soạn`; 1280 và 390 px | mở `/gv/ra-de/:id`; sửa `dt-rub-pts-4-3` cho lệch; bấm `dt-rub-approve-4`; sửa đúng; `dt-rub-next`; duyệt thang | lời giải `dt-rub-solution-4` mở sẵn cạnh / trên thang; `dt-rub-sum-4` ghi `MSG-DT-69`/`70`; bấm khi lệch: `dt-rub-error-4` `MSG-DT-60`, không có yêu cầu PUT; tải lại còn `da-duyet`; 390 px không cuộn ngang |
| TC-AIS-102 | AC-A05-05 | High | IT | không | Đ-5 đã duyệt; `essay-photo` tắt rồi bật | POST `teacher/quizzes` hai lần | tắt: 409 `HAS_ESSAY` `MSG-DT-23`, không tạo bài giao; bật: tạo được, `quiz_assignment.paper` có `thang` và lời giải của C4, C5 |
| TC-AIS-103 | AC-A05-05 | High | IT | không | bài đã giao từ Đ-5; HS-1 | thử PUT thang của đề (409 `MSG-DT-42`); nạp lại kho đổi lời giải câu C4; HS-1 GET `B` | `paper` không đổi byte nào; GET `B` câu tự luận chỉ có `number`, `questionId`, `points`, `stem` (quét đệ quy: không `thang`, `criteria`, lời giải) |

### US-DT-B06 · Chụp bài tự luận
| Mã | AC | Mức | Tầng | AI | Dữ liệu | Bước | Mong đợi (đo được) |
|---|---|---|---|---|---|---|---|
| TC-AIS-104 | AC-B06-01 | High | IT | không | HS-1, đề 2 câu tự luận A (C4), B (C5) | tải 3 trang; gắn trang 1–2 câu A, trang 2–3 câu B; PUT `pages` đổi thứ tự 3,1,2; nộp; GET `pages` và màn chấm | đúng thứ tự mới, `pageNo` 1–3, liên kết câu theo từng trang (trang 2 thuộc cả A và B), ảnh đọc lại trùng nội dung đã gửi (sau gỡ EXIF) |
| TC-AIS-105 | AC-B06-01 | High | IT | không | HS-1 đang làm | POST `uploads`; PUT đoạn theo `offset` (≤ 1 MB); POST `pages` hai lần cùng `pageKey`; `replacePageId` thay trang 1 | tải đủ đoạn mới nhận; lần hai 200, không thêm trang; thay trang: số trang không đổi, ảnh mới, giữ vị trí |
| TC-AIS-106 | AC-B06-01 | Medium | IT | không | HS-1 | (a) `offset` vượt `sizeBytes`; (b) POST `pages` khi tải chưa đủ; (c) tệp hỏng khai `image/jpeg`; (d) `questionIds` là câu `tn4` hoặc câu đề khác; (e) PUT `pages` thiếu 1 trang; (f) DELETE trang rồi GET | (a) 400 `offset`; (b), (c) 400 `uploadId` `MSG-DT-90`; (d) 400 `questionIds`; (e) 409 `pages`/`STALE`; (f) trang mất, `pageNo` liền 1..n |
| TC-AIS-107 | AC-B06-02 | High | IT | không | HS-1 đã có 9 trang | gửi trang 10, rồi 11; hai yêu cầu trang song song khi đang 9 | trang 10: 201; trang 11: 409 `pages`/`LIMIT` `MSG-DT-62`; song song: đúng 10 trang; 10 trang cũ còn nguyên |
| TC-AIS-108 | AC-B06-02 | High | IT | không | HS-1 | POST `uploads`: `sizeBytes`=8388608; 8388609; 9 MB; `application/pdf`; `image/heic`; khai nhỏ rồi gửi dư byte | 201; 400 `sizeBytes` `MSG-DT-62` (2 lần); 415 `MSG-DT-62` (2 lần); 400, không có trang |
| TC-AIS-109 | AC-B06-02 | High | IT | không | JPEG có EXIF vị trí GPS; kho ảnh thử | gửi trang; đọc tệp trong kho và ảnh qua API | tệp trong kho không mở được như ảnh (không có đầu JPEG/PNG: đã mã hoá); ảnh đọc qua API không còn EXIF GPS; phản hồi `no-store`, `nosniff` |
| TC-AIS-110 | AC-B06-03 | High | E2E | không | HS-1 390 px: câu A có ảnh, câu B chưa; một trang bỏ gắn câu | bấm `dt-submit`; xem hộp; `dt-cancel`; nộp lại bằng `dt-confirm` | `dt-photo-missing` có `MSG-DT-61` nêu đúng câu B; thêm `MSG-DT-80` nêu số trang chưa gắn và `MSG-DT-81`; huỷ: chưa nộp; xác nhận: nộp được |
| TC-AIS-111 | AC-B06-03 | Medium | E2E | không | HS-1, trang chụp từ câu A; màn câu B | mở "Bài viết" lần đầu; gắn trang đó thêm câu B qua `dt-photo-assign-{p}-{n}` | hiện `MSG-DT-85` lần đầu và `MSG-DT-86`; trang chụp từ câu A tự gắn A; sau gắn, B tính "đã làm", không còn trong `MSG-DT-61` |
| TC-AIS-112 | AC-B06-04 | High | IT | không | `essay-photo` tắt; rồi bật nhưng `quiz.enabled` tắt | GET `account/features`; gọi đủ 7 đường ảnh; mở màn làm bài | `essayPhotoEnabled`=false khi tắt; cả hai trạng thái 7 đường 404; không có `dt-photo-take`, `dt-photo-pick`; cấu hình mặc định bản vận hành: tắt |
| TC-AIS-113 | AC-B06-05 | High | IT | không | HS-1, HS-2 cùng lớp; HS lớp khác; GV-2; không token; HS đã rời lớp | đọc `B/pages`, `B/pages/{pageId}/image` và đường ảnh của thầy cô bằng mã trang của HS-1; POST / PUT / DELETE bằng mã lượt của HS-1 | HS khác và lớp khác 404; GV-2 404; HS gọi đường thầy cô 403; không token 401; trang của HS-1 không đổi; chỉ HS-1 và thầy cô chủ bài giao 200 (H10) |
| TC-AIS-114 | AC-B06-05 | Medium | IT | không | ảnh của HS-1 trong `quiz_page`; cơ sở dữ liệu thử | chạy đường xoá "tài khoản đã xoá"; đường xoá "hết năm học" | hàng `quiz_page` và tệp trong kho đều mất ở cả hai đường; ảnh của HS khác còn |
| TC-AIS-115 | AC-B06-06 | Medium | E2E | không | iPhone thật, ảnh HEIC | "Chọn ảnh có sẵn" ảnh HEIC; chụp trực tiếp; nộp | **TBD** (PIC: Dev / người có iPhone thật; lý do: chưa có máy thử). Không ghi đạt bằng WebKit giả lập |
| TC-AIS-116 | AC-B06-02 | High | E2E | không | tệp `.heic` hỏng / trình duyệt không giải mã được; tệp PDF | chọn qua `dt-photo-file-library` | HEIC: `MSG-DT-90`, không có yêu cầu gửi ảnh; PDF: `MSG-DT-62`; các trang cũ còn |
| TC-AIS-117 | AC-B06-07 | High | IT | không | HS-1 đang làm, hết giờ, lượt tự chốt; dời hạn riêng bằng SQL trong cơ sở dữ liệu thử | POST `uploads` + `pages` ở hạn +60 giây; rồi +180 giây | +60: 201; +180: 409 `status`/`time_up` `MSG-DT-09`, không thêm trang (bắt bản sai: khoá ngay khi tự chốt, hoặc nhận vô hạn) |
| TC-AIS-118 | AC-B06-07 | High | IT | không | HS-1 tự bấm nộp khi còn giờ | sau nộp: POST `uploads`, `pages`, PUT `pages`, DELETE; gọi `submit` lần hai trước hạn | bốn đường ghi 409 `status`/`submitted` `MSG-DT-09`; nộp lần hai không tạo lượt mới, không đổi giờ nộp, trang giữ nguyên (H8) |
| TC-AIS-119 | AC-B06-07 | High | IT | không | bài chưa tới giờ bắt đầu; HS-1 | POST `uploads`, `pages` | 409 `MSG-DT-26` |
| TC-AIS-120 | AC-B06-07 | High | E2E | không | mobile-iphone; `context.setOffline(true)` | chụp 2 trang khi mất mạng; tải lại trang; nối mạng trước hạn; lặp lại và nối ở hạn +60 | `dt-photo-net` ghi `MSG-DT-82`, trang "Chờ mạng", còn sau khi tải lại; nối mạng tự gửi, mỗi trang đúng 1 lần (theo `pageKey`) |
| TC-AIS-121 | AC-B06-07 | High | E2E | không | mobile-iphone; còn trang chưa gửi xong | bấm nộp khi vẫn mất mạng | không hiện "Đã nộp", không gọi `submit`; hiện `MSG-DT-83` với đúng số trang; nối mạng: gửi hết rồi mới nộp |
| TC-AIS-122 | AC-B06-07 | High | E2E | không | mobile-iphone; mất mạng qua hạn +180 giây | chụp trước giờ hết, nối mạng sau +180; đang mở hộp xem trước lúc hết giờ | hết giờ: nút thêm / xoá / đổi khoá, hộp đóng; `MSG-DT-84` đúng số trang; ảnh vẫn ở trên máy tới khi bấm "Xoá ảnh trên máy" |
| TC-AIS-123 | AC-B06-02 | High | UT | không | ảnh sinh bằng mã: độ sáng xám trung bình 69 / 70; `clarityScore` 0,49 / 0,50; ảnh vừa tối vừa mờ | chạy hàm kiểm trên bản thu 400 px | 69 báo tối, 70 không; 0,49 báo mờ, 0,50 không; vừa hai thì cả hai (mặc định TẠM DQ-9) |
| TC-AIS-124 | AC-B06-01 | Medium | E2E | không | ảnh tối, ảnh mờ (sinh bằng mã) | chọn; xem hộp xem trước; "Vẫn dùng ảnh này"; nộp | `MSG-DT-79` / `MSG-DT-78` ở `dt-photo-dark-{p}` / `dt-photo-blur-{p}`, nút chính "Chụp lại"; vẫn dùng và nộp được (không chặn) |
| TC-AIS-125 | AC-B06-01 | Medium | ĐO | không | ≥ 30 ảnh đội tự chụp trên iPhone thật và 1 máy Android, người gắn nhãn đọc được / không; ảnh để ngoài repo | chạy đo, so hai ngưỡng | báo cáo ghi bảng số và ngưỡng chốt; ảnh đọc được bị nhắc nhầm ≤ 10 %. **TBD** cho tới khi Dev có máy |
| TC-AIS-126 | AC-B06-01 | High | IT | không | HS-1 có lượt đang mở bài Q1; Q2 khác; công tắc bật | gọi mọi đường `B/uploads*`, `B/pages*` của Q1 (POST, PUT, GET, DELETE, ảnh); cùng các đường của Q2; một đường `/api/` khác, `result` bài khác | Q1: không đường nào 409 `QUIZ_OPEN` (bắt bản sai: quên mở `QuizLockFilter`); Q2 và đường khác: 409 `QUIZ_OPEN` `MSG-DT-13` |
| TC-AIS-127 | AC-B06-01 | High | E2E | không | mobile-iphone (WebKit 390 px); nháp ảnh chờ gửi | chụp qua `dt-photo-take`, chọn nhiều ảnh qua `dt-photo-pick`; ↑ ↓; chụp lại, xoá; đóng hộp; đăng xuất | `dt-photo-file-camera` có `capture`, `dt-photo-file-library` không có `capture` và `multiple`; không cuộn ngang; nút ≥ 44 px; đổi / xoá đúng (`MSG-DT-92`); đăng xuất hỏi rồi xoá nháp ảnh |

### US-DT-D03 · Chấm tay theo thang
| Mã | AC | Mức | Tầng | AI | Dữ liệu | Bước | Mong đợi (đo được) |
|---|---|---|---|---|---|---|---|
| TC-AIS-128 | AC-D03-01 | High | IT | không | thang `0,50 + 0,50 + 1,00`, HS-1 đã nộp, trắc nghiệm đúng 6,0 điểm | PUT `rubric-marks` 0,50 / 0,25 / 0,75 kèm nhận xét; GET `results` | 200; `score`=1,50; tổng đề 7,50; `provisional`=true khi C5 chưa chấm, chấm C5 xong thì false; `quiz_answer_grade.result`=`cham` |
| TC-AIS-129 | AC-D03-01 | High | IT | không | HS-1 đã nộp | PUT chỉ 2 tiêu chí có điểm, tiêu chí 3 `points`=null | lưu được, `state`=`partial`, câu còn `cho` (0 điểm, tính vào `pending_count`), chưa tính "đã chấm"; trống khác 0 |
| TC-AIS-130 | AC-D03-02 | High | IT | không | HS-1, thang trên | PUT: 0,75 cho tiêu chí 0,50; `-0,25`; `0,1`; `0,3`; tổng các dòng ≤ 2,0 nhưng một dòng vượt trần của nó | mọi lượt 400 `marks[i].points` `MSG-DT-96`; không ghi dòng nào (kể cả dòng hợp lệ cùng yêu cầu); không tự cắt về trần |
| TC-AIS-131 | AC-D03-02 | Medium | IT | không | HS-1 | PUT: thiếu một tiêu chí; `criterion` 4 hoặc 11; trùng `criterion`; nhận xét 501 ký tự; nhận xét 500 | bốn lượt đầu 400 (501: `MSG-DT-68`), không ghi; 500: 200 |
| TC-AIS-132 | AC-D03-03 | High | E2E | không | HS-1, HS-2 đã nộp; 1280 px | `dt-essay-open-4`; nhập `dt-essay-pts-*`; `dt-essay-save-next` hai lần; sửa điểm rồi bấm `dt-essay-prev` | sang HS-2 vẫn câu 4, tiêu điểm ô điểm đầu; em cuối: ở lại, `MSG-DT-97`; có sửa chưa lưu: `dt-essay-leave` (Lưu / Bỏ / Ở lại) |
| TC-AIS-133 | AC-D03-03 | High | IT | không | HS-1 nộp tay, HS-2 tự chốt hết giờ, HS-3 nộp rồi rời lớp, HS-4 không làm, HS-5 đang làm | GET `essays/{questionId}` (không `studentId`, rồi HS-4, HS-5) | `students` có HS-1, HS-2, HS-3 theo danh sách lớp, không HS-4, HS-5; `current` là em đầu chưa chấm; HS-4, HS-5: 409 `NOT_SUBMITTED` `MSG-DT-107`; PUT cho hai em đó cũng 409 |
| TC-AIS-134 | AC-D03-03 | High | IT | không | đã tới giờ công bố; HS-1 chấm đủ, HS-3 (rời lớp) chưa; HS-4 không làm | HS-1 GET `result`; chấm HS-3; GET lại | trước: 409 `ESSAY_PENDING`; sau chấm HS-3: 200; HS-4 không chặn |
| TC-AIS-135 | AC-D03-04 | High | IT | không | đã tới giờ công bố, còn 1 câu chưa chấm (của HS-2) | HS-1, HS-2 GET `result` và mọi đường học sinh của bài; thầy cô GET `results` | cả hai em 409 `status`/`ESSAY_PENDING` `MSG-DT-94`, không điểm, đáp án, lời giải, thang ở bất kỳ JSON nào; `releaseState`=`essay_pending`, màn có `MSG-DT-63` số 1 |
| TC-AIS-136 | AC-D03-04 | High | IT | không | tiếp ca trên | chấm nốt; GET ngay, không đợi tác vụ nền | `releaseState`=`released`; em đọc được: `earned`, `points`, `criteria` (điểm, nhận xét), `pageIds`, `solution`; ảnh của chính em 200 |
| TC-AIS-137 | AC-D03-04 | High | IT | không | chấm hết trước giờ công bố | HS-1 GET `result`; dời giờ công bố qua; GET lại | trước giờ: chưa công bố (`waiting`, `MSG-DT-101` phía thầy cô), không lộ; sau giờ: công bố tự động, không cần ai bấm; không có nút công bố trên màn |
| TC-AIS-138 | AC-D03-04 | High | IT | không | HS-1 không có ảnh câu C5 | để chưa chấm qua giờ công bố; rồi PUT toàn 0 ("Cho 0 cả câu") | không tự cho 0: vẫn chặn công bố; sau khi lưu 0: tính "đã chấm", công bố; màn chấm hiện `MSG-DT-105`, em thấy `MSG-DT-95` |
| TC-AIS-139 | AC-D03-04 | Medium | E2E | không | HS-1 390 px, bài vừa công bố | trước công bố mở kết quả; sau công bố mở lại | trước: `MSG-DT-94`, không có điểm trong DOM; sau: `dt-essay-result-4`, `dt-essay-result-crit-4-{i}`, ảnh của em, lời giải trong `details`; tổng đề = trắc nghiệm + tự luận; không cuộn ngang |
| TC-AIS-140 | AC-D03-05 | High | IT | không | GV-2; HS-1; không token; `quiz.enabled` tắt; mã bài / em / trang lạ | gọi GET `essays`, PUT `rubric-marks`, GET ảnh thầy cô | GV-2 404 `MSG-DT-108`; HS-1 403 cả ba, kể cả tự chấm bài mình, điểm không đổi; không token 401; tắt 404; mã lạ 404 |
| TC-AIS-141 | AC-D03-06 | High | IT | không | bài 2 em, 2 câu tự luận; mock AI | chấm trọn, công bố | `ai_call_log` +0; JSON màn chấm không có trường gợi ý điểm; thang = bản trong `paper` |
| TC-AIS-142 | AC-D03-01 | High | IT | không | bài đã công bố, HS-1 có 1,50 | PUT đổi thành 2,00; HS-1 GET `result`; đọc `graded_by`, `graded_at` | 200; em thấy 2,00 và tổng mới; thầy cô thấy `MSG-DT-103`; `graded_at` mới; không chuyển lại `essay_pending`. Lịch sử điểm cũ: không bắt buộc bản này (H9) |
| TC-AIS-143 | AC-D03-01 | Medium | IT | không | bài đã công bố, HS-1 | PUT đặt lại một tiêu chí về null | mặc định TẠM H11: 400 `marks[i].points`, bài đã công bố không bị thu lại |
| TC-AIS-144 | AC-D03-01 | Medium | IT | không | hai phiên của chủ bài giao mở cùng em | phiên 1 lưu; phiên 2 lưu điểm khác; đọc lại | bản lưu sau thắng trọn bộ (không trộn dòng); `gradedBy`, `gradedAt` theo bản sau; màn ghi `MSG-DT-109` |
| TC-AIS-145 | AC-D03-01 | High | IT | không | bài đã chấm tự luận | chạy chấm lại bằng máy (đổi đáp án trả lời ngắn / PUT `grade` câu khác); PUT `grade` Đúng/Sai vào câu tự luận; tắt `essay-photo` rồi mở màn chấm | điểm tự luận không đổi; câu tự luận vào `grade`: 409 `NOT_GRADABLE`; vẫn đọc ảnh và chấm được |
| TC-AIS-146 | AC-D03-01 | High | E2E | không | mobile-iphone (HS) + 1280 px (GV), Đ-5 | soạn đề có tự luận → duyệt thang → duyệt → giao → HS chụp, gắn câu, nộp → GV chấm từng câu → tới giờ → HS xem | đi hết không lỗi console; điểm cuối bằng tổng tay; testid theo `UX-TU-LUAN.md` mục 1.5, 2.6, 3.7 |

## 3. Đặc tả bộ đo 60 câu (BR-A12, BR-A13)

### 3.1 Chọn câu (script, chạy lại ra đúng cùng tệp)
1. Đọc `artifacts/GEO/materials/input/items/*.jsonl` (đề, `solution`) ghép theo `id` với `final/*.jsonl` (lấy `M`).
2. Giữ: `format` ∈ {`TN`, `TL`}, `has_figure` = false, `solution` không rỗng. Lấy `items.solution`, không lấy `final.sol`. Đếm ngày 02/01/2027: 783 TN, 702 TL (khớp BR-A12-1).
3. Bỏ câu không có `M` (TN 4, TL 11) và câu kho thư viện loại vì lệch đáp án (TẠM H5); báo số bị bỏ.
4. Mỗi (loại, `M`): sắp theo `id`, xáo bằng `random.Random("20270102:<loại>:<M>")`.
5. Mỗi loại lấy vòng tròn theo `M` xếp tên (`M.KHOI`, `M.LY-THUYET`, `M.OXYZ`, `M.TRON-XOAY`) tới 30. Chuyên đề hết câu thì bỏ qua. TL không có câu `M.TRON-XOAY`: 10 / 10 / 10; TN: 8 / 8 / 7 / 7.
6. Ghi tệp: đúng ba cột `id, M, format`, sắp theo `format, id`. Không thay câu sau khi chọn; đổi hạt giống hoặc kho thì lập bộ mới, ghi phiên bản.

### 3.2 Trường ghi mỗi dòng (mỗi câu × lệnh × lượt)
- **Vào repo (chỉ mã và số):** `id`, `M`, `format`, lệnh (`exam_distractor` / `exam_similar` / `soan_cau`), cấu hình (model, effort, prompt_version), lượt, trạng thái (ok / bỏ + lý do / lỗi / không áp dụng), số phương án từ quy tắc / từ AI / bị bỏ theo lý do, `trung_dap_an`, `bon_phuong_an_hop_le`, `dung_duoc`, `khop_may`, `nhan_may`, `reason`, `lo_dap_so`, `trung_cau_goc`, `tong_thang_dung`, điểm người chấm (M3, M5, M6 tiếng Việt, M7 nội dung: đạt / không + người chấm), token vào / ra / cache, `cost_micro_usd`, mili giây.
- **Ngoài repo công khai** (thư mục tạm của đợt): chữ câu gốc, câu AI, lời giải, đáp số AI, đáp số máy, phương án.
- Đo phương án sai: 30 câu TN, chỉ gửi đề + chữ của phương án đúng, bỏ 4 phương án gốc; quy tắc chạy trước như sản phẩm. Đáp án không so được: "không áp dụng", không thay câu, báo số.

### 3.3 Chỉ số và ngưỡng (lượt xấu nhất trong 3, BR-A13-4)
| Chỉ số | Cách tính | Ngưỡng | Công tắc |
|---|---|---|---|
| M1 | phương án sai trùng đáp án đúng / mọi phương án sai sinh ra (TẠM H6: đếm phương án còn lại sau lọc; số bị lọc ghi riêng) | 0 % | phương án sai |
| M2 | câu đủ 3 có 4 phương án khác nhau, cùng đơn vị, cùng kiểu / câu đủ 3 (ghi kèm số câu không đủ 3) | 100 % | phương án sai |
| M3 | phương án sai "có lý do" theo người chấm / 30 câu | ≥ 80 % | phương án sai |
| M4 | đáp số AI khớp máy / câu dựng được; ghi kèm tỉ lệ dựng được; 0 câu dựng được = chưa đạt | ≥ 90 % | câu tương tự |
| M5 | đúng dạng, mức, đủ dữ kiện (người chấm) / 30 | ≥ 85 % | câu tương tự |
| M6 | câu lộ đáp số + trùng câu gốc + lỗi tiếng Việt | 0 câu | cả hai |
| M7 | TL: tổng thang = điểm câu (thang nháp dựng bằng bộ dựng của A05, BR-A05-3, không AI; TC-AIS-147) / lời giải đúng | 100 % / ≥ 85 % | câu tương tự |
| M8 | câu máy viết tới học sinh khi chưa nhận (TC e2e) | 0 | cả hai |
| M9 | tiền, thời gian mỗi câu từ `ai_call_log`; tổng | ghi số; ≤ 5 USD | không chặn |

Người chấm: (Tester) Helen; Harry soát 5 câu bất kỳ (BR-A12-7). Mẫu số bằng 0 thì ghi "chưa đo được", không ghi đạt.

### 3.4 Token và tiền (ước, chưa đo; giá `claude-sonnet-5-6` 2 USD vào / 10 USD ra mỗi triệu token)
| Lệnh | Lượt gọi mỗi lượt đo | Token vào / ra mỗi lượt gọi (ước) | USD mỗi lượt đo |
|---|---|---|---|
| `exam_distractor` (chỉ khi quy tắc thiếu; xấu nhất 30) | ≤ 30 | 1.500 / 700 | ≤ 0,30 |
| `exam_similar` | 60 | 3.000 / 3.000 | 2,16 |
| `soan_cau` (mốc; số đã đo 0,030 USD / câu) | 60 | đã đo | 1,80 |
| **Một lượt đủ** | | | **≈ 4,3** |
| **Ba lượt** | | | **≈ 12,8** (mốc chỉ 1 lượt: ≈ 9,2) |

**5 USD không đủ cho 3 lượt**, kể cả 1 cấu hình. Thứ tự cắt (TẠM, H2; không giảm số câu, BR-A13-2):
1. Chỉ 1 cấu hình ứng viên.
2. Mốc `soan_cau` chạy 1 lượt (1,80).
3. Phương án sai chạy đủ 3 lượt (≤ 0,90).
4. Câu tương tự chạy lượt 1 (2,16). Lượt 2, 3 chỉ chạy nếu chạy thử 3 câu cho giá thấp đủ để nằm trong trần.
Tổng ≈ 4,9 USD, sát trần: script dừng trước lượt vượt trần. Công tắc câu tương tự **giữ tắt** khi chưa đủ 3 lượt trọn. Chạy thử 3 câu trước, tính tiền thử vào trần, dùng lại kết quả trong lượt 1 nếu cùng cấu hình.

## 4. Dữ liệu còn thiếu: câu có mô tả dựng (AC-A09-04)
Câu thư viện và ngân hàng hiện không có mô tả dựng (DEVREADY mục 0). Tạo như sau:
| Bộ | Chữ đề (đội tự viết) | Mô tả dựng | Đáp số gốc |
|---|---|---|---|
| D-F1 | Hình chữ nhật ABCD có AB = 6, AD = 8. Tính AC. | `{"plane":{"shape":"rectangle","given":[{"type":"length","of":["A","B"],"value":6},{"type":"length","of":["A","D"],"value":8}],"asked":{"name":"AC","kind":"length","of":["A","C"]}}}` | 10 |
| D-F2 | Tam giác đều ABC cạnh 4. Tính diện tích. | `equilateral_triangle`, length AB = 4, asked `area` | 4√3 |
| D-F3 | Tam giác ABC có AB = 5, AC = 12, BC = 13. Tính góc A. | `triangle`, 3 length, asked `angle` B-A-C | 90° |

Ba khuôn này đã có ở `app/server/src/test/java/vn/geo/server/content/VariantS2E9Test.java` (FX12, FX13, TRIANGLE).
- **Cách 1 (IT, dùng ngay):** tạo đề nháp trong cơ sở dữ liệu thử, ghi mô tả dựng vào bản chụp `exam_variant.body.cau[i]` bằng SQL của ca (tên trường do Dev S1 chốt).
- **Cách 2 (E2E):** nhận ứng viên M-khop có mô tả dựng D-F1, rồi bấm Đổi số trên chính câu đó. Cần bản chụp giữ mô tả dựng khi nhận (H4).
- Không dùng đề "Của tôi" (`solution_doc.figure`): đường đó không đi qua đề soạn.

## 5. Câu hỏi cho BA / PO (mặc định TẠM, không chờ)
| # | Câu hỏi (lời thường) | Mặc định đang dùng |
|---|---|---|
| H1 | Bộ đo đòi viết câu tương tự cho 30 câu tự luận và kiểm tổng thang điểm (BR-A12-4, M7), nhưng tự luận ở A10 và thang điểm đều thuộc S5. S4 đo thế nào? | **Đóng (DEVREADY v1.01 có A05).** Script gọi thẳng `exam_similar` cho 30 câu tự luận (không qua đề); tổng thang kiểm bằng bộ dựng thang của A05 (TC-AIS-147); lời giải đúng ≥ 85 % do người chấm. S5 chưa có mã lúc đo thì phần tổng thang ghi "chưa đo được" |
| H2 | 5 USD không đủ 3 lượt (mục 3.4). Cắt gì, hay nâng trần lên khoảng 10 USD (tổng còn 100)? | Giữ trần 5 USD, cắt theo 3.4; câu tương tự chưa đủ 3 lượt thì công tắc giữ tắt |
| H3 | Tắt khẩn + quy tắc không đủ 3 phương án: trả 403 `MSG-DT-64` hay 409 `MSG-DT-54`? | 403 `MSG-DT-64` (khớp ma trận 2.1) |
| H4 | Nhận câu AI có mô tả dựng thì bản chụp có giữ mô tả dựng không (để sau đó sửa đáp án, đổi số được máy kiểm)? | Có giữ |
| H5 | Câu kho bị loại vì lệch đáp án có được vào bộ đo không (BR-A12-1 không nói)? | Không |
| H6 | M1 "mọi phương án sai sinh ra": có tính cả phương án AI trả trùng nhưng máy chủ đã bỏ trước khi thầy cô thấy không? | Không tính vào ngưỡng; ghi riêng số bị lọc |
| H7 | Lượt tự chốt vì hết giờ có bị coi là "đã nộp" (409 ngay) trong 120 giây ân hạn không? AC-B06-07 nói nhận ở +60 giây, bảng API nói đã nộp thì 409 | Tự chốt vẫn nhận trang tới +120 giây; em tự bấm nộp thì khoá ngay |
| H8 | Nộp lại khi còn hạn (bấm nộp lần hai, hoặc muốn sửa ảnh) | Không mở lại; `submit` lần hai như bản 1, trang không đổi |
| H9 | Sửa điểm sau công bố có phải lưu lịch sử điểm cũ không? Brief thẻ ghi "có lịch sử", BR-D03-6 ghi "lịch sử điểm để bản sau" | Theo DEVREADY: chỉ lưu người và giờ chấm mới nhất; không đòi lịch sử điểm cũ |
| H10 | Ai đọc được ảnh: "thầy cô của lớp" (BR-B06-6) hay chỉ "thầy cô chủ bài giao" (API D03)? | Chỉ chủ bài giao |
| H11 | Bài đã công bố, thầy cô xoá điểm một tiêu chí (null) thì bài có bị thu lại không? | Từ chối 400, không thu lại bài |

## 6. Ma trận phủ AC → ca
Kiểm lại (chạy trong thư mục này): `python3 -c 'import re;d=open("AI-SOAN-DEVREADY.md").read();t=open("TC-AI-SOAN.md").read();b=t.split("\n## 2. Ca kiểm")[1].split("\n## 3.")[0];x=t.split("\n## 6. Ma trận")[1].split("\n## Lịch sử")[0];r=lambda p,s:set(re.findall(p,s));o=r(r"AC-(?:A0[7-9]|A1[0-3])-\d\d",d);s=r(r"AC-(?:A05|B06|D03)-\d\d",d);print(len(o),"AC S1-S4, thieu",len(o-(r(r"AC-\w\d\d-\d\d",b)&r(r"AC-\w\d\d-\d\d",x))));print(len(s),"AC S5, thieu",len(s-(r(r"AC-\w\d\d-\d\d",b)&r(r"AC-\w\d\d-\d\d",x))))'`

| AC | Số ca | Ca | Có ca High |
|---|---|---|---|
| AC-A07-01 | 4 | TC-AIS-001, TC-AIS-002, TC-AIS-017, TC-AIS-018 | có |
| AC-A07-02 | 2 | TC-AIS-003, TC-AIS-005 | có |
| AC-A07-03 | 3 | TC-AIS-004, TC-AIS-005, TC-AIS-018 | có |
| AC-A07-04 | 3 | TC-AIS-006, TC-AIS-007, TC-AIS-017 | có |
| AC-A07-05 | 3 | TC-AIS-008, TC-AIS-009, TC-AIS-010 | có |
| AC-A07-06 | 4 | TC-AIS-011, TC-AIS-012, TC-AIS-013, TC-AIS-014 | có |
| AC-A07-07 | 2 | TC-AIS-015, TC-AIS-016 | có |
| AC-A08-01 | 5 | TC-AIS-019, TC-AIS-020, TC-AIS-021, TC-AIS-022, TC-AIS-037 | có |
| AC-A08-02 | 1 | TC-AIS-023 | có |
| AC-A08-03 | 2 | TC-AIS-024, TC-AIS-036 | có |
| AC-A08-04 | 3 | TC-AIS-025, TC-AIS-026, TC-AIS-027 | có |
| AC-A08-05 | 2 | TC-AIS-028, TC-AIS-029 | có |
| AC-A08-06 | 5 | TC-AIS-030, TC-AIS-031, TC-AIS-032, TC-AIS-036, TC-AIS-037 | có |
| AC-A08-07 | 2 | TC-AIS-033, TC-AIS-034 | có |
| AC-A08-08 | 1 | TC-AIS-035 | có |
| AC-A09-01 | 2 | TC-AIS-038, TC-AIS-039 | có |
| AC-A09-02 | 1 | TC-AIS-040 | có |
| AC-A09-03 | 3 | TC-AIS-041, TC-AIS-042, TC-AIS-046 | có |
| AC-A09-04 | 2 | TC-AIS-043, TC-AIS-044 | có |
| AC-A09-05 | 2 | TC-AIS-045, TC-AIS-046 | có |
| AC-A10-01 | 4 | TC-AIS-047, TC-AIS-061, TC-AIS-062, TC-AIS-063 | có |
| AC-A10-02 | 3 | TC-AIS-048, TC-AIS-049, TC-AIS-063 | có |
| AC-A10-03 | 2 | TC-AIS-050, TC-AIS-061 | có |
| AC-A10-04 | 2 | TC-AIS-051, TC-AIS-052 | có |
| AC-A10-05 | 3 | TC-AIS-053, TC-AIS-054, TC-AIS-055 | có |
| AC-A10-06 | 1 | TC-AIS-056 | có |
| AC-A10-07 | 2 | TC-AIS-057, TC-AIS-058 | có |
| AC-A10-08 | 2 | TC-AIS-059, TC-AIS-060 | có |
| AC-A11-01 | 1 | TC-AIS-064 | có |
| AC-A11-02 | 3 | TC-AIS-065, TC-AIS-066, TC-AIS-067 | có |
| AC-A11-03 | 1 | TC-AIS-068 | có |
| AC-A11-04 | 3 | TC-AIS-069, TC-AIS-070, TC-AIS-071 | có |
| AC-A11-05 | 3 | TC-AIS-072, TC-AIS-073, TC-AIS-074 | có |
| AC-A12-01 | 1 | TC-AIS-075 | có |
| AC-A12-02 | 1 | TC-AIS-076 | có |
| AC-A12-03 | 2 | TC-AIS-077, TC-AIS-078 | có |
| AC-A12-04 | 2 | TC-AIS-079, TC-AIS-147 | có |
| AC-A12-05 | 1 | TC-AIS-080 | có |
| AC-A12-06 | 2 | TC-AIS-081, TC-AIS-082 | có |
| AC-A13-01 | 2 | TC-AIS-083, TC-AIS-089 | có |
| AC-A13-02 | 3 | TC-AIS-084, TC-AIS-085, TC-AIS-086 | có |
| AC-A13-03 | 1 | TC-AIS-087 | không |
| AC-A13-04 | 2 | TC-AIS-088, TC-AIS-089 | có |
| AC-A05-01 | 3 | TC-AIS-090, TC-AIS-091, TC-AIS-092 | có |
| AC-A05-02 | 5 | TC-AIS-093, TC-AIS-094, TC-AIS-095, TC-AIS-096, TC-AIS-097 | có |
| AC-A05-03 | 2 | TC-AIS-098, TC-AIS-099 | có |
| AC-A05-04 | 2 | TC-AIS-100, TC-AIS-101 | có |
| AC-A05-05 | 2 | TC-AIS-102, TC-AIS-103 | có |
| AC-B06-01 | 7 | TC-AIS-104, TC-AIS-105, TC-AIS-106, TC-AIS-124, TC-AIS-125, TC-AIS-126, TC-AIS-127 | có |
| AC-B06-02 | 5 | TC-AIS-107, TC-AIS-108, TC-AIS-109, TC-AIS-116, TC-AIS-123 | có |
| AC-B06-03 | 2 | TC-AIS-110, TC-AIS-111 | có |
| AC-B06-04 | 1 | TC-AIS-112 | có |
| AC-B06-05 | 2 | TC-AIS-113, TC-AIS-114 | có |
| AC-B06-06 | 1 | TC-AIS-115 | không |
| AC-B06-07 | 6 | TC-AIS-117, TC-AIS-118, TC-AIS-119, TC-AIS-120, TC-AIS-121, TC-AIS-122 | có |
| AC-D03-01 | 7 | TC-AIS-128, TC-AIS-129, TC-AIS-142, TC-AIS-143, TC-AIS-144, TC-AIS-145, TC-AIS-146 | có |
| AC-D03-02 | 2 | TC-AIS-130, TC-AIS-131 | có |
| AC-D03-03 | 3 | TC-AIS-132, TC-AIS-133, TC-AIS-134 | có |
| AC-D03-04 | 5 | TC-AIS-135, TC-AIS-136, TC-AIS-137, TC-AIS-138, TC-AIS-139 | có |
| AC-D03-05 | 1 | TC-AIS-140 | có |
| AC-D03-06 | 1 | TC-AIS-141 | có |

### 6.1 BR của S5 → ca
| BR | Ca |
|---|---|
| BR-A05-1 | TC-AIS-092 |
| BR-A05-2 | TC-AIS-093, TC-AIS-094, TC-AIS-095, TC-AIS-096, TC-AIS-097 |
| BR-A05-3 | TC-AIS-090, TC-AIS-091, TC-AIS-147 |
| BR-A05-4 | TC-AIS-096, TC-AIS-098, TC-AIS-099 |
| BR-A05-5 | TC-AIS-100, TC-AIS-101 |
| BR-A05-6 | TC-AIS-102, TC-AIS-103 |
| BR-B06-1 | TC-AIS-112, TC-AIS-126 |
| BR-B06-2 | TC-AIS-104, TC-AIS-105, TC-AIS-106, TC-AIS-107, TC-AIS-108, TC-AIS-109, TC-AIS-116, TC-AIS-127 |
| BR-B06-3 | TC-AIS-104, TC-AIS-106, TC-AIS-111 |
| BR-B06-4 | TC-AIS-110, TC-AIS-111, TC-AIS-127 |
| BR-B06-5 | TC-AIS-123, TC-AIS-124, TC-AIS-125 |
| BR-B06-6 | TC-AIS-109, TC-AIS-113, TC-AIS-114, TC-AIS-117, TC-AIS-118, TC-AIS-119, TC-AIS-120, TC-AIS-121, TC-AIS-122 |
| BR-D03-1 | TC-AIS-128, TC-AIS-140, TC-AIS-141, TC-AIS-145, TC-AIS-146 |
| BR-D03-2 | TC-AIS-128, TC-AIS-129, TC-AIS-130, TC-AIS-131 |
| BR-D03-3 | TC-AIS-132, TC-AIS-133 |
| BR-D03-4 | TC-AIS-134, TC-AIS-135, TC-AIS-136, TC-AIS-137, TC-AIS-138, TC-AIS-139, TC-AIS-146 |
| BR-D03-5 | TC-AIS-138 |
| BR-D03-6 | TC-AIS-142, TC-AIS-143 |
| BR-D03-7 | TC-AIS-144 |
| BR-D03-8 | TC-AIS-133, TC-AIS-134 |

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.01 | 02/01/2027 | Thêm ca S5 (A05, B06, D03, TC-AIS-090…146) và TC-AIS-147 (tổng thang bằng A05, đóng H1); 147 ca, phủ 43/43 AC cũ + 18/18 AC S5, BR-A05-1…6, B06-1…6, D03-1…8; thêm H7–H11; ma trận phủ sinh lại. Ca S1–S4 không đổi | (QC) Alice |
| v1.00 | 02/01/2027 | Tạo: 89 ca, phủ 43/43 AC A07–A13, đặc tả bộ đo 60 câu, dữ liệu mô tả dựng, H1–H6 | (QC) Alice |
