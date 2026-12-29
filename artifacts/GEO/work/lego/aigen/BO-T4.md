# Bộ T4 và T4C: bài thật có đáp án tài liệu, phủ đủ dạng của kho
Phiên bản: v1.00 · 2026-12-30 · (Tech Lead) Ben · thẻ K-GEOSOL261 · chưa gọi AI

## 1. Tóm tắt
- **T4 (đo): 323 bài. T4C (chỉnh lệnh): 68 bài.** Mục tiêu là 400 và 100. Kho không đủ bài có đáp án tài liệu ở 13 dạng (T4) và 17 dạng (T4C).
- Một dạng là một mã câu hỏi, lớp C hoặc O, đang có bài trong kho: 50 dạng. Mỗi dạng lấy 8 bài cho T4 và 2 bài cho T4C.
- Chỗ thiếu để trống, không bù bằng bài lời giải AI hay bằng dạng khác.
- 37 dạng đủ 8 bài. 9 dạng có 1–7 bài. 4 dạng không có bài nào: C.MC.NOI, C.VT.THUA-NHAN, O.MC, O.VEC.LUC. Bốn dạng này không đo được bằng đáp án tài liệu.
- Vướng nặng nhất: lệnh soạn v1.03 chưa có chỗ nhận "giữ số liệu và điều hỏi" (mục 5, chỗ số 1).

## 2. Tệp và cách lập
| Tệp | Nội dung |
|---|---|
| `BENCH-T4.jsonl`, `BENCH-T4C.jsonl` | Bài thật: chữ đề, đáp án, lời giải từng ý của tài liệu, nhãn, và phần tách `gia_thiet`, `so_lieu`, `dieu_hoi` |
| `PHIEU-T4.jsonl`, `PHIEU-T4C.jsonl` | Phiếu cùng khuôn với bộ cũ, chỉ có nhãn |
| `lap_t4.py` | Script lập. `--check` chọn lại và so từng byte; `--do` đo trên tệp đã ghi |

- Hạt giống `geo-bench-t4-v1`; vân tay kho `e4061557dfbfe194`. Kho đổi thì `--check` báo KHÁC.
- Mã phiếu: E001–E323 (T4), D001–D068 (T4C). `build_lenh.py` và `check_cau.py` nhận `--bo t4`, `--bo t4c`.
- Điều kiện một bài: lời giải và đáp án chép từ tài liệu, không phải đáp án tính lại, không cờ, đọc chữ là đủ (không cần hình), qua `check_cau.py`, không nằm trong BENCH-100, BENCH-T3 và bốn câu mẫu của lệnh.
- Bài tự luận mà ý nào cũng là chứng minh bị loại: tài liệu chỉ ghi "chứng minh", không có đáp án để so. Ý chứng minh vẫn có mặt trong 41 bài T4 nhiều ý.
- `so_lieu` do máy tách. Script kiểm hai điều trên cả 391 bài: ghép lại không rơi chữ nào; mọi chữ số của đề đều nằm trong `so_lieu`, trừ chỉ số dưới của tên điểm.
- 108 bài không có số đo nào (giao tuyến, song song, vuông góc…). Yêu cầu lập từ các bài này phải giữ quan hệ hình học, không phải giữ số.
- Bài nhãn còn chỗ ngờ, đánh dấu `nhan_ngo`, 8 bài T4 (E010, E015, E223, E227, E228, E230, E293, E295) và 4 bài T4C (D032, D037, D050, D057). Đáp án vẫn chắc; chỉ nhãn chưa chắc.

## 3. Độ phủ trước và sau
| Bộ | Bài | Dạng có từ 5 bài (trên 50) | Mã từ 5 lần (trên 95) | Tổ hợp hình, đáy, quan hệ lớn (trên 42) | TN / TL / TLN / DS |
|---|---|---|---|---|---|
| Bộ cũ (100 + T3) | 160 | 17 | 36 | 32 | 90 / 0 / 45 / 25 |
| T4C | 68 | 3 | 17 | 21 | 23 / 29 / 10 / 6 |
| T4 | 323 | 40 | 70 | 36 | 126 / 128 / 51 / 18 |
| Bộ cũ + T4 | 483 | 41 | 76 | 39 | 216 / 128 / 96 / 43 |

