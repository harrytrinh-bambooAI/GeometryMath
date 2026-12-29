# Bảng số AI-GEN (máy in từ tệp điểm, không sửa tay)
Phiên bản: v1.00 · 29/12/2026 14:12 · sinh bởi `runs/bang.py` v1.00 · in lại: `python3 runs/bang.py`

### Nhánh chính: Sonnet 5.6 qua API + soan_cau.v1.02, 60 phiếu thử, trọng tài Opus

| Cổng | Đạt | Ngưỡng đã chốt |
|---|---|---|
| Đúng khuôn | 60/60 | ≥ 57 |
| Đúng dạng | 54/60 | ≥ 54 |
| Máy tính lại | 33/33 | — |
| Giải độc lập khớp | 60/60 | — |
| Không chép | 59/60 | — |
| Ngang bài mốc | 60/60 | — |
| Đạt trọn | 53/60 | ≥ 48 |

Cổng đúng dạng tách ra: bộ luật của máy 55/60 · người chấm 59/60 · đúng nhóm dạng 60/60.
Câu có độ giống bài kho từ 0,5: 1. Chữ của phương án đúng: {'A': 0, 'B': 26, 'C': 0, 'D': 5, 'khác': 0}.

| Nhóm dạng | Đúng khuôn | Đúng dạng | Máy tính lại | Giải độc lập khớp | Không chép | Ngang bài mốc | Đạt trọn |
|---|---|---|---|---|---|---|---|
| G01 Thể tích | 6/6 | 5/6 | 5/5 | 6/6 | 6/6 | 6/6 | 5/6 |
| G02 Góc | 6/6 | 6/6 | 6/6 | 6/6 | 5/6 | 6/6 | 5/6 |
| G03 Khoảng cách | 6/6 | 6/6 | 6/6 | 6/6 | 6/6 | 6/6 | 6/6 |
| G04 Giao tuyến, thiết diện | 6/6 | 6/6 | 0/0 | 6/6 | 6/6 | 6/6 | 6/6 |
| G05 Độ dài, tỉ số | 6/6 | 5/6 | 4/4 | 6/6 | 6/6 | 6/6 | 5/6 |
| G06 Quan hệ vuông góc | 6/6 | 4/6 | 1/1 | 6/6 | 6/6 | 6/6 | 4/6 |
| G07 Quan hệ song song | 6/6 | 6/6 | 0/0 | 6/6 | 6/6 | 6/6 | 6/6 |
| G08 Diện tích, vectơ trong khối, vị trí tương đối | 6/6 | 5/6 | 5/5 | 6/6 | 6/6 | 6/6 | 5/6 |
| G09 Oxyz: phương trình, điểm và vectơ, vị trí | 6/6 | 5/6 | 1/1 | 6/6 | 6/6 | 6/6 | 5/6 |
| G10 Oxyz: khoảng cách, góc, cực trị | 6/6 | 6/6 | 5/5 | 6/6 | 6/6 | 6/6 | 6/6 |

| Loại câu | Đúng khuôn | Đúng dạng | Máy tính lại | Giải độc lập khớp | Không chép | Ngang bài mốc | Đạt trọn |
|---|---|---|---|---|---|---|---|
| DS | 11/11 | 10/11 | 9/9 | 11/11 | 11/11 | 11/11 | 10/11 |
| TLN | 18/18 | 18/18 | 13/13 | 18/18 | 18/18 | 18/18 | 18/18 |
| TN | 31/31 | 26/31 | 11/11 | 31/31 | 30/31 | 31/31 | 25/31 |

Câu trượt:
- B009 (G01, TN): {"c2": "Q Q.XIEN ≠ Q.KHONG"}
- B019 (G02, TN): {"c5": "giống bài l11d5-50 1.0"}
- B045 (G05, TN): {"c2": "Q Q.XIEN ≠ Q.KHONG"}
- B055 (G06, TN): {"c2": "Q Q.CB-BANG ≠ Q.KHONG"}
- B059 (G06, TN): {"c2": "Q None ≠ Q.CHAN.TRONG"}
- B080 (G08, TN): {"c2": "Q Q.KHONG ≠ Q.KHAC"}
- B081 (G09, DS): {"c2": "nhãn câu hỏi người chấm khác phiếu", "c3": "ý d goc_3_diem: không so được đáp án"}

Hai người chấm cùng 60 câu (người 1 = Opus bằng agent, người 2 = Haiku 5.5 qua API):

| Cổng | Cùng đạt | Cùng trượt | Chỉ Opus đạt | Chỉ Haiku đạt | Thiếu |
|---|---|---|---|---|---|
| c2 (nhãn người chấm) | 56 | 1 | 3 | 0 | 0 |
| c4 giải độc lập | 58 | 0 | 2 | 0 | 0 |

### Ba người chấm trên cùng 60 câu của nhánh chính (Sonnet 5.6 soạn bằng soan_cau.v1.02)

