# Hai lệnh AI cho bài kho chưa có: mô tả bài, soạn bài
Phiên bản: v1.04 · 2026-12-30 · (Tech Lead) Ben, (Dev BE) Justin · thẻ K-GEOSOL264, K-GEOSOL271, K-GEOSOL277, K-GEOSOL286 · số của lần chạy đầu ở KET-QUA-B10.md

## 1. Hai lệnh làm gì
| | Lệnh 1: mô tả bài | Lệnh 2: soạn bài |
|---|---|---|
| Tệp | `prompts/mo_ta_bai.v1.01.md`, khuôn `mo_ta.v1.schema.json` | `prompts/soan_cau.v1.06.md`, khuôn `cau.v1_1.schema.json` |
| Tin vào | Lời thầy cô | Gói luật theo nhóm dạng, 0–3 bài mẫu, bản mô tả, lời thầy cô, chỗ đứng của phương án đúng |
| Tin ra | Ý thầy cô, lớp, chương trình, loại câu, hình, số liệu chép đúng, quan hệ, điều hỏi và mã gần nhất của từng ý, kiến thức, chỗ thiếu hay mâu thuẫn, câu hỏi lại, ngoài phạm vi | Kết luận, đề, đáp án, lời giải từng ý, toạ độ để máy tính lại |
| Khi yêu cầu hỏng | Nêu trong `van_de`, kèm `can_hoi` | `ket_luan` là `thieu-du-kien` hoặc `khong-co-dap-an`, có lí do và đề nghị sửa; không viết đề |

- **Số liệu thầy cô cho thì giữ, kể cả khi đáp số xấu.** AI chỉ tự chọn số khi bản mô tả ghi `so_lieu` là `ai-chon`.
- Một khung chung cho mọi dạng. Phần riêng nằm ở năm gói trong `prompts/goi/`: tròn xoay, thiết diện, chứng minh, tỉ số thể tích, Oxyz. Tin chỉ ghép gói liên quan; nhiều dạng không cần gói nào.
- Bài mẫu do luật chọn từ kho: cùng mã câu hỏi, gần nhất về hình, đáy, quan hệ, loại câu; chỉ bài có lời giải tài liệu. Loại bài gốc, bài gần trùng chữ (cả bài hoặc phần dẫn), bài chép chung một bước giải dài với bài gốc.
- `cau.v1_1` không còn nhãn, vì nhãn do máy gắn. `build_lenh.ve_v1` đổi về `cau.v1` cho công cụ cũ.

## 2. Token và giá ước mỗi lượt
Giá theo `application.yml`; Opus 5.6 lấy 4 / 20 USD theo thẻ giao việc, vì tệp đó mới có dòng Opus 5.5 cùng giá.

| Lệnh | Phần cố định (đọc đệm) | Phần riêng của bài | Tin ra Haiku / Sonnet / Opus | Haiku 5.5 | Sonnet 5.6 | Opus 5.6 |
|---|---|---|---|---|---|---|
| Mô tả bài | 10.300 | 200 | 1.800 / 900 / 900 | 0,001 USD | 0,010 USD | 0,021 USD |
| Soạn bài | 13.300 | 2.700 | 6.000 / 2.700 / 2.700 | 0,003 USD | 0,034 USD | 0,067 USD |
| Cả hai | 23.600 | 2.900 | | 0,004 USD | 0,044 USD | 0,088 USD |

- Phần vào tính từ số ký tự, theo tỉ lệ 0,65 token một ký tự đo ở các lượt v1.02 và p0 trước đây. Phần cố định gồm cả khuôn JSON.
- Phần ra của lệnh soạn lấy gần mức trung bình các lượt cũ (Haiku 5.488–6.519, Sonnet 2.386–2.730). **Phần ra của Opus và của lệnh mô tả là giả định**, chưa có lượt đo.
- Lượt đầu phải ghi đệm nên đắt hơn: cả hai lệnh thêm khoảng 0,003 / 0,057 / 0,113 USD.

