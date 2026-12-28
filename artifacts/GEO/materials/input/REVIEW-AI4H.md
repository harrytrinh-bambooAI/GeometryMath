# REVIEW-AI4H — soát lời giải AI đợt b5: bài có cờ và bài có hình (K-GEOSOL33)
Phiên bản: v1.00 · 2026-12-28

## Tóm tắt
- Đã soát 32/32 bài (8 bắt buộc + 24 có hình). Chỉ báo lỗi, không sửa dữ liệu, không áp tệp vá.
- Verdict bài: đạt 31 · nhẹ 1 · vừa 0 · nặng 0.
- Verdict hình: khớp 28 · hình thêm dữ kiện nhưng kết quả không đổi 1 · lệch hình làm sai 0 · đề kho gõ lệch bản in 0 · không có hình 3.
- Hình mang dữ kiện mà đề chữ không có: 1/29 bài có hình (`l11d7-29`). Đợt b5 có 29 bài có hình trong danh sách này (24 nhóm figure + 5 bài must), không phải 28: trong 8 bài must có 5 bài có hình, không phải 4.
- Nhận định: báo cáo của AI "cả 29 bài đủ dữ kiện trong đề chữ" đúng về kết quả. Ngoại lệ duy nhất về dữ kiện (`l11d7-29`) không đổi đáp số.
- Giới hạn: chỉ soát đủ từng bước cho 8 bài must. 24 bài nhóm figure được đối chiếu hình và đọc lời giải, không chấm riêng từng bước.

## 8 bài bắt buộc
| id | AI ra | đề ghi (kho = khoá in) | QC tính | đề gõ đúng bản in? | kết luận |
|---|---|---|---|---|---|
| `l11d4-218` | B | A (câu 160) | B | đúng | AI đúng; khoá in sai |
| `l11d7-29` | 6077 | 6077 | 6077 | chữ đúng; thiếu hình (DF=HC=x) | AI đúng; cách hiểu khớp hình |
| `l11d7-46` | D | B (mã 111, câu 7) | D | đúng | AI đúng; khoá in sai |
| `l11d7-93` | 0,7 | 0,65 (mã 1012) | 0,7 | đúng | AI đúng; khoá in làm tròn hai chữ số, trái yêu cầu đề |
| `l11d7-12` | 2 | 2 | 2 | đúng; hình không thêm dữ kiện | AI đúng; SA không được vẽ hay ghi vuông góc AB nên không phải 4 |
| `l11d7-25` | 15,3 | 15,3 | 15,3 | đúng; hình là ảnh minh hoạ | AI đúng; đáy chóp trùng mặt trên hộp khớp câu chữ |
| `l11d8-19` | A (cờ nhieu-dap-an) | A | A và D đều đúng | đúng, bản in đủ cả A và D | Đúng là đề in có hai phương án đúng |
| `l11d9-16` | 0,55 | 0,82 (mã 111, câu 1 phần III) | 0,55 | đúng; thiếu tệp hình 1, hình 2 (trang 4) | AI đúng; 0,67 sai vì 60° nằm trên mặt bên; không dựng lại được cách ra 0,82 |

## Bảng 32 bài
Địa chỉ lỗi: `<id>#<ý>/<sid>`; bài một ý để trống phần ý.

