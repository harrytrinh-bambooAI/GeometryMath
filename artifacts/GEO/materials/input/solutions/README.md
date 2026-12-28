# Lời giải từng bước cho kho đề (SOL-ALL)
Phiên bản: v1.08 · 2026-12-28 · (BA) Kane, trước đó Jarvis (định dạng TẠM, DECISIONS 28/12 09:49; BA/QC đề xuất chỉnh thì tăng phiên bản)

## Mục tiêu (Harry 28/12 09:43)
Mọi bài trong `items/*.jsonl` có: các bước giải + kết quả + nhãn nguồn của TỪNG bước và của kết quả
(`source` = chép từ tài liệu gốc · `ai` = AI soạn). Người dùng nhìn là biết phần nào từ đề, phần nào do AI,
và báo sai được từng phần (bước nào sai, bước thừa / dài, kết quả sai).

## Không sửa `items/*.jsonl`
Lời giải có cấu trúc nằm ở thư mục này, nối với bài bằng `id`. Trường `answer` trong items vẫn là đáp án nguồn.

| Thư mục / tệp | Nội dung | Ai ghi |
|---|---|---|
| `worklist/{src,ai,scan,thin}.jsonl` | danh sách bài chưa có lời giải, theo nhóm nguồn (`build_worklist.py`) | script |
| `source/<lô>.jsonl` | lời giải CHÉP NGUYÊN VĂN từ tệp gốc | BA |
| `source/NOSOL.jsonl` | bài đã mở tệp gốc và xác nhận KHÔNG có lời giải: `{"id","file","pages_checked","why"}` | BA |
| `ai/<lô>.jsonl` | lời giải AI soạn | BA (model ghi ở `by`) |
| `COMPARE.jsonl`, `REPORT.md` | so kết quả với đáp án nguồn (máy tính). CHỨA ĐÁP ÁN NGUỒN: agent đang giải bằng AI không được mở, chỉ dùng `check_solutions.py --verdict-only <tệp>` | `check_solutions.py` |

## Một dòng = một bài
```json
{"id": "thithu-2025-hanoi-tn4",
 "origin": "ai",
 "by": "claude-fable-5-2",
 "date": "2026-12-28",
 "parts": [
   {"part": "",
    "steps": [
      {"sid": "s1", "origin": "ai", "text": "Mặt phẳng qua $M(x_0;y_0;z_0)$, VTPT $\\vec n=(a;b;c)$ có phương trình $a(x-x_0)+b(y-y_0)+c(z-z_0)=0$."},
      {"sid": "s2", "origin": "ai", "text": "Thay số: $2(x-1)+0(y+2)+1(z-3)=0 \\Leftrightarrow 2x+z-5=0$."}
    ],
    "result": {"origin": "ai", "value": "A", "text": "$2x+z-5=0$"}}
 ],
 "final": "A",
 "check": {"method": "numeric", "note": "thay M vào phương án A ra 0; B, C, D khác 0"},
 "confidence": 0.98,
 "flag": null}
```

