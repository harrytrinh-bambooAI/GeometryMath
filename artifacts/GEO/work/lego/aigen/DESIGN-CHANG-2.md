# Thiết kế chặng 2: đưa bộ lệnh AI soạn câu vào app
Phiên bản: v1.00 · 29/12/2026 15:01 · (Tech Lead) Ben

Thẻ: K-GEOSOL217. Người đọc: (Dev BE) Justin, người làm.
Nguồn: `../PLAN-AI-SOAN-DE.md` v1.08 (29/12/2026), `LENH-CHOT.md` v1.02 (29/12/2026 14:24), mã app tại commit `e15e9afb`.

Tóm tắt:
- Chữ hai lệnh và khuôn `cau.v1` **không phải đổi**. App thích nghi theo lệnh (mục 9).
- Một lượt bấm "Tạo mới với AI" còn 2 lượt gọi AI (soạn, giải độc lập), nhiều nhất 4. Luồng cũ gọi 4 lượt, mỗi lượt có thể hỏi lại một lần.
- Không cần migration. Có công tắc cấu hình để quay về luồng cũ.
- Dev BE: 4 thẻ, làm lần lượt. Dev FE: một việc nhỏ, không chặn Dev BE.

Quy ước đường dẫn trong tệp này:
- `J/` = `app/server/src/main/java/vn/geo/server/`
- `LEGO/` = `J/content/internal/lego/service/`
- `AI/` = `J/aigateway/internal/`
- `DRAFT/` = `J/content/internal/draft/service/`
- `WEB/` = `app/web/src/features/s2e4/lego/`
- `T/` = `app/server/src/test/java/vn/geo/server/`

## 1. Hiện trạng: nút "Tạo mới với AI" đang chạy thế nào

Đường đi của một lượt bấm:

| Bước | Việc | Ở đâu |
|---|---|---|
| 1 | Nút trên màn, có ở hai chỗ | `WEB/Suggestions.tsx:47`, `WEB/ItemPanel.tsx:252` |
| 2 | Màn gọi `legoClient.create(id)`, hiện "AI đang soạn bản nháp…". Không gửi ghi chú | `WEB/LegoPage.tsx:163` |
| 3 | `POST /api/v1/teacher/lego/sessions/{id}/create`, thân có thể mang `note` | `J/content/internal/lego/web/LegoController.java:91` |
| 4 | `LegoSessionService.create` chặn khi chưa chọn gì, chặn mảng Oxyz | `LEGO/LegoSessionService.java:787`, chặn Oxyz ở `:795` |
| 5 | Dựng lời nhắn: mã điều kiện, hình và đáy bắt buộc, mức độ, bối cảnh, mọi câu thầy cô đã gõ | `LEGO/LegoSessionService.java:825`, `LEGO/LegoBrief.java` (`required`, `wishes`) |
| 6 | Lượt AI 1, `lego_create`: chỉ viết đề. Sai độ dài, hoặc trái hình / đáy đã chọn thì hỏi lại một lần | `LEGO/LegoSessionService.java:909` (`askCreate`), `DRAFT/DraftAi.java:43` |
| 7 | Tạo bản nháp từ chữ đề, đánh dấu đề do AI soạn | `LEGO/LegoSessionService.java:835`, `:850` |
| 8 | Chạy bốn bước nền: đọc, dựng hình, giải, kiểm. Ba bước đầu gọi AI | `LEGO/LegoSessionService.java:1028`, `DRAFT/DraftStages.java:75` |
| 9 | Chờ bốn bước, tối đa 120 giây | `LEGO/LegoSessionService.java:163`, `:1029` |
| 10 | Gắn lời giải vào phiên rồi trả cả phiên về web | `LEGO/LegoSessionService.java:1057` (`attach`), `:1615` (`draft`) |

Các lượt gọi AI: `lego_create` (`LEGO/LegoSessionService.java:916`), `draft_read` (`DRAFT/DraftStages.java:90`), `draft_build` (`DRAFT/DraftStages.java:141`), `draft_solve` (`DRAFT/DraftStages.java:295`).

Lớp gọi lớp:
- `LegoController` → `LegoSessionService` → `DraftAi.ask` → `AiGateway.complete` → `InstrumentedAiGateway` → `AiProvider` (`AnthropicAiProvider` hoặc `MockAiProvider`).
- Chữ lệnh cũ: `AI/AnthropicPrompts.java:563` (`LEGO_CREATE`), chọn theo tên việc ở `:626`. Phiên bản lệnh gõ tay `a3` ở `:319`.
- Lệnh cũ dặn "Không viết lời giải" và đòi các ý hỏi nối nhau: chỉ ra tự luận.

Dữ liệu trả về web:
- `LegoViews.Session`, trong đó `draft` là `LegoViews.Draft` (`LEGO/LegoViews.java`): `stem`, `parts`, `answer`, `solution` (một chuỗi), `machine` (`ok`, `review`, `unchecked`), `machineNote`, `aiComposed`, `solutionOrigin`.
- Web hiện nhãn theo `machine`: "Đáp số: đã kiểm chứng", "Cần xem lại", "Máy chưa kiểm" (`WEB/ItemPanel.tsx:323`).
- Khi `machine = ok` thì web giấu `machineNote` (`WEB/logic.ts:32`).

Chỗ lưu:
- `lego_session.solutions` là JSON, khoá theo băm chữ đề, chỉ giữ con trỏ tới sổ lời giải (`LEGO/LegoSessionService.java:1098`, `put`).
- Các bước giải nằm ở `solution_version.steps`, ghi bằng `insertAiVersion`.
- Mỗi lượt AI ghi một dòng `ai_call_log` (`app/server/src/main/resources/db/migration/V10__schema_mvp.sql:554`).

## 2. Luồng mới từng bước

### 2.1 Các bước

| # | Bước | Ai làm | Hỏng thì |
|---|---|---|---|
| 1 | Lập phiếu từ lựa chọn của thầy cô (mục 3) | `CauPhieu` | Lỗi 409 như hiện nay |
| 2 | Lượt AI soạn, việc `soan_cau` | `AiGateway` | Dùng quyền soạn lại |
| 3 | Kiểm khuôn (cổng 1) và kiểm trái hình / đáy | `CauKhuon`, `LegoBrief.mismatch` | Dùng quyền soạn lại |
| 4 | Máy tính lại từ `kiem_may` (cổng 2) | `CauMay` | Dùng quyền soạn lại |
| 5 | Dò trùng với kho (cổng 4) | `CauTrung` | Dùng quyền soạn lại |
| 6 | Lượt AI giải độc lập, việc `cham_cau`, rồi so đáp án (cổng 3) | `AiGateway`, `CauSoDapAn` | Lệch hoặc có cờ: dùng quyền soạn lại |
| 7 | Gắn trạng thái, ghi bản nháp, trả phiên | `LegoSessionService` | |

