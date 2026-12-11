# Poker Chip Table

Ứng dụng quản lý chip ảo cho Texas Hold'em No-Limit chơi bằng bài thật tại bàn. Không hỗ trợ tiền thật, nạp/rút tiền hoặc đổi chip thành tiền.

## Chạy local (Windows 11, macOS, Linux)

Cần Node.js 22.13+ (nhánh 22 LTS). Giải nén, mở terminal tại thư mục chứa package.json:

```sh
npm install
npm start
```

Mở http://localhost:3000. Chạy `npm install` trước khi start. Local dùng SQLite tích hợp trong Node 22.

Các điện thoại cùng Wi-Fi có thể truy cập `http://<IPv4-cua-may-chu>:3000` nếu firewall cho phép TCP 3000. Trên Windows dùng `ipconfig` để xem IPv4 của Wi-Fi. Chỉ cho phép firewall trên mạng riêng tin cậy.

## Sử dụng

1. Host nhập tên, stack ban đầu (mặc định 1000), Small Blind (10), Big Blind (20), tạo phòng.
2. Chia sẻ link hoặc mã phòng 6 ký tự; mỗi người dùng thiết bị riêng và tên riêng.
3. Thứ tự ngồi theo thứ tự tham gia phòng. Khi chơi bài thật, ngồi theo đúng thứ tự này; app tự xoay dealer.
4. Host bắt đầu ván. App tự trừ blind và xác định lượt. Check, Call, Fold, Raise, All-in. Raise nhập **tổng chip muốn đặt ở vòng hiện tại**, không phải phần thêm.
5. App đồng bộ mỗi 800 ms khi đang mở và hiển thị thông báo có tên, hành động, lượng chip; bật biểu tượng chuông để phát âm/rung nếu thiết bị hỗ trợ.
6. Tại showdown, host xác nhận người thắng từng pot dựa trên bài thật; chọn nhiều người nếu hòa. App chia chip. Host bắt đầu ván tiếp theo.

## Triển khai public

Repo có `render.yaml` cho web service và PostgreSQL Free cùng region Singapore. Render tự liên kết DATABASE_URL; app không chạy nếu thiếu DB trên hosting. Build chạy npm install và npm test; start npm start; health /health. Dùng Blueprint để triển khai.

## Kiểm thử

```sh
npm test
```

8 bài kiểm thử Node gồm thứ tự, blinds, mức raise tối thiểu, 4 vòng, chia pot, fold, side pots, short all-in, heads-up, API session, đồng bộ sự kiện, stale revision.

## Giới hạn MVP

- SQLite local hoặc PostgreSQL trên Render giữ trạng thái và lịch sử sau restart. Chỉ chạy một instance; chưa hỗ trợ HA. Render Free Postgres hết hạn sau 30 ngày; xuất JSON để lưu kết quả.
- Không có push notification khi tab đóng; polling có thể bị trình duyệt hạn chế khi chạy nền.
- Không chia bài hoặc đánh giá bài tự động. Host xác nhận showdown; không có chức năng kiểm tra bài thật.
- Không có tài khoản, phục hồi session bị mất, timeout lượt, kick player, hoặc chuyển host. Reload cùng tab giữ session; đóng tab có thể làm mất session.
- Chưa kiểm thử end-to-end bằng trình duyệt/điện thoại thật và chưa audit bảo mật/kiểm thử toàn bộ trường hợp hiếm của luật poker. Dùng cho chơi giải trí chip ảo, không dùng làm hệ thống tiền thật.

## Pack và báo cáo P/L (v1.1)

Host có thể cấp 1–20 pack cho từng player giữa các ván, kể cả khi còn chip. Mỗi pack bằng số chip khởi tạo phòng. Lịch sử ghi nhận từng lần cấp, blind, hành động, chia pot và đóng phiên. P/L cuối phiên = stack − tổng chip được cấp. Khi đang cược, báo cáo tạm tính gồm chip nằm trong pot; kết quả chính thức sau khi chia pot. Host chọn Kết thúc phiên để khóa cược/cấp pack. Tất cả player có thể xuất lịch sử JSON của phòng sau khi xác thực. Không có thanh toán hoặc tiền thật.

Database: `game_sessions` chứa snapshot trạng thái; `game_events` chứa sự kiện append-only theo phòng. Mỗi thay đổi được commit cùng transaction. Local DB mặc định `data/poker.sqlite`; cấu hình `SQLITE_PATH` nếu cần. Không commit DB hoặc DATABASE_URL.

## Chia sẻ báo cáo kết quả (v1.2)

Sau khi host kết thúc phiên, mọi player có thể xem báo cáo chính thức đã kiểm tra tổng chip và P/L. Dùng nút Chia sẻ (Zalo…) trên điện thoại nếu thiết bị hỗ trợ Web Share, chọn Zalo và nhóm cần gửi; hoặc Copy kết quả và dán thủ công. Có thể tải .txt và xuất lịch sử JSON. Không tự gửi tin nhắn vào nhóm, không lưu link mời nhóm trong repository. Báo cáo chỉ dùng chip ảo.

## Báo cáo Word (v1.3)

Sau khi host chốt phiên, chọn **Tải DOCX** để tải báo cáo Word gồm mã phòng, thời điểm kết thúc, số ván, số pack, chip cấp, chip cuối và P/L của từng player, cùng tổng chip. Endpoint xác thực thành viên phòng và chỉ xuất phiên đã chốt, cân bằng chip. Đính kèm file vào Zalo thủ công.

## Tự động mở ván và vị trí bàn (v1.4)

Sau khi chia pot hoặc chỉ còn một người chưa Fold, server đếm 20 giây rồi mở ván tiếp theo nếu còn ít nhất hai player có chip. Host có thể tạm dừng, mở ngay, cấp pack (gia hạn countdown) hoặc kết thúc phiên. Dealer, SB và BB được đánh dấu trên bảng và từng player; xoay theo ghế đủ chip. Heads-up: Dealer đồng thời là SB. Lịch mở ván được lưu trong snapshot; server xử lý, không phụ thuộc việc host mở tab. Chỉ hỗ trợ một instance, chưa hỗ trợ dead-button tournament rules.

## Mobile UX và xuất lịch sử (v1.5)

Dealer, SB, BB hiển thị thành ba ô lớn. Diễn biến bàn nằm trong vùng riêng không đè nút cược. Nút cược giữ vị trí, vô hiệu hóa khi không đến lượt hoặc đang gửi; thao tác chạm bị hủy nếu revision đã đổi. Tải JSON sử dụng POST form + Content-Disposition attachment (token ở body, không nằm trong URL), có Xem / copy JSON dự phòng nếu trình duyệt trong ứng dụng chặn tải file. Dữ liệu lịch sử vẫn lấy từ database và không chứa session key. `npm test` có regression test `mobile-flow.test.js`.