| Trường | Luật |
|---|---|
| `origin` (bài) | `source` hoặc `ai`. Một tệp trong `source/` chỉ chứa `source`; trong `ai/` chỉ chứa `ai` |
| `by` | `ai`: mã model. `source`: `{"file": "<đường dẫn như trong items>", "page": <trang có lời giải>}` |
| `parts[].part` | `""` cho bài một ý; `"a"`, `"b"`… trùng `parts[].id` của items cho bài nhiều ý và bài đúng/sai (mỗi ý một phần tử) |
| `steps[].sid` | `s1`, `s2`… trong từng ý; KHÔNG đổi sau khi giao. Địa chỉ báo sai: `<id>#<part>/<sid>` hoặc `<id>#<part>/result` |
| `steps[].origin` | nguồn của CHÍNH bước đó. Lời giải nguồn bỏ tắt bước mà AI bổ sung → bước đó `ai`, các bước chép vẫn `source` |
| `steps[].text` | một ý lập luận / một phép biến đổi mỗi bước; công thức `$…$` như items; `source`: giữ nguyên văn, chỉ tách bước, không diễn đạt lại |
| `result.value` | TN: một chữ `A`–`D` · đúng/sai: `Đ` hoặc `S` cho từng ý · trả lời ngắn: số, dấu phẩy thập phân, đã làm tròn đúng yêu cầu đề · tự luận: biểu thức / `chứng minh` |
| `result.text` | nội dung đáp số viết đầy đủ (TN: nội dung phương án) |
| `final` | TN `B` · đúng/sai `ĐSĐS` (theo thứ tự a, b, c, d) · trả lời ngắn `1,8` · tự luận: như `answer` của items |
| `check` | cách AI tự kiểm: `sympy` / `numeric` (tính lại bằng máy) / `logic` (suy luận, không tính được) / `none`; `source` thì `{"method": "copy"}` |
| `confidence` | 0–1; dưới 0,7 phải có `flag` |
| `note` | ghi chú tự do đặt ở trường `note` (mức bài) hoặc `check.note` |
| `flag` | `null` hoặc một trong: `nguon-giai-mot-phan`, `de-mau-thuan` (đề tự mâu thuẫn; tính theo số đề cho và nêu ở `note`), `phu-thuoc-lam-tron` (đúng/sai tuỳ có coi là xấp xỉ hay không), `de-thieu-du-kien`, `can-hinh` (đề cần hình mà không có), `nghi-dap-an-nguon-sai`, `nhieu-dap-an`, `khong-giai-duoc` (kèm `note`) |

## Trường hợp riêng (v1.01, theo soát của QC Tiara K-GEOSOL3)
- Trả lời ngắn mà đáp số là biểu thức / điểm / phương trình (không phải một số): `final` ghi đúng biểu thức đó.
- `final` và `result.value` được để `null` khi `flag` là `khong-giai-duoc`, `de-thieu-du-kien` hoặc `can-hinh`.
- (v1.04) Bài trắc nghiệm mà KHÔNG phương án nào đúng với số liệu đề cho (cờ `de-mau-thuan`), hoặc có hai phương án cùng đúng / cùng sai không phân định được (cờ `nhieu-dap-an`): `final` và `result.value` để `null`, `note` ghi kết quả tính được và phương án gần nhất (nếu có). KHÔNG ghi phương án "gần nhất" vào `final`: người dùng sẽ hiểu đó là đáp án, và máy so sẽ báo khớp giả. Bài `de-mau-thuan` / `nhieu-dap-an` mà có một cách hiểu ra đúng một phương án thì vẫn ghi `final`, cách hiểu viết thành một bước.
- (v1.05) Bài trả lời ngắn mà đề hỏi từ hai đáp số trở lên (ví dụ "tính góc giữa d với mỗi đường thẳng"): `final` và `result.value` để `null`, cờ `nhieu-dap-an`, các giá trị theo đúng thứ tự đề hỏi ghi ở `result.text` và `note`.
- `final` phải trùng `result.value` (TN, trả lời ngắn) hoặc là chuỗi ghép `result.value` của các ý (đúng/sai).
- Bài nhiều ý phải có ĐỦ mọi ý của items. Nguồn chỉ giải một phần: ý nguồn không giải ghi `steps: []`, `result.value: null`, bài gắn `flag: "nguon-giai-mot-phan"`; đợt AI sau sẽ bổ sung các ý đó bằng bước `origin: "ai"` (một bài khi đó có cả bước `source` và bước `ai`). Bài còn ý rỗng thì `final: null` (v1.03).

- `first_final` (v1.02): AI đổi đáp án sau khi máy báo LỆCH thì PHẢI giữ đáp án lần giải đầu ở trường `first_final` và nêu lý do đổi ở `note`. Tỉ lệ khớp chính thức tính theo lần giải đầu; bài có `first_final` luôn vào danh sách cần người soát, dù sau khi đổi đã khớp.

## Luật nội dung
1. AI KHÔNG được nhìn đáp án nguồn rồi viết ngược cho khớp. Giải độc lập trước, ghi `final`; sau đó mới so.
   Lệch: giải lại MỘT lần bằng cách khác; vẫn lệch thì giữ kết quả của mình + `flag: nghi-dap-an-nguon-sai` + `note` nêu vì sao.
