# QC đối ảnh lời giải chép bằng mắt từ PDF (đủ 65/65)
Phiên bản: v1.01 · 2026-12-28 · (QC) Helen · K-GEOSOL63, K-GEOSOL65

Nguồn: `solutions/worklist/legacy-chep.jsonl` (65 dòng) đối với ảnh trang PDF trong `input-raw/` (pdftoppm 100 dpi; phóng 220 dpi một chỗ).

## Tóm tắt
| Lượt | Số bài | đạt | nhẹ | nặng |
|---|---|---|---|---|
| 1 (mẫu) | 25 | 22 | 2 | 1 |
| 1 (ngoài mẫu) | 5 | 4 | 0 | 1 |
| 2 | 35 | 35 | 0 | 0 |
| Tổng | 65 | 61 | 2 | 2 |

- 5 bài soát thêm ở lượt 1 (ngoài mẫu) nay được tính vào bảng.
- Nặng: `lop11c7-cdqhvgtk-p514-c53tht` (chép lời giải câu kề), `lop11c7-kddtt4-p388-c35choh` (bỏ dòng cuối). Lượt 2 (35 bài) không thấy thêm lỗi chép.
- Kết luận: 65 bài dùng được sau khi sửa 2 bài nặng và chạy lại `split_legacy`; không nhóm nào phải chép lại.
- Phát hiện ngoài việc chép: `lop11c7-kpnlq1-p399-c14choh` đáp án kho "C" trái lời giải nguồn (cos = 1/2, phương án B). Không tính vào số nặng của bản chép.
- Dựng lại công thức theo suy đoán: không thấy. Bản chép giữ cả lỗi của nguồn.

## Mẫu lượt 1
Seed `20261228` (script `sample.py`: đợt 1 = 9 bài đầu lấy 4, đợt 2 = 56 bài sau lấy 21; mỗi tệp ít nhất 1 bài trong từng đợt, còn lại ngẫu nhiên). Đợt 1 trong mẫu: 4; đợt 2: 21. Dạng: TN 22, TL 3. 65 bài này không có dạng đúng-sai.

1. oxyz-117
2. oxyz-121
3. oxyz-113
4. oxyz-118
5. lop11c7-cdqhvgtk-p12-c12choh
6. lop11c7-cdmnmtmc-p313-c158chol
7. lop11c7-kddtt4-p402-c49chok
8. lop11c7-qhvgtkgp-p91-c14choh
9. lop11c7-kpnlq1-p420-c28choh
10. lop11c7-cdbtvmck-p8-bt2tn
11. lop11c7-cdtnmchc-p8-vd5cho
12. lop11c7-bggtkg-p10-vd1chot
13. lop11c7-cdmtxmnt-p53-c35choh
14. lop11c7-cdqhvgtk-p271-c26chol
15. lop11c7-kddtt4-p274-c86choh
16. lop11c7-cdqhvgtk-p663-c15choh
17. lop11c7-cdqhvgtk-p662-c11choh
18. lop11c7-cdqhvgtk-p124-c21chot
19. lop11c7-cdmnmtmc-p248-c51mtcu
20. lop11c7-cdmnmtmc-p439-c17choh
21. lop11c7-cdqhvgtk-p514-c53tht
22. lop11c7-kddtt4-p194-c59
23. lop11c7-cdqhvgtk-p409-c75choh
24. lop11c7-cdmnmtmc-p233-c21tnh
25. lop11c7-cdqhvgtk-p271-c25chol

## Bảng từng bài
Trang = trang vật lý của PDF đã mở để đối lời giải. Lượt 2: với bài `oxyz-122`, bản chép không chép lại dòng nhắc đề đầu mỗi ý (không phải dòng lập luận, chấm đạt).

