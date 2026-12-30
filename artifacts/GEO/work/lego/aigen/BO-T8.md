# Bộ T8: bài thật cho các dạng kho còn thiếu
Phiên bản: v1.01 · 2026-12-30 · (BA) Kane · thẻ K-GEOSOL327 · chưa gọi AI

## 1. Tóm tắt
- 74 bài, mã S001–S074. Mục tiêu mỗi dạng 13–15 bài, cần từ 11.
- Đủ: C.MC.NOI, C.SS.DT-DT, O.MC, O.VEC. Chưa đủ 11: C.KC.DT-SS (2), C.VEC.LUC (9), C.VT.THUA-NHAN (8).
- O.VEC.LUC không lấy được bài nào: bài duy nhất dùng được thì trùng bộ T6, bài còn lại nghi sai.
- Ba bài thêm ở v1.01 (S072–S074: sgk11-4.3, sgk12-b6-vdg4, sgk12-2.9): sách không in lời giải, chuẩn là mệnh đề đề sách yêu cầu chứng minh hoặc giải thích.
- Chuẩn là đáp án của tài liệu; người lập bộ tự giải lại từng bài. Kiểm đáp án do một người làm, chưa có người soát độc lập.
- Tệp chữ (không vào git): `BENCH-T8.jsonl`, `YEU-CAU-T8.jsonl`, `CHUAN-T8.jsonl`. Không có `PHIEU-T8.jsonl`.
- `BENCH-T8.jsonl` chỉ gắn mã dạng C / O; không gắn nhãn hình, đáy, quan hệ, độ dài lời giải. Đo theo các nhãn đó thì phải gắn thêm.

## 2. Dạng × nguồn × loại câu

| Dạng | Bài | SBT11T1 | SBT11T1CT | SBT11T2 | SBT12T2CD | SGK11T1 | SGK12T1 | TAY | TN | TL | TLN | DS |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| C.KC.DT-SS | 2 | 0 | 0 | 2 | 0 | 0 | 0 | 0 | 0 | 2 | 0 | 0 |
| C.MC.NOI | 14 | 0 | 0 | 0 | 0 | 0 | 0 | 14 | 14 | 0 | 0 | 0 |
| C.SS.DT-DT | 15 | 15 | 0 | 0 | 0 | 0 | 0 | 0 | 1 | 14 | 0 | 0 |
| C.VEC.LUC | 9 | 0 | 0 | 1 | 0 | 0 | 2 | 6 | 4 | 3 | 2 | 0 |
| C.VT.THUA-NHAN | 8 | 4 | 1 | 0 | 0 | 3 | 0 | 0 | 2 | 6 | 0 | 0 |
| O.MC | 15 | 0 | 0 | 0 | 4 | 0 | 0 | 11 | 7 | 5 | 3 | 0 |
| O.VEC | 11 | 0 | 0 | 0 | 0 | 0 | 1 | 10 | 1 | 1 | 2 | 7 |

Câu chứng minh và giải thích ghi `loai_cau` TL. Nguồn: tên tệp danh mục `DANH-MUC-<nguồn>`.

## 3. Mã nguồn từng bài

| Dạng | Mã T8 = mã nguồn |
|---|---|
| C.KC.DT-SS | S001 = sbt11-b26-vd2, S002 = sbt11-7.27 |
| C.MC.NOI | S003 = tay-001, S004 = tay-003, S005 = tay-004, S006 = tay-005, S007 = tay-006, S008 = tay-007, S009 = tay-008, S010 = tay-009, S011 = tay-010, S012 = tay-011, S013 = tay-012, S014 = tay-013, S015 = tay-014, S016 = tay-016 |
| C.SS.DT-DT | S017 = sbt11-b11-vd2, S018 = sbt11-4.15, S019 = sbt11-4.16, S020 = sbt11-4.17, S021 = sbt11-4.18, S022 = sbt11-4.21, S023 = sbt11-4.25, S024 = sbt11-b13-vd3, S025 = sbt11-4.35, S026 = sbt11-4.19, S027 = sbt11-4.39, S028 = sbt11-4.53, S029 = sbt11-4.57, S030 = sbt11-4.58, S031 = sbt11-4.59 |
| C.VEC.LUC | S032 = sbt11-7.26, S033 = tay-017, S034 = tay-018, S035 = tay-019, S036 = tay-020, S037 = tay-021, S038 = tay-022, S073 = sgk12-b6-vdg4, S074 = sgk12-2.9 |
| C.VT.THUA-NHAN | S039 = sbt11-4.10, S040 = sbt11-4.11, S041 = sbt11-4.12, S042 = sbt11-4.55, S043 = sgk11-b10-vd1, S044 = sgk11-b10-vd2, S071 = sbt11ct1-cc-tn1, S072 = sgk11-4.3 |
| O.MC | S045 = sbt12cd2-51, S046 = sbt12cd2-53, S047 = sbt12cd2-54, S048 = sbt12cd2-75, S049 = tay-034, S050 = tay-035, S051 = tay-036, S052 = tay-040, S053 = tay-044, S054 = tay-045, S055 = tay-046, S056 = tay-047, S057 = tay-048, S058 = tay-049, S070 = tay-042 |
| O.VEC | S059 = sgk12-b7-vd1, S060 = tay-024, S061 = tay-025, S062 = tay-026, S063 = tay-027, S064 = tay-028, S065 = tay-029, S066 = tay-030, S067 = tay-031, S068 = tay-032, S069 = tay-033 |

