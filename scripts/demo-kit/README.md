# FPTU Campaign Content Kit 1.6.5

Bộ Kit dành cho hai máy trình chiếu BrandHub (Kịch bản bảo vệ 45 phút). Chạy file khởi động tương ứng từ thư mục này để mở tự động đúng hồ sơ trình duyệt, các tab theo thứ tự thời gian và hồ sơ riêng cho `Guest` trên `https://brandhub.id.vn`.

| Máy | Hồ sơ | Trình duyệt | Vai trò chuẩn | Các tab mở tự động |
| --- | --- | --- | --- | --- |
| A (TV trái) | A2 | Chrome | `Owner` | Canva Slide 44 trang, Gói truyền thông (`/media-packages`), Ví Credit (`/credit`), Gói thuê bao (`/subscription/plans`) |
| A (TV trái) | A1 | Brave | `Manager` | Chiến dịch (`/campaigns`), Công việc & Subtask (`/tasks`), Duyệt bài Tuần 3 (`/task-approvals`), Chi tiết bài ảnh để đăng (`/posts/...-0401`) |
| A (TV trái) | A3 | Edge | `Admin` | Doanh thu (`?view=revenue`), Kiểm duyệt (`?view=moderation`), Gói dịch vụ (`?view=plans`) |
| A (TV trái) | A4 | Edge (hồ sơ riêng) | `Guest` | Báo giá công khai Gói 185M (`/packages/share/goi-tuyen-sinh-dh-fpt-2027`) |
| B (TV phải) | B1 | Brave / Chrome | `Owner` (Personal) & `Creator` (SE08) | Clip mở màn (`Personal Studio`), Brief Tuần 3 (`step=brief`), Studio Ảnh (`studio`), Sản xuất (`step=production`), Caption (`step=caption`), Duyệt & Đăng (`step=review`), Lịch nội dung (`/calendar`) |
| B (TV phải) | B2 | Chrome / Edge | `Client` | Duyệt bài Client (`/task-approvals`), Cổng Khách hàng (`/portal`), Thư viện Client Vault (`/library`) |
| B (TV phải) | B3 | Hồ sơ Guest riêng | `Guest` | Khảo sát công khai THPT (`/public/surveys/khao-sat-chon-nganh-fptu-2027`) |

## Tổng duyệt 45 phút

Mở máy A trước 20 phút, máy B trước 15 phút. Các tab A1 và B1 cách nhau 65 giây, các tab khác cách nhau 20 giây để giảm tải. Đợi cửa sổ lệnh kết thúc rồi nhấn Ctrl+1 trong từng hồ sơ. Không chạy lại cả bộ nếu một tab lỗi. Nếu gặp HTTP 429, chờ hết Retry-After hoặc ít nhất một phút rồi mở riêng URL bị chuyển hướng.

Chốt 3 cảnh Nước FPT, mỗi cảnh 7 giây. Quay logo, xoay thân và mở nắp, cuối cùng uống nước rồi đặt cạnh laptop. Nếu thấy kịch bản khác, giữ nguyên và chọn đúng task. Khi tập, chỉ xem trước, không reset, không thanh toán, không xuất bản.

## Cài đặt, đồng bộ hoặc tải lại nhanh (`v1.6.5`)

1. Lấy commit mới nhất từ nhánh `develop` của `brandhub-infrastructure`.
2. Chạy `powershell -ExecutionPolicy Bypass -File .\reload_demo_extensions.ps1` để kiểm tra mọi hồ sơ trình duyệt đã cài **FPTU Campaign Content Kit**, tự động đồng bộ nếu có bản unpacked rời bên ngoài và cập nhật dấu thời gian `manifest.json`.
3. Chạy `open_dual_machine_A_roles.bat` (Máy Trung) hoặc `open_dual_machine_B_roles.bat` (Máy Lộc — tự nhận diện hồ sơ `B1_Creator_Brave` & `B2_Client_Chrome` nếu đã đăng nhập sẵn, hoặc fallback sang `B1_Creator_Chrome` & `B2_Client_Edge`).
4. Trong từng hồ sơ, mở popup **BH** trên thanh công cụ và bấm **↻ Tải lại Extension (v1.6.5)** (hoặc mở `chrome://extensions`, `brave://extensions`, `edge://extensions` bấm **Reload (`↻`)** — toàn bộ tab BrandHub đang mở sẽ tự động nâng cấp nóng lên `v1.6.5`).
5. Kiểm tra nhãn vai trò (`Owner`, `Manager`, `Creator`, `Client`, `Admin`) trên bảng nổi **Kit** (hoặc nhấn **Alt+Shift+H** nếu bảng nổi đang ẩn).

## Kiểm tra nhanh trước giờ diễn

- **Máy A · Edge `Admin`**: Mở popup **BH → tab Dữ liệu** và bấm **Reset riêng bài Tuần 3** trước khi bắt đầu buổi tập để đưa Media & Caption bài trọng điểm về `DRAFT` sạch.
- **Máy A · Chrome `Owner`**: Kiểm tra nút **Điền Gói Thạc sĩ FPT (85M)** và tab Canva 44 trang ở vị trí đầu tiên.
- **Máy A · Brave `Manager`**: Kiểm tra tab `/tasks` có nút **Điền Mô tả & Tiêu chí Subtask** mở đúng **Viết content** của bài Tuần 3.
- **Máy B · Brave/Chrome `Owner` (Personal) & `Creator`**: Kiểm tra đủ 5 bước Video Editor (`brief`, `production`, `editing`, `caption`, `review`), tab đầu tiên `Solo · Clip mở màn` hiển thị đúng số cảnh (3 cảnh Nước FPT), đã xác nhận kết nối 4 nền tảng + Watermark và **chỉ chuyển sang `Tự đăng sau khi dựng` khi quay thật mở màn**.
- **Máy B · Chrome/Edge `Client` & Cửa sổ ẩn danh `Guest`**: Kiểm tra nút **Điền góp ý trả Caption** hoạt động trên cả `/portal` lẫn `/task-approvals`.

Để chạy bộ kiểm thử đơn vị và DOM cho Extension, chạy `node --test scripts/demo-kit/subtask-fill.test.cjs` từ thư mục `brandhub-infrastructure`.

## Ambassador FPT

- Ở trang **Đại sứ**, chọn **Điền mẫu tạo Ambassador AI** và kiểm tra các trường trước khi bấm **Tạo**.
- Ở Studio Ảnh của bài Tuần 3, chọn **Chọn Ambassador FPT có sẵn** để mở tab **Mẫu**, rồi chọn chân dung đã chuẩn bị.