- Bước 4 và 5 không tốn tiền nên chạy trước lượt chấm.
- **Soạn lại tối đa một lần cho cả lượt bấm**, dùng chung cho mọi lý do ở bước 2 đến 6. Nhiều nhất 2 lượt soạn và 2 lượt chấm.
- Soạn lại gửi đúng phiếu cũ, chỉ bốc lại `vi_tri_dung`. Không kèm lý do hỏng, vì lệnh đã đo không có chỗ đọc lý do. Vì vậy không dùng `DraftAi.ask`: hàm đó chèn lời hỏi lại vào đầu tin (`DRAFT/DraftAi.java:84`).

Sau lần soạn thứ hai:

| Tình huống | Kết quả |
|---|---|
| Vẫn không có câu đúng khuôn | Lỗi 503, không tạo nháp, giữ nguyên phiên |
| Vẫn trái hình hoặc đáy thầy cô đã chọn | Lỗi 503 kèm câu đang dùng: "AI đã ra đề hai lần vẫn sai điều kiện…" |
| Đúng khuôn nhưng trượt cổng 2, 3 hoặc 4 | Vẫn cho nháp, gắn "cần xem lại" và nêu lý do |
| Lần 1 đúng khuôn, lần 2 hỏng khuôn hoặc lỗi API | Dùng câu lần 1, gắn "cần xem lại" |
| Lượt chấm lỗi API (đã gọi lại một lần) | Không soạn lại. Cho nháp, gắn "cần xem lại", lý do "chưa giải độc lập được" |

- Trần thời gian cả lượt: 150 giây (`geo.lego.create-limit-ms`). Trước mỗi lượt gọi, truyền phần giờ còn lại qua `AiGateway.complete(request, maxWait)`, hàm này đã có (`J/aigateway/api/AiGateway.java`). Còn dưới 45 giây thì không soạn lại.
- Số đo để đặt trần: soạn trung bình 16,8 giây, lâu nhất 43,8; chấm trung bình 7,1 giây, lâu nhất 17,4 (`runs/t-do2-sonnet/usage.jsonl`, `runs/t-cham-sonnet-sonnet/usage.jsonl`). Một lượt trơn tru khoảng 24 giây.
- Mọi lượt AI chạy ngoài giao dịch CSDL. Chỉ bước 7 mở giao dịch, qua `change(...)` như hiện nay.

### 2.2 Chỗ đặt tệp lệnh và cách giữ đúng từng byte

- Không chép tệp lệnh vào `app/`. Khai trong `app/server/pom.xml` để lúc build lấy thẳng từ thư mục đã đo. Repo đã có mẫu này cho `GRADE-MAP.json` (`app/server/pom.xml:121`).
- Thêm một khối `<resource>`: thư mục `${project.basedir}/../../artifacts/GEO/work/lego/aigen`, `targetPath` là `lego/aigen`, không bật `filtering`, gồm đúng 4 tệp:

| Tệp | sha256 phải khớp |
|---|---|
| `prompts/out/soan_cau.v1.03.system.txt` | `da0a503a35191ad94e140ee9ab1cab5dd8174473b447837c4a42fadc82f75c7a` |
| `prompts/out/cham_cau.v1.01.system.txt` | `085c45fcd4bdb77719eb1ca89dd43a79969761e73c50b750e38f8299d61b088a` |
| `cau.v1.schema.json` | `3ab62e1390e7c70107423f222017f6ab5169d41dae2fda9c2b87a9b4ca681070` |
| `cham.v1.schema.json` | `bf6b7ff15d199ff74d90c6b22c7bbfbed294317458a0ede058dd973edc4acda6` |

- Lớp mới `AI/CauLenh.java` giữ tên bản lệnh, model, tham số và bốn mã băm trên. Khi khởi động, lớp đọc byte, tính sha256; lệch thì từ chối khởi động và nêu tên tệp.
- Ca kiểm đọc `LENH-CHOT.md` và xác nhận hai mã băm lệnh có trong tệp đó, còn phần đầu 16 ký tự của hai mã băm khuôn cũng có. Mẫu tìm tệp từ gốc repo: `T/content/internal/lego/service/LegoKho.java`.
- Đọc tệp thành UTF-8, gửi nguyên chuỗi, kể cả ký tự xuống dòng cuối. Không `strip`.
- Khuôn gửi API phải bỏ ba khoá `$schema`, `$id`, `title` ở tầng ngoài cùng, giữ thứ tự khoá, đúng như `run_api.py:92`.
- Sau này lên bản lệnh mới: chỉ đổi tên tệp và mã băm ở `CauLenh` và `pom.xml`.

## 3. Lập phiếu trong app

### 3.1 Ý chính
- 100 phiếu đã đo được lập từ nhãn của bài kho. App làm giống vậy: tìm một bài kho khớp đủ lựa chọn của thầy cô, lấy **nhãn** của bài đó để điền trường còn thiếu. Không lấy chữ đề, chữ ý, đáp án hay lời giải.
- Lựa chọn của thầy cô luôn thắng. Bài kho chỉ điền chỗ trống.

Cách lấy bài khuôn:
1. Gọi `index.get().navigator().suggest(lựa chọn)`, giữ các bài bậc 1 (khớp đủ) (`LEGO/LegoNavigator.java:177`).
2. Lọc theo loại câu, dùng `Snapshot.traits()` (`LEGO/LegoIndex.java:35`).
3. Bốc ngẫu nhiên một bài. Đọc nhãn bằng `catalog.labels(code)` (`J/content/internal/lego/repo/LegoCatalogRepository.java:124`).
4. Không có bài nào thì dùng cột "Mặc định" ở bảng dưới.

### 3.2 Từng trường

