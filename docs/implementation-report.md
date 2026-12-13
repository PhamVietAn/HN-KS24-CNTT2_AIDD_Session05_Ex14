# Báo cáo triển khai Tổng quan

## Xác nhận cuối từ người kiểm độc lập

Sau lượt bàn giao V2, đã thực chạy `npm run build`, `npm run test:api`, `npm run test:ui`: PASS. Kết quả build/API ở evidence/build-check.txt và api-checks.txt; kết quả trình duyệt ở evidence/ui-checks.json. Đã xem ảnh desktop/mobile và form điền ngày. Tám nhóm kiểm UI gồm: dữ liệu Nam/Hà và thời lượng 2 giờ; 390px không tràn trang; rỗng vẫn giữ phòng; loading/500/Thử lại; đổi ngày nhanh; hai CTA giữ ngày; Phòng Trúc giữ roomId=2 và hôm nay; menu cũ không lỗi JavaScript, menu Đặt phòng reset roomId=1.

Ảnh 01–06 trong evidence/ được chụp từ ứng dụng chạy thật. Lỗi/loading được mô phỏng HTTP bằng Playwright; không ghi dữ liệu giả vào SQLite. Các mục “chờ kiểm độc lập” ở báo cáo từng lượt phía dưới mô tả trạng thái tại thời điểm agent tác giả bàn giao, đã được kiểm theo phạm vi nêu ở đây.

## Kết quả triển khai

Đọc AGENTS.md, docs/handoff.md và toàn bộ docs/design/ (README, API, hai sơ đồ Mermaid, hai bản phác SVG). Triển khai phương án A: Tổng quan mặc định, chọn một ngày, ba KPI, mọi phòng và toàn bộ lịch theo giờ. Dữ liệu được đọc từ SQLite qua GET /api/overview, không lọc người đặt. Mọi truy vấn lịch Tổng quan có điều kiện cancelled_at IS NULL; tổng thời lượng giữ chính xác số phút. Không thay schema, seed hoặc tài liệu thiết kế/handoff.

Ngày mặc định được lấy bằng Intl.DateTimeFormat với Asia/Ho_Chi_Minh. Khi đổi ngày/làm mới, dữ liệu lần trước bị ẩn ngay; AbortController và cờ active ngăn phản hồi cũ ghi đè. Có trạng thái loading (role=status), lỗi (role=alert), Thử lại và ngày không có lịch. Bảng có vùng cuộn ngang riêng, tiêu đề cột và focus bàn phím; input có label. Không gọi phòng chưa có lịch là đang trống. Các luồng Phòng họp / Đặt phòng / Lịch của tôi được giữ.

## File thay đổi

- src/Overview.jsx: màn Tổng quan và xử lý tải dữ liệu.
- src/main.jsx: điều hướng, Tổng quan mặc định, khung ứng dụng.
- src/styles.css: khung Roomly và CSS Tổng quan có responsive 390px; CSS thành phần Tổng quan giới hạn trong .overview.
- server/index.js: GET /api/overview với kiểm ngày thực, JSON 400/500; PORT tùy chọn để chạy kiểm độc lập.
- server/db.js: BOOKING_DB_PATH tùy chọn cho DB kiểm riêng; mặc định vẫn server/data.db, schema/seed giữ nguyên.
- scripts/check-api.mjs: kiểm tích hợp API bằng DB tạm, tự dọn DB kiểm.
- package.json, package-lock.json: công cụ kiểm trình duyệt và cập nhật Vite cùng major do người kiểm thử bổ sung; không thêm UI framework.
- docs/implementation-report.md: báo cáo này. Các file/evidence kiểm trình duyệt được ghi ở phần kiểm bổ sung bên dưới.

## Lệnh và kết quả đã chạy

- npm install: thành công (bộ cài ban đầu báo một lỗ hổng; người kiểm thử cập nhật Vite cùng major và kiểm lại audit riêng).
- npm run build: PASS với Vite 7.3.8, React build 32 modules.
- node scripts/check-api.mjs: PASS toàn bộ các nhóm bên dưới.

Kiểm API thật trên HTTP tại cổng 5193, SQLite DB tạm riêng:

| Tiêu chí | Kết quả |
| --- | --- |
| DB mới, 2026-12-14: 2 lịch, 2/3 phòng, 120 phút, có Nam và Hà | PASS |
| 2026-12-15: 1 lịch, 1/3 phòng, 90 phút | PASS |
| Ngày rỗng: 0 lịch/0 phút, giữ 3 phòng | PASS |
| Thiếu ngày, rỗng, sai định dạng, 2026-02-30, tháng 13 trả 400; 2028-02-29 hợp lệ | PASS |
| GET không thay đổi file DB kiểm (so sánh SHA-256) | PASS |
| Hủy lịch giảm số lịch/tổng phút, giữ record cancelled_at | PASS |
| Đổi giờ giữ record cũ, chỉ tính bản mới, 75 phút không mất phút | PASS |
| 6 lịch cùng ngày được trả đầy đủ, sắp giờ tăng dần | PASS |
| API cũ rooms, bookings theo owner, tạo lịch, xung đột 409 | PASS |
| server/data.db không bị thay đổi do bộ kiểm (hash trước/sau) | PASS |

Tại thời điểm bắt đầu, server/data.db chưa tồn tại; không xóa/reset DB. Bộ kiểm dùng BOOKING_DB_PATH riêng và không tạo DB thật. Việc chạy server mặc định lần đầu vẫn sử dụng cơ chế khởi tạo có sẵn của dự án.

## Câu hỏi và chỗ lệch

Không có câu hỏi chặn triển khai trong phạm vi đã duyệt. Chưa có giờ làm việc chính thức nên không tính tỷ lệ sử dụng. Không mở rộng sang lịch tuần (phương án B).

Bản phác chỉ quy định bố cục minh họa. Giao diện giữ bố cục A, bổ sung nhận diện Roomly, trạng thái từng phòng, ghi chú dữ liệu và hiển thị lịch rỗng. Menu dùng nền sáng đồng bộ giao diện thay vì thanh xanh đậm trong SVG. Số liệu không lấy từ mockup.

Những kiểm chưa được tác giả phần API/UI tự thực hiện: thao tác trình duyệt, ảnh desktop/mobile, đo tràn trang 390px, phản hồi chậm/đổi ngày nhanh, lỗi API/Thử lại trên trình duyệt. Người kiểm độc lập sẽ bổ sung bằng chứng thực chạy vào phần tiếp theo; không coi các mục đó đã PASS chỉ từ việc đọc code.

## Lượt chạy lại V2

Đã đối chiếu tài liệu hiện tại và sửa truyền ngày từ hai CTA Tổng quan sang BookingForm; menu/Rooms dùng hôm nay Việt Nam, giữ roomId của phòng vừa chọn và đặt lại room mặc định khi đi từ menu. Thêm src/dates.js dùng chung; sửa src/main.jsx, src/Overview.jsx, src/BookingForm.jsx; bổ sung kiểm JSON 500 từ SQLite trên DB tạm vào scripts/check-api.mjs. Không sửa API sản phẩm, schema, seed hoặc DB chính.

Đã chạy npm run build (PASS, 33 modules), node scripts/check-api.mjs (PASS, gồm hash DB chính không đổi), và assert bằng Node cho ngày Việt Nam ở ranh giới UTC/ngày lịch hợp lệ (PASS). Không chạy UI/evidence theo phân công kiểm độc lập. Không có câu hỏi chặn. Chi tiết lệch, tiêu chí và phần chờ kiểm ở docs/rerun-report.md.