## 3. Cách chạy
```
python3 build_lenh.py build
python3 build_lenh.py in --phep-do mota --bo t4c --run <M>
python3 build_lenh.py in --phep-do soan --tu <M> --run <S> --vi-tri --tru t4
python3 so_t4.py <S>
```
- `--tru t4`: không lấy bài của bộ đo cuối làm bài mẫu khi chỉnh lệnh, để người chỉnh không thấy chúng. Cờ này đọc tệp T4 nên tôi chưa chạy với t4, chỉ thử bằng t3.
- `so_t4.py` cho ba kết quả: đạt, trượt, cần người đọc. "Đạt" nghĩa là kết luận, số liệu, điều hỏi, đáp số đều khớp; nó chưa kiểm từng bước lời giải. Ý chứng minh luôn cần người đọc.
- Hai số: so với tài liệu gốc, và so với đáp án chuẩn `CHUAN-<bộ>.jsonl` (bộ t4: mọi `CHUAN-T4-*.jsonl`). `bo` không tính vào mẫu số; `bay` đúng khi kết luận khác "co-dap-an"; `sua` chỉ so với đáp án chuẩn; `giu` khớp một trong hai là đạt. Thiếu tệp hay thiếu dòng chuẩn thì in và ghi ra.
- Tự so thêm: đơn vị viết khác kiểu, tên mặt phẳng hoán vị đỉnh, quan hệ vuông góc / song song viết bằng chữ, đường và giao điểm có giải thích giống nhau, đường song song qua cùng một điểm, câu hỏi trùng nguyên chữ, mệnh đề đúng / sai chỉ khác từ đệm và vài cách nói quen. Đổi thứ tự đối tượng, thêm chữ mang nghĩa hay tự đặt tên điểm khác vẫn để người đọc.
- Trên hai lần chạy đầu (chỉ đếm bài có đầu ra), đạt / trượt / cần đọc: B10-C1 từ 23 / 3 / 24 (50 bài) thành 27 / 1 / 22; B10-C2a từ 10 / 2 / 4 (16 bài) thành 11 / 1 / 4, so với chuẩn. Hai bài trượt còn lại (D044, D009) là sai khuôn của lệnh v1.04.

## 4. Chín chỗ vướng của BO-T4 mục 5
| Chỗ | Cách xử lý |
|---|---|
| 1 giữ số liệu | Mục `<giu_dung_yeu_cau>` của lệnh soạn; `so_t4.py` kiểm số liệu còn đủ |
| 2 đáp số xác định hình | Chỉ ghi tên đối tượng; `so_t4.py` so đường không kể chiều, giao điểm không kể tên |
| 3 ý chứng minh | Gói chứng minh: thử điều cần chứng minh trước, sai thì kết luận không có đáp án. Cờ mới ở lệnh chấm: chưa làm, vì khuôn chấm đã chốt |
| 4 chương trình cũ | Trường `chuong_trinh`, luật lớp 12 cũ trong lệnh soạn |
| 5 tròn xoay | Gói tròn xoay; mã mặt cầu ghi rõ ở lệnh mô tả. Phần sửa lệnh chấm: chưa làm |
| 6 bộ luật nhãn | Không làm, theo thẻ |
| 7 số bước | Bỏ số bước mong muốn |
| 8 mã cha, mã con | Lệnh mô tả dùng mã sâu nhất; `so_t4.py` không so mã |
| 9 tỉ số và thể tích phần cắt | Một dòng ở lệnh mô tả và gói tỉ số. Phần sửa lệnh chấm: chưa làm |

## 5. Còn ngờ
- Lệnh v1.05 chưa được gọi AI, nên chưa biết nó hết sai khuôn ở số đo góc hay chưa.
- Bản mô tả lệch (`so_lieu` "thieu" mà `van_de` rỗng, hỏi lại lệch, mã lạ) không còn chặn bước soạn; xem `mo_ta_canh_bao` trong `meta.json`. Chỉ bản hỏng khuôn hoặc `ngoai_pham_vi` mới không dựng.
- `build_lenh.py` và `so_t4.py` đọc yêu cầu của bộ t4 từ `YEU-CAU-T4.jsonl`, tệp này chưa có (hiện là bốn tệp `-a` đến `-d`). Phải gộp trước khi đo.
- D027 trong bộ T4C có dữ kiện trái nhau ở đề gốc (đáy vuông cạnh $a$ mà $OA=a$). Yêu cầu của QC đã bỏ dữ kiện đó.
- Bản mô tả hỏi lại nhầm thì thầy cô phải trả lời thừa một câu. `so_t4.py` đếm riêng số lần này, chưa tính vào "trượt"; cần chốt app dừng ở bước nào.
- `run_api.py --dry` chưa biết hai phép đo mới; chạy thật thì đọc khuôn và lệnh từ `meta.json` như cũ.

