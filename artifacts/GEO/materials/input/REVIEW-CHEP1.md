# QC đối ảnh lời giải chép bằng mắt từ PDF (mẫu 25/65)
Phiên bản: v1.00 · 2026-12-28 · (QC) Helen · K-GEOSOL63

Nguồn: `solutions/worklist/legacy-chep.jsonl` (65 dòng) đối với ảnh trang PDF trong `input-raw/` (pdftoppm 100 dpi; phóng 220 dpi một chỗ).

## Tóm tắt
| Kết quả mẫu | Số bài |
|---|---|
| đạt | 22 |
| nhẹ | 2 |
| nặng | 1 |
| Tổng | 25 |

- Số bài nặng 1/25, dưới ngưỡng 3/25 nên không mở rộng mẫu thêm 15 bài.
- Ngoài mẫu (không tính vào tỉ lệ): đối ảnh thêm 5 bài mà `note` nêu lỗi nguồn hoặc đọc chữ thấy nghi; 1 bài nặng: `lop11c7-kddtt4-p388-c35choh` (bỏ dòng kết luận k = 1/6, `note` ghi sai là nguồn không viết). 4 bài còn lại khớp ở chỗ đã soát.
- Kết luận cho 65 bài: dùng được sau khi sửa 2 bài nặng (`lop11c7-cdqhvgtk-p514-c53tht`, `lop11c7-kddtt4-p388-c35choh`); không nhóm tệp hay đợt nào phải chép lại cả nhóm. 35 bài chưa đối ảnh.
- Dựng lại công thức theo suy đoán: không thấy dấu hiệu trong các trang đã mở. Bản chép giữ cả lỗi của nguồn (`==`, "cận", "Ta có lại có", a^3, S.MPN, "quềntục", GH = 3/2, A'H'^2, A' thay cho A'').
- Rủi ro thấy được: (1) lấy nhầm câu liền kề gần giống; (2) bỏ dòng cuối. Cả hai đi kèm `note` đổ lỗi cho nguồn, nên `note` "nguồn ..." không được coi là bằng chứng đã kiểm.

## Mẫu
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
Trang = trang vật lý của PDF đã mở để đối lời giải.

| # | id | tệp | trang | đợt | dạng | chấm | chỗ lệch |
|---|---|---|---|---|---|---|---|
| 1 | oxyz-117 | tu-luan-va-trac-nghiem-vecto-va-he-truc-toa-do-trong-khong-gian-toan-12-knttvcs.pdf | 240 | 1 | TN | đạt |  |
| 2 | oxyz-121 | de-kiem-tra-theo-bai-hoc-chu-de-phuong-phap-toa-do-trong-khong-gian.pdf | 134 | 1 | TN | đạt |  |
| 3 | oxyz-113 | chuyen-de-vecto-va-he-truc-toa-do-trong-khong-gian-tu-co-ban-den-nang-cao.pdf | 315 | 1 | TN | đạt |  |
| 4 | oxyz-118 | chuyen-de-phuong-phap-toa-do-trong-khong-gian-toan-12-chuong-trinh-moi.pdf | 193–194 | 1 | TN | đạt |  |
| 5 | lop11c7-cdqhvgtk-p12-c12choh | chuyen-de-quan-he-vuong-goc-trong-khong-gian-toan-11-knttvcs.pdf | 12–13 | 2 | TL | đạt |  |
| 6 | lop11c7-cdmnmtmc-p313-c158chol | chuyen-de-mat-non-mat-tru-mat-cau-dang-viet-dong.pdf | 313 | 2 | TN | đạt |  |
| 7 | lop11c7-kddtt4-p402-c49chok | khoi-da-dien-the-tich-443.pdf | 402–403 | 2 | TN | đạt |  |
| 8 | lop11c7-qhvgtkgp-p91-c14choh | quan-he-vuong-goc-trong-khong-gian-phep-chieu-vuong-goc-toan-11-canh-dieu.pdf | 91 | 2 | TN | đạt |  |
| 9 | lop11c7-kpnlq1-p420-c28choh | kntt-phan-nhat-linh-qhvg-11.pdf | 420–421 | 2 | TN | đạt |  |
| 10 | lop11c7-cdbtvmck-p8-bt2tn | cac-dang-bai-tap-vdc-mat-cau-khoi-cau.pdf | 8–9 | 2 | TN | nhẹ | Bỏ khung "Lưu ý" sau "Chọn B." (không đổi nghĩa toán); a^3 là lỗi nguồn, giữ đúng |
| 11 | lop11c7-cdtnmchc-p8-vd5cho | chuyen-de-trac-nghiem-mat-cau-hinh-cau-va-khoi-cau.pdf | 8–9 | 2 | TN | đạt |  |
| 12 | lop11c7-bggtkg-p10-vd1chot | bai-giang-goc-trong-khong-gian.pdf | 10 | 2 | TN | đạt |  |
| 13 | lop11c7-cdmtxmnt-p53-c35choh | chuyen-de-mat-tron-xoay-mat-non-tru-cau-dang-viet-dong.pdf | 54 | 2 | TN | nhẹ | Dòng 7–8: B', K, E, A'B, A'B'BK nằm ngoài $…$ (chữ đúng, hiển thị sẽ lẫn kiểu) |
| 14 | lop11c7-cdqhvgtk-p271-c26chol | chuyen-de-quan-he-vuong-goc-trong-khong-gian-toan-11-knttvcs.pdf | 272 | 2 | TN | đạt |  |
| 15 | lop11c7-kddtt4-p274-c86choh | khoi-da-dien-the-tich-443.pdf | 274 | 2 | TN | đạt |  |
| 16 | lop11c7-cdqhvgtk-p663-c15choh | chuyen-de-quan-he-vuong-goc-trong-khong-gian-toan-11-knttvcs.pdf | 663 | 2 | TN | đạt |  |
| 17 | lop11c7-cdqhvgtk-p662-c11choh | chuyen-de-quan-he-vuong-goc-trong-khong-gian-toan-11-knttvcs.pdf | 662 | 2 | TN | đạt |  |
| 18 | lop11c7-cdqhvgtk-p124-c21chot | chuyen-de-quan-he-vuong-goc-trong-khong-gian-toan-11-knttvcs.pdf | 125 | 2 | TL | đạt |  |
| 19 | lop11c7-cdmnmtmc-p248-c51mtcu | chuyen-de-mat-non-mat-tru-mat-cau-dang-viet-dong.pdf | 248 | 2 | TN | đạt |  |
| 20 | lop11c7-cdmnmtmc-p439-c17choh | chuyen-de-mat-non-mat-tru-mat-cau-dang-viet-dong.pdf | 439–440 | 2 | TN | đạt |  |
| 21 | lop11c7-cdqhvgtk-p514-c53tht | chuyen-de-quan-he-vuong-goc-trong-khong-gian-toan-11-knttvcs.pdf | 514 | 2 | TL | nặng | Chép lời giải của Câu 54 (lăng trụ đều cạnh đáy 2a) cho Câu 53 (cạnh đáy a): sai cả 2 dòng; `note` quy lỗi sai cho nguồn là không đúng |
| 22 | lop11c7-kddtt4-p194-c59 | khoi-da-dien-the-tich-443.pdf | 194 | 2 | TN | đạt |  |
| 23 | lop11c7-cdqhvgtk-p409-c75choh | chuyen-de-quan-he-vuong-goc-trong-khong-gian-toan-11-knttvcs.pdf | 410 | 2 | TN | đạt |  |
| 24 | lop11c7-cdmnmtmc-p233-c21tnh | chuyen-de-mat-non-mat-tru-mat-cau-dang-viet-dong.pdf | 233 | 2 | TN | đạt |  |
| 25 | lop11c7-cdqhvgtk-p271-c25chol | chuyen-de-quan-he-vuong-goc-trong-khong-gian-toan-11-knttvcs.pdf | 271 | 2 | TN | đạt |  |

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

## Phần chưa kiểm
- 35/65 bài không đối ảnh. 40 bài ngoài mẫu đã đọc chữ (đề so với bản chép, kết quả cuối so đáp án); cách này không bắt được dòng giữa bị bỏ hay kí hiệu sai không đổi kết quả.
- Hình vẽ, bảng biến thiên của nguồn không thuộc phạm vi so.
- Không giải lại toán; không soát các dòng `cu-` ngoài việc đọc dòng của bài nhầm câu.
- Cỡ mẫu nhỏ: 1/25 không loại trừ còn bài nặng trong 35 bài chưa đối. Nên đối ảnh nốt trước khi đưa cho giáo viên.

Tệp đề nghị sửa: `solutions/fix/REVIEW-CHEP1.jsonl` (7 dòng). Chưa áp.

## Lịch sử
- v1.00 · 2026-12-28 · bản đầu · (QC) Helen
