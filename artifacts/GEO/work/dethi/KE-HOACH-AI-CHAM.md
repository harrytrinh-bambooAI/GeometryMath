# Kế hoạch dùng AI chấm bài học sinh
Phiên bản: v1.00 · 02/01/2027 · (Tech Lead) Ben · thẻ K-GEOEX109 · trạng thái: đề xuất, chưa làm mã, chưa gọi AI

Nguồn: `KE-HOACH-AI-SOAN-CHAM.md` v1.00 mục 6; `KE-HOACH.md` v1.04 (Epic C–F, mục 4); mã máy chủ tại 1f386797 (chỉ đọc); tài liệu Anthropic (token ảnh, Batch) xem 02/01/2027. Mọi số token và tiền dưới đây là **ước tính**, trừ chỗ ghi "đã đo".

Đường dẫn viết tắt: `S/` = `app/server/src/main/java/vn/geo/server/`.

**Tóm tắt**
- Trắc nghiệm và trả lời ngắn làm trên app: **không dùng AI**, máy chấm đã có.
- Tự luận: AI chỉ gợi ý điểm, thầy cô quyết.
- **Bài viết tay hiện chưa chạy được với AI thật** (đọc mã, chưa chạy): lệnh đọc chữ không có lệnh hệ thống riêng, lệnh chấm gửi ảnh thành chuỗi chữ. Phải sửa trước khi tốn tiền đo.
- 100 USD đủ để đo và còn chấm được khoảng 750 bài viết tay (mục 3).

## 1. Hiện trạng mã
| Phần | Ở đâu | Dùng lại | Còn thiếu / lỗi |
|---|---|---|---|
| Chấm trắc nghiệm, đúng/sai | `S/quiz/internal/service/QuizScoring.java`, `S/quiz/internal/service/QuizGrader.java` | nguyên | không |
| So đáp số bản 1 | `S/content/internal/shortanswer/service/ShortAnswerChecker.java` (đúng / sai / chờ), nối qua `S/quiz/internal/service/ContentShortAnswerJudge.java` | nguyên; dùng thêm để kiểm đáp số cuối bài tự luận | tự luận trong đề có `answer` rỗng (`S/exam/api/ExamPaperQuery.java`) |
| Đọc chữ viết tay | `S/assessment/internal/ocr/service/OcrService.java` (task `grade_ocr`), ngưỡng "chưa chắc", sửa tay | khung, hàng chờ, lịch sử | **lỗi:** `grade_ocr` không có trong `AnthropicPrompts.system()` (rơi vào lệnh chung "văn bản thuần") và không trong `expectsJson`; ảnh đi trong chuỗi chữ |
| Đọc ảnh đề | task `ocr`, `draft_ocr` trong `S/aigateway/internal/AnthropicAiProvider.java` | cách gửi khối ảnh, hàm `fit`, `mediaType` | chỉ hai task này được gửi khối ảnh |
| Lệnh chấm | `S/aigrade/internal/proposal/service/GradePrompt.java`, `AnthropicPrompts.GRADE` | khung đầu ra, không gửi tên / mã | **lỗi:** ảnh base64 nằm trong chữ: mỗi trang cỡ 100–300 nghìn token thay vì dưới 5 nghìn (ước, kiểm bằng `count_tokens`); chấm cũng không "thấy" ảnh |
| Kiểm luật điểm | `S/aigrade/internal/proposal/service/GradeRules.java` | nguyên: thang, tổng, lỗi dây chuyền, bịa kiến thức, tin cậy | không |
| Đề xuất, gọi lại 1 lần, không chấm khi tin cậy < 0,6 | `S/aigrade/internal/proposal/service/ProposalService.java` | nguyên | token cộng vào trần lớp là ước theo độ dài chuỗi |
| So đáp số máy hình học | `S/aigrade/internal/engine/service/EngineMatcher.java` | cho bài có đáp số engine | đề thi không có đáp số engine: cần đường so bằng `ShortAnswerCheck` |
| Chạy song song, từ chối chấm | `S/aigrade/internal/shadow/`, `S/aigrade/internal/refusal/` | nguyên | không |
| Cổng KPI lớp | `S/aigrade/internal/kpi/service/ClassAiGate.java` | nguyên (`geo.s5.ai-grading.gate.*`) | không |
| Cổng AI | `S/aigateway/internal/InstrumentedAiGateway.java` | tắt khẩn, nhật ký `ai_call_log`, thử lại 429/5xx | chưa có Batch; chưa có trần tiền toàn hệ thống |
| Hạn mức | `S/aigateway/internal/service/quota/AiQuotaService.java` | 200 lượt chấm và 2 triệu token mỗi lớp mỗi ngày | trần theo lượt và token, không theo USD |
| Lệnh có khuôn JSON | `S/aigateway/internal/CauLenh.java` | mẫu cho `grade_ocr`, `grade`: ghim model, khuôn, phiên bản | hai task chấm chưa dùng |
| Giá | `app/server/src/main/resources/application.yml` (`geo.ai.pricing`) | Sonnet 5.6: 2 / 10, đọc đệm 0,10; Haiku 5.5: 0,10 / 0,50 (USD mỗi triệu token) | thiếu `claude-opus-5-6` (hiện ghi chi phí 0); chưa tính bậc giá Haiku trên 100 nghìn token |
| Bộ đề → chấm | `S/exam/api/ExamPaperQuery.java` có đề và lời giải (ngân hàng không có lời giải) | nguồn đề, lời giải | **thiếu toàn bộ đường nối:** giao bài từ chối câu tự luận, chưa có thang từng câu, ảnh chưa gắn câu, lệnh chấm chỉ nhận đề theo `problemVersionId` |

