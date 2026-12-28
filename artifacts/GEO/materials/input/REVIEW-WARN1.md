# Đối ảnh 7 bài bị check_input v1.10 cảnh báo (K-GEOSOL26)
Phiên bản: v1.00 · 2026-12-28 · (QC) Tiara

Nguồn: ảnh trang của tệp gốc trong input-raw. Chỉ báo và đề xuất vá; chưa áp vá, không sửa kho.

## Kết quả
| id | Tệp | Trang | Verdict | Chỗ lệch |
|---|---|---|---|---|
| l11d3-46 | lop11d3 | 2-3 | nặng | Đúng/sai ghi TL; mất ý b "Đáy của hình chóp đều là một đa giác đều" |
| l11d3-79 | lop11d3 | 5-6 (khoá tr.7) | nặng | Đúng/sai ghi TL; mất ý a $AB\perp CB'$; thiếu đáp án (DDSS) |
| l11d3-130 | lop11d3 | 57-58 | nặng | Đúng/sai ghi TL; mất ý a $OA\perp(OBC)$ |
| l11d3-136 | lop11d3 | 59-60 | nặng | Đúng/sai ghi TL; mất ý a (góc $[C,SH,B]$) |
| l11d3-138 | lop11d3 | 60-61 | nặng | Đúng/sai ghi TL; mất ý c (45°), ý d (60°) bị ghi thành c |
| thithu3-3 | thithu3 | 3 | nặng | Đúng/sai ghi TL; mất ý d (giá trị nhỏ nhất 45,5 m) |
| oxyz-005 | oxyz | 109 | đúng bản in | Bản in thiếu dấu đóng ngoặc sau "đường thẳng AB"; đáp án 22 khớp |

Cảnh báo đúng: 6/7 (6/6 nghi-sai-dang). Cảnh báo nhầm: 1/7 (oxyz-005, nghi-cat-cut, lỗi in của nguồn).

## Tệp vá
`solfix/REVIEW-WARN1.jsonl`: các bài lệch có format, parts, source_label (5 bài lop11d3, do số câu ghi sai) và answer (chỉ l11d3-79). Năm bài còn lại: nguồn không in khoá, giữ answer null.

## Ghi chú thêm
- Số câu trong source_label lệch bản in ở cả 5 bài lop11d3 (ví dụ ghi Câu 9, bản in Câu 15). Nên rà source_label của cả lô lop11d3; thẻ này chưa rà ngoài 5 bài.
- Cả 6 bài lệch đều mất đúng một ý. Nên rà các câu đúng/sai khác của hai tệp này có ý vắt trang (giả định: lỗi do ngắt trang khi gõ; l11d3-138 mất ý ở ranh trang, các bài khác chưa chắc cùng nguyên nhân).
- l11d3-136: bản in có hình minh hoạ dưới ý d, kho ghi has_figure=false. Đề đủ dữ kiện bằng chữ nên không vá.
- Chưa có lời giải nào trong solutions/ai hoặc solutions/source cho 7 bài. l11d3-130, -136, -138, -79 có dòng trong solutions/source/NOSOL.jsonl; l11d3-46, thithu3-3 nằm trong worklist/ai.jsonl với format TL, cần cập nhật khi áp vá.

## Đề xuất luật cảnh báo
- nghi-sai-dang: giữ nguyên (đúng 6/6).
- nghi-cat-cut: không nới luật; khi đã đối ảnh thì cho vào danh sách bỏ qua theo id (oxyz-005).

## Lịch sử
- v1.00 · 2026-12-28 · đối 7/7 bài, lập tệp vá (chưa áp) · (QC) Tiara