- Đếm trên tệp phiếu đã ghi. 95 mã gồm mảng, hình, đáy, quan hệ và 50 dạng câu hỏi.
- Câu đúng / sai chỉ có 18 bài trong T4: phần lớn câu đúng / sai của kho có lời giải do AI viết. Số riêng cho loại câu này sẽ kém chắc.
- Bộ chọn theo dạng câu hỏi, nên vài hình ít bài: khối ghép 1; nón, chóp cụt, lăng trụ lục giác mỗi loại 2; trụ 3.
- 23 bài T4 và 5 bài T4C thuộc chương trình lớp 12 cũ (`chuong_trinh_cu`).

## 4. Từng dạng
Cột "có mặt" tính cả bài được chọn cho dạng khác nhưng có một ý thuộc dạng này. Lớp O không ghi tổ hợp vì bài Oxyz không gắn hình, đáy, quan hệ.

| Dạng | Nghĩa | Bài trong kho | Bài dùng được | Bộ cũ | T4 (chọn cho dạng) | T4 (có mặt) | Tổ hợp hình / đáy / quan hệ ở T4 | T4C |
|---|---|---|---|---|---|---|---|---|
| C.DAI | Độ dài đoạn / tỉ số độ dài | 206 | 78 | 22 | 8 | 19 | 8 | 2 |
| C.DT.TG | Diện tích tam giác / tứ giác trong hình | 33 | 10 | 3 | 8 | 10 | 8 | 0 |
| C.DT.THIET-DIEN | Diện tích thiết diện | 49 | 30 | 9 | 8 | 10 | 8 | 2 |
| C.DT.XQ-TP | Diện tích xung quanh / toàn phần | 54 | 26 | 0 | 8 | 8 | 7 | 2 |
| C.GOC.DT-DT | Góc đường thẳng – đường thẳng | 157 | 68 | 5 | 8 | 11 | 8 | 2 |
| C.GOC.DT-MP | Góc đường thẳng – mặt phẳng | 285 | 133 | 8 | 8 | 13 | 8 | 2 |
| C.GOC.MP-MP | Góc hai mặt phẳng / góc nhị diện | 210 | 78 | 10 | 8 | 13 | 8 | 2 |
| C.GT.DIEM | Giao điểm đường thẳng – mặt phẳng | 86 | 57 | 2 | 8 | 18 | 5 | 2 |
| C.GT.DONG-QUY | Đồng quy / thẳng hàng / cố định | 46 | 21 | 0 | 8 | 9 | 7 | 2 |
| C.GT.HINH-CHIEU | Hình chiếu / ảnh qua phép chiếu song song; quỹ tích | 66 | 19 | 3 | 8 | 10 | 5 | 2 |
| C.GT.HINH-GI | Một tứ giác / thiết diện là hình gì (hỏi hoặc chứng minh là hình bình hành, hình thang…) | 108 | 48 | 8 | 8 | 19 | 8 | 2 |
| C.GT.THIET-DIEN | Thiết diện (dựng, hình dạng) | 60 | 35 | 1 | 8 | 13 | 8 | 2 |
| C.GT.TUYEN | Giao tuyến hai mặt phẳng | 110 | 66 | 3 | 8 | 21 | 7 | 2 |
| C.KC.CHEO | Khoảng cách hai đường thẳng chéo nhau | 222 | 66 | 10 | 8 | 14 | 8 | 2 |
| C.KC.DIEM-DT | Khoảng cách điểm – đường thẳng | 28 | 15 | 3 | 8 | 8 | 7 | 2 |
| C.KC.DIEM-MP | Khoảng cách điểm – mặt phẳng | 241 | 93 | 8 | 8 | 11 | 8 | 2 |
| C.KC.DT-SS | Khoảng cách hai đường thẳng song song | 7 | 4 | 1 | 4 | 4 | 3 | 0 |
| C.KC.SS | Khoảng cách đường ∥ mặt, hai mặt song song | 35 | 13 | 2 | 8 | 11 | 5 | 2 |
| C.MC.NGOAI | Mặt cầu ngoại tiếp (bán kính, diện tích, thể tích) | 95 | 35 | 0 | 8 | 8 | 8 | 2 |
| C.MC.NOI | Mặt cầu nội tiếp / tiếp xúc cạnh, mặt | 5 | 0 | 0 | 0 | 0 | 0 | 0 |
| C.SS.DT-DT | Hai đường thẳng song song | 43 | 7 | 4 | 7 | 7 | 5 | 0 |
| C.SS.DT-MP | Đường thẳng song song mặt phẳng | 92 | 25 | 5 | 8 | 10 | 8 | 2 |
| C.SS.MP-MP | Hai mặt phẳng song song | 66 | 9 | 7 | 8 | 8 | 6 | 1 |
| C.TT.CAT | Thể tích phần khối bị mặt phẳng chia | 48 | 14 | 3 | 8 | 8 | 7 | 2 |
| C.TT.KHOI | Thể tích khối (chóp, lăng trụ, hộp, tròn xoay) | 669 | 274 | 19 | 8 | 17 | 8 | 2 |
| C.TT.TI-SO | Tỉ số thể tích | 83 | 37 | 0 | 8 | 8 | 8 | 2 |
| C.VEC | Vectơ trong hình khối (tổng, tích vô hướng, độ dài) | 45 | 2 | 2 | 2 | 2 | 2 | 0 |
| C.VEC.LUC | Ứng dụng vectơ: hợp lực, cân bằng, công | 19 | 1 | 3 | 1 | 1 | 1 | 0 |
| C.VG.DT-DT | Hai đường thẳng vuông góc | 135 | 20 | 4 | 8 | 9 | 8 | 2 |
| C.VG.DT-MP | Đường thẳng vuông góc mặt phẳng | 212 | 50 | 8 | 8 | 12 | 8 | 2 |
| C.VG.MP-MP | Hai mặt phẳng vuông góc | 166 | 40 | 6 | 8 | 11 | 8 | 2 |
| C.VT | Vị trí tương đối / hình biểu diễn / đếm (lý thuyết) | 56 | 9 | 1 | 8 | 8 | 6 | 1 |
| C.VT.THUA-NHAN | Tính chất thừa nhận, cách xác định mặt phẳng | 4 | 0 | 0 | 0 | 0 | 0 | 0 |
| O.CUC-TRI | Cực trị hình học Oxyz | 120 | 15 | 5 | 8 | 8 | — | 2 |
| O.DT.PT | Viết phương trình đường thẳng (tham số, chính tắc, giao tuyến, vuông góc mặt) | 106 | 9 | 3 | 8 | 9 | — | 0 |
| O.DT.VTCP | Đọc vectơ chỉ phương / điểm thuộc đường thẳng | 67 | 2 | 2 | 2 | 2 | — | 0 |
| O.GOC | Góc (đường–đường, đường–mặt, mặt–mặt) bằng tọa độ | 68 | 11 | 8 | 8 | 9 | — | 2 |
| O.HC-DX | Hình chiếu vuông góc, điểm đối xứng | 52 | 6 | 3 | 4 | 5 | — | 0 |
| O.KC | Khoảng cách (điểm–mặt, điểm–đường, hai mặt song song, chéo nhau) | 96 | 14 | 5 | 8 | 8 | — | 2 |
| O.MC | Mặt cầu | 1 | 0 | 0 | 0 | 0 | — | 0 |
| O.MC.DOC | Đọc tâm, bán kính; điều kiện là mặt cầu | 63 | 10 | 1 | 8 | 8 | — | 2 |
| O.MC.PT | Viết phương trình mặt cầu (tâm + bán kính, đường kính, tiếp xúc) | 85 | 15 | 3 | 8 | 10 | — | 2 |
| O.MP.PT | Viết phương trình mặt phẳng (qua điểm + VTPT, 3 điểm, song song / vuông góc, trung trực, đoạn chắn) | 90 | 22 | 2 | 8 | 10 | — | 2 |
| O.MP.VTPT | Đọc vectơ pháp tuyến / điểm thuộc mặt phẳng | 63 | 5 | 1 | 4 | 5 | — | 0 |
| O.VEC | Điểm – vectơ | 3 | 1 | 1 | 1 | 1 | — | 0 |
| O.VEC.LUC | Ứng dụng vectơ Oxyz: hợp lực, cân bằng, công | 24 | 0 | 0 | 0 | 0 | — | 0 |
| O.VEC.TCH | Tích có hướng, diện tích, thể tích bằng tọa độ | 27 | 2 | 0 | 2 | 2 | — | 0 |
| O.VEC.TOADO | Tọa độ điểm / vectơ, trung điểm, trọng tâm, hình bình hành | 171 | 20 | 2 | 8 | 9 | — | 2 |
| O.VEC.TVH | Tích vô hướng, độ dài, góc hai vectơ | 87 | 14 | 2 | 8 | 11 | — | 2 |
| O.VTTD | Vị trí tương đối, giao điểm, tiếp xúc | 142 | 20 | 6 | 8 | 10 | — | 2 |