## 4. Bài bị loại

| Mã nguồn | Lí do |
|---|---|
| sbt12cd-c2s1-vd5 | Trùng bộ 100 (ck5-w7) |
| sbt12cd-9 | Trùng bộ T3 (ck5-w9) |
| tay-023 | Trùng bộ T6 (oxd5-78), cùng số liệu |
| sbt12cd2-c5s3-vd10 | Trùng bộ T6 (ck5-o61), cùng bốn vệ tinh và khoảng cách |
| sbt11-4.36 | Cùng ý bộ T4C (l11d3-110, hai mặt chéo song song của hình hộp) |
| sbt12cd-6 | Chỉ đổi số so với bài trong bộ T6 (tích vô hướng từ độ dài và góc) |
| sbt11-4.63 | Phải nhìn hình mới đủ dữ kiện |
| sgk12-b17-vd5 | Chữ đề thiếu bán kính Trái Đất nên không ra được số km |
| tay-002 | Danh mục đã đánh dấu đề thiếu dữ kiện |
| tay-015, tay-037, tay-038, tay-039, tay-041 | Dạng đã đủ số bài, không lấy thêm |
| tay-043 | Danh mục đã đánh dấu đáp án nghi sai |
| sgk12-b17-lt5, sgk12-5.30, sgk12-5.52 | Sách không in đáp số hay kết luận |
| sgk11-b10-lt1, sgk11-b10-lt2 | Đề hỏi số mặt phẳng / có hay không, sách không in trả lời |
| sgk11-4.1 | Đúng / sai từng mệnh đề, sách không in đáp án |
| sgk11-4.2 | Ý a hỏi có hay không, sách không in trả lời |
| sgk11-b10-vdg1, sgk11-b10-vdg2 | Câu giải thích đời sống, đề không nêu mệnh đề hình học cần đạt và sách không in lời giải |
| sgk11-4.7 | Trùng nguyên văn bài kho ck5-s2 |
| sgk11-4.8 | Trùng nguyên văn bài kho ck5-s3 |
| sgk12-2.3 | Ý a hỏi quan hệ phương, hướng; sách không in trả lời |
| sgk12-b6-vdg3 | Ý tính k sách không in đáp số (gần bài kho oxd5-34) |
| sbt11-4.20 | Bài trong `SOAT-SACH-SBT11.jsonl` |
| Mã `sbt11ct1-*` dạng C.SS.DT-DT (12 bài: 2-mau1…4, 2-1…4, 4-mau4, cc-tn5, cc-tn10, cc-tl6) | Sách nhập sau khi dạng đã đủ 15 bài |
| sgk11-b11-vdg2, sgk11-4.9, 4.13, 4.14, 4.15, 4.28, 4.34, 4.35, 4.45, on-33 | Sách không in lời giải; dạng đã đủ 15 bài |

## 5. Nghi tài liệu sai

- `sbt12cd-c2s3-vd8` (O.VEC.LUC): ba lực căng trong đáp án hướng từ điểm treo xuống vật; lực dây tác dụng lên vật phải ngược lại. Danh mục cũng ghi đây là quy ước của sách. Loại, không sửa đáp án.
- `sbt12cd-3` (O.VEC): ba phương án sai chỉ khác thứ tự viết hệ số, có thể cãi là cũng đúng. Loại.

## 6. Bài kho chạy lại cùng vòng 2

Không chép vào T8. Bộ T7 không có bài nào ở hai dạng này (`PHIEU-T7.jsonl`); các bài kho cùng dạng nằm ở T4 và T6.

- C.KC.DT-SS (5): E129, E130, E131, E132, G001.
- C.VEC.LUC (1): E198.

## 7. Trùng với kho phát hiện khi soát v1.01

So chữ đề của các bài v1.00 với cả kho. Giữ nguyên mã theo yêu cầu; người chạy quyết có bỏ khỏi số đo hay không.

- Trùng đề: S022 (ck5-s7), S039 (ck5-s4), S040 (ck5-s5), S041 (ck5-s5b). Danh mục SBT 11 tập 1 không ghi `gan_giong_kho` cho bốn bài này nên v1.00 bỏ sót.
- Cùng khuôn, khác số: S034 (ck5-w14).
- Bỏ bốn bài trùng đề thì C.VT.THUA-NHAN còn 5, C.SS.DT-DT còn 14.

## 8. Lịch sử

- v1.01 · 2026-12-30 · thêm S072–S074; ghi lí do bài bị bỏ; thêm mục 6, 7 · (BA) Kane
- v1.00 · 2026-12-30 · bản đầu · (BA) Kane
