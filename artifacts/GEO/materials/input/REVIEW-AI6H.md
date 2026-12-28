# REVIEW-AI6H — soát lời giải AI đợt b7: 12 bài có cờ / tự chọn cách hiểu và mẫu 26 bài trắc nghiệm, đúng/sai (K-GEOSOL42)
Phiên bản: v1.00 · 2026-12-28

## Tóm tắt
- Đã soát 38/38 bài. Chỉ báo lỗi, không sửa dữ liệu, không áp tệp vá.
- 12 bài `must`: bản in tự thiếu 3 (`l11d3-5`, `l11d3-103`, `l11d4-37`) · bản in tự sai 2 (`l11d4-45`, `l11d4-44`) · cách hiểu khớp bản in (và hình) 7 · kho gõ lệch 0 · cần hình 0 · AI sai 0.
- Mẫu 26: QC tự giải trước khi mở `final`, khớp 26/26 (68 đáp án đơn vị: 14 bài đúng/sai × 4 ý + 12 trắc nghiệm).
- Verdict 38 bài: đạt 35 · nhẹ 3 · vừa 0 · nặng 0.

## Phạm vi và cách kiểm
- Lời giải `solutions/ai/b7.jsonl`; đề `items/{lop11d3,lop11d4,lop11}.jsonl`; bản in: ảnh trang 80–110 dpi từ `input-raw/lop11/`, cắt 220 dpi ở `l11d4-45`.
- 12 bài `must`: đối ảnh trang, đọc hết các bước; số tính lại bằng tay theo từng bước, máy (numpy) cho `l11d3-103` ý c.
- 26 bài mẫu: tự giải từ đề trong kho (suy luận hình học; sympy cho `l11d4-153`, `-164`, `-52`), rồi mới so và đọc các bước.

## Bảng 12 bài `must`
| id | tệp, trang | AI ra | kho ghi | bản in ghi | QC tính | nguyên nhân | verdict |
|---|---|---|---|---|---|---|---|
| `l11d3-5` | Thi thử HK2 05, 12 | a: chưa có I; b: 4a√22/11 | đề có (SHI), không định nghĩa I | y như kho, không hình, không định nghĩa I | b: 4a√22/11; a chỉ đúng khi I là chiếu của H trên CD | bản in tự thiếu | đạt |
| `l11d3-103` | Minh Khai HK2, 10 | a c/m; b, c: chưa có K (điều kiện 30°; a√3/18) | dùng K, không định nghĩa | y như kho, không hình, không định nghĩa K | điều kiện K trung điểm cạnh đáy: 30°; a√3/18 | bản in tự thiếu | đạt |
| `l11d3-135` | Toàn tập QHVG, 59 | SSĐS | 4 ý như in | d: "tan số đo góc phẳng nhị diện [S,BD,E] bằng √6"; hình phía trên thuộc Câu 12 | SSĐS: E khác phía H qua BD, nhị diện tù, tan = −√6 | cách hiểu khớp bản in (đúng định nghĩa nhị diện; người ra đề có thể định ý góc nhọn) | đạt |
| `l11d4-37` | Phân dạng 11, 43 | B | không có chữ "đứng" | Câu 3: không có chữ "đứng", không hình, không tô đỏ | B (√6a³) khi là lăng trụ đứng | bản in tự thiếu | đạt |
| `l11d4-45` | Phân dạng 11, 46 | B | (ABC) và (BCC'B') | Câu 14 (cắt 220 dpi): (ABC) và (BCC'B'), y như kho | theo chữ in: mâu thuẫn; (ABC') với (BCC'B'): 3a³√15/20 (B); thử (ABC') với (ABC): 3√3a³/8, không phương án nào | bản in tự sai (AI đoán "kho mất dấu phẩy" là sai) | nhẹ |
| `lop11-062` | Sở Thanh Hoá, 8 | 90°; arctan2; arctan√2 / 2a√5/5 / 2a/3 | "góc giữa cạnh bên và mặt đáy" | y như kho, không hình; không nêu cạnh bên nào | như AI | cách hiểu khớp bản in | đạt |
| `l11d4-44` | Phân dạng 11, 46 | B | 2a³ | Câu 11: in 2a³, y như kho | hiểu 2a²: 3√3a³ (B) | bản in tự sai (thứ nguyên) | đạt |
| `lop11-038` | Ngô Quyền, 14 | 19,2 m; 360 m³ | tháp: hộp 5×5×12, cạnh bên chóp 8 | y như kho + "các mặt bên là các tam giác cân chung đỉnh"; ảnh tháp không thêm số đo | 19,18→19,2; 359,8→360 | cách hiểu khớp bản in và hình | đạt |
| `l11d3-88` | Vĩnh Linh, 4 | 117,3°; 132,5 m | đáy 180, khoảng cách tới cạnh đáy 133 | y như kho; Hình 4.26: 133 m là đoạn SI ⊥ BC | 117,25°; 132,53 m | cách hiểu khớp bản in và hình | đạt |
| `l11d3-136` | Toàn tập QHVG, 60 | ĐĐSS | 4 ý như in | đề trang 59–60; hình chỉ vẽ A, B, C, S, H, M, không thêm dữ kiện | ĐĐSS | cách hiểu khớp bản in và hình | đạt |
| `l11d3-102` | Minh Khai HK2, 7 | c/m; arcsin(√3/4); 7a√3/24 | c không nhắc lại SO | y như kho: SO=a√3 nêu ở ý b, không hình | như AI (c dùng SO của ý b) | cách hiểu khớp bản in | đạt |
| `l11d4-43` | Phân dạng 11, 46 | A (2√2) | BB' chưa biết, d = √7/7 | Câu 10 y như kho | 8 bước kiểm tay đúng từng bước; 13x²−40x−48=0, x=4, V=2√2 | cách hiểu khớp bản in | đạt |