| Người chấm | Giải độc lập khớp | Nhãn câu hỏi trùng phiếu | Đạt trọn nếu dùng người chấm này | Câu bị gắn cờ | Xu Mỹ mỗi câu | Giây mỗi câu (TB) |
|---|---|---|---|---|---|---|
| Opus (agent trong phiên), trọng tài chính thức | 60/60 | 59/60 | 53/60 | — | — | — |
| Sonnet 5.6 (API) | 60/60 | 59/60 | 53/60 | — | 1.38 | 7.1 |
| Haiku 5.5 (API) | 58/60 | 56/60 | 49/60 | — | 0.14 | 10.9 |
- Opus so với Sonnet: c2 (nhãn người chấm): cùng đạt 59, cùng trượt 1, chỉ Opus đạt 0, chỉ người kia đạt 0 · c4 giải độc lập: cùng đạt 60, cùng trượt 0, chỉ Opus đạt 0, chỉ người kia đạt 0
- Opus so với Haiku: c2 (nhãn người chấm): cùng đạt 56, cùng trượt 1, chỉ Opus đạt 3, chỉ người kia đạt 0 · c4 giải độc lập: cùng đạt 58, cùng trượt 0, chỉ Opus đạt 2, chỉ người kia đạt 0

### Cổng "máy tính lại" phủ tới đâu (60 câu của nhánh chính)

| Nhóm dạng | Số câu | Máy tính lại mọi ý | Máy tính lại một phần | Không có gì để máy tính |
|---|---|---|---|---|
| G01 Thể tích | 6 | 5 | 0 | 1 |
| G02 Góc | 6 | 6 | 0 | 0 |
| G03 Khoảng cách | 6 | 6 | 0 | 0 |
| G04 Giao tuyến, thiết diện | 6 | 0 | 0 | 6 |
| G05 Độ dài, tỉ số | 6 | 4 | 0 | 2 |
| G06 Quan hệ vuông góc | 6 | 0 | 1 | 5 |
| G07 Quan hệ song song | 6 | 0 | 0 | 6 |
| G08 Diện tích, vectơ trong khối, vị trí tương đối | 6 | 5 | 0 | 1 |
| G09 Oxyz: phương trình, điểm và vectơ, vị trí | 6 | 0 | 1 | 5 |
| G10 Oxyz: khoảng cách, góc, cực trị | 6 | 3 | 2 | 1 |
| Cộng | 60 | 29 | 4 | 27 |

### Phép đo 1: người chấm giải 60 bài mốc của tập thử (không nhìn đáp án), so với đáp án tài liệu

| Người chấm | Hợp lệ | Đáp án (≥ 57) | Nhãn câu hỏi (≥ 54) | Đúng nhóm | M | H | D | Q | A | Gắn cờ đề hỏng |
|---|---|---|---|---|---|---|---|---|---|---|
| Opus (agent trong phiên) | 60/60 | 59/60 | 58/60 | 58/60 | 58/60 | 59/60 | 56/60 | 54/60 | 55/60 | 5/60 |
| Sonnet 5.6 (API) | 60/60 | 58/60 | 57/60 | 58/60 | 58/60 | 58/60 | 55/60 | 53/60 | 52/60 | 5/60 |
| Haiku 5.5 (API) | 60/60 | 55/60 | 56/60 | 56/60 | 58/60 | 58/60 | 50/60 | 54/60 | 52/60 | 5/60 |
- Opus: lệch đáp án ['B083'] · gắn cờ ['B013', 'B015', 'B031', 'B043', 'B095']
- Sonnet: lệch đáp án ['B031', 'B043'] · gắn cờ ['B013', 'B015', 'B031', 'B043', 'B095']
- Haiku: lệch đáp án ['B013', 'B031', 'B042', 'B043', 'B083'] · gắn cờ ['B007', 'B031', 'B042', 'B043', 'B095']

### Ba cách soạn trên cùng 60 phiếu thử (qua API); người chấm chỉ giải lại các câu đã qua hết cổng máy

| Cách soạn | Đúng khuôn | Đúng dạng (máy) | Máy tính lại | Không chép | Ngang bài mốc | Qua hết cổng máy | Giải độc lập khớp (trên số câu được chấm) | Đạt trọn |
|---|---|---|---|---|---|---|---|---|
| Sonnet 5.6 + lệnh chốt v1.02 | 60/60 | 55/60 | 33/33 | 59/60 | 60/60 | 54/60 | 60/60 | 53/60 |
| Haiku 5.5 + lệnh chốt v1.02 | 59/60 | 51/60 | 34/35 | 59/60 | 57/60 | 49/60 | 48/49 | 46/60 |
| Haiku 5.5 + lệnh một đoạn (mốc thấp); người chấm là Sonnet 5.6 qua API | 50/60 | 47/60 | 45/49 | 60/60 | 57/60 | 35/60 | 33/35 | 23/60 |

### Đọc mù 19 cặp câu của Haiku (cùng phiếu; một câu soạn bằng lệnh chốt v1.02, một câu bằng lệnh một đoạn)

