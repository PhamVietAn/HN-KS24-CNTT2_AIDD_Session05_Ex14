# Review bàn giao và một lần chạy lại

## Cách cô lập ngữ cảnh
Hai phiên agent riêng, `fork_turns=none`. Mỗi phiên chỉ nhận lời giao và đường dẫn app, tự đọc file dự án. Không được cung cấp lịch sử hội thoại chính. Đây là phiên agent ngữ cảnh mới; không có ảnh giả hội thoại hoặc lời xác nhận của bạn cùng lớp.

## Lượt 1 — bộ tài liệu V1
Agent đọc thiết kế trước khi dựng API/UI. Không có câu hỏi làm gián đoạn; báo cáo tại implementation-report.md. Sản phẩm có đủ KPI, mọi phòng và toàn bộ lịch, dùng SQLite, lọc cancelled_at. Build và kiểm API trên DB tạm PASS. Kiểm độc lập trên Chromium PASS desktop/mobile 390px, loading, empty, HTTP 500/Thử lại và phản hồi chậm khi đổi ngày.

Chỗ lệch/thiếu phát hiện khi review: CTA không truyền ngày đang xem sang BookingForm; form giữ ngày mẫu 16/12. Menu Đặt phòng không reset lựa chọn phòng trước đó. Tài liệu V1 chỉ nói “chuyển nhanh sang đặt phòng”, chưa quy định ngày/roomId nên chưa đủ cho người mới.

Một khác biệt hình thức chấp nhận: menu nền sáng và nhận diện Roomly thay thanh nền xanh của SVG; vẫn đúng cấu trúc A, không ảnh hưởng dữ liệu. Không cần sửa chỉ để khớp từng pixel.

## Sửa bộ khởi động V2
1. AGENTS.md: thêm quy tắc truyền ngày và giữ roomId theo nguồn điều hướng.
2. docs/design/README.md: chỉ rõ cả hai CTA, hành vi khi ngày trống, menu dùng hôm nay và tiêu chí kiểm lại.
3. docs/handoff.md: bổ sung lệnh kiểm, cách dùng DB tạm và điều kiện dữ liệu của UI test.
4. scripts/check-ui.mjs: thêm assertion ngày 14/12, ngày rỗng 20/12 và roomId=2 khi chọn Phòng Trúc.

## Lượt 2 — cùng lời giao, bộ tài liệu V2
Agent ngữ cảnh mới tự đọc V2, kiểm code có sẵn, phát hiện luồng thiếu ngày và sửa. Kết quả tác giả lượt 2 tại [rerun-report.md](rerun-report.md). Lời giao nguyên văn của từng lượt nằm trong [ai-log.md](../ai-log.md).

Kết quả kiểm sau sửa được lưu tại [ui-checks.json](../evidence/ui-checks.json); ảnh [06-prefilled-booking.png](../evidence/06-prefilled-booking.png) cho thấy form mở đúng ngày đang xem. Không dùng dữ liệu giả để khớp KPI. Ảnh loading/error có mô phỏng HTTP để chủ động tái hiện trạng thái.

## Phạm vi đã kiểm và giới hạn
- Kiểm API: seed, ngày rỗng/lỗi, hủy mềm, đổi giờ, phút lẻ, hơn 5 lịch, thứ tự, owner và xung đột API cũ. Không thay DB chính.
- Kiểm UI: hai viewport, các trạng thái tải, race request, menu cũ, CTA giữ ngày và roomId. Không khẳng định đã kiểm mọi trình duyệt hay audit trợ năng toàn diện.
- Bài dùng agent ngữ cảnh độc lập để đóng vai người mới. Nếu giảng viên yêu cầu ảnh một cửa sổ chat mới cụ thể trong IDE, có thể sao chép lời giao mẫu từ handoff.md và chụp bổ sung; hồ sơ hiện tại ghi đúng cách đã thực hiện.
