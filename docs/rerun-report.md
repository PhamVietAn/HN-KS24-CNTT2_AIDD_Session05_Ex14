# Báo cáo chạy lại theo bàn giao V2

## Phạm vi và kết quả

Đã đọc AGENTS.md, docs/handoff.md, docs/design/README.md, api.md, hai sơ đồ Mermaid và hai SVG trước khi sửa. Chỉ dùng tài liệu/code trong dự án; không đọc hội thoại cũ, không sửa tài liệu thiết kế. Màn Tổng quan và GET /api/overview đã tồn tại, nên đối chiếu với hợp đồng hiện tại và sửa những lệch V2 còn lại.

API hiện tại đáp ứng: SQLite thật, lọc ngày và cancelled_at IS NULL ngay trong cả truy vấn danh sách lẫn phép tổng theo phòng; bao gồm mọi owner, mọi phòng, không giới hạn dòng, sắp giờ tăng dần, kiểm ngày lịch, JSON 400/500. Không cần sửa API sản phẩm hay schema/seed trong lượt này. Giữ đủ ba màn cũ và cơ chế lưu lịch sử hủy/đổi giờ.

## Lệch tìm được và đã sửa

- Hai CTA Tổng quan không truyền ngày, form dùng ngày cứng 2026-12-16. Đã truyền ngày đang chọn qua App vào initialDate của BookingForm cho cả CTA chính và trạng thái rỗng.
- Menu Đặt phòng chỉ chuyển màn, có thể giữ roomId từ lượt chọn phòng trước. Đã tạo lựa chọn mới với ngày hôm nay ở Việt Nam và room mặc định khi vào từ menu; vào từ Rooms giữ roomId vừa chọn và dùng hôm nay. Mỗi lần mở form có revision mới để cả thao tác bấm lại menu khi đang ở form cũng đặt lại lựa chọn đúng.
- CTA chưa bị vô hiệu hóa khi chưa có ngày hợp lệ. Đã dùng kiểm ngày lịch đầy đủ để disable CTA và tránh request ngày không hợp lệ.
- BookingForm tải phòng chưa kiểm response.ok và chưa bắt lỗi mạng. Đã thêm loading, error, Thử lại, empty; chặn submit khi phòng chưa tải xong, xử lý lỗi HTTP/mạng khi đặt phòng và chặn gửi lặp trong lúc đang gửi.

## File thay đổi trong lượt này

- src/dates.js: dùng chung ngày hiện tại theo Asia/Ho_Chi_Minh và kiểm ngày lịch.
- src/main.jsx: truyền ngày/phòng theo nguồn điều hướng, khởi tạo lại form.
- src/Overview.jsx: truyền ngày qua cả hai CTA và disable khi ngày không hợp lệ.
- src/BookingForm.jsx: initialDate, bỏ ngày cứng, xử lý trạng thái tải phòng và gửi form.
- scripts/check-api.mjs: thêm lỗi SQLite thật trên DB tạm để kiểm JSON 500.
- docs/rerun-report.md và phần bổ sung docs/implementation-report.md: kết quả lượt này.
- dist/: bundle được sinh lại bởi npm run build.

## Kiểm đã thực chạy

| Lệnh / tiêu chí | Kết quả |
| --- | --- |
| npm run build | PASS, Vite 7.3.8, 33 modules |
| node scripts/check-api.mjs | PASS toàn bộ; API HTTP thật cổng 5193, DB tạm qua BOOKING_DB_PATH, tự dọn sau kiểm |
| 14/12 DB mới: 2 lịch, 2/3 phòng, 120 phút, Nam và Hà | PASS |
| 15/12: 1 lịch, 1/3 phòng, 90 phút; ngày rỗng giữ đủ 3 phòng | PASS |
| Ngày thiếu/sai định dạng/ngày lịch không tồn tại trả 400; năm nhuận hợp lệ | PASS |
| GET Tổng quan chỉ đọc | PASS, hash DB tạm trước/sau các GET bằng nhau |
| Hủy/đổi giờ giữ bản ghi cũ, tổng chỉ tính lịch còn hiệu lực và giữ phút lẻ | PASS |
| 6 lịch không bị cắt, sắp tăng; routes phòng/owner/tạo lịch/xung đột giữ hoạt động | PASS |
| Lỗi SQLite thật ở DB tạm | PASS, trả JSON 500 đúng thông báo; bảng tạm được khôi phục |
| DB chính server/data.db | PASS, script xác minh SHA-256 trước/sau bằng nhau; không ghi DB chính |
| node --input-type=module -e với assert cho src/dates.js | PASS: giả lập 2026-12-13T17:30:00Z trả 2026-12-14 ở Việt Nam; từ chối ngày rỗng, sai định dạng, 30/02; nhận 29/02/2028 |

Đối chiếu code thấy Tổng quan vẫn ẩn dữ liệu cũ ngay khi đổi ngày/làm mới; AbortController và cờ active chặn response cũ ghi đè. Có role=status / role=alert / Thử lại / empty, bảng cuộn trong vùng riêng. Đây là kết quả đọc code, chưa phải bằng chứng trình duyệt trong lượt này.

## Chờ kiểm độc lập và câu hỏi

Theo yêu cầu lượt chạy lại, không chạy UI/evidence và không tạo ảnh. Người kiểm độc lập cần xác nhận thực tế: hai CTA giữ ngày 14/12 và 20/12; menu/Rooms dùng hôm nay và không rò roomId; ngày rỗng disable CTA; thao tác bàn phím; loading/error/retry; đổi ngày nhanh; 390px không tràn; ba màn cũ vẫn thao tác được. Không đánh dấu các mục trình duyệt này đã PASS từ việc build hay đọc code.

Không có câu hỏi chặn triển khai. Phương án A vẫn được giữ; menu nền sáng là khác biệt hình thức đã có với bản phác SVG nền đậm. Không đưa số liệu mockup vào code, không thêm tỷ lệ sử dụng khi chưa có giờ làm việc chính thức. Nếu muốn mở rộng sang lịch tuần hoặc tỷ lệ sử dụng, cần yêu cầu riêng.