| Trường | Nguồn trong app | Mặc định khi không có nguồn |
|---|---|---|
| `phieu` | Chuỗi cố định `"APP"` (không đưa mã phiên, mã người dùng) | |
| `lop` | Lớp nhãn `G`: `G.11`, `G.12` | Lớp nhỏ nhất trong 11, 12 của bài khuôn; không có thì 11 |
| `loai_cau` | Chữ thầy cô gõ, đọc bằng `LegoBrief.kinds` (`TN`, `DS`, `TLN`, `TL`), lần nhắc sau thắng | Đã chọn `A.CM` thì `TL`; còn lại `TN` |
| `so_y` | Suy từ loại câu: TN 1, TLN 1, DS 4 | TL: số ý của bài khuôn (1 đến 6); không có thì 2 |
| `dang.M` | Lớp `M`; có `H` thì suy như `LegoSaveService.itemLabels` (`LEGO/LegoSaveService.java:308`) | `M.KHOI` |
| `dang.H` | Lớp `H` | Của bài khuôn; không có thì `null` |
| `dang.D`, `dang.Q` | Lớp `D`, `Q` | Của bài khuôn; không có thì `null` |
| `y[].id` | `"_"` khi một ý; `a`, `b`, `c`… khi nhiều ý | |
| `y[].A` | DS: luôn `A.MENH-DE`. Loại khác: lớp `A` | Của bài khuôn; không có thì `A.TINH` |
| `y[].C`, `y[].O` | Lớp `C`, `O`, đặt cho ý đầu; các ý sau theo bài khuôn | `C.TT.KHOI` cho mọi ý còn trống, `O` là `null` |
| `y[].P` | Lớp `P` cho ý đầu; các ý sau theo bài khuôn | `[]` |
| `du_kien` | Lớp `K` | Của bài khuôn; không có thì `["K.DAI"]` |
| `diem_phu` | Lớp `E`; phần tử thứ hai (nơi nằm) lấy từ bài khuôn nếu cùng mã `E` | `null` cho phần tử thứ hai; không có `E` nào thì `[]` |
| `dac_diem` | `LegoBrief.realLife` là đúng thì thêm `X.THUC-TE`, là sai thì bỏ mã đó; còn lại theo bài khuôn, bỏ `X.HINH-VE` | `[]` |
| `do_dai_loi_giai` | Mức độ thầy cô gõ: dễ, cơ bản, nhận biết → `ngan`; khó, nâng cao, vận dụng → `dai` | `vua` |
| `vi_tri_dung` | Chỉ khi TN: bốc đều trong A, B, C, D cho mỗi lần soạn | |

Luật ghép:
- Loại câu là TN hoặc TLN mà `A` là `A.CM`: đổi `A` thành `A.MENH-DE`, vì phiếu đã đo không có cặp này.
- Số ý của bài khuôn không khớp `so_y`: chỉ dùng nhãn bài, phần `y` điền theo mặc định.
- Mọi mã phải có trong danh mục; mã lạ thì bỏ và ghi nhật ký, không gửi AI.
- Nguồn ngẫu nhiên truyền vào qua hàm dựng (`RandomGenerator`), để ca kiểm cố định được.

### 3.3 Số bước (`<so_buoc>`)
Số bước của lời giải không đọc được bằng quyền thường của app, nên dùng bảng. Ba dòng đầu là trung vị của 100 bài mốc; dòng cuối là **giả định**.

| Loại | `ngan` | `vua` | `dai` |
|---|---|---|---|
| TN | 2 | 5 | 10 |
| TLN | 3 | 5 | 10 |
| DS | 4 (giả định, mốc không có bài nào) | 5 | 13 |
| TL (giả định) | 3 | 6 | 12 |

### 3.4 Dựng tin gửi AI
- Khuôn tin: đúng hàm `user_soan` của `build_lenh.py`: `<phieu>`, `<giai_nghia>`, `<so_buoc>`, xuống dòng đúng chỗ.
- JSON của phiếu: khoá xếp theo bảng chữ cái ở mọi tầng, dấu `", "` và `": "`, giữ nguyên chữ có dấu. Jackson mặc định không ra dạng này, phải viết hàm nhỏ riêng.
- `<giai_nghia>`: duyệt mã theo thứ tự `D`, `H`, `M`, `Q` → từng ý `A`, `C`, `O`, `P` → `du_kien` → `diem_phu` → `dac_diem`; bỏ mã rỗng, bỏ mã lặp. Thứ tự `D`, `H`, `M`, `Q` lấy từ các tin đã đo (xem `runs/r3-do2-sonnet-dev/in/B006.json`), khác thứ tự đọc quen `M`, `H`, `D`, `Q`.
- Tên mã lấy từ danh mục trong gói kho. `Snapshot.names()` chưa có nhóm `S` (nơi điểm phụ nằm): thêm `subject_nodes` của lớp `E`, tên ghép tiền tố `nằm ở / `.
- Tin chấm: đúng hàm `user_cham`; chỉ có lớp, loại câu, đề, chữ các ý, bốn phương án. Không đưa đáp án, lời giải, nhãn.

### 3.5 Điều app hiện có mà phiếu không chở được
- Câu thầy cô gõ tự do, ví dụ "SA = a√3/2", "có điểm M là trung điểm". Luồng cũ gửi nguyên văn; lệnh `soan_cau.v1.03` không có trường đọc chữ tự do.
- Cách xử lý: không nhét chữ này vào phiếu. Các ý đọc được thành nhãn vẫn vào phiếu. Khi phiên có câu gõ, máy chủ thêm một tin trợ lý: "Đề được soạn theo các điều kiện trên thẻ; số liệu cụ thể trong câu thầy cô gõ chưa được dùng. Thầy cô bấm Chỉnh đề để đổi số."
- Oxyz: giữ nguyên việc chặn ở `LEGO/LegoSessionService.java:795`, dù lệnh đã đo có 20 phiếu Oxyz. Mở hay không là quyết định sản phẩm, không thuộc chặng này.

## 4. Ánh xạ `cau.v1` sang bản nháp của app

| Trường `cau.v1` | Chỗ chứa trong app | Cách ghi |
|---|---|---|
| `de`, `y[].noi_dung`, `lua_chon` | `problem_draft.statement` | Ghép dòng: phần dẫn; mỗi ý `a) …`; mỗi phương án `A. …`. Cùng kiểu `LegoSolutionService.statementOf` đang dùng cho bài kho |
| `y[].buoc` | `solution_version.steps` qua `insertAiVersion` | Bài nhiều ý: bước đầu của ý có tiền tố `a) `. Chia bằng `LegoSessionService.steps(...)` để không vượt 30 bước của sổ |
| `y[].ket_qua.cau_chot` | Dòng cuối của ý trong lời giải | Bỏ khi rỗng hoặc trùng bước cuối |
| `y[].ket_qua.gia_tri` | `answer` trong phiên | TN: chữ `B`. TLN: số. DS: `a) Đ; b) S; c) Đ; d) S`. TL: `a) …; b) …`, bỏ ý chứng minh |
| Dấu AI của lời giải | `source = "ai"` trong phiên, suy ra `solutionOrigin = "ai"` | Có sẵn. Áp cho cả lời giải |
| Dấu "AI soạn 100%" | `markComposed(map, key)`, suy ra `aiComposed`; lúc chốt ghi `lego_contribution.ai_composed` | Có sẵn, giữ nguyên điều kiện "chữ không phải do thầy cô gõ" (`LEGO/LegoSessionService.java:850`) |
| `lop` | Không ghi riêng | Lớp vẫn tính từ nhãn; `gradeWarning` vẫn chạy |