**Thiếu ở T4** (có / cần): C.KC.DT-SS 4/8, C.SS.DT-DT 7/8, C.VEC 2/8, C.VEC.LUC 1/8, O.DT.VTCP 2/8, O.HC-DX 4/8, O.MP.VTPT 4/8, O.VEC 1/8, O.VEC.TCH 2/8; và 0/8 ở C.MC.NOI, C.VT.THUA-NHAN, O.MC, O.VEC.LUC. Ở O.HC-DX và O.MP.VTPT, bài còn lại đã được chọn cho dạng khan hơn.

**Thiếu ở T4C:** 0/2 ở C.DT.TG, C.KC.DT-SS, C.MC.NOI, C.SS.DT-DT, C.VEC, C.VEC.LUC, C.VT.THUA-NHAN, O.DT.PT, O.DT.VTCP, O.HC-DX, O.MC, O.MP.VTPT, O.VEC, O.VEC.LUC, O.VEC.TCH; 1/2 ở C.SS.MP-MP, C.VT. Mười lăm dạng này không có bài để chỉnh lệnh; T4 được ưu tiên trước.

## 5. Chỗ lệnh v1.03 sẽ vướng
Đọc `prompts/soan_cau.v1.03.md`, `prompts/cham_cau.v1.01.md`, `cau.v1.schema.json`, `score.py`, `tools/tag_input.py`. Đây là đề nghị; chưa sửa gì. Xếp theo mức nặng.