Cấu hình hiện hành: model `claude-sonnet-5-6`, `effort=medium`, `fallbacks=default` (có thể bị model khác trả lời), `max-tokens=16000`.

## 2. Luồng cho từng trường hợp
| Trường hợp | Máy chấm tất định | AI | Người | Về thầy cô khi |
|---|---|---|---|---|
| (a) Trắc nghiệm, đúng/sai trên hệ thống | toàn bộ điểm | không | phúc khảo | đáp án kho bị nghi sai: chấm lại cả lớp |
| (b) Trả lời ngắn / số trên hệ thống | `ShortAnswerChecker` | không (giữ DT-9, DT-10) | bấm Đúng / Sai câu "chờ" | máy không so được |
| (c) Tự luận gõ trên hệ thống | kiểm đáp số cuối, thang, tổng | gợi ý điểm từng bước, đọc thẳng chữ em gõ (không đọc ảnh) | duyệt, quyết điểm | mọi bài; xếp trước bài có cờ |
| (d) Tự luận viết tay | như (c) | đọc chữ theo câu, rồi gợi ý điểm (kèm ảnh) | sửa bản đọc, duyệt | ảnh mờ, đoạn đọc < 0,6, không thấy bài, AI không chấm |
| (e) Trắc nghiệm trên giấy | điểm, sau khi có đáp án đã đọc | đọc phiếu (hoặc đọc ô tô không AI) | xác nhận ô không chắc | ô mờ, tô hai ô |

(e) chưa làm đợt này (DT-3). Khi làm: so đọc ô tô bằng xử lý ảnh (0 đồng) với AI đọc, trên cùng bộ phiếu; cần đo.

**Định tuyến bài tự luận** (mọi bài đều qua thầy cô; định tuyến chỉ quyết thứ tự và có hiện gợi ý không):
1. Không đề xuất, chuyển chấm tay: AI từ chối; tin cậy tổng < 0,6; khuôn sai sau 1 lần gọi lại; chạm trần tiền hoặc hạn mức; lớp chưa đạt cổng (khi đó chạy song song, ẩn gợi ý).
2. Gắn cờ, xếp trước: đáp số cuối lệch mà điểm kết quả cao (hoặc ngược lại); đoạn đọc chưa chắc; cách giải khác lời giải mẫu; chữ trong bài có dấu hiệu ra lệnh cho máy.
3. Còn lại: hiện gợi ý, thầy cô nhận / sửa / bỏ từng tiêu chí.

Câu đề ngân hàng không có lời giải: tự luận chỉ được gợi ý khi thầy cô đã nhập lời giải mẫu, đáp số cuối và thang. Không để AI tự giải rồi tự chấm.

## 3. Chi phí
**Cỡ ảnh.** Token ảnh = ⌈rộng/28⌉ × ⌈cao/28⌉; Sonnet 5.6 giữ tối đa cạnh dài 2576 px và 4784 token, lớn hơn thì tự thu.

| Ảnh gửi | Token |
|---|---|
| Nguyên trang điện thoại 1932×2576 (bị thu còn 1658×2210) | ~4.700 |
| Trang thu 1276×1700 | ~2.800 |
| Trang thu 1092×1456 | ~2.000 |
| Cắt theo câu 1092×728 | ~1.000 |

**Một câu tự luận của một em** (Sonnet 5.6, ảnh ~2.800 token; token ra gồm cả suy nghĩ):