Ghi sổ:
- Dùng lại mẫu của `use`: `createFromLego` → `insertDraftDoc` với `figure = null`, `figure_source = "engine"` → thêm phiên bản → `drafts.setDoc` (`LEGO/LegoSessionService.java:759`). Tách phần chung của `newDoc` thành hàm nhận chữ đề, đáp án, các bước.
- Nháp cùng chữ đề đã có sổ thì thêm phiên bản mới, không tạo sổ thứ hai.
- Không gọi `build(...)`: không chạy bốn bước cũ, nháp không mang trạng thái `building`.

Trường chưa có chỗ chứa:

| Trường | Xử lý ở chặng 2 |
|---|---|
| `y[].nhan`, `nhan_bai` | Dùng để kiểm rồi bỏ. Lúc chốt, nhãn vẫn lấy từ lựa chọn trên màn (`LEGO/LegoSaveService.java:272`) |
| `kiem_may` | Dùng để tính lại rồi bỏ. Không lưu vì chứa đáp số |
| `chua_chac` | Đưa vào dòng lý do cho thầy cô (tối đa 3 mục), lưu cùng trạng thái trong phiên |
| `loai_cau` | Lưu trong phiên (`gen.loaiCau`). `lego_contribution` chưa có cột: mất khi chốt, bổ sung ở chặng 3 |
| Bước tách theo từng ý, dấu AI từng bước | Nháp chỉ có một khối lời giải, một dấu nguồn chung. Tách từng ý ở chặng 3 |

Trạng thái kiểm lưu trong mục phiên theo băm chữ đề, không cần migration:

```json
"<băm chữ đề>": {"docId": "…", "version": 1, "answer": "B", "source": "ai",
  "gen": {"lenh": "soan_cau.v1.03+cham_cau.v1.01", "loaiCau": "TN",
          "trangThai": "ok", "dong": ["…"]}}
```

- Hàm `draft(...)` đọc `gen` trước: `trangThai` thành `machine`, `dong` nối bằng dấu cách thành `machineNote`. Không có `gen` thì chạy như cũ.
- Thầy cô sửa chữ đề thì băm đổi, `gen` không còn áp dụng. Hoàn tác về đúng chữ cũ thì trạng thái quay lại.
- Không ghi `verified` vào `solution_version`: trigger CSDL đòi kết quả kiểm từng bước.
- Các luồng sửa đề, nhận đề xuất, "Tạo lời giải với AI" vẫn chạy bốn bước cũ (`LEGO/LegoSessionService.java:1007`). Thay chúng là việc của chặng 3.

## 5. Bốn cổng phía máy chủ

Bốn lớp thuần mới đặt ngay trong `LEGO/`, tên bắt đầu bằng `Cau` (vì `LegoBrief` và lớp kiểm thử `LegoKho` chỉ dùng được trong gói này): không gọi AI, không đọc CSDL. Riêng `CauTrung` nhận sẵn chỉ mục kho.

### 5.1 Cổng 1, khuôn: `CauKhuon`
- Lần 1: API ép bằng `output_config.format` (mục 6).
- Lần 2, ở máy chủ: viết lại `schema_errors` và luật R01 đến R08 của `check_cau.py:33` và `check_cau.py:64`. Đọc đúng tệp khuôn, không chép khuôn thành mã.
- Thêm hai luật riêng của app, không thuộc bộ đo:
  - R09: chữ đề sau khi ghép không quá 4.000 ký tự (`DRAFT/DraftService.java:42`). Dài nhất đã thấy: 759.
  - R10: `Parts.split` (`DRAFT/Parts.java`) tách chữ đề ra đúng số ý của câu, để màn không cắt nhầm.
- Kiểm thêm ba trường phải theo phiếu: `loai_cau`, `lop`, số ý.
- Phương án đúng không nằm ở `vi_tri_dung`: chỉ ghi nhật ký, không trượt. Câu vẫn dùng được.
- Danh sách mã hợp lệ cho R05: danh mục của gói kho, gồm cả nhóm `V`, `G`.
- Dùng lại: `LegoBrief.mismatch` để từ chối đề trái hình / đáy (`LEGO/LegoBrief.java`).

### 5.2 Cổng 2, máy tính lại: `CauMay`
- Viết lại `calc.py` (11 kiểu, số điểm tối thiểu và tối đa, ngưỡng suy biến) bằng `double`, và `gate3` cùng `so_tu_chu` của `score.py:186`, `:197`.
- Sai số cho phép, đúng như `score.py:214` và `:229`: `|máy − AI khai| ≤ max(0,005 × |AI khai|, 0,01)`.
- `goc_mp_mp`: nhận cả góc bù (180 trừ số AI khai).
- Số AI khai còn phải khớp đáp án của ý. Với TN, đáp án là phương án ở chữ đã chọn. Theo `a` thì thay `a = 1`.
- Ba kết quả: đạt, trượt, **không áp dụng** (`hoi` rỗng). Không áp dụng không phải là trượt. Tỉ lệ đã thấy: 27 / 60 câu.
- Câu DS: máy chỉ so toạ độ với số AI khai, không so được với chữ mệnh đề (ghi chú "không so được đáp án").
- Mã sẵn có không dùng lại được: `DRAFT/SpaceFigure.java` gắn với hình của bốn bước cũ; `AnswerCompare.value` chỉ đọc số viết thường ("4√3"), không đọc LaTeX như `\dfrac{a\sqrt3}{2}`.

### 5.3 Cổng 3, giải độc lập: `CauSoDapAn`
- Gọi `cham_cau`, kiểm theo `cham.v1.schema.json` bằng cùng bộ kiểm khuôn.
- So bằng luật của `gate4` và `khop` (`score.py:235`, `:97`): cùng bộ ý; mọi ý khớp; TN thì `phuong_an_dung` phải đúng một chữ và trùng đáp án; `co.ma` phải là `khong`; ý `chung-minh` của TL được bỏ qua.
- Hàm so sẵn có của kho là `compare`, `norm_tln`, `cmp_tln` trong `artifacts/GEO/materials/input/solutions/check_solutions.py:144`, `:190`, `:223`. App đang gọi nó qua `LegoAnswerMatch` bằng tiến trình `python3`, **chỉ lúc nạp kho** (`LEGO/LegoAnswerMatch.java:94`).
- Quyết định: viết lại bằng Java, không gọi `python3` khi phục vụ. Lý do: máy chủ thật không chắc có `python3` và thư mục `artifacts/`; mỗi lượt bấm mở một tiến trình là thừa.
- Phạm vi viết lại: `nfc`, `norm_tn`, `_ds_one`, `_group`, `_py`, `_ev`, `evaluate`, `norm_tln`, `close`, `cmp_tln`, `compare`. Bộ đọc biểu thức viết tay, chỉ nhận số, biến, `+ − * / ^`, `sqrt`, `pi`. Không dùng trình thực thi biểu thức có sẵn.
- Chống lệch hai bản: ca kiểm so với bảng vàng sinh từ chính hàm Python (mục 7).
- Nhãn câu hỏi người chấm gắn khác phiếu: chỉ thêm dòng lý do, không đổi trạng thái đáp số, không soạn lại.