## Bảng 26 bài mẫu
| id | dạng | QC tự giải | AI ra | khớp | verdict | lỗi bước |
|---|---|---|---|---|---|---|
| `l11d3-0` | đúng/sai | ĐSĐĐ | ĐSĐĐ | có | đạt | — |
| `l11d3-105` | đúng/sai | SĐĐĐ | SĐĐĐ | có | đạt | — |
| `l11d3-132` | đúng/sai | SĐĐĐ | SĐĐĐ | có | đạt | — |
| `l11d3-134` | đúng/sai | SĐSS | SĐSS | có | đạt | — |
| `l11d3-137` | đúng/sai | SĐSĐ | SĐSĐ | có | đạt | — |
| `l11d3-138` | đúng/sai | SSSĐ | SSSĐ | có | đạt | — |
| `l11d3-139` | đúng/sai | SSĐS | SSĐS | có | đạt | — |
| `l11d3-141` | đúng/sai | ĐĐSĐ | ĐĐSĐ | có | đạt | — |
| `l11d3-2` | đúng/sai | ĐSSS | ĐSSS | có | đạt | — |
| `l11d3-20` | đúng/sai | ĐĐĐS | ĐĐĐS | có | nhẹ | `l11d3-20#d/s3` toạ độ (lớp 12) trong lời giải |
| `l11d3-21` | đúng/sai | ĐĐSS | ĐĐSS | có | nhẹ | `l11d3-21#c/s2` ký hiệu P=(B+C+2D)/4, "nói chung" |
| `l11d3-24` | đúng/sai | ĐSSS | ĐSSS | có | đạt | — |
| `l11d3-91` | đúng/sai | ĐĐSĐ | ĐĐSĐ | có | đạt | — |
| `l11d3-99` | đúng/sai | ĐSĐS | ĐSĐS | có | đạt | — |
| `l11d4-1` | TN | A | A | có | đạt | — |
| `l11d4-144` | TN | A | A | có | đạt | — |
| `l11d4-145` | TN | C | C | có | đạt | — |
| `l11d4-149` | TN | B | B | có | đạt | — |
| `l11d4-153` | TN | C | C | có | đạt | — |
| `l11d4-154` | TN | D | D | có | đạt | — |
| `l11d4-164` | TN | D | D | có | đạt | — |
| `l11d4-31` | TN | A | A | có | đạt | — |
| `l11d4-36` | TN | C | C | có | đạt | — |
| `l11d4-40` | TN | D | D | có | đạt | — |
| `l11d4-52` | TN | D | D | có | đạt | — |
| `l11d4-54` | TN | C | C | có | đạt | — |

