# Soát toàn bộ nhóm nguy cơ sửa ngầm: 57 lời giải (K-GEOUX14)

Phiên bản: v1.00 · 25/12/2026

Cách soát: so toàn bộ bản chép trong `fix1.jsonl` / `fix2.jsonl` bằng mắt với ảnh trang nguồn (chủ yếu 150 DPI; chỗ nghi ngờ 300 DPI; vài trang đáp án 110–120 DPI). Chuẩn duy nhất là chữ in trong nguồn, không chấm đúng sai toán học. Khác cách trình bày LaTeX, nhãn `[hình vẽ trong nguồn]`, chính tả không đổi nghĩa toán không tính là lệch. `lop11-283` so bằng chữ trong tệp HTML. Cột trang là số trang PDF.

## Tóm tắt

| Loại | Số mục |
|---|---|
| nguyên nguồn | 50 |
| sửa ngầm | 3 (oxyz-044, oxyz-033, l11d3-114) |
| lệch khác | 4 (lop11-011, lop11-202, lop11-289, oxyz-042) |
| không soát được | 0 |

- Lô 1: nguyên nguồn 27, sửa ngầm 1, lệch khác 3.
- Lô 2: nguyên nguồn 23, sửa ngầm 2, lệch khác 1.
- Bản vá: `patch.jsonl` (8 dòng cho 7 mục; `l11d3-114` 2 dòng).

## Ghi nhận cần lưu ý

1. Sửa ngầm có thể nằm ở chỗ `note` không nhắc: ở `oxyz-033` note chỉ nói A5, A6 nhưng chỗ bị sửa là A3; ở `l11d3-114` note nói về MH nhưng chỗ bị sửa là nhãn ý b/c. Người trước đếm 58 mục note chứa "sai"/"đúng ra"; rủi ro không chỉ giới hạn ở đúng vị trí note nêu, và các mục ngoài nhóm này mới được người trước soát theo mẫu, phần còn lại chưa đối chiếu.
2. Dòng `Chọn X` thêm vào khối lời giải gặp 2 lần trong nhóm này (`lop11-202`, `lop11-289`), cùng một tệp nguồn. Nên rà riêng các bản chép từ tệp đó có dòng mở đầu `Chọn`. Cả hai tệp fix có 23 bản chép mở đầu bằng chữ `Chọn` (12 ở lô 1, 11 ở lô 2; gồm cả dòng hợp lệ), chưa kiểm hết.
3. `oxyz-070`: nguồn sai ở ý b, bản chép giữ đúng nguồn, `note` đang để trống. Đề xuất người giữ kho bổ sung note và soát đáp số `4y+z+13=0`.

## Bảng 57 mục