### 5.4 Cổng 4, dò trùng: `CauTrung`
- Luật của `gate5` (`score.py:175`): trượt khi trùng khoá chữ, hoặc độ giống theo cụm 5 từ từ 0,8 với bất kỳ bài kho nào. Mỗi công thức `$…$` là một từ. So phần dẫn cộng chữ các ý, không tính phương án.
- Dùng lại: ý tưởng khoá chữ của `LegoGrades.textKey` (`LEGO/LegoGrades.java:252`). Không dùng `Dedup.similarity` cho cổng này: thước khác (khoảng cách sửa, ngưỡng 0,90).
- Viết mới:
  - Truy vấn đọc `code, stem, parts` của mọi `lego_item` ở `LegoCatalogRepository`, có chú thích `sqllint:allow=unbounded` như `gradedTexts`.
  - Bảng cụm từ băm 64 bit giữ trong bộ nhớ, nạp lười ở lần tạo đầu, thay khi `Snapshot.hash()` đổi. Khoảng 3.650 bài, ước dưới 10 MB.
- Lúc chốt đề, phép dò trùng đang có (`LEGO/LegoSaveService.java:438`) vẫn chạy, gồm cả đề thầy cô tự lưu.

### 5.5 Gộp trạng thái và chữ hiện cho thầy cô

"Đã kiểm bằng máy" khi đủ cả bốn: cổng 1 đạt; cổng 2 đạt hoặc không áp dụng; cổng 3 đạt; cổng 4 đạt. Loại câu TL luôn là "cần xem lại" cho tới khi có số đo (mục 10).

| Kết quả | Trạng thái | Chữ |
|---|---|---|
| Mọi cổng đạt, cổng 2 đạt | `ok` | "Đã kiểm bằng máy: máy tính lại đúng, lượt giải độc lập ra cùng đáp án." |
| Mọi cổng đạt, cổng 2 không áp dụng | `ok` | "Đã kiểm bằng máy: lượt giải độc lập ra cùng đáp án. Câu này không có phép tính để máy tính lại." |
| Cổng 2 trượt | `review` | "Cần xem lại: máy tính lại không khớp đáp án." |
| Cổng 3 lệch | `review` | "Cần xem lại: lượt giải độc lập ra đáp án khác ở ý b." |
| Cổng 3 có cờ | `review` | "Cần xem lại: lượt giải độc lập báo đề có thể thiếu dữ kiện." (chữ theo từng mã cờ) |
| Không chấm được | `review` | "Cần xem lại: chưa giải độc lập được." |
| Cổng 4 trượt | `review` | "Cần xem lại: đề gần giống bài l11d5-50 trong kho." |
| Loại TL | `review` | "Cần xem lại: máy chưa kiểm phần lập luận." |

- Nhiều lý do thì nối các câu. Chi tiết số máy tính chỉ ghi nhật ký, không hiện.
- Nhật ký không ghi chữ đề và đáp án.

## 6. Tham số gọi API và xử lý lỗi

### 6.1 Tham số, đúng như `run_api.py:47`

| Tham số | Giá trị cho `soan_cau`, `cham_cau` | App hôm nay | Phải làm |
|---|---|---|---|
| `model` | `claude-sonnet-5-6`, ghim theo lệnh | Một model chung (`GEO_AI_MODEL`) | Ghim trong `CauLenh`; cấu hình chung không đổi được hai việc này |
| `max_tokens` | 16000 | 16000 | Ghim |
| `output_config.effort` | `medium` | `medium`, đổi được bằng biến môi trường (`AI/AnthropicAiProvider.java:160`) | Ghim |
| `output_config.format` | `{"type": "json_schema", "schema": …}` | **Thiếu** | Thêm cho hai việc |
| Lưu đệm phần cố định | `cache_control: ephemeral` | Có (`AI/AnthropicAiProvider.java:137`) | Giữ |
| `temperature`, `thinking` | Không gửi | Không gửi | Giữ; có ca kiểm |
| `fallbacks` và tiêu đề beta | **Không gửi** | Đang bật `default` (`AI/AnthropicAiProvider.java:162`, `:176`) | Tắt cho hai việc: model dự phòng trả lời thì không còn là bản đã đo |
| Stream | Bộ đo dùng stream | Không stream | Không thêm (6.2) |
| Hạn chờ một lần gọi | | 45 giây (`GEO_AI_ATTEMPT_TIMEOUT`) | 90 giây cho hai việc: đã thấy lượt soạn 43,8 giây |

- Việc khác giữ nguyên thân yêu cầu, từng byte. Có ca kiểm.
- `CauLenh` cấp cho `requestBody` một bản ghi: chữ lệnh, khuôn, model, effort, trần token, hạn chờ, có dùng fallbacks không. Việc không có bản ghi thì đi đường cũ.

### 6.2 Vì sao không thêm stream
- Stream chỉ đổi cách truyền, không đổi tham số sinh chữ.
- Lượt dài nhất đã đo là 43,8 giây, 6.894 token ra. Hạn 90 giây đủ chỗ.
- Thêm stream là phải viết bộ đọc sự kiện và máy chủ giả mới. Để sau, khi có lượt quá 90 giây thật.

### 6.3 Lỗi
| API trả | App hôm nay | Luồng mới |
|---|---|---|
| `refusal`, `max_tokens`, lý do dừng khác `end_turn` (gồm `schema_enforcement_failed`) | Ném lỗi (`AI/AnthropicAiProvider.java:276`) | Vẫn ném; bên gọi được gọi lại một lần |
| 429, 5xx, lỗi mạng | Thử lại 2 lần trong lớp gọi | Giữ. Tính là một lượt gọi |
| 400, 401, 403, 404 | Ném lỗi | Không gọi lại: sai cấu hình |
| Quá giờ | 504 | Không gọi lại; có câu đúng khuôn thì vẫn dùng |

- Lượt soạn gọi lại dùng chung quyền soạn lại duy nhất. Lượt chấm có một lần gọi lại riêng cho mỗi câu, vẫn trong trần 2 lượt chấm.
- Để phân biệt "gọi lại được" với "sai cấu hình": thêm lớp lỗi con mang cờ này ở cổng AI, đừng so chuỗi thông điệp.
- Khác bộ đo ở một điểm: `run_api.py` không gọi lại khi bị từ chối; app gọi lại một lần theo PLAN B9.4.
- Lời báo cuối: "Chưa tạo được bài, thử lại". Riêng bị từ chối hai lần: "AI không xử lý được yêu cầu này. Thầy cô đổi điều kiện rồi tạo lại."

