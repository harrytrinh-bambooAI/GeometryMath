# REVIEW-AI3 — soát độc lập lời giải AI đợt b4 (K-GEOSOL28)
Phiên bản: v1.00 · 2026-12-28

## Tóm tắt
- Đã soát 43/43 bài (13 bắt buộc + 30 mẫu). Chỉ báo lỗi; không sửa dữ liệu, không áp tệp vá.

| Nhóm | Nặng | Vừa | Nhẹ | Đạt |
|---|---|---|---|---|
| Mẫu 30 | 0 (0,0%) | 0 (0,0%) | 0 (0,0%) | 30 (100%) |
| Bắt buộc 13 | 1 (7,7%) | 0 (0,0%) | 0 (0,0%) | 12 (92,3%) |

- Bài nặng duy nhất: `l11d3-84`. Gốc lỗi là items gõ mất chữ "đường thẳng"; AI đổi từ đáp án đúng (ĐĐSS) sang ĐSSS.
- Tệp vá (chưa áp): `solutions/fix/REVIEW-AI3.jsonl`, 5 dòng, đều của `l11d3-84`.

## Nhóm bắt buộc
| id | AI ra | đề / đáp án (items) | QC tính | đề gõ đúng bản in? | kết luận |
|---|---|---|---|---|---|
| `lop11-048` | a³; 8√618a/103 | như AI | như AI | đúng (trang 4) | AI đúng; đáp số không gọn là đúng |
| `l11d3-31` | ĐĐĐS | ĐĐĐĐ | ĐĐĐS | đúng (trang 6, mã 269) | AI đúng, đáp án nguồn sai ý d |
| `l11d3-44` | ĐĐĐS | ĐĐĐS | ĐĐĐS | đúng (trang 3) | AI đúng |
| `l11d3-62` | SSSĐ | SSĐĐ | SSSĐ | đúng (trang 2, mã 111) | AI đúng, đáp án nguồn sai ý c |
| `l11d3-40` | SĐĐS | SĐĐS | SĐĐS | chữ đúng; thiếu dữ kiện trên hình (AB=10,5; BC=8,5) | AI đúng |
| `l11d3-81` | SĐSS | SĐSS | SĐSS | đúng (trang 2) | AI đúng |
| `l11d3-84` | ĐSSS (lần đầu ĐĐSS) | ĐSSS | ĐĐSS | SAI: mất chữ "đường thẳng" ở ý b | lần đầu đúng; bản cuối sai; đáp án nguồn sai ý b |
| `lop11-004` | √2/3; 60° | như AI | như AI | không đối chiếu | đúng |
| `lop11-006` | √3a³/3; 30°; √21a/21 | như AI | như AI | không đối chiếu | đúng |
| `lop11-013` | √3a³/12; 3a/4 | như AI | như AI | không đối chiếu | đúng |
| `lop11-043` | 37,8°; √3a | ≈38°; √3a | như AI | không đối chiếu | đúng |
| `lop11-044` | √2a³/3; √26a/26 | √2a³/3; √2a/(2√13) | như AI | không đối chiếu | đúng (hai dạng bằng nhau) |
| `lop11-068` | 60°; 2√42a/7; 4√26a/13 | như AI | như AI | không đối chiếu | đúng |

- `l11d3-84` ý b: theo câu chữ in ("đường thẳng SC") và cách dùng của SGK (hình chiếu của đường thẳng là đường thẳng) thì Đúng. Lần giải đầu hợp lý hơn.

## Cần vá ĐỀ hoặc ĐÁP ÁN trong kho (không phải lỗi bước của AI)
| id | việc | căn cứ |
|---|---|---|
| `l11d3-31` | đáp án d: Đúng → Sai | tam giác SBC vuông tại B; items chép đúng bảng đáp án mã 269 |
| `l11d3-62` | đáp án c: Đúng → Sai | V=√3a³/3; items chép đúng bảng đáp án mã 111 |
| `l11d3-84` | stem b thêm "đường thẳng"; đáp án b: Sai → Đúng | trang 2 mã 1013; bảng đáp án mã 1013 ghi ĐSSS |
| `l11d3-40` | stem thêm AB=10,5 cm; BC=8,5 cm (hoặc kèm hình) | hình ở trang 2 mã 111; kết luận bốn ý không đổi |

