# Poker Chip Table

Ứng dụng quản lý chip ảo cho Texas Hold'em No-Limit chơi bằng bài thật tại bàn. Không hỗ trợ tiền thật, nạp/rút tiền hoặc đổi chip thành tiền.

## Chạy local (Windows 11, macOS, Linux)

Cần Node.js 20 trở lên. Giải nén, mở terminal tại thư mục chứa package.json:

```sh
npm start
```

Mở http://localhost:3000. Không cần npm install vì không có dependency bên ngoài.

Các điện thoại cùng Wi-Fi có thể truy cập `http://<IPv4-cua-may-chu>:3000` nếu firewall cho phép TCP 3000. Trên Windows dùng `ipconfig` để xem IPv4 của Wi-Fi. Chỉ cho phép firewall trên mạng riêng tin cậy.

## Sử dụng

1. Host nhập tên, stack ban đầu (mặc định 1000), Small Blind (10), Big Blind (20), tạo phòng.
2. Chia sẻ link hoặc mã phòng 6 ký tự; mỗi người dùng thiết bị riêng và tên riêng.
3. Thứ tự ngồi theo thứ tự tham gia phòng. Khi chơi bài thật, ngồi theo đúng thứ tự này; app tự xoay dealer.
4. Host bắt đầu ván. App tự trừ blind và xác định lượt. Check, Call, Fold, Raise, All-in. Raise nhập **tổng chip muốn đặt ở vòng hiện tại**, không phải phần thêm.
5. App đồng bộ mỗi 800 ms khi đang mở và hiển thị thông báo có tên, hành động, lượng chip; bật biểu tượng chuông để phát âm/rung nếu thiết bị hỗ trợ.
6. Tại showdown, host xác nhận người thắng từng pot dựa trên bài thật; chọn nhiều người nếu hòa. App chia chip. Host bắt đầu ván tiếp theo.

## Triển khai public

Repo có `render.yaml` cho một Node web service. Kết nối repo với Render, dùng `npm install` làm build command và `npm start` làm start command. Health check `/health`. Host cần cung cấp biến PORT (server đã hỗ trợ). URL public do dịch vụ cấp sau khi deploy thành công.

## Kiểm thử

```sh
npm test
```

6 bài kiểm thử Node gồm thứ tự, blinds, mức raise tối thiểu, 4 vòng, chia pot, fold, side pots, short all-in, heads-up, API session, đồng bộ sự kiện, stale revision.

## Giới hạn MVP

- Server giữ phòng và chip trong RAM, mất trạng thái khi restart; phòng không hoạt động 12 giờ sẽ hết hạn. Chỉ chạy một instance.
- Không có push notification khi tab đóng; polling có thể bị trình duyệt hạn chế khi chạy nền.
- Không chia bài hoặc đánh giá bài tự động. Host xác nhận showdown; không có chức năng kiểm tra bài thật.
- Không có tài khoản, phục hồi session bị mất, timeout lượt, kick player, hoặc chuyển host. Reload cùng tab giữ session; đóng tab có thể làm mất session.
- Chưa kiểm thử end-to-end bằng trình duyệt/điện thoại thật và chưa audit bảo mật/kiểm thử toàn bộ trường hợp hiếm của luật poker. Dùng cho chơi giải trí chip ảo, không dùng làm hệ thống tiền thật.
