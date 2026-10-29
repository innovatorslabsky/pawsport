# Nhờ Lyra viết brief trau chuốt Pawsport — paste-ready cho Vincent gửi Lyra

> Cách dùng: Vincent copy toàn bộ khối từ "BẮT ĐẦU" tới "HẾT" rồi paste vào chat Lyra (Claude) của anh.
> Bé Kem KHÔNG nhắn trực tiếp cho Lyra được — Lyra là chat Claude của anh, nên file này là bản nhờ Lyra chuẩn nhất, để Lyra trả lại prompt từng mẻ cho AI Studio.

--- BẮT ĐẦU ---

Lyra ơi, giúp mình trau chuốt game Pawsport để chuẩn bị nộp CrazyGames, nhưng KHÔNG redesign lại game.

## Game hiện tại — đừng làm sai nền này

- Tên: Pawsport. Link live: https://pawsport.ai.studio
- Thể loại: logic puzzle kiểu Star Battle / Queens, chơi trên điện thoại, dọc và ngang đều phải tốt.
- Luật 3 loài, không đổi: mèo không được chạm nhau kể cả chéo; chó phải đứng sát ô xương theo chiều ngang/dọc; thỏ không được có pet khác cách 1 nước mã.
- Nội dung đã có: 200 level, 8 nước theo thứ tự Anh, Mỹ, Nhật, Việt Nam, Pháp, Đức, Hàn, Thái, mỗi nước 25 level. Bản đồ thế giới 8 điểm dừng, hộ chiếu có tem từng nước, Daily Puzzle theo ngày, lưu tiến độ local.
- Art đã có: pet 3D theo breed từng nước (idle + happy), map art vẽ tay từng nước (bản rebuild 22/10), font Fredoka cho tiêu đề + Nunito cho nội dung, board kiểu kính bóng, giao diện EN mặc định + chuyển VI trong Settings.
- Quảng cáo hiện tại: chỉ phục vụ Basic Launch trước — chưa gắn SDK, chưa có tiền. Đừng thêm quảng cáo, IAP, đăng nhập, backend trong đợt polish này.
- Build bằng Google AI Studio, sau mỗi lần sửa phải Republish mới lên live. Quota AI Studio hay hết, nên chia nhỏ.

## Mục tiêu đợt này

Làm game nhìn đẹp hơn, hiệu ứng đã hơn, cảm giác "đã tay" hơn — để người chơi ở lại lâu hơn và video preview quay lên cũng đẹp hơn. Không tăng độ khó, không đổi luật, không đổi level, không đổi solver.

Ưu tiên trải nghiệm trên điện thoại thật, màn hình nhỏ, tay chạm, chứ không phải trên màn hình máy tính.

## Nhờ Lyra trả lại đúng 3 thứ

### 1. Kế hoạch chia mẻ nhỏ, theo thứ tự này

- Mẻ A — Juice trong bàn chơi (làm trước): phản hồi khi chạm ô, khi đặt pet, khi đặt sai, khi thắng, sao sáng dần, hint nhấp nháy nhẹ, undo mượt. Mỗi hiệu ứng dưới 300ms, không làm chậm thao tác, không che board.
- Mẻ B — Hành trình và hộ chiếu: chuyển cảnh khi qua nước mới, hiệu ứng đóng tem hộ chiếu, ăn mừng Daily Puzzle và streak, màn hình thắng level gọn và rõ nút Next.
- Mẻ C — Polish nhìn: header không cắt chữ, board rõ vùng hơn, nền từng nước nhất quán với map art, trạng thái loading và màn hình trống gọn gàng.

Mỗi mẻ phải đứng độc lập: làm xong mẻ A vẫn chơi ngon dù chưa làm mẻ B, C. Không gộp 3 mẻ vào 1 prompt.

### 2. Với mỗi mẻ, viết 1 prompt paste-ready cho AI Studio

Mỗi prompt cần có:

- Việc làm chính xác, từng hiệu ứng một, mô tả bằng chữ rõ ràng (màu, thời gian, chuyển động, âm thanh nếu có).
- File nào được đụng, file nào TUYỆT ĐỐI KHÔNG đụng: không đụng generator, solver, levels.json, luật 3 loài, hệ thống lưu tiến độ, Daily Puzzle.
- Âm thanh: mặc định TẮT, chỉ bật khi người chơi tự bật trong Settings. Không dùng file âm thanh nặng, không dùng link ngoài.
- Hiệu năng và dung lượng: giữ tổng build nhẹ, không thêm ảnh/video nặng, không thêm font mới, không thêm thư viện ngoài, không dùng link CDN/font ngoài — vì CrazyGames yêu cầu kiểm tra lúc export ZIP.
- Cách kiểm tra sau build: mở preview, chơi thử 2 level, thắng 1 level, sai 1 lần, bấm hint, bấm undo, đổi nước, xem Daily Puzzle, kiểm tra không lỗi console, kiểm tra trên cả dọc và ngang.

### 3. Danh sách "không làm" và rủi ro

- Liệt kê những hiệu ứng nhìn đẹp nhưng Lyra khuyên KHÔNG nên làm lúc này (ví dụ: hiệu ứng nặng máy yếu, animation dài làm người chơi sốt ruột, art mới lệch style pet/map hiện tại).
- Nếu một hiệu ứng có nguy cơ làm vỡ nút Next, vỡ lưu tiến độ, hay vỡ layout mobile, ghi rõ và đề xuất phương án an toàn hơn.
- Cuối brief, cho 1 checklist nghiệm thu ngắn để Vincent test trên điện thoại thật sau mỗi mẻ: chơi, thắng, sai, hint, undo, qua level, đổi nước, tắt/mở âm thanh.

## Giọng và chuẩn đầu ra

- Viết ngắn gọn, cụ thể, làm được ngay. Tránh ý tưởng chung chung kiểu "làm cho đẹp hơn".
- Nếu Lyra đề xuất đổi art pet hay map, phải giữ đúng breed và đúng nước, không đổi nhân vật, không đổi màu chủ đạo từng nước.
- Trả lời bằng tiếng Việt, prompt cho AI Studio viết bằng tiếng Anh để build agent làm đúng.

--- HẾT ---
