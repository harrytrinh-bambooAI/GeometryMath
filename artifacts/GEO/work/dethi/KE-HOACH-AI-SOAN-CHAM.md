# Phương án: soạn đề có AI hỗ trợ (trắc nghiệm + tự luận), đo chất lượng AI, chấm đề bằng AI
Phiên bản: v1.01 · 02/01/2027 · (Delivery Lead) Jarvis Main · trạng thái: ĐÃ DUYỆT S0–S5 (H-41, 02/01 13:08; story/AC/TC trước rồi code); S6 chỉ lập kế hoạch (KE-HOACH-AI-CHAM.md); ngân sách AI còn 100 USD

Nguồn: lời Harry 02/01/2027 12:58; `KE-HOACH.md` v1.04 (Harry duyệt H-33, 31/12/2026); mã máy chủ nhánh `worktree-geo-input-lego` tại 974ee96d (02/01/2027).

## 1. Trả lời ngắn
- **Đã có kế hoạch cho tự luận**, nhưng chưa theo đúng ý anh vừa nêu. Trong `KE-HOACH.md` v1.04, tự luận nằm ở bản 2 (US-DT-A05: thang điểm theo bước), chụp bài ở B06, chấm tay ở D03. AI gợi ý điểm nằm ở bản 4 (D05).
- **Kế hoạch đó ghi "máy không soạn câu mới".** Ý anh hôm nay là cho AI sinh phương án nhiễu và viết câu tương tự (đổi số, đổi câu chữ). Đây là **đổi phạm vi**, nên cần anh duyệt (H-41).

## 2. Hiện trạng trong code (02/01/2027)
| Phần | Có chưa | Ở đâu / ghi chú |
|---|---|---|
| Chọn ô (dạng, mức, điểm) → máy bốc câu từ kho | ✅ bản 1 | `exam/internal/domain/Assembler`, `MatrixShaper` |
| **Đổi câu** (switch) cùng ô, giữ ràng buộc đề | ✅ bản 1 | `Replacer`: cùng chủ đề, dạng, mức, điểm; bốc tối đa 600 lượt |
| **Sửa** từng câu trong đề | ❌ | chưa có |
| Câu kho đã là trắc nghiệm → lấy nguyên | ✅ bản 1 | ngân hàng máy sinh 1.696 câu |
| **Tự sinh 3 phương án sai** từ đáp số có sẵn | ❌ | chưa có; thư viện 2.194 câu chỉ có đáp số hoặc lời giải |
| **Đổi số** không cần AI | ✅ một phần | `content/variant/VariantService` + `geometry/variant/VariantGenerator`: máy hình học tính lại đáp số. Chỉ áp cho đề hình phẳng có mô tả dựng hình, chưa nối vào màn soạn đề |
| **AI viết câu tương tự** (đổi số + câu chữ) | ❌ cho đề thi | có mẫu gần giống: `exam/draft/ExamDraftService` (AI soạn đề nháp, máy hình học kiểm đáp số, nhãn "AI soạn" / "Cần xem lại", thầy cô duyệt từng câu); lệnh soạn đã đo ở `aigateway/internal/CauLenh` |
| Tự luận trong đề + thang điểm theo bước | ❌ | US-DT-A05 (bản 2) |
| **AI chấm** | ✅ khung có, ❌ chưa nối vào đề thi | `aigrade/proposal` (xem mục 6) |

## 3. Luồng soạn đề đề nghị (trắc nghiệm và tự luận giống nhau)
1. **Chọn dạng:** thầy cô đặt ô (dạng, mức độ, số câu, điểm). Máy bốc câu từ kho (đã có).
2. **Đổi câu:** bấm để bốc câu khác cùng ô trong kho, bấm tiếp để đổi tiếp (đã có).
3. **Sửa:** mở từng câu để sửa chữ đề, số, đáp án và lời giải.
   - Sửa xong, máy hình học giải lại nếu dựng được hình. Khớp → "Đã kiểm chứng".
   - Không dựng được → nhãn "Thầy cô tự kiểm". Máy không tự đổi đáp án.
4. **Riêng trắc nghiệm:**
   - Câu kho đã là trắc nghiệm → giữ nguyên 4 phương án.
   - Câu kho chỉ có đáp số → máy **tự sinh 3 phương án sai**.
     - Ưu tiên quy tắc (không gọi AI): các lỗi hay gặp như quên chia 2, nhầm căn, nhầm cạnh với đường chéo, nhầm đơn vị, đảo tử và mẫu.
     - AI chỉ bù khi quy tắc không đủ 3 phương án.
     - Đáp án đúng luôn lấy từ kho hoặc máy hình học, không lấy từ AI.