| # | id | tệp | trang | lượt | dạng | chấm | chỗ lệch |
|---|---|---|---|---|---|---|---|
| 1 | oxyz-113 | chuyen-de-vecto-va-he-truc-toa-do-trong-khong-gian-tu-co-ban-den-nang-cao.pdf | 315 | 1 (mẫu) | TN | đạt |  |
| 2 | oxyz-114 | tu-luan-va-trac-nghiem-vecto-va-he-truc-toa-do-trong-khong-gian-toan-12-knttvcs.pdf | 191 | 2 | TN | đạt |  |
| 3 | oxyz-115 | tu-luan-va-trac-nghiem-vecto-va-he-truc-toa-do-trong-khong-gian-toan-12-knttvcs.pdf | 238 | 2 | TN | đạt |  |
| 4 | oxyz-116 | tu-luan-va-trac-nghiem-vecto-va-he-truc-toa-do-trong-khong-gian-toan-12-knttvcs.pdf | 240 | 2 | TN | đạt |  |
| 5 | oxyz-117 | tu-luan-va-trac-nghiem-vecto-va-he-truc-toa-do-trong-khong-gian-toan-12-knttvcs.pdf | 240 | 1 (mẫu) | TN | đạt |  |
| 6 | oxyz-118 | chuyen-de-phuong-phap-toa-do-trong-khong-gian-toan-12-chuong-trinh-moi.pdf | 193–194 | 1 (mẫu) | TN | đạt |  |
| 7 | oxyz-120 | de-kiem-tra-theo-bai-hoc-chu-de-phuong-phap-toa-do-trong-khong-gian.pdf | 49 | 2 | TN | đạt |  |
| 8 | oxyz-121 | de-kiem-tra-theo-bai-hoc-chu-de-phuong-phap-toa-do-trong-khong-gian.pdf | 134 | 1 (mẫu) | TN | đạt |  |
| 9 | oxyz-122 | chuyen-de-phuong-phap-toa-do-trong-khong-gian-tu-co-ban-den-nang-cao.pdf | 114–115 | 2 | TL | đạt |  |
| 10 | lop11c7-bggtkg-p10-vd1chot | bai-giang-goc-trong-khong-gian.pdf | 10 | 1 (mẫu) | TN | đạt |  |
| 11 | lop11c7-cdbtvmck-p6-bt6cho | cac-dang-bai-tap-vdc-mat-cau-khoi-cau.pdf | 6–7 | 2 | TN | đạt |  |
| 12 | lop11c7-cdbtvmck-p8-bt2tn | cac-dang-bai-tap-vdc-mat-cau-khoi-cau.pdf | 8–9 | 1 (mẫu) | TN | nhẹ | Bỏ khung "Lưu ý" sau "Chọn B." (không đổi nghĩa toán); a^3 là lỗi nguồn, giữ đúng |
| 13 | lop11c7-cdmntmcd-p200-ltnoitiep | chuyen-de-mat-non-mat-tru-mat-cau-dang-viet-dong.pdf | 200 | 1 (ngoài mẫu) | TN | đạt |  |
| 14 | lop11c7-cdmnmtmc-p227-c9 | chuyen-de-mat-non-mat-tru-mat-cau-dang-viet-dong.pdf | 227–228 | 2 | TN | đạt |  |
| 15 | lop11c7-cdmnmtmc-p233-c21tnh | chuyen-de-mat-non-mat-tru-mat-cau-dang-viet-dong.pdf | 233 | 1 (mẫu) | TN | đạt |  |
| 16 | lop11c7-cdmnmtmc-p248-c52tnhd | chuyen-de-mat-non-mat-tru-mat-cau-dang-viet-dong.pdf | 249 | 2 | TN | đạt |  |
| 17 | lop11c7-cdmnmtmc-p248-c51mtcu | chuyen-de-mat-non-mat-tru-mat-cau-dang-viet-dong.pdf | 248 | 1 (mẫu) | TN | đạt |  |
| 18 | lop11c7-cdmnmtmc-p307-c145chol | chuyen-de-mat-non-mat-tru-mat-cau-dang-viet-dong.pdf | 307 | 2 | TN | đạt |  |
| 19 | lop11c7-cdmnmtmc-p313-c158chol | chuyen-de-mat-non-mat-tru-mat-cau-dang-viet-dong.pdf | 313 | 1 (mẫu) | TN | đạt |  |
| 20 | lop11c7-cdmnmtmc-p439-c17choh | chuyen-de-mat-non-mat-tru-mat-cau-dang-viet-dong.pdf | 439–440 | 1 (mẫu) | TN | đạt |  |
| 21 | lop11c7-cdqhvgtk-p12-c12choh | chuyen-de-quan-he-vuong-goc-trong-khong-gian-toan-11-knttvcs.pdf | 12–13 | 1 (mẫu) | TL | đạt |  |
| 22 | lop11c7-cdmnmtmc-p298-c127choh | chuyen-de-mat-non-mat-tru-mat-cau-dang-viet-dong.pdf | 299 | 2 | TN | đạt |  |
| 23 | lop11c7-cdmnmtmc-p322-c174choh | chuyen-de-mat-non-mat-tru-mat-cau-dang-viet-dong.pdf | 323 | 1 (ngoài mẫu) | TN | đạt |  |
| 24 | lop11c7-cdmnmtmc-p352-c228chol | chuyen-de-mat-non-mat-tru-mat-cau-dang-viet-dong.pdf | 353 | 1 (ngoài mẫu) | TN | đạt |  |
| 25 | lop11c7-cdmtxmnt-p53-c35choh | chuyen-de-mat-tron-xoay-mat-non-tru-cau-dang-viet-dong.pdf | 54 | 1 (mẫu) | TN | nhẹ | Dòng 7–8: B', K, E, A'B, A'B'BK nằm ngoài $…$ (chữ đúng, hiển thị sẽ lẫn kiểu) |
| 26 | lop11c7-cdqhvgtk-p113-c4choh | chuyen-de-quan-he-vuong-goc-trong-khong-gian-toan-11-knttvcs.pdf | 113 | 2 | TL | đạt |  |
| 27 | lop11c7-cdqhvgtk-p123-c19choh | chuyen-de-quan-he-vuong-goc-trong-khong-gian-toan-11-knttvcs.pdf | 124 | 2 | TL | đạt |  |
| 28 | lop11c7-cdqhvgtk-p124-c21chot | chuyen-de-quan-he-vuong-goc-trong-khong-gian-toan-11-knttvcs.pdf | 125 | 1 (mẫu) | TL | đạt |  |
| 29 | lop11c7-cdqhvgtk-p131-c30chot | chuyen-de-quan-he-vuong-goc-trong-khong-gian-toan-11-knttvcs.pdf | 131 | 2 | TL | đạt |  |
| 30 | lop11c7-cdqhvgtk-p235-c38choh | chuyen-de-quan-he-vuong-goc-trong-khong-gian-toan-11-knttvcs.pdf | 236 | 2 | TL | đạt |  |
| 31 | lop11c7-cdqhvgtk-p268-c21choh | chuyen-de-quan-he-vuong-goc-trong-khong-gian-toan-11-knttvcs.pdf | 268–269 | 2 | TN | đạt |  |
| 32 | lop11c7-cdqhvgtk-p271-c25chol | chuyen-de-quan-he-vuong-goc-trong-khong-gian-toan-11-knttvcs.pdf | 271 | 1 (mẫu) | TN | đạt |  |
| 33 | lop11c7-cdqhvgtk-p271-c26chol | chuyen-de-quan-he-vuong-goc-trong-khong-gian-toan-11-knttvcs.pdf | 272 | 1 (mẫu) | TN | đạt |  |
| 34 | lop11c7-cdqhvgtk-p376-c36choh | chuyen-de-quan-he-vuong-goc-trong-khong-gian-toan-11-knttvcs.pdf | 376 | 2 | TN | đạt |  |
| 35 | lop11c7-cdqhvgtk-p179-c41choh | chuyen-de-quan-he-vuong-goc-trong-khong-gian-toan-11-knttvcs.pdf | 179–180 | 2 | TN | đạt |  |
| 36 | lop11c7-cdqhvgtk-p409-c75choh | chuyen-de-quan-he-vuong-goc-trong-khong-gian-toan-11-knttvcs.pdf | 410 | 1 (mẫu) | TN | đạt |  |
| 37 | lop11c7-cdqhvgtk-p415-c82choh | chuyen-de-quan-he-vuong-goc-trong-khong-gian-toan-11-knttvcs.pdf | 416 | 2 | TN | đạt |  |
| 38 | lop11c7-cdqhvgtk-p514-c53tht | chuyen-de-quan-he-vuong-goc-trong-khong-gian-toan-11-knttvcs.pdf | 514 | 1 (mẫu) | TL | nặng | Chép lời giải của Câu 54 (lăng trụ đều cạnh đáy 2a) cho Câu 53 (cạnh đáy a): sai cả 2 dòng; `note` quy lỗi sai cho nguồn là không đúng |
| 39 | lop11c7-cdqhvgtk-p519-c66choh | chuyen-de-quan-he-vuong-goc-trong-khong-gian-toan-11-knttvcs.pdf | 519 | 2 | TL | đạt |  |
| 40 | lop11c7-cdqhvgtk-p523-c74choh | chuyen-de-quan-he-vuong-goc-trong-khong-gian-toan-11-knttvcs.pdf | 524 | 2 | TL | đạt |  |
| 41 | lop11c7-cdqhvgtk-p528-c81choh | chuyen-de-quan-he-vuong-goc-trong-khong-gian-toan-11-knttvcs.pdf | 529 | 2 | TL | đạt |  |
| 42 | lop11c7-cdqhvgtk-p662-c11choh | chuyen-de-quan-he-vuong-goc-trong-khong-gian-toan-11-knttvcs.pdf | 662 | 1 (mẫu) | TN | đạt |  |
| 43 | lop11c7-cdqhvgtk-p663-c15choh | chuyen-de-quan-he-vuong-goc-trong-khong-gian-toan-11-knttvcs.pdf | 663 | 1 (mẫu) | TN | đạt |  |
| 44 | lop11c7-cdtnmchc-p8-vd5cho | chuyen-de-trac-nghiem-mat-cau-hinh-cau-va-khoi-cau.pdf | 8–9 | 1 (mẫu) | TN | đạt |  |
| 45 | lop11c7-cdtnmchc-p14-vd10cho | chuyen-de-trac-nghiem-mat-cau-hinh-cau-va-khoi-cau.pdf | 14 | 2 | TN | đạt |  |
| 46 | lop11c7-kddtt4-p110-c14choh | khoi-da-dien-the-tich-443.pdf | 110–111 | 2 | TL | đạt |  |
| 47 | lop11c7-kddtt4-p137-c8chot | khoi-da-dien-the-tich-443.pdf | 137 | 2 | TL | đạt |  |
| 48 | lop11c7-kddtt4-p194-c59 | khoi-da-dien-the-tich-443.pdf | 194 | 1 (mẫu) | TN | đạt |  |
| 49 | lop11c7-kddtt4-p264-c72choh | khoi-da-dien-the-tich-443.pdf | 264–265 | 2 | TN | đạt |  |
| 50 | lop11c7-kddtt4-p271-c83cho | khoi-da-dien-the-tich-443.pdf | 272 | 1 (ngoài mẫu) | TN | đạt |  |
| 51 | lop11c7-kddtt4-p274-c86choh | khoi-da-dien-the-tich-443.pdf | 274 | 1 (mẫu) | TN | đạt |  |
| 52 | lop11c7-kddtt4-p306-c9tnh | khoi-da-dien-the-tich-443.pdf | 306 | 2 | TN | đạt |  |
| 53 | lop11c7-kddtt4-p388-c35choh | khoi-da-dien-the-tich-443.pdf | 389 | 1 (ngoài mẫu) | TN | nặng | Bỏ dòng cuối tính k = 1/6 (trang 389); `note` ghi sai là nguồn không viết |
| 54 | lop11c7-kddtt4-p398-c46cho | khoi-da-dien-the-tich-443.pdf | 399–400 | 2 | TN | đạt |  |
| 55 | lop11c7-kddtt4-p402-c49chok | khoi-da-dien-the-tich-443.pdf | 402–403 | 1 (mẫu) | TN | đạt |  |
| 56 | lop11c7-kddtt4-p403-c50chok | khoi-da-dien-the-tich-443.pdf | 403 | 2 | TN | đạt |  |
| 57 | lop11c7-kpnlq1-p216-vd10cho | kntt-phan-nhat-linh-qhvg-11.pdf | 216–217 | 2 | TL | đạt |  |
| 58 | lop11c7-kpnlq1-p399-c14choh | kntt-phan-nhat-linh-qhvg-11.pdf | 399 | 2 | TN | đạt | Bản chép đúng nguồn; đáp án kho "C" trái với lời giải (B), xem mục riêng |
| 59 | lop11c7-kpnlq1-p420-c28choh | kntt-phan-nhat-linh-qhvg-11.pdf | 420–421 | 1 (mẫu) | TN | đạt |  |
| 60 | lop11c7-kpnlq1-p562-c17chok | kntt-phan-nhat-linh-qhvg-11.pdf | 562 | 2 | TN | đạt |  |
| 61 | lop11c7-qhvgtkgp-p90-c12choh | quan-he-vuong-goc-trong-khong-gian-phep-chieu-vuong-goc-toan-11-canh-dieu.pdf | 90 | 2 | TN | đạt |  |
| 62 | lop11c7-qhvgtkgp-p91-c14choh | quan-he-vuong-goc-trong-khong-gian-phep-chieu-vuong-goc-toan-11-canh-dieu.pdf | 91 | 1 (mẫu) | TN | đạt |  |
| 63 | lop11c7-qhvgtkgp-p105-c35choh | quan-he-vuong-goc-trong-khong-gian-phep-chieu-vuong-goc-toan-11-canh-dieu.pdf | 106 | 2 | TN | đạt |  |
| 64 | lop11c7-qhvgtkgp-p243-c2choh | quan-he-vuong-goc-trong-khong-gian-phep-chieu-vuong-goc-toan-11-canh-dieu.pdf | 243 | 2 | TN | đạt |  |
| 65 | lop11c7-qhvgtkgp-p274-c50cho | quan-he-vuong-goc-trong-khong-gian-phep-chieu-vuong-goc-toan-11-canh-dieu.pdf | 275 | 2 | TN | đạt |  |