2. Lời giải viết cho học sinh THPT: tiếng Việt, đủ bước, mỗi bước nêu căn cứ (định lí, giả thiết dùng), không nhảy cóc; 3–8 bước cho bài thường.
3. Bài hình không gian: nêu rõ dựng gì, vì sao vuông góc / song song trước khi tính.
4. Không tải mạng. Không sửa items. Đề lỗi / thiếu dữ kiện: không đoán, ghi `flag`.

## Lời giải cũ tách bước (v1.08)
- `source/cu-<lô>.jsonl`: chuỗi cũ hiệu lực (`items.solution`, chồng `solfix/` như app) được `split_legacy.py` CẮT thành bước, không sửa một ký tự. `check.method: "copy"`, `note` ghi cách tạo.
- Bất biến (`split_legacy.py --check`): các bước (+ `result.text` khi `text_src` là `cut-head` / `cut-tail`), ghép theo thứ tự ý (hoặc theo `thu_tu_nguon` nếu nguồn trình bày ý khác thứ tự), bằng chuỗi cũ sau khi bỏ khoảng trắng và đúng các mẫu khai trong script (`REMOVE`: tiền tố "[Lời giải của nguồn…]", "[hình vẽ trong nguồn]", ghi chú vẽ hình, tiêu đề "Lời giải", dòng tóm tắt đúng/sai; `GAP_ONLY`: nhãn ý, kết luận trơ của ý không có lập luận).
- `result.text_src`: `cut-head` / `cut-tail` = câu kết luận của nguồn ("Chọn C.") tách khỏi bước · `step` = chép lại một bước · `answer` = sinh từ đáp án kho / chữ phương án theo quy ước (không tính vào phép ghép).
- 65 bài chép từ trang PDF gốc (`worklist/legacy-chep.jsonl`) không so với chuỗi cũ (chuỗi cũ là bản rút gọn / chữ thô / vỡ công thức).
- (v1.07) Ý mà nguồn chỉ chép lại mệnh đề / câu hỏi kèm Đ/S (`worklist/legacy-restate.jsonl`): ý thiếu (`steps: []`, `value: null`, cờ `nguon-giai-mot-phan`); câu của nguồn giữ ở `parts[].chep_de`, không hiển thị như bước giải. Phần dẫn chung của nguồn nằm ở ý đầu (ghi ở `note`).
- (v1.07) Chèn bước AI vào dòng cu-: đặt `origin: "ai"` cho bước (và `result` nếu AI viết), đánh lại `sid` liên tục. `split_legacy.py --check` chỉ ghép bước / kết quả nhãn `source`, nên KHÔNG được sửa chữ bước nguồn.
- (v1.07) `split_legacy.py` mặc định chạy thử, chỉ ghi khi có `--write`; dòng đã có bước / kết quả nhãn `ai` không bị ghi đè (được giữ nguyên và in danh sách). Bài cũ AI giải TOÀN BÀI ghi ở `ai/cu-<lô>.jsonl` (tên bắt đầu `cu-`).
- Ranh giới đặt tay: `worklist/legacy-cuts.jsonl`. `worklist/legacy-ai.jsonl`: bài (`scope: toan-bai`) hoặc ý (`thieu-y`) chờ AI soạn, kèm `reason`. `worklist/legacy-todo.jsonl`: chuỗi cũ vỡ công thức do pdftotext, nên chép lại từ PDF trước khi giao AI.