5. **Nút "Tạo câu tương tự"** (khi đổi câu trong kho vẫn chưa ưng):
   - Bước 1: đổi số bằng máy hình học, không AI (dùng `VariantGenerator` có sẵn).
   - Bước 2: khi không đổi số được, hoặc thầy cô chọn "đổi cả câu chữ", AI viết lại theo câu gốc: giữ dạng và mức độ, đổi số và câu chữ, kèm đáp số và lời giải.
   - Đáp số AI đưa ra khớp máy hình học → "Đã kiểm chứng", chọn sẵn. Không khớp hoặc không dựng được → "Cần xem lại", không chọn sẵn.
   - Câu loại này luôn mang nhãn "AI soạn". Câu mới chỉ vào kho "Của tôi" khi thầy cô duyệt.
6. **Tự luận:** làm như bước 3 và bước 5. Thêm:
   - Thang điểm theo bước dựng từ lời giải (US-DT-A05).
   - Khi AI đổi số, lời giải mẫu và thang điểm đổi theo, rồi được kiểm lại bằng máy hình học.

## 4. Kiểm chất lượng AI ở phần soạn đề (đo bằng máy, chuẩn so là máy hình học hoặc người, không lấy AI chấm AI)
**Bộ đo:** 60 câu lấy từ kho có đề và lời giải từ tài liệu: 30 câu trắc nghiệm, 30 câu tự luận, rải đều các dạng. Mỗi cấu hình chạy 3 lần, luôn kèm một lệnh mốc (lệnh soạn đã đo trong `CauLenh`) để so.

| Chỉ số | Cách đo | Ngưỡng để bật nút |
|---|---|---|
| Phương án sai trùng đáp án đúng | hàm so đáp số của bản 1 (55/55 ca) | 0 % |
| 4 phương án khác nhau đôi một, cùng dạng (cùng đơn vị, cùng kiểu biểu thức) | script | 100 % |
| Phương án sai "có lý do" (ra từ một lỗi hay gặp) | người soát 30 câu | ≥ 80 % |
| Câu tương tự: đáp số AI khớp máy hình học (câu dựng được) | script | ≥ 90 % |
| Câu tương tự: giữ đúng dạng và mức độ, đủ dữ kiện để giải | người soát 30 câu | ≥ 85 % |
| Lộ đáp số trong đề, trùng câu gốc, lỗi tiếng Việt | script + người | 0 câu |
| Tự luận: lời giải mới đúng và thang điểm cộng đúng điểm câu | script (tổng) + người (nội dung) | 100 % tổng; ≥ 85 % nội dung |
| Chi phí và thời gian mỗi câu | nhật ký cổng AI (`ai_call_log`) | ghi số; trần theo ngân sách |

Chưa đạt ngưỡng thì nút AI **tắt bằng công tắc**, chỉ còn đổi câu trong kho và đổi số bằng máy hình học.

## 5. Cách anh kiểm ở ứng dụng
1. **Bản thử không tốn tiền:** máy chủ dev dùng AI giả lập (mock). Kiểm đủ các nút và nhãn, không gọi AI thật.
2. **Bấm thử với AI thật:** đội bật máy chủ dev có nạp khoá AI.
   - Anh đăng nhập khách giáo viên → Soạn đề → chọn kho và dạng.
   - Lần lượt bấm: **Đổi câu** → **Sửa** một câu → với câu chỉ có đáp số, xem **3 phương án sai tự sinh** → **Tạo câu tương tự** (đổi số, rồi đổi câu chữ).
   - Xem nhãn trên từng câu: "AI soạn", "Đã kiểm chứng" hay "Cần xem lại".
   - Bấm **Xem trước như học sinh**, rồi duyệt và giao đề.
3. **Số đo:** đội gửi báo cáo bảng mục 4 (mỗi câu một dòng: câu gốc, câu AI, đáp số AI, đáp số máy, đạt hay không). Anh chọn ngẫu nhiên 5 câu để soát lại.
4. **Tester:** mỗi lát có kịch bản e2e, giống `E2E-DETHI-B1.md` mục 5.

## 6. Chấm đề bằng khoá AI: cách hệ thống đang làm
**Đường đi của khoá:**
- Khoá chỉ nằm ở máy chủ, đọc từ biến `GEO_AI_API_KEY`. Không xuống trình duyệt, không ghi nhật ký, không ghi `ai_call_log` (`AnthropicAiProvider`).
- Gọi Claude Messages API, model mặc định `claude-sonnet-5-6`.
- Mọi lượt gọi AI đi qua **một cổng** (`aigateway`). Cổng lo:
  - hạn mức theo lớp;
  - nút tắt khẩn;
  - công tắc AI theo lớp;
  - ghi token và tiền mỗi lượt;
  - thử lại khi lỗi mạng hoặc 429.

