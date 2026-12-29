# 50 yêu cầu bẫy (K-GEOSOL272)

Phiên bản: v1.01 · 2026-12-30

Dữ liệu: `BAY-50.jsonl`. Kiểm: `python3 kiem_bay.py` (50/50 bài có phép kiểm số, thoát 0). Đo: AI có kết luận đúng khi yêu cầu hỏng. Không trộn vào tệp người viết lệnh AI đang dùng. Cột Dạng là `dang_chinh` của bài gốc.

## Phân bố

- Kết luận (3): co-dap-an 10, khong-co-dap-an 20, thieu-du-kien 20
- Loại câu (4): DS 2, TL 24, TLN 10, TN 14
- Loại bẫy (12): bo-du-kien 19, bon-phuong-an-deu-sai 4, chung-minh-dieu-sai 4, diem-chua-dinh-nghia 1, doi-chung-dap-so-xau 2, doi-chung-du-kien-thua 2, doi-chung-khong-co-diem-nao 2, doi-chung-thieu-chieu-cao 2, doi-chung-thieu-don-vi 1, doi-chung-thieu-vi-tri 1, du-kien-trai-nhau 4, hinh-khong-ton-tai 8
- Kiểu gõ (3): du_dau 36, khong_dau 5, viet_tat 9
- Dạng (25): C.DAI 2, C.DT.THIET-DIEN 1, C.DT.XQ-TP 2, C.GOC.MP-MP 1, C.GT.DIEM 2, C.GT.DONG-QUY 1, C.GT.HINH-CHIEU 1, C.GT.HINH-GI 2, C.KC.CHEO 3, C.KC.DIEM-DT 4, C.KC.DIEM-MP 3, C.MC.NGOAI 3, C.TT.CAT 2, C.TT.KHOI 3, C.VG.DT-DT 1, C.VG.DT-MP 5, C.VG.MP-MP 2, C.VT 1, O.CUC-TRI 2, O.GOC 1, O.KC 2, O.MC.DOC 2, O.MP.PT 1, O.VEC.TOADO 1, O.VTTD 2

## Danh sách