## Chỗ lệch: nguyên văn

### lop11c7-cdqhvgtk-p514-c53tht · parts[""] dòng 1–2 (thay cả hai) · nham-cau · nặng
- Nguồn: Câu 53, trang PDF 514: Đáy là tam giác đều cạnh $a$, suy ra diện tích đáy $B=\dfrac{a^2\sqrt3}{4}$. | $ABC.A'B'C'$ là khối lăng trụ đứng nên có chiều cao $h=AA'=a\sqrt3$. | Thể tích khối lăng trụ $ABC.A'B'C'$ là $V=B.h=\dfrac{a^2\sqrt3}{4}.a\sqrt3=\dfrac{3a^3}{4}$.
- Bản chép: Theo tính chất lăng trụ tam giác đều, đáy là tam giác đều $ABC$ và cạnh bên vuông góc với đáy. | Do đó áp dụng công thức $V=S_{\Delta ABC}.h=(2a)^2.\dfrac{\sqrt3}{4}.a\sqrt3=\dfrac{3a^3}{4}$.
- Đề nghị: Thay toàn bộ parts[""] bằng 3 dòng ở trường nguon (sau dấu hai chấm), rồi chạy lại split_legacy cho bài này

### lop11c7-cdqhvgtk-p514-c53tht · note · khac · vừa
- Nguồn: Nguồn Câu 53 không sai: 3a^3/4 đúng theo đề cạnh a
- Bản chép: chép nguồn từ trang PDF gốc (chuỗi cũ vỡ công thức); nguồn ghi 3a^3/4, tính đúng theo số đề là 3a^3
- Đề nghị: Bỏ đoạn "; nguồn ghi 3a^3/4, tính đúng theo số đề là 3a^3"