### 6.4 Ghi token, tiền, giây
- Ghi vào `ai_call_log`, mỗi lượt một dòng, qua `InstrumentedAiGateway.record`. Cột `prompt_version` nhận `soan_cau.v1.03` hoặc `cham_cau.v1.01`.
- `purpose`: cả hai việc dùng giá trị `lego_create` đã có, phân biệt bằng `prompt_version`. Không cần migration. Sửa phép chọn `purpose` trong `record`; nếu quên, hai việc rơi vào `qa`.
- Bảng giá đã có Sonnet 5.6, trùng giá của `run_api.py` (`app/server/src/main/resources/application.yml:86`).
- **Lỗi sẵn có phải sửa:** lượt hỏng (`refusal`, `max_tokens`…) đang ghi 0 đồng và mất số token, vì lớp gọi ném lỗi mà không mang `usage`. Cho lỗi mang theo `usage`; cổng ghi token và tiền thật khi có. Phần này áp cho mọi việc.
- `lenh_key` (PLAN B9.6): tính lúc khởi động từ model, effort, trần token, sha lệnh, sha khuôn; ghi nhật ký khởi động. Chưa thêm cột.

## 7. Kiểm thử

Viết trước khi làm. Mỗi cổng có ca đạt và ca trượt.

### 7.1 Dữ liệu vàng đã có trong git, không gọi AI

| Dùng cho | Tệp | Số câu |
|---|---|---|
| Tin soạn đúng từng ký tự | `runs/r3-do2-sonnet-dev/in/*.json` | 40, có `vi_tri_dung` |
| Tin chấm đúng từng ký tự | `runs/t-cham-sonnet-sonnet/in/*.json`, dựng từ `runs/t-do2-sonnet/out/` | 60 |
| Cổng 1, 2, 3 đạt | `runs/t-do2-sonnet/out/`, `runs/t-cham-sonnet-sonnet/out/`, `runs/t-do2-sonnet/score.t-cham-sonnet-sonnet.json` | 60 đạt khuôn; máy tính lại 33 đạt, 27 không áp dụng; giải độc lập 60 đạt |
| Cổng 1, 2, 3 trượt | `runs/t-do2-p0-haiku/out/`, `runs/t-cham-sonnet-p0haiku/out/`, `runs/t-do2-p0-haiku/score.t-cham-sonnet-p0haiku.json` | 10 trượt khuôn; 4 trượt máy tính lại; 2 trượt giải độc lập |
| Cổng 4 trượt | `runs/t-do2-sonnet/out/B019.json`, trùng bài `l11d5-50` | 1 |

Bảng vàng của hàm so đáp án: một kịch bản Python nhỏ đọc mọi cặp đáp án ở các tệp trên và ghi `app/server/src/test/resources/lego/so-dap-an.jsonl` (loại câu, hai chuỗi, kết quả của `compare`, dạng `norm_tln`). Thêm tay các dạng: phân số, căn, `a^3`, độ, `≈`, điểm, phương trình, chuỗi rác.

### 7.2 Ca đơn vị

| Lớp kiểm thử | Ca đạt | Ca trượt |
|---|---|---|
| `CauLenhTest` | Bốn mã băm khớp hằng số và `LENH-CHOT.md` | Đổi một byte thì từ chối khởi động |
| `CauPhieuTest` | 40 tin dựng từ phiếu trùng từng ký tự; 60 tin chấm trùng từng ký tự (`so_buoc` lấy từ `BENCH-100.jsonl`, `vi_tri_dung` lấy từ tin mẫu); chọn đủ thì phiếu theo đúng lựa chọn; thiếu thì lấy nhãn bài khuôn; 4.000 lần bốc, mỗi chữ từ 900 đến 1.100 với hạt giống cố định | Mã lạ bị bỏ; TN với `A.CM` đổi thành `A.MENH-DE`; tin không chứa chữ đề của bài khuôn; tin chấm không chứa đáp án |
| `CauKhuonTest` | 60 câu đạt | 10 câu trượt đúng mã luật trong `score…json`; mỗi luật R01–R10 một câu hỏng tự tạo |
| `CauMayTest` | 22 ca số của `calc.py`; 33 câu đạt; 27 câu không áp dụng | 8 ca suy biến của `calc.py`; 4 câu trượt; sát ngưỡng 0,5 % và 0,01 ở cả hai phía |
| `CauSoDapAnTest` | Bảng vàng khớp 100 %; 60 câu đạt | 2 câu trượt; TN có hai phương án đúng; có cờ; thiếu ý |
| `CauTrungTest` | Câu khác hẳn; độ giống ngay dưới 0,8 | Trùng khoá chữ; đúng 0,8; chỉ khác khoảng trắng |
| `AnthropicAiProviderTest` (thêm ca) | Hai việc mới có `format`, `effort`, lưu đệm, model ghim | Hai việc mới không có `fallbacks`, `temperature`, `thinking`, `$schema`; thân yêu cầu của việc cũ không đổi; `max_tokens` thì lỗi mang `usage` |

### 7.3 Ca tích hợp, `T/it/s2e4/LegoCauIT.java`, luồng mới bật

| Ca | AI giả lập trả | Phải thấy |
|---|---|---|
| TN trơn tru | Câu đúng, chấm khớp | `machine = ok`, 4 phương án trong đề, `aiComposed = true`, 1 lượt soạn, 1 lượt chấm |
| DS, TLN | Câu đúng, chấm khớp | Đủ 4 ý với DS; đáp số dạng số với TLN |
| Hỏng khuôn một lần | Lần 1 hỏng, lần 2 đúng | `ok`, 2 lượt soạn |
| Hỏng khuôn hai lần | Hỏng cả hai | 503, không có nháp mới |
| Máy tính lệch hai lần | Toạ độ sai | `review`, đúng câu chữ |
| Chấm lệch một lần | Lần 1 lệch, lần 2 khớp | `ok`, 2 soạn, 2 chấm |
| Chấm lệch hai lần | Luôn lệch | `review`, nêu tên ý |
| Lượt chấm lỗi | Lỗi hai lần | `review`, "chưa giải độc lập được", 1 lượt soạn |
| Trùng kho | Chữ đề của một bài kho | `review`, nêu mã bài |
| Sai đáy hai lần | Đáy khác lựa chọn | 503 kèm lý do |
| TL | Câu tự luận đúng | `review` |
| Sửa rồi hoàn tác | | Sửa: không còn `ok`; hoàn tác: `ok` trở lại |
| Chốt đề | | Lưu được, `ai_composed = true`, có lời giải |
| Oxyz | | Vẫn 409 |
| Công tắc `cu` | | Chạy đúng luồng cũ |

