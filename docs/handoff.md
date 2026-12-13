# Bộ khởi động ngày đầu — chị Linh giao màn Tổng quan

## Đọc và chạy
1. Đọc AGENTS.md → docs/design/README.md → api.md → hai file .mmd và hai SVG.
2. Node >=22.13 (khuyến nghị Node 24 có node:sqlite). Chạy `npm install` tại gốc app.
3. Hai terminal: `npm run server` và `npm run dev`. Mở http://localhost:5190. API ở 5191, Vite proxy /api.
4. `npm run show:bookings` xem DB. Không xóa DB; không cần hội thoại cũ.

## Bản đồ code
- src/main.jsx: menu và chuyển màn, thêm Tổng quan.
- src/Overview.jsx: màn mới (cần tạo).
- src/styles.css: CSS dùng chung; nên giới hạn CSS mới trong overview.
- server/index.js: routes API, thêm GET overview.
- server/db.js: SQLite + seed chỉ lần đầu; không thay seed để phục vụ UI.
- src/Rooms.jsx, BookingForm.jsx, MyBookings.jsx: luồng cũ phải giữ.

## Bàn giao kết quả
Đáp ứng tiêu chí trong docs/design/README.md; build, kiểm API trên dữ liệu thật, chụp desktop/mobile vào evidence/. Ghi câu hỏi và lệch tìm được vào docs/implementation-report.md. Không tự báo đã test khi chưa chạy. Nếu cần dữ liệu test, dùng DB tạm riêng.

## Lời giao mẫu (chỉ sao chép đoạn này sang hội thoại mới)
> Bạn là thành viên mới. Trong dự án starter-booking-app ở thư mục hiện tại, hãy dựng màn Tổng quan theo AGENTS.md và bộ tài liệu docs/design/, docs/handoff.md. Chỉ dùng file trong dự án, không đọc hội thoại cũ. Giữ dữ liệu, dùng API/SQLite thật và loại lịch hủy. Hoàn thành cả API và UI, giữ các màn cũ, chạy build và kiểm tra tiêu chí nghiệm thu. Ghi những điều còn phải hỏi, chỗ lệch và kết quả kiểm vào docs/implementation-report.md.

## Lịch sử bàn giao
V1: tài liệu khởi tạo trước khi viết màn. Kết quả lượt dựng độc lập và lượt chạy lại được ghi trong docs/handoff-review.md sau khi thực hiện.

V2: review phát hiện V1 chưa quy định truyền ngày từ Tổng quan sang form. Đã bổ sung trong AGENTS.md và tiêu chí thiết kế; thực hiện lại lời giao mẫu trong một agent ngữ cảnh mới để kiểm và sửa.

## Kiểm tự động và DB tạm (bổ sung V2)
- `npm run build` kiểm bundle.
- `node scripts/check-api.mjs` tự tạo DB tạm qua `BOOKING_DB_PATH` và API qua `PORT`; không sửa DB chính. Script tự dọn DB test.
- Để server + dev chạy, `npx playwright install chromium`, rồi `npm run test:ui` kiểm UI và tạo ảnh trong evidence/. UI test giả định dữ liệu seed chưa bị chỉnh ở các ngày 14, 15, 20/12/2026; chỉ đọc DB. Nếu đang có dữ liệu cá nhân, chạy API bằng BOOKING_DB_PATH trỏ đến file DB mới trong thư mục tạm riêng trước khi kiểm, không xóa DB cá nhân.
- Ảnh error/loading chủ động mô phỏng response HTTP trên trình duyệt; các ảnh dữ liệu bình thường dùng API/SQLite thật.