### lop11c7-kddtt4-p388-c35choh · parts[""] sau dòng 12 (thêm dòng 13) · thieu-dong · nặng
- Nguồn: $\Rightarrow k=\dfrac{V_{S.BMN}}{V_{S.ABC}}=\dfrac{SM}{SA}.\dfrac{SN}{SC}=\dfrac26.\dfrac24=\dfrac16$. (trang PDF 389)
- Bản chép: (không có; bản chép dừng ở: +) $\begin{cases}SH\perp DN\\SH\perp NB\end{cases}\Rightarrow SH\perp(DNB)\Rightarrow(SDN)\perp(DNB)\Rightarrow D\equiv M\Rightarrow SM=2$.)
- Đề nghị: Thêm đúng dòng ở trường nguon (bỏ phần "(trang PDF 389)") vào cuối, rồi chạy lại split_legacy cho bài này

### lop11c7-kddtt4-p388-c35choh · note · khac · vừa
- Nguồn: Nguồn CÓ viết bước tính k (trang PDF 389)
- Bản chép: chép nguồn từ trang PDF gốc (chuỗi cũ vỡ công thức); nguồn dừng ở SM=2, không viết bước tính tỉ số k
- Đề nghị: Bỏ đoạn "; nguồn dừng ở SM=2, không viết bước tính tỉ số k"

