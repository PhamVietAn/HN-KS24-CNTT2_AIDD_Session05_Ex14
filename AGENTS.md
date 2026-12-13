# Hướng dẫn cho thành viên mới

Đọc `docs/handoff.md`, `docs/design/README.md`, `docs/design/api.md` và các sơ đồ trong `docs/design/` trước khi viết code. Không cần đọc hội thoại cũ.

## Phạm vi
React 19 + Vite, API Node HTTP, SQLite `node:sqlite`. Thêm màn Tổng quan, giữ đủ ba màn Phòng họp / Đặt phòng / Lịch của tôi. Không thêm framework hay thư viện UI.

## Bất biến dữ liệu
- Tổng quan chỉ đọc; tuyệt đối không DELETE, reset, seed lại hoặc sửa lịch để khớp mockup.
- Mọi phép đếm/tổng/danh sách phải loại `cancelled_at IS NOT NULL` ngay trong truy vấn API.
- Hủy và đổi giờ giữ bản ghi cũ như ứng dụng hiện tại. Không thay đổi schema để làm màn Tổng quan.
- Số liệu từ SQLite qua API; mockup chỉ minh họa, không hardcode số liệu.
- Không xóa `server/data.db`. Kiểm thử dữ liệu ghi trên DB tạm riêng.

## Quy ước
- Tiếng Việt, input có label, nút dùng được bằng bàn phím, responsive 390px và desktop.
- Ngày mặc định theo Asia/Ho_Chi_Minh; phạm vi một ngày lịch, không dùng UTC để suy ra ngày.
- V2: CTA Tổng quan truyền ngày đã chọn sang BookingForm; menu Đặt phòng và chọn phòng dùng hôm nay, không dùng ngày cứng của starter. Không làm mất lựa chọn roomId từ Rooms.
- Kiểm tra response.ok; phân biệt loading, empty và error; có Thử lại. Khi đổi ngày không được hiển thị số liệu ngày cũ và chặn response cũ ghi đè.
- `npm install`, `npm run server` (5191), `npm run dev` (5190), `npm run build`.
- Nêu file đã thay đổi, lệnh kiểm đã chạy, câu hỏi còn thiếu vào `docs/implementation-report.md`.