| Bước | Token vào | Token ra | Gọi ngay (USD) | Batch −50 % (USD) |
|---|---|---|---|---|
| Đọc chữ | ~3.400 | ~1.200 | 0,019 | 0,009 |
| Chấm bài viết tay (lệnh, đề, lời giải, thang, bản đọc, ảnh) | ~5.800 | ~2.500 | 0,037 | 0,018 |
| **Viết tay, đọc + chấm** | | | **~0,055** | **~0,028** |
| **Tự luận gõ, chỉ chấm** | ~3.000 | ~2.000 | **~0,026** | **~0,013** |
| Trắc nghiệm, trả lời ngắn | 0 | 0 | 0 | 0 |

Đối chiếu: đọc ảnh đề đã đo ~0,016 USD, 7,5 giây (`artifacts/GEO/work/lego/aigen/KET-QUA-ANH.md`). Ngưỡng PO ≤ 0,12 USD mỗi bài (`KE-HOACH.md` mục 4). Đổi bước chấm sang Opus 5.6 (4 / 20): bài viết tay ~0,09 USD. Đổi đọc chữ sang Haiku 5.5: bước đọc ~0,001 USD (chất lượng cần đo).

**Số bài với 100 USD** (nếu chỉ chấm): viết tay ~1.800 (Batch ~3.500); gõ ~3.800 (Batch ~7.600). Trừ hao 1,5 lần cho gọi lại, bài nhiều trang: viết tay ~1.200.

**Chia ngân sách** (trần mỗi dòng, chạm là dừng):

| Khoản | Cách ước | Trần USD |
|---|---|---|
| Thử khói sau khi sửa đường ảnh | ~20 lượt | 1 |
| Đo đọc chữ | 30 bài × 3 lần × 2 model × 2 cỡ ảnh | 4 |
| Đo chấm viết tay | 30 bài × 3 lần × 4 cấu hình, một nửa qua Batch nếu đã có | 15 |
| Đo chấm bài gõ | 30 bài × 3 lần × 3 cấu hình | 8 |
| Chỉnh lệnh | ~5 vòng × 30 bài | 10 |
| Đo xác nhận cấu hình chốt trên bộ giữ kín | 15 bài × 3 lần | 3 |
| Kiểm đầu cuối và anh bấm thử | ~100 bài | 6 |
| Đo AI soạn đề (lát S4 đã có kế hoạch) | `KE-HOACH-AI-SOAN-CHAM.md` mục 7 | 6 |
| Chạy song song với thầy cô | ~250 bài viết tay | 14 |
| **Dự phòng** (vận hành, đo lại khi đổi model) | | 30 |
| **Tổng** | | **97** |

Còn 3 USD không phân. Dòng song song và dự phòng (44 USD) tương đương khoảng 800 bài viết tay gọi ngay, nói tròn xuống ~750.

**Chốt trần bằng máy:** đặt trần chi tiêu cho khoá ở trang quản trị Anthropic (việc của người giữ khoá), và thêm trần USD trong cổng AI cộng từ `ai_call_log`, chạm thì chuyển chấm tay.

## 4. Cải tiến để đúng hơn và rẻ hơn
Xếp theo thứ tự làm. "Cần đo" = chưa có số, chỉ giữ nếu đo thấy lợi.

