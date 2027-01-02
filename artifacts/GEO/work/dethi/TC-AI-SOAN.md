# Ca kiểm soạn đề có AI (S1–S4): US-DT-A07…A13
Phiên bản: v1.00 · 02/01/2027 · (QC) Alice · thẻ K-GEOEX113 · nguồn: `AI-SOAN-DEVREADY.md` v1.00 (chính), `AI-SOAN-STORY.md` v1.00, `KE-HOACH-AI-SOAN-CHAM.md` v1.01 mục 4 · chỉ thiết kế, chưa chạy ca nào, chưa được QC lead duyệt

## 0. Cách đọc
- 89 ca cho 43 AC (High 63, Medium 26). S5 (A05, B06, D03) ngoài tệp này.
- **Tầng:** UT = đơn vị · IT = tích hợp máy chủ · E2E = web · ĐO = đo AI. **AI:** `không` = ca không cần AI · `mock` = AI giả lập · `thật` = gọi AI thật (chỉ A13).
- Mã HTTP / MSG theo DEVREADY mục 1. Mặc định TẠM Q1–Q7 (DEVREADY mục 8) được dùng làm kỳ vọng; chỗ DEVREADY chưa nói: H1–H6 ở mục 5.
- "lượt +0" = số lượt soạn trong ngày của GV-1 không đổi; "`ai_call_log` +0" = không có dòng mới (không gọi AI). Hai việc kiểm riêng: lượt gọi lỗi có thể có dòng log mà không tính lượt.
- Mọi ca "không ghi": đọc lại đề, so JSON và `version` với trước khi gọi.

## 1. Dữ liệu và bản giả
- **Tài khoản:** GV-1 (chủ lớp `11A-thử`), GV-2, HS-1, HS-2.
- **Đề:** `Đ-2` thư viện, câu đội tự viết: C1 `tn4` đáp án B · C2 TLN `6` · C3 TLN `2√3`; QC thêm C6 TLN `0` (quy tắc không đủ), C8 `dung-sai`, C9 TLN đáp án câu văn. `Đ-3` ngân hàng 1 mã, ma trận `TN-THPT-764`. Mỗi ca dựng đề mới, tổng 10 khi cần duyệt.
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
| M7 | TL: tổng thang = điểm câu / lời giải đúng | 100 % / ≥ 85 % (xem H1) | câu tương tự |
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
| H1 | Bộ đo đòi viết câu tương tự cho 30 câu tự luận và kiểm tổng thang điểm (BR-A12-4, M7), nhưng tự luận ở A10 và thang điểm đều thuộc S5. S4 đo thế nào? | Script gọi thẳng `exam_similar` cho câu tự luận, không qua đề; chấm lời giải đúng ≥ 85 %; phần tổng thang chỉ kiểm bằng mock, số thật ghi "chờ S5" và không tính là đạt cho tự luận |
| H2 | 5 USD không đủ 3 lượt (mục 3.4). Cắt gì, hay nâng trần lên khoảng 10 USD (tổng còn 100)? | Giữ trần 5 USD, cắt theo 3.4; câu tương tự chưa đủ 3 lượt thì công tắc giữ tắt |
| H3 | Tắt khẩn + quy tắc không đủ 3 phương án: trả 403 `MSG-DT-64` hay 409 `MSG-DT-54`? | 403 `MSG-DT-64` (khớp ma trận 2.1) |
| H4 | Nhận câu AI có mô tả dựng thì bản chụp có giữ mô tả dựng không (để sau đó sửa đáp án, đổi số được máy kiểm)? | Có giữ |
| H5 | Câu kho bị loại vì lệch đáp án có được vào bộ đo không (BR-A12-1 không nói)? | Không |
| H6 | M1 "mọi phương án sai sinh ra": có tính cả phương án AI trả trùng nhưng máy chủ đã bỏ trước khi thầy cô thấy không? | Không tính vào ngưỡng; ghi riêng số bị lọc |

## 6. Ma trận phủ AC → ca
Kiểm lại: `python3 -c 'import re,sys;d=open("AI-SOAN-DEVREADY.md").read();t=open("TC-AI-SOAN.md").read().split("## 2. Ca kiểm")[1].split("## 3.")[0];p=r"AC-A(?:0[7-9]|1[0-3])-\d\d";m=set(re.findall(p,d))-set(re.findall(p,t));print(len(m),"AC thieu",sorted(m))'` (chạy trong thư mục này).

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
| AC-A12-04 | 1 | TC-AIS-079 | có |
| AC-A12-05 | 1 | TC-AIS-080 | có |
| AC-A12-06 | 2 | TC-AIS-081, TC-AIS-082 | có |
| AC-A13-01 | 2 | TC-AIS-083, TC-AIS-089 | có |
| AC-A13-02 | 3 | TC-AIS-084, TC-AIS-085, TC-AIS-086 | có |
| AC-A13-03 | 1 | TC-AIS-087 | không |
| AC-A13-04 | 2 | TC-AIS-088, TC-AIS-089 | có |

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 02/01/2027 | Tạo: 89 ca, phủ 43/43 AC A07–A13, đặc tả bộ đo 60 câu, dữ liệu mô tả dựng, H1–H6 | (QC) Alice |