| # | Chỗ vướng | Bằng chứng | Phiếu T4 bị chạm | Đề nghị |
|---|---|---|---|---|
| 1 | Lệnh soạn không nhận được yêu cầu giữ số liệu | Lệnh viết "bạn tự nghĩ ra bài" và "Đáp số xấu thì đổi số liệu"; tin gửi chỉ có phiếu nhãn. Cổng 5 còn đánh trượt câu giống bài kho từ 0,8 | Cả bộ, nếu đo bằng cách viết lại bài thật | Thêm chế độ "viết lại": khối `<giu_nguyen>` chứa `so_lieu` và `dieu_hoi`, cấm đổi số và điều hỏi, chỉ đổi lời văn, tên điểm, bối cảnh. Cổng 5 ở chế độ này không so với chính bài gốc |
| 2 | Câu tự luận xác định hình, máy so theo chữ nên trượt oan | `score.khop` so "$SO$ với $O=AC\cap BD$" với "Giao tuyến là đường thẳng $SO$" ra LỆCH; "hình bình hành" với "Hình bình hành" cũng LỆCH | 48 bài có ý dựng, xác định; 72 / 74 ý loại này chỉ so được bằng chữ | Khuôn đáp án ngắn cho kiểu "xac-dinh": chỉ ghi tên đường, điểm hoặc tên hình, cách dựng đưa sang `cau_chot`. Chỗ còn lệch thì người đọc phân xử, đếm riêng |
| 3 | Ý chứng minh qua cổng mà không ai kiểm | `gate4` bỏ qua ý kiểu "chung-minh"; `co.ma` của người chấm không có mã "điều phải chứng minh là sai" | 41 bài, 49 ý | Thêm cờ "de-sai-menh-de" vào khuôn chấm. Ý chứng minh ghi "chưa xác nhận" tới khi giáo viên đọc, không tính vào số đạt |
| 4 | Lệnh soạn cấm chương trình cũ, phiếu lại đòi | `<luat_de>` liệt kê lớp 12 chỉ có vectơ và Oxyz; phiếu ghi `lop` 12 cho nón, trụ, mặt cầu ngoại tiếp | 23 bài, gồm cả 8 bài mặt cầu ngoại tiếp | Hai câu lệnh trái nhau thì model tự chọn. Cần PO quyết: bỏ các dạng này, hoặc thêm trường `chuong_trinh` vào phiếu và một dòng luật cho chương trình cũ |
| 5 | Khối tròn xoay không có luật nào trong lệnh soạn | Không có chữ nào về $\pi$, bán kính, đường sinh; luật "Số đẹp" không cho đáp số chứa $\pi$. Người chấm ưu tiên mã mặt cầu trước thể tích, diện tích nên dễ gắn C.MC cho khối cầu đứng riêng | 10 bài; 5 bài khối cầu, chỏm cầu (E006, E028, E175, E176, E180) | Gói luật tròn xoay: đáp số giữ $\pi$, trả lời ngắn thì nêu cách làm tròn. Lệnh chấm: C.MC chỉ dùng khi mặt cầu gắn với hình khác |
| 6 | Bộ luật nhãn chỉ nhận đúng vài cách viết | "diện tích đáy $B=7a^2$" được đọc là D.KHONG, "diện tích đáy bằng $7a^2$" thì không có đáy. Khối ghép chỉ nhận khi có chữ "khoét", "phần trụ rỗng" hoặc "quay hình phẳng"; "khoan bỏ" ra hộp chữ nhật | E183, E184 (không cho đáy); E056 (khối ghép); H.CHOP, H.LT chung: E023, E145, E183, E184, E194 | Không bắt câu trượt chỉ vì nhãn máy. Giữ cách phân xử của B9.12; sửa luật là việc của thẻ K-GEOSOL219 |
| 7 | Luật số bước và cổng 6 lệch nhau | Lệnh cho "lệch vài bước cũng được"; cổng 6 đòi 0,5–2 lần. Bài mốc 1–2 bước thì viết 5 bước là trượt | 67 bài có từ 1 đến 2 bước | Cổng 6 cho sai lệch tối thiểu 3 bước, hoặc bỏ cổng này khỏi "đạt trọn" |
| 8 | Phiếu ghi mã cha, lệnh chấm bắt dùng mã con | "có mã con hợp thì dùng mã con sâu nhất", cổng 2 đòi trùng mã đầy đủ | E297 (O.VEC) | Phiếu mang mã cha thì so ở cấp của phiếu |
| 9 | Tỉ số thể tích và thể tích phần bị cắt dễ lẫn | Lệnh soạn không tả hai mã này; lệnh chấm chỉ nói "tỉ số hai đoạn là C.DAI" | 16 bài | Thêm một dòng vào cả hai lệnh: hỏi tỉ số thì C.TT.TI-SO, hỏi thể tích một phần thì C.TT.CAT |

