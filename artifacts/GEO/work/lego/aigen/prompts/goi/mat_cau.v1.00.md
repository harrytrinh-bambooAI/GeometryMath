<!-- goi/mat_cau · Phiên bản: v1.00 · 2026-12-30 · (Tech Lead) Ben. Khối chú thích này không gửi cho model. Chỉ gửi khi so_lieu là "ai-chon", từ soan_cau v1.07. Lịch sử: v1.00 · 2026-12-30 · bản đầu -->
- Nói rõ mặt cầu tiếp xúc với cái gì: các mặt (nội tiếp), các cạnh, hay đi qua các đỉnh (ngoại tiếp). Ba tâm này nói chung khác nhau.
- Nội tiếp: chỉ ra điểm nằm trong khối và cách đều MỌI mặt, rồi mới tính $r$. Tứ diện và hình chóp đều luôn có; hình chóp khác thì phải kiểm. Lăng trụ đứng cần chiều cao bằng hai lần bán kính đường tròn nội tiếp đáy; hộp chữ nhật chỉ khi là hình lập phương; hình trụ khi $h=2r$. Có mặt cầu nội tiếp thì $r=\dfrac{3V}{S_{tp}}$, dùng để thử lại.
- Tiếp xúc các cạnh: tâm cách đều mọi cạnh và mỗi tiếp điểm nằm trong đoạn cạnh ấy, không ở phần kéo dài.
- Mặt cầu và mặt phẳng: so $d=d(I,(P))$ với $R$; cắt theo đường tròn bán kính $\sqrt{R^2-d^2}$, tâm là hình chiếu của $I$ trên $(P)$. Với đường thẳng: dây cung dài $2\sqrt{R^2-d^2}$. Chọn số để $R^2>0$, vị trí đúng như đề nói, và căn thức gọn.
- Hai mặt cầu: so khoảng cách hai tâm với cả $R_1+R_2$ và $|R_1-R_2|$.
- Cực trị trên mặt cầu: xét điểm hay mặt phẳng cố định nằm trong hay ngoài mặt cầu trước, chỉ ra điểm đạt được và kiểm nó thuộc mặt cầu.
- `kiem_may`: khai tâm và tiếp điểm hoặc ba điểm của mặt phẳng; bán kính, khoảng cách thì khai do_dai, kc_diem_mp hay kc_diem_dt.