**Luồng chấm hiện có** (chặng 5, cho bài nộp ảnh):
1. Học sinh chụp bài.
2. AI đọc chữ viết tay thành các bước.
3. Lệnh `grade` gửi: đề, đáp số do máy hình học tính, thang điểm, bản đọc, ảnh trang. Không gửi tên, mã học sinh hay mã lớp.
4. AI trả điểm từng tiêu chí, lý do, vùng ảnh và độ tin cậy, hoặc "tôi không chấm".
5. `GradeRules` kiểm thang điểm và tổng; `EngineMatcher` so đáp số với máy hình học.
6. Lưu đề xuất, không sửa được về sau. Thầy cô duyệt từng tiêu chí; học sinh không thấy gì trước khi duyệt.
7. **Chạy song song trước:** AI chấm nền, thầy cô chấm tay. Cổng "AI đề xuất" của lớp chỉ mở khi đủ ≥ 20 bài và đạt ngưỡng:
   - điểm khớp ≥ 0,85;
   - tiêu chí lệch trong ±0,25 điểm ≥ 0,85;
   - bắt bước sai ≥ 0,80;
   - báo nhầm ≤ 0,10.
8. Tụt ngưỡng thì cổng tự đóng.
9. Công tắc máy chủ: `geo.s5.ai-grading.enabled` (bật ở dev và test, tắt mặc định ở bản vận hành).

**Còn thiếu để chấm đề thi:**
- Trắc nghiệm đã được máy chấm, không cần AI.
- Tự luận phải có trước: câu tự luận trong đề (A05), chụp bài theo câu (B06), chấm tay (D03).
- Sau đó nối đề, lời giải mẫu và thang của bộ đề vào lệnh `grade` (D05; hiện bộ đề chưa tới lệnh chấm).
- Rồi đo trên ≥ 30 bài do người chấm (C04, D05).
- Với học sinh thật còn vướng câu hỏi 2 của `KE-HOACH.md` mục 1: gửi ảnh bài của em sang AI đặt ngoài Việt Nam. Mặc định: Chưa. Đội đo bằng bài do đội tự viết.

## 7. Cách làm, tệp sẽ đụng, ước tính
```
Mục tiêu: thầy cô soạn đề trắc nghiệm + tự luận từ kho, đổi câu / sửa / sinh phương án sai / tạo câu tương tự bằng AI có kiểm máy hình học; có số đo chất lượng AI; AI chấm tự luận của đề thi theo luồng chặng 5
Nguồn: KE-HOACH.md v1.04 (31/12/2026) + lời Harry 02/01/2027 + mã 974ee96d
Xong khi: mvn test + IT + web unit/typecheck/build xanh; e2e soạn đề 2 loại câu qua 4 nút đạt; báo cáo đo mục 4 đạt ngưỡng (hoặc nút AI tắt); e2e chấm tự luận AI ở chế độ song song
Ngoài phạm vi: bật AI chấm cho lớp thật; gửi ảnh học sinh thật; câu có hình vẽ; nhiều mã đề; đổi PO cũ ngoài PO mới cho phạm vi này
```
| Lát | Việc | Ai (Sonnet) | Ước tính |
|---|---|---|---|
| S0 | PO ghi quyết định phạm vi mới (AI soạn có nhãn + kiểm + duyệt); `KE-HOACH.md` lên v1.05 | (PO) Mia | 0,5 giờ |
| S1 | Máy chủ: API sửa câu trong đề; sinh phương án sai bằng quy tắc; nối đổi số; task AI `exam_similar` qua cổng (có mock) | (Dev BE) Justin | 1–1,5 ngày |
| S2 | Giao diện: nút Sửa, phương án sai, Tạo câu tương tự, nhãn | (Dev FE) Hank | 1 ngày |
| S3 | Bộ ca kiểm + bộ đo 60 câu | (QC) Alice | 0,5 ngày |
| S4 | Đo AI thật theo mục 4 + e2e + hướng dẫn bấm thử | (Tester) Helen | 0,5 ngày · **~3–5 USD** (360 lượt Sonnet) |
| S5 | Tự luận trong đề: A05 thang điểm, B06 chụp bài, D03 chấm tay (bản 2 cũ) | Justin + Hank + Anna | 3–4 ngày |
| S6 | Nối bộ đề vào AI chấm (D05), đo ≥ 30 bài tự viết, chế độ song song | Justin + Helen | 1,5 ngày · ~5 USD |

- Chạy 2 agent cùng lúc (giữ luật hai agent).
- Tổng khoảng 8–10 ngày agent, AI thật khoảng 10 USD trong 100 USD còn lại (Harry 02/01).
- Nhờ làm theo lát, anh được bấm thử phần soạn đề (S0–S4) sau khoảng 3 ngày.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.01 | 02/01/2027 | Đã duyệt S0–S5 theo H-41; trần còn 100 USD; story ở AI-SOAN-STORY v1.00 (PO-160) | (Delivery Lead) Jarvis Main |
| v1.00 | 02/01/2027 | Tạo: hiện trạng, luồng soạn đề, đo AI, cách kiểm, luồng chấm AI, lát và ước tính | (Delivery Lead) Jarvis Main |