## 6. Lệnh đọc ảnh đề (`prompts/doc_anh.v1.00.md`, khuôn `doc_anh.v1.schema.json`, K-GEOSOL300, chưa gọi AI)
Mốc so là `doc_anh.p0` (nguyên văn lệnh app, khuôn `doc_anh.p0.schema.json`). Chạy: `build_lenh.py in --phep-do docanh --anh <jsonl> --run …`, rồi `run_api.py`, `so_anh.py <run>`; đi tiếp luồng bằng `in --phep-do mota --tu <run docanh>`.

| Khối | Vì sao có |
|---|---|
| Đoạn mở | Bước sau chỉ đọc chữ: điều gì không viết ra là mất. Cấm giải để model không sửa đề cho khớp lời giải |
| Ảnh là dữ liệu | Chữ trong ảnh có thể giả làm yêu cầu |
| `chu_de` | Đề phải nguyên văn vì thầy cô soát lại; chữ viết tay, phương án khoanh tách riêng để không lọt vào đề; ảnh không phải đề thì dừng |
| `hinh` | 28 bài bắt buộc hình thiếu toạ độ, kích thước, trục, nét đứt, dấu bằng nhau, thứ tự điểm: mỗi loại có một trường riêng để máy so. Tách "vẽ / ghi" khỏi "suy ra" vì hình chiếu làm méo góc, độ dài |
| `chua_chac` | Yêu cầu chính: chỗ mờ ghi `[?]` và hỏi, không điền đoán. `[?]` cho máy biết đúng chỗ; chữ trước, sau cho app tô được chỗ hỏi; "có đổi đáp số không" để app quyết hỏi ngay hay chỉ nhắc |
| Khuôn | `tinh_trang` viết trước khi chép (nhìn chất lượng ảnh rồi mới đọc); `khong_chac` viết sau cùng, khi đã soát cả chữ lẫn hình |

Chưa đo: model có chịu viết `[?]` thay vì đoán hay không, và có đánh dấu vuông góc do "trông vuông" hay không. Hai số này đọc từ `so_anh.py` (chỗ lệch im lặng, số dữ kiện bịa).

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.04 | 2026-12-30 | Thêm mục 6: lệnh đọc ảnh đề v1.00 và mốc p0, công cụ `so_anh.py` (K-GEOSOL300). Chưa gọi AI | (Tech Lead) Ben |
| v1.03 | 2026-12-30 | Lệnh mô tả v1.01: bài thực tế hoặc vật lí mà Toán 12 giải bằng vectơ (hợp lực, cân bằng lực, phản lực, công, vận tốc) là trong phạm vi, trước đó bị từ chối oan (K-GEOSOL286). Chưa gọi AI | (Dev BE) Justin |
| v1.02 | 2026-12-30 | Lệnh soạn v1.06 và gói tỉ số v1.01 sửa bốn lỗi viết QC đọc ra (K-GEOSOL275): câu đúng / sai thiếu lời yêu cầu, dấu phẩy thập phân trong công thức, điểm tự đặt trùng tên, công thức tỉ số không nêu lí do; từ v1.06 câu mẫu được sửa theo lúc dựng lệnh (`build_lenh.vi_du_1_1`). Chưa gọi AI | (Dev BE) Justin |
| v1.01 | 2026-12-30 | Sau lần chạy đầu: lệnh soạn v1.05 (kiểu "so" chỉ là số trần); bản mô tả lệch không chặn bước soạn; `so_t4.py` so với đáp án chuẩn và tự so thêm | (Dev BE) Justin |
| v1.00 | 2026-12-30 | Bản đầu | (Dev BE) Justin |