- AI giả lập: thêm `soan_cau`, `cham_cau` vào `AI/MockLegoReplies.java`. Mặc định trả một câu mẫu hợp lệ theo `loai_cau` và `vi_tri_dung` của phiếu; `cham_cau` trả đáp án khớp với đề mẫu. Kịch bản đặt qua `/test-hooks/ai` (`scenario`): `cau:hong-khuon`, `cau:hong-khuon-1`, `cau:sai-may`, `cau:lech`, `cau:lech-1`, `cau:cham-loi`, `cau:trung`, `cau:sai-day`.
- Tin gửi lại giống tin đầu, nên kịch bản "chỉ hỏng lần 1" phải đếm lượt theo làn kiểm thử, không nhìn vào chữ tin.
- IT cũ (`LegoChatIT`, `LegoSaveIT`, `LegoGradeIT`, `LegoFigureIT`) kiểm luồng cũ: `application-test.yml` đặt `create-flow: cu`; `LegoCauIT` bật luồng mới bằng thuộc tính riêng của lớp. `scripts/e2e.sh` đặt `GEO_LEGO_CREATE_FLOW=cu` cho tới khi Tester viết ca mới.

Lệnh kiểm:
- Trong lúc làm: `cd app/server && ./mvnw -B -ntp test -Dtest='Cau*Test,AnthropicAiProviderTest'`
- Trước khi giao: `cd app && make verify` phải in `VERIFY OK`.

### 7.4 Thử khói bằng AI thật, tối đa 8 phiếu, không quá 0,45 USD

Cần (Delivery Lead) Jarvis Main cho phép trước khi chạy.

- Ước tính: soạn 0,030 và chấm 0,014, tức khoảng 0,045 USD mỗi phiếu. Hai lần ghi đệm đầu thêm khoảng 0,06. Tám phiếu trơn tru khoảng 0,42 USD.
- Luật dừng: chạy từng phiếu một; **không mở phiếu mới khi số đã tiêu cộng 0,15 vượt 0,45 USD**. Mức 0,15 đủ cho một phiếu phải soạn lại ở giá trung bình (khoảng 0,09).
- Hệ quả: thường chạy được 6 đến 7 phiếu, không chắc đủ 8. Vẫn có thể vượt trần nếu một phiếu vừa phải soạn lại vừa rơi vào giá cao nhất đã đo (soạn 0,1053, chấm 0,0428 mỗi lượt, tức tới 0,30).
- Kịch bản `app/scripts/smoke-cau.sh`:
  1. Từ chối chạy khi thiếu `GEO_AI_API_KEY` (chỉ kiểm có hay không, không in), khi profile là `prod`, khi tổng `API-LEDGER.jsonl` cộng 0,45 vượt 8 USD.
  2. Bật máy chủ profile `dev`, `GEO_AI_PROVIDER=anthropic`, `GEO_LEGO_CREATE_FLOW=cau-v1`, cổng theo `app/.env.ports`.
  3. Với từng phiếu: mở phiên, đặt điều kiện, gọi `create`. Tám phiếu: 4 TN, 2 DS, 2 TLN; hình khác nhau.
  4. Sau mỗi phiếu: cộng `cost_micro_usd` của `ai_call_log` từ giờ bắt đầu, `purpose = 'lego_create'`; kiểm trần.
  5. Ghi mỗi lượt gọi một dòng vào `A/runs/API-LEDGER.jsonl`: `{"run_id": "app-smoke-<giờ>", "model": "…", "usd": …, "gio": "YYYY-MM-DD HH:MM:SS"}`. Ghi cả khi giữa chừng hỏng.
- Đạt khi: mọi phiếu trả về nháp hoặc báo lỗi rõ; mọi lượt có token thật; từ lượt thứ hai có đọc đệm; chữ phương án đúng trùng phiếu. Token đọc đệm không có cột riêng trong `ai_call_log`: ghi thêm một dòng nhật ký số token đệm ở lớp gọi.

## 8. Chia việc

Làm lần lượt, cùng một worktree. Thời gian là ước tính cho agent, gồm cả lượt chạy kiểm.

| Thẻ | Mục tiêu | Tệp sẽ đụng | Xong khi | Ước lượng |
|---|---|---|---|---|
| BE-1. Cổng AI | Hai việc `soan_cau`, `cham_cau` gọi đúng tham số đã đo; lượt hỏng ghi tiền thật | `app/server/pom.xml`; `AI/CauLenh.java` (mới); `AI/AnthropicAiProvider.java`; `AI/AnthropicPrompts.java`; `AI/InstrumentedAiGateway.java`; `CauLenhTest`, `AnthropicAiProviderTest` | `./mvnw -B -ntp test -Dtest='CauLenhTest,AnthropicAiProviderTest,AiGatewayTest'` xanh | 35 phút |
| BE-2. Phiếu và bốn cổng | Lớp thuần, khớp dữ liệu vàng | `LEGO/` (mới: `CauPhieu`, `CauKhuon`, `CauMay`, `CauSoDapAn`, `CauTrung`); `LEGO/LegoIndex.java`; `LEGO/LegoBrief.java`; `LegoCatalogRepository.java`; bảng vàng và kịch bản sinh | `./mvnw -B -ntp test -Dtest='Cau*Test'` xanh | 60 phút |
| BE-3. Nối luồng | `create` chạy luồng mới theo công tắc; trạng thái và chữ hiện đúng | `LEGO/LegoSessionService.java` (tách `LegoCauService.java` mới); `AI/MockLegoReplies.java`; `application.yml`, `application-test.yml`; `scripts/e2e.sh`; `LegoCauIT`; `app/docs/CONFIG.md` | `cd app && make verify` in `VERIFY OK` | 60 phút |
| BE-4. Thử khói AI thật | Chạy thật qua app, có sổ tiền | `app/scripts/smoke-cau.sh` (mới), `app/Makefile`, `A/runs/API-LEDGER.jsonl` | Kịch bản thoát 0, in số phiếu, trạng thái, tổng tiền trong trần; sổ thêm đúng số dòng bằng số lượt gọi | 25 phút |

Tổng Dev BE: khoảng 3 giờ.

- Lưu ý BE-1: module `content` không được đọc lớp trong `aigateway/internal`. Tên bản lệnh ghi vào `gen` lấy qua một hàm mặc định mới của `AiGateway` (`promptVersion(task)`).
- Lưu ý BE-2: `CauKhuon` tự đọc hai tệp khuôn từ `/lego/aigen/` trên classpath.
- Lưu ý BE-3: giữ nguyên `create` cũ thành nhánh `cu`, không sửa thân. `LegoSessionService` đã 1.723 dòng, đừng thêm điều phối vào đó.
- Ánh xạ điều kiện PLAN F3: bốn cổng ở BE-2 và BE-3; `make verify` ở BE-3; thử khói ở BE-4.

