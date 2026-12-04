# FPTU Campaign Content Kit 1.5.4

Bộ Kit dành cho hai máy trình chiếu BrandHub (Kịch bản bảo vệ 45 phút). Chạy file khởi động tương ứng từ thư mục này để mở tự động đúng hồ sơ trình duyệt, các tab theo thứ tự thời gian và cửa sổ ẩn danh `Guest` trên `https://brandhub.id.vn`.

| Máy | Hồ sơ | Trình duyệt | Vai trò chuẩn | Các tab mở tự động |
| --- | --- | --- | --- | --- |
| A (TV trái) | A2 | Chrome | `Owner` | Canva Slide 44 trang, Gói truyền thông (`/media-packages`), Ví Credit (`/credit`), Gói thuê bao (`/subscription/plans`) |
| A (TV trái) | A1 | Brave | `Manager` | Chiến dịch (`/campaigns`), Công việc & Subtask (`/tasks`), Duyệt bài Tuần 3 (`/task-approvals`), Chi tiết bài ảnh để đăng (`/posts/...-0401`) |
| A (TV trái) | A3 | Edge | `Admin` | Doanh thu (`?view=revenue`), Kiểm duyệt (`?view=moderation`), Gói dịch vụ (`?view=plans`) |
| A (TV trái) | A4 | Edge InPrivate | `Guest` | Báo giá công khai Gói 185M (`/packages/share/goi-tuyen-sinh-dh-fpt-2027`) |
| B (TV phải) | B1 | Chrome | `Owner` (Personal) & `Creator` (SE08) | Clip mở màn (`Personal Studio`), Brief Tuần 3 (`step=brief`), Studio Ảnh (`studio`), Sản xuất (`step=production`), Caption (`step=caption`), Duyệt & Đăng (`step=review`), Lịch nội dung (`/calendar`) |
| B (TV phải) | B2 | Edge | `Client` | Duyệt bài Client (`/task-approvals`), Cổng Khách hàng (`/portal`), Thư viện Client Vault (`/library`) |
| B (TV phải) | B3 | Chrome Incognito | `Guest` | Khảo sát công khai THPT (`/public/surveys/khao-sat-chon-nganh-fptu-2027`) |

## Cài hoặc cập nhật

1. Lấy commit mới nhất từ nhánh `develop` của `brandhub-infrastructure`.
2. Chạy `open_dual_machine_A_roles.bat` (Máy Trung) hoặc `open_dual_machine_B_roles.bat` (Máy Lộc).
3. Trong từng hồ sơ, mở trang quản lý tiện ích của trình duyệt (`chrome://extensions`, `brave://extensions`, `edge://extensions`). Bật **Developer mode**, chọn **Load unpacked** và trỏ tới thư mục `brandhub-demo-extension` bên cạnh file `.bat`. Nếu hồ sơ đã nạp sẵn, bấm **Reload (`↻`)** ở thẻ Kit.
4. Đăng nhập BrandHub bằng tài khoản của hồ sơ đó. Tải lại tab và kiểm tra nhãn vai trò trên bảng nổi **Kit** (hoặc nhấn **Alt+Shift+H** nếu bảng nổi đang ẩn).

## Kiểm tra nhanh trước giờ diễn

- **Máy A · Edge `Admin`**: Mở popup **BH → tab Dữ liệu** và bấm **Reset riêng bài Tuần 3** trước khi bắt đầu buổi tập để đưa Media & Caption bài trọng điểm về `DRAFT` sạch.
- **Máy A · Chrome `Owner`**: Kiểm tra nút **Điền Gói Thạc sĩ FPT (85M)** và tab Canva 44 trang ở vị trí đầu tiên.
- **Máy A · Brave `Manager`**: Kiểm tra tab `/tasks` có nút **Điền Mô tả & Tiêu chí Subtask** mở đúng **Viết content** của bài Tuần 3.
- **Máy B · Chrome `Owner` (Personal) & `Creator`**: Kiểm tra tab đầu tiên `Solo · Clip mở màn` đang ở `0/6 cảnh`, đã xác nhận Facebook Page và **chỉ chuyển sang `Tự đăng sau khi dựng` khi quay thật mở màn**.
- **Máy B · Edge `Client` & Chrome Incognito `Guest`**: Giữ tách riêng cửa sổ `Client` và cửa sổ ẩn danh `Guest`.

Để chạy bài kiểm thử tự mở **Viết content**, chạy `node --test scripts/demo-kit/subtask-fill.test.cjs` từ thư mục Infra.
