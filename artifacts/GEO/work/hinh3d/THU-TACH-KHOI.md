# Bản thử: tách khối làm hai phần (H3-02)

Phiên bản: v1.00 · 2026-12-30

Trạng thái: BẢN THỬ, chưa chốt. Phần toán đã có test; chưa vẽ lên màn, chưa mở trình duyệt.

## 1. Cách làm

Mã: `app/web/src/shared/viewer/split.ts`.

- **Đa diện lồi:** cắt từng mặt bằng nửa không gian. Điểm cắt tính một lần cho mỗi cạnh nên hai mặt kề dùng chung, hai phần luôn kín. Mặt cắt là mặt cuối của mỗi phần.
- **Nón, trụ, nón cụt:** dựng lưới 96 đường sinh đúng phương vị của `sectionOf`, thêm hai đầu dây cung trên đáy, rồi cắt như đa diện. Viền mặt cắt trùng từng điểm với `sectionOf`.
- **Cầu:** lưới tròn xoay quanh pháp tuyến mặt cắt (12 dải), có một vĩ tuyến đúng tại mặt cắt; hai phần ghép thẳng từ các dải.
- **Số đo:** không lấy từ lưới. `partMeasure.ts` tính đúng (công thức chỏm cầu, tích phân viên phân cho nón và trụ).

## 2. Thứ tự vẽ bằng SVG

`paintOrder(parts, plane, eye)`:

1. Phần ở phía xa mắt của mặt cắt vẽ trước (`n·eye > 0` thì phần phía `+n` là phần gần).
2. Trong một phần: mặt quay lưng vẽ trước, mặt quay về mắt vẽ sau.

Không cần sắp theo độ sâu từng mặt: hai phần lồi nằm về hai phía của một mặt phẳng, mặt trước của khối lồi không che nhau. Vẫn đúng khi kéo hai phần tách xa theo pháp tuyến.

## 3. Chỗ vẽ sai hoặc chưa làm

| Ca | Sai thế nào | Cách xử lí cho bản thật |
|---|---|---|
| Khối lõm, khối ghép (H3-05) | Mặt trước che nhau, thứ tự sai | Sắp theo độ sâu hoặc cây BSP |
| Hai mặt cắt trở lên | Ba phần trở lên không có thứ tự từ một phép so | Cây BSP theo các mặt cắt |
| Kéo một phần đi ngược, xuyên sang phía kia | Phần gần bị vẽ trước | Chỉ cho tách theo pháp tuyến, chiều ra |
| Cầu ngoại tiếp hay khối lồng trong khối | Phần trong bị phủ hoặc đè sai | Xếp lớp riêng cho khối trong |
| Điểm, nhãn, đường dựng thêm, mặt phẳng phụ | Chưa nằm trong thứ tự vẽ; nét khuất tính theo khối nguyên | Tính che khuất theo từng phần |
| Mặt cong vẽ bằng đa giác | Thấy gân lưới, hở mảnh do khử răng cưa; tô trong suốt thì chỗ chồng đậm lên | Vẽ mỗi phần bằng 3 đường viền (mặt trước, mặt sau, mặt cắt) thay vì từng đa giác |
| Cầu | 577 mặt mỗi phần, gấp khoảng 8 lần cảnh lớn đã đo ở TECH mục 6.4 (162 phần tử) | Như trên; đây là rủi ro hiệu năng lớn nhất |
| Nhìn đúng ngang mặt cắt | Mặt cắt thành một đoạn, thứ tự hai phần tuỳ ý | Không chồng nhau nên không lỗi nhìn thấy |

## 4. Số đo trên máy phát triển

CPU trung bình một khung, Node, 300 khung, chưa gồm vẽ.

| Khối | Tách | Đo từng phần | Số mặt hai phần |
|---|---|---|---|
| Lăng trụ 12 mặt | 0,24 ms | 0,33 ms (thiết diện 0,06 ms) | 12 + 12 |
| Nón | 0,86 ms | 0,29 ms | 98 + 97 |
| Trụ | 0,63 ms | 0,24 ms | 98 + 98 |
| Cầu | 0,90 ms | 0,06 ms | 577 + 577 |
| Nón cụt | 0,81 ms | 0,25 ms | 98 + 98 |

## 5. Ước lượng để thành bản thật

| Việc | Ngày công |
|---|---|
| Lớp vẽ SVG hai phần, kéo tách, gộp đường viền mặt cong | 1 |
| Nét khuất, nhãn, chạm trúng theo từng phần | 0,5 đến 1 |
| Đo nhịp khung trên trình duyệt, chỉnh lưới | 0,5 |
| **Tổng** | **2 đến 2,5**, sai số khoảng ±50 % |

Chưa gồm khối lõm, khối ghép và nhiều mặt cắt.

## Lịch sử

| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-30 | Bản đầu, kèm số đo bản thử | (Dev FE) Mason |