### lop11c7-cdbtvmck-p8-bt2tn · parts[""] sau dòng 6 · thieu-dong · nhẹ
- Nguồn: Lưu ý: Mặt phẳng trung trực của một cạnh bên cắt $O_1O_2$ tại $I$ là trung điểm của $O_1O_2$.
- Bản chép: (không có)
- Đề nghị: Tuỳ chọn: thêm dòng Lưu ý sau "Chọn B."

### lop11c7-cdmtxmnt-p53-c35choh · parts[""] dòng 7 · khac · nhẹ
- Nguồn: Ta có $\widehat{A'KB}=\widehat{A'B'B}=90^0$ => 4 điểm $A'$, $B'$, $K$, $B'$ nằm trên mặt cầu đường kính $A'B$.
- Bản chép: Ta có $\widehat{A'KB}=\widehat{A'B'B}=90^0$ => 4 điểm $A'$, B', K, B' nằm trên mặt cầu đường kính $A'B$.
- Đề nghị: Bọc $…$ cho B', K, B', A'B (giữ nguyên lỗi B' của nguồn)

### lop11c7-cdmtxmnt-p53-c35choh · parts[""] dòng 8 · khac · nhẹ
- Nguồn: Vậy mặt cầu ngoại tiếp tứ diện $A'B'BK$ có tâm $E$ là trung điểm $A'B$ và bán kính $R=\dfrac12A'B=\dfrac{a\sqrt{21}}{2}$
- Bản chép: Vậy mặt cầu ngoại tiếp tứ diện A'B'BK có tâm E là trung điểm A'B và bán kính $R=\dfrac12A'B=\dfrac{a\sqrt{21}}{2}$
- Đề nghị: Bọc $…$ cho A'B'BK, E, A'B

### lop11c7-kpnlq1-p399-c14choh · items.answer (ngoài legacy-chep) · khac · nặng
- Nguồn: Trang PDF 399, Câu 14: lời giải kết luận "Vậy côsin của góc giữa hai mặt phẳng $(ABCD)$ và $(ABC')$ bằng $\dfrac12$." (phương án B); phương án được gạch chân trên trang là C ($60^0$)
- Bản chép: Bản chép đúng nguồn (cos = 1/2); đáp án kho và final của dòng cu- là "C"
- Đề nghị: Người soạn đề xác nhận đổi đáp án sang B; câu hỏi hỏi côsin nên C (60°) là số đo góc, không phải côsin

## Phần chưa kiểm
- Không còn bài nào chưa đối ảnh.
- Hình vẽ, bảng biến thiên của nguồn không thuộc phạm vi so.
- Không giải lại toán; đáp án kho chỉ được so thoáng với kết luận của lời giải, chưa soát có hệ thống.
- Một người đối một lần bằng mắt trên ảnh 100 dpi: sai khác rất nhỏ (dấu phẩy trên, chỉ số) vẫn có thể lọt.

Tệp đề nghị sửa: `solutions/fix/REVIEW-CHEP1.jsonl` (8 dòng). Chưa áp.

## Lịch sử
- v1.01 · 2026-12-28 · đối nốt 35 bài, bảng đủ 65, tính lại tóm tắt; thêm 1 dòng vá về đáp án kho · (QC) Helen
- v1.00 · 2026-12-28 · bản đầu (mẫu 25 + 5) · (QC) Helen