Ghi nhận không tính lỗi: `l11d3-138` lặp nguyên một lập luận cho cả 4 ý (gộp được); `l11d3-24` cả ý c và d đều sai là đúng theo đề (IJ=3, MN=4).

## Ước lượng cho phần chưa soát (ƯỚC LƯỢNG, không phải số đo)
- `b7.jsonl` có 80 bài TN / đúng sai không cờ (brief ghi 78); 3 bài đã soát ở bảng `must`, 26 ở mẫu, còn 51 chưa ai kiểm.
- Tỉ lệ khớp trên mẫu 26/26. Ước lượng điểm: gần 0 bài sai; cận trên 95 % theo quy tắc 3/n là khoảng 11 % số bài (khoảng 6 trong 51). QC cũng là mô hình AI nên lỗi cùng kiểu (nhất là lỗi hiểu đề) có thể lọt cả hai; khoá in vẫn là bằng chứng mạnh hơn.

## Việc C — bảng khoá trong tệp nguồn
- Ba tệp nhiều bài nhất (Phân dạng 11: 15 bài, trang 61–62; Toàn tập QHVG: 8 bài, trang 71–72; Bổ trợ quan hệ song song: 4 bài, trang 49–50): KHÔNG có bảng khoá ở trang cuối.
- Phân dạng 11 có đáp án tô đỏ rải rác ngay trên đề (thấy ở trang 33, 34, 43, 46). Không câu nào trong 38 bài được tô. Đội nên quét màu chữ để bổ sung `answer` cho các bài khác của tệp.
- Tệp Hoàng Văn Thụ (`de-hoc-ky-2-toan-11-nam-2023-2024-...`): **bảng khoá trang 5**, 4 mã đề. Đề in (trang 1–3) là mã 102 (khớp cả ba câu đúng/sai). `l11d3-91` khoá ĐĐSĐ = AI ĐĐSĐ. Đây là bài duy nhất trong 38 bài so được với khoá in: khớp 1/1. Nên ghép mã 102 cho cả các bài TN của đề này trong kho.
- Bảng khoá khác không phủ bài của lượt này: Thi thử 05 trang 16 (chỉ phần trắc nghiệm; `l11d3-5` là tự luận); Vĩnh Linh trang 9–15 (mã 163/262/364, `l11d3-88` thuộc mã 001); Marie Curie trang 7 (chỉ đáp số trả lời ngắn của đề tham khảo chứa `l11d3-105`, không có đúng/sai).

## Danh sách vá kho (`solfix/REVIEW-AI6H.jsonl`, chưa áp)
- `l11d3-91`: `answer` = ĐĐSĐ (ghi theo dạng "a) Đúng b) Đúng c) Sai d) Đúng") · `source_label` Câu 2 → Câu 3 · `note` bỏ câu lặp · `has_figure` = true.
- Ngoài 38 bài: `l11d3-91` không phải bài duy nhất có note 'không ghép được' (`l11d3-49` cũng có cụm này, QC chưa mở); người giữ kho nên rà.
- Không vá đề cho bản in tự thiếu / tự sai (`l11d3-5`, `l11d3-103`, `l11d4-37`, `l11d4-45`, `l11d4-44`): kho chép đúng bản in; cần người quyết có ghi chú hoặc sửa đề khi đưa vào sản phẩm.

## Lỗi bước của AI (`solutions/fix/REVIEW-AI6H.jsonl`, chưa áp)
| địa chỉ | loại | mức |
|---|---|---|
| `l11d3-20#d/s3` | ngoai-chuong-trinh | nhe |
| `l11d3-21#c/s2` | ngoai-chuong-trinh | nhe |
| `l11d4-45#s1` | can-cu-sai | nhe |
| `l11d4-45#s3` | ngoai-chuong-trinh | nhe |

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-28 | Soát 38 bài đợt b7, hai tệp vá | (QC) Helen |