## Loại lỗi lặp lại
- Lỗi AI: không có loại lặp (một bài nặng duy nhất).
- Đầu vào `lop11d3`: gõ lại làm mất chữ hoặc dữ kiện hình (`l11d3-84`, `l11d3-40`).
- Đầu vào `lop11d3`: bảng đáp án nguồn sai (`l11d3-31`, `l11d3-62`, `l11d3-84`).

## Ước lượng trên 120 bài (ƯỚC LƯỢNG, không phải số đo)
- 13 bài rủi ro cao đã soát hết: 1 nặng. 107 bài còn lại: mẫu 30 không có lỗi.
- Điểm ước lượng: khoảng 1/120 bài nặng. Cận trên thận trọng (quy tắc 3/n, 95%) cho 107 bài ngoài nhóm bắt buộc khoảng 10%, tức tối đa khoảng 12/120.
- Giới hạn: bài mẫu khớp đáp án và không đọc thấy thiếu dữ kiện thì không mở trang nguồn, nên chưa loại trừ lỗi gõ đề kiểu `l11d3-84` mà máy vẫn báo khớp.

## Bảng 43 bài
Địa chỉ lỗi: `<id>#<part>/<sid>`.

| # | id | nhóm | verdict | bước lỗi | mô tả / phép kiểm |
|---|---|---|---|---|---|
| 1 | `lop11-048` | bắt buộc | đạt | — | a: a³; b: AH²=96a²/103, d=2AH=8√618a/103 (sympy). Đề in trang 4 khớp. |
| 2 | `l11d3-31` | bắt buộc | đạt | — | d: tan SCB=√3, BC không vuông góc SC. Đáp án mã 269 ghi Đ cả 4 ý: đáp án nguồn sai. |
| 3 | `l11d3-44` | bắt buộc | đạt | — | d: BD⊥SA chỉ khi M≡A; đề in không cho. Lập luận đúng. |
| 4 | `l11d3-62` | bắt buộc | đạt | — | tan α=4√3/3; góc SC 49,1°; V=√3a³/3; SB⊥AC. Đáp án mã 111 ghi c Đúng: đáp án nguồn sai. |
| 5 | `l11d3-40` | bắt buộc | đạt | — | 51,0° / 44,0° / 6,61 cm / 51,1°. Kết luận đúng. Hình in cho AB=10,5, BC=8,5 (items bỏ mất). |
| 6 | `l11d3-81` | bắt buộc | đạt | — | c đúng khi và chỉ khi đáy vuông; d đúng khi và chỉ khi BC=BF. Đề in khớp. Lập luận đúng. |
| 7 | `l11d3-84` | bắt buộc | nặng | `l11d3-84#b/s1`, `#b/s2`, `#b/result`, `final`, `flag` | Ý b sai do items mất chữ "đường thẳng"; a Đ, c S, d S đúng (góc SDA=60°, SDB=45°). |
| 8 | `lop11-004` | bắt buộc | đạt | — | V=√2/3; góc nhị diện 60° (sympy). |
| 9 | `lop11-006` | bắt buộc | đạt | — | V=√3a³/3; 30°; d=√21a/21 (sympy). |
| 10 | `lop11-013` | bắt buộc | đạt | — | SO=a; V=√3a³/12; d=3a/4 (sympy). |
| 11 | `lop11-043` | bắt buộc | đạt | — | 37,76°; d=√3a (sympy). Đề đáp "≈38°". |
| 12 | `lop11-044` | bắt buộc | đạt | — | V=√2a³/3; d=a/√26 (sympy), bằng dạng của đề. |
| 13 | `lop11-068` | bắt buộc | đạt | — | 60°; 2√42a/7; 4√26a/13 (sympy). |
| 14 | `l11d3-64` | mẫu | đạt | — | SO=√33a/3; cos=2√15/15. |
| 15 | `l11d3-52` | mẫu | đạt | — | V=√3a³/24; 30°; √3a³/32. |
| 16 | `lop11c7-lvd-p65-rnluynln3c23` | mẫu | đạt | — | Đối chiếu từng bước và phép tính: không thấy lỗi. |
| 17 | `lop11c7-lvd-p48-nhm2b19` | mẫu | đạt | — | Đối chiếu từng bước và phép tính: không thấy lỗi. |
| 18 | `l11d3-59` | mẫu | đạt | — | AH=√66a/11; cos=2√22/11. |
| 19 | `lop11c7-lvd-p55-rnluynln1c18` | mẫu | đạt | — | Đối chiếu từng bước và phép tính: không thấy lỗi. |
| 20 | `lop11c7-ttqhvg-p23-c7` | mẫu | đạt | — | Đối chiếu từng bước và phép tính: không thấy lỗi. |
| 21 | `l11d10-1` | mẫu | đạt | — | Đối chiếu từng bước và phép tính: không thấy lỗi. |
| 22 | `lop11-275` | mẫu | đạt | — | Đối chiếu từng bước và phép tính: không thấy lỗi. |
| 23 | `lop11c7-lvd-p55-rnluynln1c20` | mẫu | đạt | — | Đối chiếu từng bước và phép tính: không thấy lỗi. |
| 24 | `l11d3-82` | mẫu | đạt | — | Đối chiếu từng bước và phép tính: không thấy lỗi. |
| 25 | `lop11-266` | mẫu | đạt | — | Đối chiếu từng bước và phép tính: không thấy lỗi. |
| 26 | `lop11c7-lvd-p65-rnluynln3c26` | mẫu | đạt | — | R²=5a²/4. |
| 27 | `lop11c7-lvd-p65-rnluynln3c18` | mẫu | đạt | — | Đối chiếu từng bước và phép tính: không thấy lỗi. |
| 28 | `lop11c7-lvd-p69-rnluync17` | mẫu | đạt | — | R²=4a²/3. Cụm "hình chiếu hình chóp" là lỗi của bản in, items gõ đúng. |
| 29 | `lop11c7-nnd-p7-btptrcnghimc10` | mẫu | đạt | — | Trải hình: SB'=(√3−1)a; t=4−2√3. |
| 30 | `l11d3-35` | mẫu | đạt | — | Đối chiếu từng bước và phép tính: không thấy lỗi. |
| 31 | `l11d3-94` | mẫu | đạt | — | Đối chiếu từng bước và phép tính: không thấy lỗi. |
| 32 | `lop11c7-nnd-p7-btptrcnghimc14` | mẫu | đạt | — | Đối chiếu từng bước và phép tính: không thấy lỗi. |
| 33 | `l11d3-68` | mẫu | đạt | — | Đối chiếu từng bước và phép tính: không thấy lỗi. |
| 34 | `lop11c7-lvd-p58-rnluynln2c9` | mẫu | đạt | — | Đối chiếu từng bước và phép tính: không thấy lỗi. |
| 35 | `lop11c7-lvd-p56-rnluynln1c21` | mẫu | đạt | — | Đối chiếu từng bước và phép tính: không thấy lỗi. |
| 36 | `l11d3-36` | mẫu | đạt | — | Đối chiếu từng bước và phép tính: không thấy lỗi. |
| 37 | `lop11c7-lvd-p59-rnluynln2c16` | mẫu | đạt | — | Đối chiếu từng bước và phép tính: không thấy lỗi. |
| 38 | `lop11c7-lvd-p69-rnluync11` | mẫu | đạt | — | Đối chiếu từng bước và phép tính: không thấy lỗi. |
| 39 | `lop11c7-lvd-p51-dng4b3` | mẫu | đạt | — | Đối chiếu từng bước và phép tính: không thấy lỗi. |
| 40 | `lop11-270` | mẫu | đạt | — | Đối chiếu từng bước và phép tính: không thấy lỗi. |
| 41 | `lop11c7-nnd-p7-btptrcnghimc2` | mẫu | đạt | — | Đối chiếu từng bước và phép tính: không thấy lỗi. |
| 42 | `l11d3-77` | mẫu | đạt | — | Đối chiếu từng bước và phép tính: không thấy lỗi. |
| 43 | `l11d3-51` | mẫu | đạt | — | Đối chiếu từng bước và phép tính: không thấy lỗi. |

## Lịch sử
- v1.00 · 2026-12-28 · soát 43/43, tạo tệp vá 5 dòng · (QC) Helen