| Mã | Lô | Kết luận | Chỗ lệch (bản chép → nguồn) | Nguồn có sai không (nếu thấy) | Trang đã xem |
|---|---|---|---|---|---|
| lop11-039 | 1 | nguyên nguồn | — | "AC = √(AB²+AC²)" (đúng ra AB²+BC²); đề trang 57 in "SA = (ABC)" | 57-58 |
| l11d3-8 | 1 | nguyên nguồn | — | AH⊥(ABC), BM=(ABM)∩(ABC): nguồn nhầm (BCD) | đề 58, giải 64 |
| l11d3-11 | 1 | nguyên nguồn | — | "AD=CO=SO"; h = ax/√(a²+b²) | đề 121, giải 128 |
| lop11-114 | 1 | nguyên nguồn | — | "mp(D,d)", "giao điểm của hai mặt phẳng", dòng EK ghi "EI" | 25-26 |
| lop11-163 | 1 | nguyên nguồn | — | "(A'G'A'C')" | 105-106 |
| lop11-181 | 1 | nguyên nguồn | — | "(A'BD) và (CB'D') là đường trung bình" | 136-137 |
| lop11-164 | 1 | nguyên nguồn | — | "SAD, SAB vuông tại S"; "ACD vuông tại C" | 41-42 |
| lop11-125 | 1 | nguyên nguồn | — (nguồn in "đình cùa", bản chép ghi "đỉnh của": chính tả, không nghĩa toán) | lập luận sai nhiều chỗ (đúng như note) | 36-37 |
| lop11-148 | 1 | nguyên nguồn | — | "(MNO)", "(SAD)" ở hệ b | 28-29 |
| lop11-157 | 1 | nguyên nguồn | — | dòng đầu "MN//(SBC)" (đúng ra ON) | 29-30 |
| lop11-184 | 1 | nguyên nguồn | — | O = AC∩CD; "SE cắt SC" | 46-47 |
| lop11-235 | 1 | nguyên nguồn | — | G trọng tâm BCD trái đề; "Từ và" | 184 |
| lop11-202 | 1 | lệch khác | thêm dòng "Chọn B" → nguồn không có | "(IBD)" thay (IB'D') | 276 |
| lop11-289 | 1 | lệch khác | thêm dòng "Chọn A" → nguồn không có | hình chiếu của O' ghi là O | 387-388 |
| lop11-007 | 1 | nguyên nguồn | — | "BA⊂(SBC)"; "AD∥CD" | đề 8, giải 10-11 |
| lop11-011 | 1 | lệch khác | thiếu 2 dòng cuối ý b: "Ta có: d(G)/d(B,(SAC)) = 1/3 … = BO/3 = a√2/6 ⇒ d(G,(SAC)) = a√2/6" | DO = a√2; đoạn BO là của đề lẻ còn sót | đề 6, giải 11 (đối chiếu 9) |
| lop11-025 | 1 | nguyên nguồn | — | 1/AK² = 1/AB² + 1/BN² | giải 5-6 |
| lop11-008 | 1 | nguyên nguồn | — | "AI⊥(A'B'C'D')" | đề 3, giải 7 (300 DPI) |
| lop11-077 | 1 | nguyên nguồn | — | "ΔSAB có SA=SC" | đề 4, giải 12 |
| lop11-230 | 1 | nguyên nguồn | — | Sy=(SAD)∩(SCD) | 42-43 |
| lop11-211 | 1 | nguyên nguồn | — | đề nguồn AB=√2, IJ=5/3 (kho AB=2); "AM = B'C'" | 170-171 |
| lop11-128 | 1 | nguyên nguồn | — | (SAB)∩(SCD)=A; AB⊂(SAD), PQ⊂(SBC) | 20-21 |
| lop11-158 | 1 | nguyên nguồn | — | "C' = AA' = 70" | 110-111 |
| lop11-129 | 1 | nguyên nguồn | — | "Q∩(MNP)∩(SAB)" | 11 |
| lop11-167 | 1 | nguyên nguồn | — | "trong mp(ABC): IK∩SA" | 20 |
| l11d3-110 | 1 | nguyên nguồn | — | G1C' (đúng ra G2C') | đề 298, giải 321-322 |
| l11d3-114 | 1 | sửa ngầm | nhãn "b) Ta có S_AMN…" → nguồn "c) Ta có S_AMN…"; thiếu nhãn "b)" trước "Ta có AM+AN" | nhãn b/c đảo; MH² và MH mâu thuẫn | đề 299, giải 327-328 |
| lop11-141 | 1 | nguyên nguồn | — | "SO=(BMN)∩(ABC)" | 21 |
| lop11-159 | 2 | nguyên nguồn | — | "I∈SP, SP⊂(MNP)" | 25-26 |
| lop11-227 | 2 | nguyên nguồn | — | dòng (3) ghi cả hai là (SAB) | 32 (trang in 533) |
| lop11-186 | 2 | nguyên nguồn | — | "gọi N=AD∩BC" rồi dùng L; "cắt bở" | 33-34 |
| lop11-292 | 1 | nguyên nguồn | — | đề hỏi ABNM, giải DCNM; M' "trung điểm A'B'" | 170-171 |
| lop11-204 | 1 | nguyên nguồn | — | "NF∥B'C'" | 183-184 |
| lop11-293 | 1 | nguyên nguồn | — | B'G = 2/3 BO; "G là trọng tâm A'C'D" | 204-205 |
| lop11-210 | 2 | nguyên nguồn | — | A'K/AB | 233-234 |
| lop11-299 | 2 | nguyên nguồn | — | "F=BD'∩(A'DN)"; "K'=C'M'=B'D'" | 234-235 |
| l11d3-118 | 2 | nguyên nguồn | — (nguồn "cắt bở", bản chép "cắt bởi": chính tả) | "gọi N=AD∩BC" rồi dùng L | đề 17-18, giải 153-154 |
| l11d3-120 | 2 | nguyên nguồn | — | SK/KA=1/2 trong khi đề c ghi KA=1/2 KS | đề 18-19, giải 156-157 |
| lop11-110 | 2 | nguyên nguồn | — | lập luận ý b sai; không giải ý c | 391-392 |
| lop11-120 | 2 | nguyên nguồn | — | dòng cuối A'C (đúng ra AC') | 392-393 |
| lop11-131 | 2 | nguyên nguồn | — | tan SGD (đúng ra SDG) | 393-394 |
| lop11-152 | 2 | nguyên nguồn | — | (MAB)∩(SAD)=FE | 9-10 |
| lop11-162 | 2 | nguyên nguồn | — | BK = (√3/2)·3a thiếu √2 | 79-80 |
| lop11-283 | 2 | nguyên nguồn | phần chữ khớp; 1 công thức dạng ảnh sau "nên" không chép, tệp ảnh không có trong kho nên chưa đối chiếu được | dòng hai ghi (ABC) (đúng ra (ABD)) | HTML |
| lop11c7-tt-p102-c41 | 2 | nguyên nguồn | — | 6³=116 | đề 103, giải 315 |
| oxyz-074 | 2 | nguyên nguồn | — | "2MA+3MB=0" cho điểm I | 81-82 |
| oxyz-057 | 2 | nguyên nguồn | — | tử số (−3).1 (đúng ra 1.(−3)) | 90 |
| oxyz-059 | 2 | nguyên nguồn | — | ý a C(−1;2;2) | 158 |
| oxyz-044 | 2 | sửa ngầm | "t−150−(−t+150)" → "t−150+(−t+150)" | "t−150" (H có z = −t+150); đáp số 3150 không khớp | 43 (300 DPI) |
| oxyz-081 | 2 | nguyên nguồn | — | "Trả lời: 20" nhưng lời giải ra a²=120 | 112 |
| oxyz-070 | 2 | nguyên nguồn | — | CÓ: ý b thế N(−2;3;−1) vào 4y+z+13 được 24 ≠ 0; dòng hệ "−B+4C=0, D=C+3B" không khớp hệ phía trước. Bản chép đúng chữ nguồn (chỉ bỏ dòng "Chú ý" sau lời giải, không có nội dung toán) | 17 |
| oxyz-042 | 2 | lệch khác | thiếu dòng đầu "Chọn hệ trục tọa độ Oxyz như hình vẽ" | G(1/6;0;1/2); không giải ý a, b | 52-53 |
| oxyz-091 | 2 | nguyên nguồn | — | "(P) qua O" (đúng ra qua H) | 513 |
| oxyz-033 | 2 | sửa ngầm | A3(2;4;3) → A3(2;4;−3) | A3, A5, A6 đều sai trong nguồn | 217-218 (300 DPI) |
| oxyz-035 | 2 | nguyên nguồn | — | D' trùng D | 220 |
| oxd3-89 | 2 | nguyên nguồn | — | ý b lời giải khác câu hỏi (góc ABC tù) | 83-84 |
| thithu3-28 | 2 | nguyên nguồn | — | "(SCD)" chỗ VTPT (đúng ra SBD) | đề 14, giải 26 |

## Lịch sử

| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 25/12/2026 | Soát lần đầu 57 mục nhóm nguy cơ, kèm patch.jsonl | (QC) Tiara |