Dev FE: **cần, một việc nhỏ, khoảng 25 phút, không chặn Dev BE.**
- Lý do: nhãn khi đạt đang là "Đáp số: đã kiểm chứng", và web giấu `machineNote` khi `machine = ok`.
- Việc: đổi chữ nhãn thành "Đã kiểm bằng máy" cho nháp từ luồng mới; hiện `machineNote` cả khi `ok`; đổi chữ chờ thành "AI đang soạn và kiểm đề, khoảng nửa phút…".
- Máy chủ báo luồng mới bằng trường `gen` (đúng / sai) thêm vào `LegoViews.Draft`; thuộc BE-3. Khai trường này trong `app/server/src/test/java/vn/geo/server/quality/allowed_fields.tsv`, như dòng `aiComposed`.
- Tệp: `WEB/ItemPanel.tsx`, `WEB/logic.ts`, `WEB/types.ts`, `WEB/LegoPage.tsx`, `WEB/logic.test.ts`. Xong khi: `cd app && make web-build` xanh.
- Chưa có việc này thì app vẫn chạy đúng, chỉ khác chữ nhãn và thiếu dòng giải thích khi đạt.

## 9. Có buộc đổi chữ lệnh hoặc khuôn không

**Không đổi.** Giữ nguyên `soan_cau.v1.03`, `cham_cau.v1.01` và `cau.v1`.

| Bản | Kết luận | Bằng chứng |
|---|---|---|
| `soan_cau.v1.03` | Không đổi | Mọi trường lệnh đọc đều có nguồn hoặc mặc định trong app (mục 3.2) |
| `cham_cau.v1.01` | Không đổi | Tin chấm chỉ cần chữ đề, đều có trong câu vừa soạn (mục 3.4) |
| `cau.v1` | Không đổi | Trường hiện trên màn đều có chỗ chứa; trường còn lại chỉ dùng lúc kiểm (mục 4). API đã nhận khuôn này ở 100 lượt soạn bằng Sonnet, không lượt nào phải gọi lại |

- Chữ thầy cô gõ tự do không vào được phiếu. Đây là giới hạn tính năng, không phải lý do buộc đổi lệnh. Nếu chủ sản phẩm muốn có thì mở bản lệnh mới và đo lại.
- Khớp PLAN B9.12 (v1.08): T3 đo đúng hai bản này. T3 không đạt ngưỡng thì chưa bật luồng mới (công tắc giữ `cu`).

## 10. Rủi ro, đường lui, điều chưa chắc

### 10.1 Đường lui
- Công tắc `geo.lego.create-flow` (`GEO_LEGO_CREATE_FLOW`): `cau-v1` là mới, `cu` là cũ. Giá trị khác: từ chối khởi động. Đổi rồi khởi động lại là xong.
- Công tắc được thêm ở BE-3 với mặc định `cu`; đổi sang `cau-v1` ở commit cuối của BE-3, sau khi `make verify` xanh. Môi trường thật chỉ bật khi T3 đạt.
- Không có migration nên không phải lùi CSDL. Nháp tạo bằng luồng mới vẫn mở được khi quay về cũ. Mã cũ sẽ bỏ qua `gen`, nên nhãn của các nháp đó thành "Máy chưa kiểm" nếu lùi cả bản build.

### 10.2 Rủi ro

| Rủi ro | Mức | Giảm bằng |
|---|---|---|
| Loại câu mặc định đổi từ tự luận sang trắc nghiệm: thầy cô thấy khác hẳn | Cao | Chủ sản phẩm xác nhận trước khi bật; gõ "tự luận" vẫn ra tự luận |
| Tự luận chưa từng được đo: 100 phiếu gồm 57 TN, 27 TLN, 16 DS, 0 TL | Cao | TL luôn "cần xem lại"; muốn bỏ thì phải đo |
| Mất số liệu cụ thể thầy cô gõ | Cao | Báo rõ bằng tin trợ lý (mục 3.5); cân nhắc bản lệnh sau |
| Người soạn và người giải cùng một model, có thể sai cùng kiểu; 27 / 60 câu không có phép tính máy đỡ | Vừa | Giữ dấu AI và bộ đếm thầy cô kiểm; chữ nhãn nói rõ đã kiểm bằng gì |
| Bản Java của hàm so đáp án lệch bản Python | Vừa | Bảng vàng, 120 câu đã chấm |
| Chờ lâu khi phải soạn lại: tới 150 giây | Vừa | Trần giờ; đo lại ở thử khói |
| Ai đó sửa tệp lệnh trong `artifacts/` là app không khởi động | Thấp | Đúng ý muốn: báo lỗi sớm. `build_lenh.py` cũng khoá bản đã chạy |

### 10.3 Điều chưa chắc

| Điều | Mức chắc | Cách biết |
|---|---|---|
| Không stream thì API nhận cùng thân yêu cầu có `format` và cho cùng chất lượng | Cao, chưa thử trên app | Thử khói |
| Phiếu lập từ lựa chọn của thầy cô cho tỉ lệ đạt như 100 phiếu mốc. Phiếu dùng cột mặc định là kiểu chưa đo | Vừa | Đo riêng nếu cần; thử khói chỉ có vài phiếu |
| Mã nhãn cấp cha (ví dụ `H.CHOP`) trong phiếu cho kết quả tốt | Thấp | Chưa đo. Bài khuôn đỡ được `D`, `Q`, không đỡ `H` cấp cha |
| `Parts.split` không cắt nhầm phần dẫn có chữ "a) " | Vừa | R10 bắt, đổi lấy một lần soạn lại |
| Bảng cụm từ dưới 10 MB | Vừa | Đo lúc làm BE-2 |
| Bảng số bước của TL và DS ngắn | Thấp | Giả định, chưa có mốc |
| Proxy trước máy chủ thật có cắt yêu cầu dài 150 giây không | Không biết | Hỏi lúc triển khai; ngoài chặng này |

### 10.4 Cần người giao quyết
1. Loại câu mặc định khi thầy cô không nói: đề xuất TN. Phương án khác: giữ TL bằng luồng cũ.
2. Trần tiền thử khói: với 0,45 USD thường được 6 đến 7 phiếu. Muốn chắc đủ 8 thì cần nới trần, ví dụ 0,60 USD.

## Lịch sử

| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 29/12/2026 15:01 | Bản đầu, đủ 10 mục | (Tech Lead) Ben |
