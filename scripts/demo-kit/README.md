# FPTU Campaign Content Kit 1.5.3

Bộ Kit dành cho hai máy trình chiếu BrandHub. Chạy file khởi động tương ứng từ thư mục này để mở đúng hồ sơ và các màn hình trên `https://brandhub.id.vn`.

| Máy | Hồ sơ | Trình duyệt | Vai trò |
| --- | --- | --- | --- |
| A | A1 | Brave | Manager |
| A | A2 | Chrome | Owner |
| A | A3 | Edge | Admin |
| B | B1 | Chrome | Creator trong Agency, Owner trong Personal Studio |
| B | B2 | Edge | Client |

## Cài hoặc cập nhật

1. Lấy commit mới nhất từ nhánh `develop` của Infra.
2. Chạy `open_dual_machine_A_roles.bat` hoặc `open_dual_machine_B_roles.bat` trên máy tương ứng.
3. Trong từng hồ sơ, mở trang quản lý tiện ích của trình duyệt. Bật **Developer mode**, chọn **Load unpacked** và chọn thư mục `brandhub-demo-extension` bên cạnh file khởi động. Nếu hồ sơ đã nạp đúng thư mục này, bấm **Reload** ở thẻ Kit.
4. Đăng nhập BrandHub bằng tài khoản đã phân cho hồ sơ. Tải lại tab và kiểm tra nhãn vai trò trên nút nổi **Kit**. Nếu nút nổi đang ẩn, bật **Nút trong tab** ở popup Kit hoặc dùng **Alt+Shift+H**.

Chrome dùng trang `chrome://extensions`, Brave dùng `brave://extensions`, Edge dùng `edge://extensions`.

## Kiểm tra trước buổi tập

- Máy A, Chrome **Owner**. Mở Gói truyền thông và thử **Điền Gói Thạc sĩ FPT (85M)** đến bước hiện dữ liệu trong form.
- Máy A, Brave **Manager**. Mở Công việc và bấm **Điền Mô tả & Tiêu chí Subtask**. Kiểm tra Kit mở đúng **Viết content** của bài Tuần 3 và điền đủ **Mô tả** và **Tiêu chí**.
- Máy A, Edge **Admin**. Kiểm tra tab **Dữ liệu**. Chỉ dùng **Reset riêng bài Tuần 3** khi đến lúc bắt đầu buổi tập.
- Máy B, Chrome **Creator** & **Owner (Personal Studio)**. Đã mở sẵn tab Sản xuất của **Clip mở màn** (Personal Studio), Studio ảnh, Sản xuất bài ảnh Tuần 3, Caption bài ảnh Tuần 3 và Lịch nội dung (`/calendar`). Kiểm tra **Điền AI Caption (3 phương án)** đến bước thấy dữ liệu được điền, và kiểm tra vai trò **Owner** ở tab Personal Studio.
- Máy B, Edge **Client**. Đã mở sẵn Duyệt bài Client, Cổng Khách hàng (`/portal`) và Thư viện (`/library`). Kiểm tra **Điền góp ý trả Caption** trên bài có Caption đang chờ Client duyệt. Dừng ở hộp góp ý trước khi xác nhận trả lại.

Khi kiểm tra việc điền mẫu, đóng bản nháp sau khi đối chiếu. Đăng và thanh toán được thực hiện ở lượt trình chiếu theo kịch bản của team.

Để chạy bài kiểm thử tự mở **Viết content**, chạy `node --test scripts/demo-kit/subtask-fill.test.cjs` từ thư mục Infra. Bài kiểm thử cần Playwright và Chromium. Nếu dùng Playwright đã cài trong repo Web, đặt `BRANDHUB_PLAYWRIGHT` thành đường dẫn tuyệt đối đến `node_modules/playwright` của repo Web.