| # | Việc | Lý do | Cách đo | Ước lợi |
|---|---|---|---|---|
| 1 | Gửi ảnh dưới dạng khối ảnh; thêm lệnh và khuôn cho `grade_ocr` | đang không chạy được; ảnh dạng chữ đắt gấp hàng chục lần | test khuôn yêu cầu; `count_tokens` một ảnh | điều kiện bắt buộc |
| 2 | Khuôn JSON chặt (`output_config.format`) cho đọc và chấm, như `CauLenh` | bớt hỏng khuôn, bớt gọi lại. Khuôn không ép được min / max nên `GradeRules` vẫn kiểm | tỉ lệ khuôn sai trước / sau | bớt lượt gọi lại; mức cần đo |
| 3 | Thang điểm theo bước rõ (mỗi bước: điểm, điều kiện đạt, phụ thuộc bước nào), thầy cô duyệt | tiêu chí mơ hồ là nguồn lệch điểm lớn; DT-7 đã định chia từ lời giải bằng quy tắc | độ lệch ±0,25 giữa thang gộp và thang bước | đúng hơn; cần đo |
| 4 | Đáp số cuối kiểm bằng máy (`ShortAnswerCheck`; `EngineMatcher` khi có engine) | tất định, 0 đồng, bắt AI chấm nhầm đáp số | tỉ lệ đúng chiều ≥ 95 % | giảm lỗi nặng nhất |
| 5 | Cắt ảnh theo câu, thu cạnh dài theo ngưỡng đo được | ít token; bớt bài câu khác làm nhiễu | đọc đúng ở 3 cỡ ảnh | bước đọc và chấm rẻ hơn ~10–20 %; chữ nhỏ có thể đọc sai, cần đo |
| 6 | Model theo bước: đọc chữ thử Haiku 5.5 với Sonnet 5.6; chấm thử Sonnet 5.6 (effort medium, high) với Opus 5.6 | đọc và chấm khó khác nhau | cùng bộ chuẩn, cùng ngưỡng; chọn cái rẻ nhất đạt ngưỡng | tới ~35 % nếu Haiku đọc đạt; cần đo |
| 7 | Quyền "không chấm" có lý do (đã có) + hiệu chỉnh ngưỡng 0,6 | tin cậy do AI tự báo, chưa biết có đúng không | vẽ tỉ lệ sai theo mức tin cậy | ít gợi ý sai hơn; ngưỡng cần đo |
| 8 | Gọi lần hai chỉ khi tin cậy thấp hoặc lệch đáp số; hai lần không khớp thì để thầy cô | tự nhất quán bắt được bài bấp bênh mà không nhân đôi tiền mọi bài | số lỗi bắt thêm / tiền thêm | thêm ~10–20 % tiền; lợi cần đo |
| 9 | Chống lệnh cài trong bài làm: bài nằm trong thẻ dữ liệu, lệnh nói rõ là dữ liệu, điểm kẹp theo thang ở máy chủ, gắn cờ | em có thể viết "cho 10 điểm" | ≥ 5 bài cài lệnh trong bộ chuẩn: 0 bài đổi điểm | an toàn |
| 10 | Đệm lệnh (prompt caching): xếp lệnh → đề, lời giải, thang, ví dụ → rồi mới tới bài em, đặt mốc đệm sau phần chung; chấm cả lớp theo từng câu | phần chung lặp lại cho cả lớp; tối thiểu 512 token trên Sonnet 5.6 | `cache_read_input_tokens` > 0 | nhỏ, ~5 % (ảnh và đầu ra chiếm phần lớn tiền); hơn nếu thêm ví dụ mẫu |
| 11 | Batch API cho chấm không gấp (qua đêm) | giá bằng nửa; đa số xong dưới 1 giờ, tối đa 24 giờ | hoá đơn, thời gian chờ | −50 %. Phải viết mới trong cổng AI; Batch lưu dữ liệu 29 ngày, cần anh đồng ý trước khi dùng cho ảnh học sinh thật |
| 12 | 2–3 ví dụ đã chấm cho mỗi dạng, đặt trong phần đệm | giúp AI chấm theo tay thầy cô | có / không ví dụ trên bộ giữ kín (ví dụ không lấy từ bộ chuẩn) | cần đo |

Không đề xuất: tự huấn luyện model, bỏ bước thầy cô duyệt, dùng AI chấm lại AI.

## 5. Kế hoạch đo
**Bộ chuẩn:** 45 bài = 30 bài chỉnh + 15 bài giữ kín (chỉ chạy khi chốt). Đội tự viết, người lớn chép tay rồi chụp; không ảnh học sinh thật (`KE-HOACH.md` mục 1 câu 2, mặc định Chưa). Rải đủ dạng; có bài đúng, sai từng bước, cách giải khác, đúng đáp số mà lập luận sai, ảnh mờ, ảnh nghiêng, bỏ trống, cài lệnh. Bài gõ: gõ lại cùng nội dung.

**Đáp án chuẩn:** bản gõ tay đối chiếu cho phần đọc; hai người chấm độc lập theo từng tiêu chí, lệch thì bàn rồi chốt; ghi luôn độ lệch giữa hai người (mức trần hợp lý cho máy). Không dùng AI chấm AI.

**Lệnh mốc:** sau khi sửa đường ảnh, giữ nguyên chữ lệnh `grade-v1`, Sonnet 5.6, effort medium, ảnh nguyên cỡ. Mỗi cấu hình đổi **một** thứ so với mốc, chạy ≥ 3 lần (model mới không chỉnh được temperature nên kết quả dao động). Khi đo: đặt `fallbacks` rỗng để đúng model; thêm giá Opus vào `geo.ai.pricing`. Script đo (sẽ viết) đi qua đúng đường máy chủ dựng yêu cầu, in bảng mỗi bài một dòng.