- (v1.08) `result.text` là KẾT LUẬN của ý, không phải bước giữa: câu kết luận của nguồn ở bước cuối ("Vậy …", "Suy ra …", "Chọn …") → `text_src` `step` / `cut-*`; "Vậy …" đứng ngay trước một lời ghi thêm ("Làm tương tự…", "Trường hợp…") vẫn được lấy; còn lại sinh từ đáp án kho (`answer`). Kho không có đáp án thì lấy bước cuối.
- (v1.08) Gộp bước (vẫn là chuỗi con nguyên văn): bước dưới 15 ký tự gộp với bước liền kề (trừ câu kết luận); bước dừng ở từ dẫn ("ta có", "nên", "là"…) gộp với bước sau. Không gộp qua phần đã bỏ, không làm đổi `sid` của bước `ai`.
- (v1.08) Mẫu rác không nằm trong bước: chép đề, "Câu N. Đáp án X", "Chọn X" giữa bài, "ĐA: …", dòng chép lại mệnh đề kèm Đ/S, câu hỏi chép lại. Khai ở `worklist/legacy-rac.jsonl`, chữ giữ ở `parts[].chep_de` (hai lệnh kiểm bóc `chep_de` trước khi ghép).
- (v1.08) `worklist/legacy-note.jsonl`: ghi chú soát / cờ `nghi-dap-an-nguon-sai` (không đổi chữ nguồn, không đổi value). `worklist/legacy-rut.jsonl`: bài rút (lạc đề, lập luận sai), bản rút giữ ở `retired/cu-lac-de.jsonl`, chờ AI soạn toàn bài. `worklist/legacy-soluoc.jsonl`: bài / ý sơ lược chờ AI chèn bước. Sổ áp bản soát QC: `fix/APPLIED-cu1.jsonl`.
- (v1.08) Dòng trộn (chép + AI) giữ `check.method: "copy"`; phần soát của AI ghi ở `check.ai = {by, date, method, note, confidence}`.

## Kiểm bằng máy
`python3 artifacts/GEO/materials/input/solutions/check_solutions.py` → exit 0 khi: JSON hợp lệ, `id` có trong items và không trùng,
đủ trường, `sid` liên tục, số ý khớp items, `final` đúng định dạng theo `format`; ghi `COMPARE.jsonl` + `REPORT.md`
(khớp / lệch / nguồn không có đáp án, theo lô và theo dạng bài).

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-28 | Tạo: định dạng lời giải có nhãn nguồn theo từng bước, luật nội dung, lệnh kiểm | Jarvis |
| v1.01 | 2026-12-28 | Thêm mục Trường hợp riêng (đáp số là biểu thức, final null khi có cờ, final trùng result, nguồn giải một phần), trường `note`, cảnh báo COMPARE.jsonl chứa đáp án nguồn | Jarvis (theo báo cáo QC Tiara) |
| v1.02 | 2026-12-28 | Thêm cờ `de-mau-thuan`, `phu-thuoc-lam-tron`; trường `first_final` cho bài đổi đáp án sau khi biết lệch (đợt b1: 2/80 bài đổi vì cách hiểu đề) | Jarvis (theo báo cáo BA Celine K-GEOSOL2) |
| v1.03 | 2026-12-28 | Bài `nguon-giai-mot-phan` còn ý rỗng: `final: null` (khớp check_solutions v1.02) | Jarvis (theo báo cáo QC Tiara K-GEOSOL17) |
| v1.04 | 2026-12-28 | Không phương án nào đúng / không phân định được: `final: null` thay vì phương án gần nhất (khớp check_solutions v1.04) | Jarvis (theo báo cáo BA Celine K-GEOSOL41, QC Helen REVIEW-AI5H) |
| v1.05 | 2026-12-28 | Bài trả lời ngắn mà đề hỏi từ hai đáp số trở lên: `final` null + cờ `nhieu-dap-an`, các giá trị ghi ở `result.text` và `note` | Jarvis (theo QC Tiara REVIEW-FIXR2) |
| v1.06 | 2026-12-28 | Mục "Lời giải cũ tách bước": tệp `source/cu-<lô>.jsonl`, bất biến nguyên văn, `text_src`, `thu_tu_nguon`, `worklist/legacy-*.jsonl` | (BA) Kane (K-GEOSOL56) |
| v1.07 | 2026-12-28 | Kiểm nguyên văn chỉ ghép bước nhãn `source`; script không ghi đè dòng có phần `ai`, ghi phải có `--write`; ý chép đề thành ý thiếu (`chep_de`); chép thêm 56 bài từ PDF | (BA) Kane (K-GEOSOL60) |
| v1.08 | 2026-12-28 | Luật `result.text` là kết luận, gộp bước vụn / ngắt câu, mẫu rác vào `chep_de`, `legacy-rac / note / rut / soluoc.jsonl`, `retired/cu-lac-de.jsonl`, cách lưu `check.ai` (áp REVIEW-CU1, REVIEW-CHEP1; split_legacy v1.02) | (BA) Kane (K-GEOSOL67) |
