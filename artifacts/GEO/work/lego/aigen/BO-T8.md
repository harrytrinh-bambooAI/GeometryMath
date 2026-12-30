# Bộ T8: bài thật cho các dạng kho còn thiếu
Phiên bản: v1.00 · 2026-12-30 · (BA) Kane · thẻ K-GEOSOL327 · chưa gọi AI

## 1. Tóm tắt
- 71 bài, mã S001–S071. Mục tiêu mỗi dạng 13–15 bài, cần từ 11.
- Đủ: C.MC.NOI, C.SS.DT-DT, O.MC, O.VEC. Chưa đủ 11: C.KC.DT-SS (2), C.VEC.LUC (7), C.VT.THUA-NHAN (7).
- O.VEC.LUC không lấy được bài nào: bài duy nhất dùng được thì trùng bộ T6, bài còn lại nghi sai.
- Chuẩn là đáp án của tài liệu; người lập bộ tự giải lại từng bài. Kiểm đáp án do một người làm, chưa có người soát độc lập.
- Tệp chữ (không vào git): `BENCH-T8.jsonl`, `YEU-CAU-T8.jsonl`, `CHUAN-T8.jsonl`. Không có `PHIEU-T8.jsonl`.
- `BENCH-T8.jsonl` chỉ gắn mã dạng C / O; không gắn nhãn hình, đáy, quan hệ, độ dài lời giải. Đo theo các nhãn đó thì phải gắn thêm.

## 2. Dạng × nguồn × loại câu

| Dạng | Bài | SBT11T1 | SBT11T1CT | SBT11T2 | SBT12T2CD | SGK11T1 | SGK12T1 | TAY | TN | TL | TLN | DS |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| C.KC.DT-SS | 2 | 0 | 0 | 2 | 0 | 0 | 0 | 0 | 0 | 2 | 0 | 0 |
| C.MC.NOI | 14 | 0 | 0 | 0 | 0 | 0 | 0 | 14 | 14 | 0 | 0 | 0 |
| C.SS.DT-DT | 15 | 15 | 0 | 0 | 0 | 0 | 0 | 0 | 1 | 14 | 0 | 0 |
| C.VEC.LUC | 7 | 0 | 0 | 1 | 0 | 0 | 0 | 6 | 4 | 1 | 2 | 0 |
| C.VT.THUA-NHAN | 7 | 4 | 1 | 0 | 0 | 2 | 0 | 0 | 2 | 5 | 0 | 0 |
| O.MC | 15 | 0 | 0 | 0 | 4 | 0 | 0 | 11 | 7 | 5 | 3 | 0 |
| O.VEC | 11 | 0 | 0 | 0 | 0 | 0 | 1 | 10 | 1 | 1 | 2 | 7 |

Câu chứng minh và giải thích ghi `loai_cau` TL. Nguồn: tên tệp danh mục `DANH-MUC-<nguồn>`.

## 3. Mã nguồn từng bài

| Dạng | Mã T8 = mã nguồn |
|---|---|
| C.KC.DT-SS | S001 = sbt11-b26-vd2, S002 = sbt11-7.27 |
| C.MC.NOI | S003 = tay-001, S004 = tay-003, S005 = tay-004, S006 = tay-005, S007 = tay-006, S008 = tay-007, S009 = tay-008, S010 = tay-009, S011 = tay-010, S012 = tay-011, S013 = tay-012, S014 = tay-013, S015 = tay-014, S016 = tay-016 |
| C.SS.DT-DT | S017 = sbt11-b11-vd2, S018 = sbt11-4.15, S019 = sbt11-4.16, S020 = sbt11-4.17, S021 = sbt11-4.18, S022 = sbt11-4.21, S023 = sbt11-4.25, S024 = sbt11-b13-vd3, S025 = sbt11-4.35, S026 = sbt11-4.19, S027 = sbt11-4.39, S028 = sbt11-4.53, S029 = sbt11-4.57, S030 = sbt11-4.58, S031 = sbt11-4.59 |
| C.VEC.LUC | S032 = sbt11-7.26, S033 = tay-017, S034 = tay-018, S035 = tay-019, S036 = tay-020, S037 = tay-021, S038 = tay-022 |
| C.VT.THUA-NHAN | S039 = sbt11-4.10, S040 = sbt11-4.11, S041 = sbt11-4.12, S042 = sbt11-4.55, S043 = sgk11-b10-vd1, S044 = sgk11-b10-vd2, S071 = sbt11ct1-cc-tn1 |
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
| tay-015, các bài O.MC còn lại | Đủ số bài, không lấy thêm |

## 5. Nghi tài liệu sai

- `sbt12cd-c2s3-vd8` (O.VEC.LUC): ba lực căng trong đáp án hướng từ điểm treo xuống vật; lực dây tác dụng lên vật phải ngược lại. Danh mục cũng ghi đây là quy ước của sách. Loại, không sửa đáp án.
- `sbt12cd-3` (O.VEC): ba phương án sai chỉ khác thứ tự viết hệ số, có thể cãi là cũng đúng. Loại.

## 6. Lịch sử

- v1.00 · 2026-12-30 · bản đầu · (BA) Kane