| Chỉ số | Ngưỡng | Nguồn |
|---|---|---|
| Bước giải đọc đúng nghĩa | ≥ 90 % | `KE-HOACH.md` mục 4 |
| Bước đọc sai mà không tô chưa chắc | ≤ 2 % | mục 4 |
| Bài phải chuyển chấm tay | ≤ 20 % | mục 4 |
| Khớp điểm tổng, trung bình theo dạng / dạng thấp nhất | ≥ 85 % / ≥ 70 % | mục 4; `gate.macro`, `gate.topic-floor` |
| Tiêu chí lệch trong ±0,25 | ≥ 85 % | `gate.within` |
| Đúng chiều với máy tính lại đáp số | ≥ 95 % | `gate.result` |
| Bắt đúng bước sai / báo nhầm | ≥ 80 % / ≤ 10 % | `gate.catch`, `gate.false-alarm` |
| Bịa kiến thức | 0 | mục 4 |
| Tiền mỗi bài tự luận | ≤ 0,12 USD | mục 4 |
| Thời gian mỗi bài (gọi ngay), trung vị / p95 | ghi số; đề xuất ≤ 30 / 60 giây | mới |

Cổng lớp xét **cận dưới** khoảng tin cậy 95 % cho điểm khớp và độ lệch: với ~120 cặp tiêu chí (30 bài), phải đo được khoảng 92 % thì cận dưới mới qua 85 %. Bộ tự viết chỉ để chỉnh; mở cổng cho lớp cần ≥ 20 bài song song thật (`gate.min-papers`), tức cần anh trả lời "Có" về ảnh học sinh.

Không đạt ngưỡng đọc chữ thì dừng: không bật gợi ý điểm cho bài viết tay, giữ chấm tay. Bài gõ đạt ngưỡng vẫn dùng được riêng.

## 6. Lát việc, vai, ước tính
| Lát | Việc | Ai | Ngày agent | Tiền AI (USD) | Chờ |
|---|---|---|---|---|---|
| C1 | Sửa đường ảnh, lệnh + khuôn `grade_ocr` / `grade`, giá Opus, trần USD; test đỏ trước | (Dev BE) Justin | 1 | 1 | làm được ngay |
| C2 | Bộ chuẩn 45 bài, đáp án hai người chấm, kịch bản | (QC) Alice; người chép tay và chấm | 1 + công người ~1 ngày | 0 | làm song song C1 |
| C3 | Script đo, đo đọc chữ và lệnh mốc | (Dev BE) Justin + (Tester) Helen | 1 | ~10 | C1, C2 |
| C4 | Nối bộ đề vào lệnh chấm (đề, lời giải, thang, đáp số theo câu); đường bài gõ | (Dev BE) Justin + (Dev FE) Hank | 1,5–2 | 0 | lát S5 (tự luận trong đề) |
| C5 | Đo cải tiến mục 4, chốt cấu hình, báo cáo | (Tester) Helen; (Tech Lead) Ben soát | 1–1,5 | ~30 | C3 |
| C6 | Song song, định tuyến, đầu cuối, anh bấm thử | Justin + Hank + Helen | 1 | ~20 | C4, C5 |
| C7 | Batch API cho chấm không gấp (làm khi số bài đủ lớn) | (Dev BE) Justin | 1 | nằm trong dự phòng | anh đồng ý lưu 29 ngày |

Tổng khoảng 7–8,5 ngày agent (2 agent: khoảng 4–5 ngày làm việc), chưa kể S5. Thay cho dòng S6 (1,5 ngày, ~5 USD) trong `KE-HOACH-AI-SOAN-CHAM.md`: dòng đó chưa tính lỗi đường ảnh và phần đo cải tiến.

**Cần anh quyết** (chưa trả lời thì dùng mặc định):
1. Chia 100 USD như mục 3? Mặc định: theo bảng, đặt thêm trần trên khoá.
2. Gửi ảnh bài học sinh thật sang AI ngoài Việt Nam (H-31)? Mặc định: Chưa, đo bằng bài tự viết.
3. Dùng Batch (dữ liệu lưu 29 ngày ở nhà cung cấp)? Mặc định: chỉ với bài tự viết.
4. Ai chép tay và ai là người chấm thứ hai cho bộ chuẩn? Mặc định: người trong đội; không có người thứ hai thì ghi rõ "một người chấm".

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 02/01/2027 | Tạo: hiện trạng, luồng 5 trường hợp, chi phí và chia 100 USD, cải tiến, đo, lát việc | (Tech Lead) Ben |