| Tiêu chí | Lệnh chốt thắng | Lệnh một đoạn thắng | Hoà |
|---|---|---|---|
| Đề rõ hơn | 5 | 2 | 12 |
| Bám phiếu hơn | 11 | 0 | 8 |
| Lời giải tốt hơn | 10 | 2 | 7 |
| Phương án nhiễu tốt hơn (chỉ 5 cặp trắc nghiệm) | 3 | 1 | 1 |
| Giữ câu nào nếu chỉ được giữ một | 16 | 3 | 0 |

### Các vòng trên 40 phiếu chỉnh

| Vòng | Đúng khuôn | Đúng dạng | Máy tính lại | Giải độc lập khớp | Không chép | Ngang bài mốc | Đạt trọn | Chữ của phương án đúng |
|---|---|---|---|---|---|---|---|---|
| Vòng 1: soan v1.01, agent Sonnet | 40/40 | 33/40 | 20/20 | 40/40 | 40/40 | 40/40 | 33/40 | {'A': 4, 'B': 9, 'C': 7, 'D': 6, 'khác': 0} |
| Vòng 2: soan v1.02, agent Sonnet | 40/40 | 39/40 | 19/19 | 40/40 | 40/40 | 40/40 | 39/40 | {'A': 5, 'B': 7, 'C': 7, 'D': 7, 'khác': 0} |
| Vòng 3: soan v1.03 + chữ đáp án ghi ở phiếu, Sonnet 5.6 qua API | 40/40 | 37/40 | 18/18 | 40/40 | 40/40 | 40/40 | 37/40 | {'A': 7, 'B': 7, 'C': 6, 'D': 6, 'khác': 0} |

### Tiền và thời gian thật (đọc từ usage.jsonl của từng lượt chạy và sổ API-LEDGER.jsonl)

| Lượt chạy | Model | Bài | Lượt gọi | Lần cạn token | USD | Xu Mỹ mỗi bài | Giây mỗi lượt (TB) | Giây (lớn nhất) | Token ra mỗi lượt (TB) |
|---|---|---|---|---|---|---|---|---|---|
| r3-do2-haiku-dev | claude-haiku-5-5 | 40 | 41 | 1 | 0.122 | 0.31 | 23.2 | 75.4 | 5488 |
| r3-do2-sonnet-dev | claude-sonnet-5-6 | 40 | 40 | 0 | 1.090 | 2.73 | 15.1 | 38.9 | 2386 |
| smoke-do1-haiku | claude-haiku-5-5 | 1 | 1 | 0 | 0.004 | 0.35 | 24.7 | 24.7 | 4462 |
| smoke-do2-haiku | claude-haiku-5-5 | 1 | 1 | 0 | 0.004 | 0.40 | 19.9 | 19.9 | 4378 |
| t-cham-haiku-sonnet | claude-haiku-5-5 | 60 | 60 | 0 | 0.081 | 0.14 | 10.9 | 26.6 | 2402 |
| t-cham-sonnet-p0haiku | claude-sonnet-5-6 | 35 | 35 | 0 | 0.420 | 1.20 | 6.3 | 11.2 | 1045 |
| t-cham-sonnet-sonnet | claude-sonnet-5-6 | 60 | 60 | 0 | 0.826 | 1.38 | 7.1 | 17.4 | 1172 |
| t-do1-haiku | claude-haiku-5-5 | 60 | 60 | 0 | 0.084 | 0.14 | 11.5 | 20.0 | 2529 |
| t-do1-sonnet | claude-sonnet-5-6 | 60 | 60 | 0 | 0.879 | 1.47 | 7.7 | 15.2 | 1266 |
| t-do2-haiku | claude-haiku-5-5 | 60 | 62 | 3 | 0.214 | 0.36 | 27.1 | 65.9 | 6519 |
| t-do2-p0-haiku | claude-haiku-5-5 | 60 | 60 | 0 | 0.116 | 0.19 | 15.0 | 31.2 | 3633 |
| t-do2-sonnet | claude-sonnet-5-6 | 60 | 60 | 0 | 1.824 | 3.04 | 16.8 | 43.8 | 2730 |

Tổng theo usage.jsonl: 5.663 USD. Sổ chung: 5.663 USD trên 540 lượt gọi; trần đã duyệt 8 USD.

### Khoảng tin cậy 95 % (Wilson) của vài con số chính

| Con số | Đo được | Tỉ lệ | Khoảng tin cậy 95 % |
|---|---|---|---|
| Đạt trọn, nhánh chính | 53/60 | 88 % | 78 % đến 94 % |
| Giải độc lập khớp, nhánh chính | 60/60 | 100 % | 94 % đến 100 % |
| Đúng dạng, nhánh chính | 54/60 | 90 % | 80 % đến 95 % |
| QC đọc lại: câu đúng đáp án | 30/30 | 100 % | 89 % đến 100 % |
| Một nhóm dạng đạt 4 / 6 | 4/6 | 67 % | 30 % đến 90 % |
| Một nhóm dạng đạt 6 / 6 | 6/6 | 100 % | 61 % đến 100 % |
