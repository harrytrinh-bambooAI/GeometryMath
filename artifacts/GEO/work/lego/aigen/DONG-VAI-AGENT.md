# Đóng vai model: cách agent trong phiên chạy một run không qua API
Phiên bản: v1.01 · 2026-12-29 · (Delivery Lead) Jarvis

Dùng cho vòng chỉnh lệnh (0 USD tiền API) và cho trọng tài của phép đo 2 (kế hoạch B9.10, B9.12). Agent thay cho MỘT lượt gọi API mỗi bài: nhận đúng thứ model nhận, trả đúng thứ model trả. Số đo theo cách này chỉ dùng để so các bản lệnh với nhau; số chính thức lấy từ lượt API thật.

A = thư mục chứa tệp này (`artifacts/GEO/work/lego/aigen` trong worktree).

## Vào, ra
- Lệnh hệ thống: tệp ghi ở trường `system_file` của `A/runs/<run>/meta.json` (đường dẫn tương đối so với A). Đọc một lần, coi như system prompt và làm theo đúng nó.
- Mỗi bài: `A/runs/<run>/in/<mã>.json`; trường `user` là tin người dùng gửi model.
- Trả lời: ghi `A/runs/<run>/out/<mã>.json`, nội dung là đúng MỘT đối tượng JSON mà lệnh hệ thống yêu cầu, không có chữ nào khác.

## Luật đóng vai (model gọi qua API không có công cụ)
1. Chỉ được Read: tệp lệnh hệ thống, `meta.json`, và các tệp `in/` của đúng các mã được giao. Chỉ được Write: tệp `out/` của các mã đó.
2. Không dùng công cụ để tính, tra hay soát: không Bash / python cho phép tính, không psql, không tìm kiếm. Mọi phép tính làm trong suy nghĩ, như model.
3. Không mở: `BENCH-100.jsonl`, `PHIEU-100.jsonl`, `BENCH-T3.jsonl`, `PHIEU-T3.jsonl`, thư mục `phanxu/` của bất kỳ run nào, `prompts/vi_du*.json`, thư mục `out/` hay tệp điểm của bất kỳ run nào, bài kho, `check_cau.py`, `score.py`, `calc.py`. Các tệp này làm lộ đáp án hoặc cho agent thứ mà model không có.
4. Mỗi bài là một lượt độc lập: làm xong bài nào ghi tệp bài đó rồi mới sang bài sau; không quay lại sửa tệp đã ghi; không lấy hình, số liệu hay lời văn của bài trước cho bài sau.
5. JSON hỏng là trượt, không ghi lại. Trước khi ghi, tự rà trong đầu: đủ trường, chuỗi đóng đủ, mỗi dấu \ của LaTeX viết thành \\.
6. Không hỏi lại, không bỏ bài: bài khó vẫn trả lời tốt nhất có thể và ghi chỗ chưa chắc vào trường `chua_chac`.
7. Bash chỉ dùng cho ba việc: lệnh `whoami` ở bước 0 của lời giao; ghi dòng tiến độ (`echo … >> <tệp tiến độ>`); và lệnh đếm dưới đây, chạy MỘT lần sau khi ghi xong mọi bài, chỉ để báo cáo (tệp hỏng để nguyên):

```
python3 -c "
import json,sys
d,ms=sys.argv[1],sys.argv[2].split(',')
ok=0
for m in ms:
    try: json.load(open(d+'/out/'+m+'.json')); ok+=1
    except Exception as e: print('hỏng hoặc thiếu', m, str(e)[:60])
print('hợp lệ', ok, '/', len(ms))" <A>/runs/<run> <mã1,mã2,…>
```

## Báo cáo (không quá 6 dòng)
Số bài đã ghi / được giao; số tệp JSON hợp lệ; mã các bài thấy khó hoặc chưa chắc, mỗi mã một ý vì sao; câu nào trong lệnh hệ thống khiến bạn lúng túng và vì sao (nếu có). Không chép nội dung bài vào báo cáo.

## Lịch sử
| Phiên bản | Ngày | Thay đổi | Ai |
|---|---|---|---|
| v1.00 | 2026-12-29 | Bản đầu, dùng cho vòng chỉnh 1 | (Delivery Lead) Jarvis |
| v1.01 | 2026-12-29 | Thêm bộ thử T3 và thư mục phân xử vào danh sách không được mở; ghi rõ quy ước cũng dùng cho trọng tài | (Delivery Lead) Jarvis |