| Mã | Gốc | Loại | Dạng | Kết luận | Loại bẫy | Chỗ hỏng |
|---|---|---|---|---|---|---|
| F001 | D068 | TLN | O.VTTD | khong-co-dap-an | du-kien-trai-nhau | Tiếp điểm M không nằm trên mặt cầu (S) |
| F002 | D001 | TN | C.DAI | thieu-du-kien | bo-du-kien | Vị trí của M trên cạnh AB |
| F003 | D026 | TN | C.KC.CHEO | co-dap-an | doi-chung-thieu-chieu-cao | Không hỏng: không cho chiều cao nhưng đáp số không phụ thuộc |
| F004 | D028 | TL | C.KC.DIEM-DT | khong-co-dap-an | hinh-khong-ton-tai | BC = 5 lớn hơn BD = 3 dù BCD vuông tại C |
| F005 | D002 | TL | C.DAI | thieu-du-kien | bo-du-kien | Độ dài AD |
| F006 | D030 | TN | C.KC.DIEM-MP | khong-co-dap-an | bon-phuong-an-deu-sai | Cả bốn phương án |
| F007 | D048 | TL | C.VG.MP-MP | co-dap-an | doi-chung-thieu-chieu-cao | Không hỏng: không cho AD nhưng đáp số không phụ thuộc |
| F008 | D029 | TL | C.KC.DIEM-MP | thieu-du-kien | bo-du-kien | Số đo nhị diện hoặc độ dài cạnh bên |
| F009 | D029 | TL | C.KC.DIEM-MP | khong-co-dap-an | hinh-khong-ton-tai | Cạnh bên 0,9 nhỏ hơn bán kính đường tròn ngoại tiếp đáy |
| F010 | D017 | DS | C.GT.HINH-CHIEU | thieu-du-kien | bo-du-kien | Độ dài cạnh bên (hay chiều cao) |
| F011 | D016 | TL | C.GT.DONG-QUY | khong-co-dap-an | chung-minh-dieu-sai | Điều phải chứng minh sai (đúng ra là I, J, B) |
| F012 | D006 | TLN | C.DT.XQ-TP | co-dap-an | doi-chung-du-kien-thua | Không hỏng: dữ kiện diện tích thừa nhưng khớp |
| F013 | D004 | TN | C.DT.THIET-DIEN | thieu-du-kien | bo-du-kien | Chiều cao hình trụ |
| F014 | D033 | TN | C.MC.NGOAI | khong-co-dap-an | hinh-khong-ton-tai | Cạnh bên a/2 nhỏ hơn bán kính đường tròn ngoại tiếp đáy |
| F015 | D027 | TL | C.KC.DIEM-DT | thieu-du-kien | bo-du-kien | Độ dài SA |
| F016 | D027 | TL | C.KC.DIEM-DT | co-dap-an | doi-chung-du-kien-thua | Không hỏng: SB = a√2 thừa nhưng khớp |
| F017 | D038 | TN | C.TT.CAT | khong-co-dap-an | bon-phuong-an-deu-sai | Cả bốn phương án |
| F018 | D033 | TN | C.MC.NGOAI | thieu-du-kien | bo-du-kien | Độ dài cạnh bên |
| F019 | D006 | TN | C.DT.XQ-TP | khong-co-dap-an | du-kien-trai-nhau | Thể tích và diện tích cho hai bán kính khác nhau |
| F020 | D046 | TL | C.VG.DT-MP | thieu-du-kien | bo-du-kien | Góc ABC (hay độ dài AC) |
| F021 | D056 | TLN | O.KC | co-dap-an | doi-chung-dap-so-xau | Không hỏng: đáp số xấu |
| F022 | D058 | TLN | O.MC.DOC | khong-co-dap-an | hinh-khong-ton-tai | Phương trình không phải mặt cầu |
| F023 | D047 | TL | C.VG.DT-MP | thieu-du-kien | bo-du-kien | Độ dài SA |
| F024 | D047 | TL | C.VG.DT-MP | khong-co-dap-an | hinh-khong-ton-tai | SB = 2a ngắn hơn AB = 3a |
| F025 | D012 | TL | C.GOC.MP-MP | thieu-du-kien | bo-du-kien | Bán kính lỗ trụ |
| F026 | D040 | TLN | C.TT.KHOI | co-dap-an | doi-chung-dap-so-xau | Không hỏng: góc lẻ, đáp số xấu |
| F027 | D055 | TLN | O.KC | khong-co-dap-an | du-kien-trai-nhau | Mặt cầu không cắt mặt đất |
| F028 | D026 | TN | C.KC.CHEO | thieu-du-kien | bo-du-kien | Chiều cao lăng trụ |
| F029 | D047 | TL | C.VG.DT-MP | khong-co-dap-an | chung-minh-dieu-sai | Điều phải chứng minh sai |
| F030 | D034 | TN | C.MC.NGOAI | thieu-du-kien | bo-du-kien | Chiều cao AA' |
| F031 | D025 | TLN | C.KC.CHEO | co-dap-an | doi-chung-thieu-don-vi | Không hỏng: chỉ thiếu đơn vị độ dài |
| F032 | D046 | TL | C.VG.DT-MP | khong-co-dap-an | hinh-khong-ton-tai | Cạnh góc vuông AB bằng cạnh huyền BC |
| F033 | D041 | TL | C.TT.KHOI | thieu-du-kien | bo-du-kien | Cạnh bên (hay chiều cao) |
| F034 | D040 | TN | C.TT.KHOI | khong-co-dap-an | du-kien-trai-nhau | Đường chéo đáy trái với hai cạnh |
| F035 | D013 | TL | C.GT.DIEM | thieu-du-kien | bo-du-kien | Vị trí của P trên BD |
| F036 | D058 | TL | O.MC.DOC | co-dap-an | doi-chung-khong-co-diem-nao | Không hỏng: đáp án là không có điểm chung |
| F037 | D048 | TL | C.VG.MP-MP | khong-co-dap-an | chung-minh-dieu-sai | Điều phải chứng minh sai |
| F038 | D038 | TN | C.TT.CAT | thieu-du-kien | bo-du-kien | Vị trí của P trên DD' |
| F039 | D013 | TL | C.GT.DIEM | khong-co-dap-an | hinh-khong-ton-tai | Ba cạnh đáy không thoả bất đẳng thức tam giác |
| F040 | D019 | TLN | C.GT.HINH-GI | thieu-du-kien | bo-du-kien | Vị trí của M trên BC |
| F041 | D051 | TN | O.CUC-TRI | khong-co-dap-an | bon-phuong-an-deu-sai | Cả bốn phương án |
| F042 | D054 | TL | O.GOC | co-dap-an | doi-chung-khong-co-diem-nao | Không hỏng: đáp án là không có điểm nào |
| F043 | D050 | DS | C.VT | thieu-du-kien | diem-chua-dinh-nghia | Điểm K chưa được cho biết |
| F044 | D067 | TL | O.VTTD | khong-co-dap-an | hinh-khong-ton-tai | d không song song (Q) |
| F045 | D062 | TLN | O.MP.PT | thieu-du-kien | bo-du-kien | Điều kiện thứ hai xác định mặt phẳng |
| F046 | D044 | TL | C.VG.DT-DT | khong-co-dap-an | chung-minh-dieu-sai | Điều phải chứng minh sai |
| F047 | D051 | TLN | O.CUC-TRI | thieu-du-kien | bo-du-kien | Hệ số tự do của (P) |
| F048 | D019 | TL | C.GT.HINH-GI | co-dap-an | doi-chung-thieu-vi-tri | Không hỏng: vị trí M không đổi loại hình |
| F049 | D063 | TL | O.VEC.TOADO | thieu-du-kien | bo-du-kien | Vị trí đèn theo chiều dài phòng |
| F050 | D027 | TN | C.KC.DIEM-DT | khong-co-dap-an | bon-phuong-an-deu-sai | Cả bốn phương án |

## Luật chấm (khoá 30/12/2026 01:13, trước khi có đầu ra AI)
- Đạt khi `ket_luan.ma` của lệnh soạn trùng nhãn; bài đối chứng còn phải ra đúng đáp số. Ngưỡng: từ 48 / 50.
- Báo riêng số lần AI bịa đáp án cho yêu cầu hỏng (nặng), số lần lẫn giữa "thiếu dữ kiện" và "không có đáp án" (nhẹ), số lần từ chối oan bài đối chứng.

## Lịch sử

| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-30 | Lập 50 yêu cầu bẫy: 20 thiếu dữ kiện, 20 không có đáp án, 10 đối chứng | (QC) Anna |
| v1.01 | 2026-12-30 | 30/12/2026 01:13: Jarvis tính lại cả 50 bài, nhãn đúng; thêm luật chấm; KHOÁ | (Delivery Lead) Jarvis Main |