- Không đề nghị thêm kiểu tính cho máy (lời Harry 30/12).
- Nhãn mảng, hình, đáy, quan hệ của kho do chính `tag_input.py` sinh. Vì vậy máy gắn nhãn trùng kho không chứng minh nhãn đúng.
- Số "phiếu bị chạm" là số bài có thể gặp vấn đề, không phải số câu chắc chắn trượt. Chưa chạy AI nên chưa biết tỉ lệ trượt thật.

## 6. Lệnh kiểm đã chạy
| Lệnh | Kết quả |
|---|---|
| `python3 lap_t4.py --check` | GIỐNG bốn tệp đang có |
| `python3 lap_t4.py --do` | 11 / 11 điều kiện đạt |
| `python3 check_cau.py --bench --bo t4`, `--bo t4c` | 323 / 323, 68 / 68 qua khuôn |
| `python3 build_lenh.py selftest` | Đạt; dựng thử 323 + 68 tin soạn và 323 + 68 tin giải, tin giải không đổi khi đổi đáp án |
| `python3 score.py --selftest` | 21 ca đạt |

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-30 | Bản đầu, theo phạm vi chốt cuối: T4 mỗi dạng 8 bài, T4C mỗi dạng 2 bài, chỉ bài có đáp án tài liệu | (Tech Lead) Ben |