| # | id | nhóm | trang đã xem | verdict hình | verdict bài | chỗ lỗi | phép kiểm |
|---|---|---|---|---|---|---|---|
| 1 | `l11d4-218` | must | 44; khoá 45 | không có hình | đạt | — | M, Q, N, K đồng phẳng; MK∥QN, MK=QN/2, MQ⊥QN: hình thang vuông |
| 2 | `l11d7-29` | must | 5; khoá 19 | hình có dữ kiện thêm, kết quả không đổi | đạt | — | hình ghi DF=HC=x (AE=GB); lời giải xét x, y, z bất kì vẫn ra x=y=z=10; d=5√3, T=6077 |
| 3 | `l11d7-46` | must | 1; khoá 7 | không có hình | đạt | — | AD⊥SA, AD⊥CD, hai đầu trên SA và CD; AB∥CD |
| 4 | `l11d7-93` | must | 4; khoá 11 | không có hình | đạt | — | cos=√3/√7=0,6547, một chữ số thập phân: 0,7 |
| 5 | `l11d7-12` | must | 3; khoá 17 | khớp hình | nhẹ | `l11d7-12#/s3` | hình không vẽ SA⊥AB; đáp số 2 đúng; câu chữ s3 kết luận quá giả thiết |
| 6 | `l11d7-25` | must | 3; khoá 9 | khớp hình | đạt | — | ảnh tháp không ghi số đo; 10+√(36−8)=15,2915 |
| 7 | `l11d8-19` | must | 1; khoá 9 | khớp hình | đạt | — | AB⊥(BCC'B') nên CC' và CB' cùng vuông góc AB |
| 8 | `l11d9-16` | must | 3, 4; khoá 12–13 | khớp hình | đạt | — | hình 2: góc 60° trên mặt bên; h=x√2/2; V1/V2=7√2/18=0,550 |
| 9 | `l11d7-22` | figure | 1 | khớp hình | đạt | — | BD⊥SO, BD⊥OC: góc SOC |
| 10 | `l11d7-49` | figure | 2 | khớp hình | đạt | — | d(SA,BC)=4a; V=8a³ |
| 11 | `l11d7-50` | figure | 5 | khớp hình | đạt | — | d(SA,CD)=3a; V=2a³ |
| 12 | `l11d7-58` | figure | 2 | khớp hình | đạt | — | hình ghi 60° tại góc SAO (đề đã nêu); SO=√6; d(SA,BC)=2√42/7 |
| 13 | `l11d7-91` | figure | 1 | khớp hình | đạt | — | d=a; hình in nhầm hai nhãn C' (một nhãn phải là D'), không ảnh hưởng |
| 14 | `l11d7-92` | figure | 3 | khớp hình | đạt | — | d=2a; hình in nhầm nhãn như l11d7-91, không ảnh hưởng |
| 15 | `l11d7-98` | figure | 3 | khớp hình | đạt | — | tan=√21511/(115√2)=0,902 |
| 16 | `l11d7-14` | figure | 1 | khớp hình | đạt | — | AC' không vuông góc (ABC) |
| 17 | `l11d7-15` | figure | 2 | khớp hình | đạt | — | chóp cụt đều: BC≠B'C' |
| 18 | `l11d7-16` | figure | 3 | khớp hình | đạt | — | 2a; a√2; 2a; a√2 |
| 19 | `l11d7-9` | figure | 1 | khớp hình | đạt | — | BI⊥(SAC) nên AK⊥BI (hình không vẽ I, K) |
| 20 | `l11d7-10` | figure | 1 | khớp hình | đạt | — | BC⊥(SAB): hình chiếu của SC là SB |
| 21 | `l11d7-11` | figure | 3 | khớp hình | đạt | — | 60°; vuông góc; vuông góc; 45° |
| 22 | `l11d8-47` | figure | 7 | khớp hình | đạt | — | BD⊥AA' |
| 23 | `l11d8-51` | figure | 3 | khớp hình | đạt | — | 147·110/√(147²+110²)=88,07 |
| 24 | `l11d8-52` | figure | 3 | khớp hình | đạt | — | ảnh sọt minh hoạ; h=√7, V=49√7/3=43,21 |
| 25 | `l11d8-20` | figure | 1 | khớp hình | đạt | — | BC⊥(SAH) |
| 26 | `l11d8-28` | figure | 4 | khớp hình | đạt | — | tam giác SBD có ba góc nhọn |
| 27 | `l11d9-15` | figure | 1 | khớp hình | đạt | — | d=OA |
| 28 | `l11d9-7` | figure | 3, 4 | khớp hình | đạt | — | hình lăng trụ ở trang 4; cot=(5/2)/(15/2)=0,33 |
| 29 | `l11d9-9` | figure | 2 | khớp hình | đạt | — | mệnh đề sai là BC⊥SC |
| 30 | `l11d9-10` | figure | 2 | khớp hình | đạt | — | 33,7°; 66,9°; MN∥SO; AC⊥(SBD) |
| 31 | `l11d9-25` | figure | 2 | khớp hình | đạt | — | cos SAG=a√3/(3SA) khác cos SAB=a/(2SA) |
| 32 | `l11d9-20` | figure | 9, 10 | khớp hình | đạt | — | CB⊥(ABB'A'), d=4; đề và hình ở trang 10, kho ghi page 9 |

## Cần vá ĐỀ / ĐÁP ÁN / dữ liệu trong kho (không phải lỗi bước của AI)
| id | việc | căn cứ |
|---|---|---|
| `l11d4-218` | đáp án A → B | thiết diện MKNQ là hình thang vuông |
| `l11d7-46` | đáp án B → D | AD là đoạn vuông góc chung |
| `l11d7-93` | đáp án 0,65 → 0,7 | đề yêu cầu một chữ số thập phân |
| `l11d9-16` | đáp án 0,82 → 0,55; kèm hình 1, hình 2 (trang 4) | 7√2/18; các số liệu trên hình đã có đủ trong thân đề |
| `l11d8-19` | đổi phương án D hoặc chấp nhận cả A và D (chờ PO) | đề in có hai phương án đúng |
| `l11d7-29` | thêm vào thân đề: "E, G thuộc AB; F, H thuộc CD; EF, GH song song AD; DF = HC = x" hoặc kèm hình | chữ "DF", "HC", "x" chỉ có trên hình trang 5 |
| `l11d9-20` | page 9 → 10 | câu 31 và hình nằm ở trang 10 |

## Tệp vá lỗi bước
- `solutions/fix/REVIEW-AI4H.jsonl`: 1 dòng mức nhẹ (`l11d7-12#/s3`). Chưa áp.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-28 | Soát 32 bài đợt b5 (K-GEOSOL33) | (QC) Helen |
