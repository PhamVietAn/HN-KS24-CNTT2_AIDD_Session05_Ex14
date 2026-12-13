# Nhật ký giao việc

Phạm vi hồ sơ nộp này: S05 Bài 14 — Bộ khởi động cho thành viên mới. Tính năng được phát triển trên starter-booking-app; bản nộp này chứa đầy đủ sản phẩm và tài liệu riêng. Các lời giao bên dưới giữ nguyên đường dẫn lịch sử tại thời điểm thực hiện để không làm sai nhật ký. Codex thực hiện theo yêu cầu học viên. Các lượt “thành viên mới” là agent độc lập không kế thừa lịch sử (`fork_turns=none`); không tuyên bố đã mở tab hội thoại desktop mới hay có bạn cùng lớp tham gia.

## 1. Lời giao đã dùng

| Lần | Lời giao (chép nguyên văn) | Agent trả về gì | Bạn kiểm thế nào |
|---|---|---|---|
| 1 — dựng theo bộ V1 | Bạn là thành viên mới. Thư mục dự án: D:/Rikkei/AI Driven/ss05/homework-session-05-bank/starter-booking-app. Hãy dựng màn Tổng quan theo AGENTS.md và bộ tài liệu docs/design/, docs/handoff.md. Chỉ dùng file trong dự án, không đọc hội thoại cũ. Giữ dữ liệu, dùng API/SQLite thật và loại lịch hủy. Hoàn thành cả API và UI, giữ các màn cũ, chạy build và kiểm tra tiêu chí nghiệm thu. Ghi những điều còn phải hỏi, chỗ lệch và kết quả kiểm vào docs/implementation-report.md. Bạn được sửa code trong app nhưng không thay đổi tài liệu thiết kế/handoff. Làm giao diện hoàn chỉnh, đẹp và responsive. | API GET overview, UI phương án A, kiểm API bằng DB tạm, build và báo cáo triển khai. Không có câu hỏi chặn triển khai. | Đọc code đối chiếu thiết kế; chạy Playwright desktop/mobile, rỗng, lỗi, retry, race; xem ảnh thực tế. Lượt đầu các kiểm này PASS; phát hiện riêng thiếu hợp đồng truyền ngày CTA. |
| 2 — chạy lại bộ V2 | Bạn là thành viên mới. Thư mục dự án: D:/Rikkei/AI Driven/ss05/homework-session-05-bank/starter-booking-app. Hãy dựng màn Tổng quan theo AGENTS.md và bộ tài liệu docs/design/, docs/handoff.md. Chỉ dùng file trong dự án, không đọc hội thoại cũ. Giữ dữ liệu, dùng API/SQLite thật và loại lịch hủy. Hoàn thành cả API và UI, giữ các màn cũ, chạy build và kiểm tra tiêu chí nghiệm thu. Ghi những điều còn phải hỏi, chỗ lệch và kết quả kiểm vào docs/rerun-report.md. Nếu code đã tồn tại, kiểm theo tài liệu hiện tại và sửa các lệch còn lại. Không sửa tài liệu thiết kế. Không chạy UI/evidence vì agent kiểm nghiệm độc lập sẽ chạy; không ghi DB chính. | Kiểm lại code theo V2; sửa truyền ngày và reset lựa chọn theo nguồn, báo cáo riêng. | Build + kiểm API DB tạm; Playwright kiểm cả hai CTA ngày 14/12 và 20/12, chọn Phòng Trúc giữ roomId; xem docs/rerun-report.md và evidence/ui-checks.json. |

Hai phương án được AI phác trong docs/design/: A — bảng điều phối theo ngày; B — lưới lịch tuần. Chọn A vì chị Linh cần chuẩn bị phòng trong một ngày và dùng được trên điện thoại. Quyết định, ưu/nhược và phạm vi được lưu trước khi giao agent dựng màn. Số liệu trong ảnh phác chỉ minh họa; sản phẩm tính từ SQLite.

## 2. Một chỗ agent làm lệch hoặc làm thiếu

- Lệch gì: lượt V1 dựng đủ Tổng quan nhưng nút Đặt phòng không mang ngày đang xem sang form; BookingForm còn ngày mẫu `2026-12-16`. Menu Đặt phòng có thể giữ roomId của lần chọn phòng trước. V1 chưa mô tả hợp đồng chuyển màn nên agent tự giữ hành vi starter.
- Phát hiện bằng cách nào: review đường truyền props Overview → App → BookingForm; đối chiếu ngữ cảnh người dùng đang xem 14/12 mà form mở ngày 16/12. Đây là thiếu sót tài liệu và luồng, không phải sai phép đếm.
- Đã xử lý và kiểm lại ra sao: bổ sung V2 vào AGENTS.md, docs/design/README.md và handoff.md, thêm tiêu chí ngày/roomId và lệnh kiểm tự động; giao lại agent ngữ cảnh độc lập. Sau sửa, chạy lại bộ kiểm UI có assertion trực tiếp input ngày và phòng. Kết quả chi tiết: docs/handoff-review.md, docs/rerun-report.md, evidence/ui-checks.json và ảnh 06-prefilled-booking.png.
- Không thấy lệch dữ liệu sau kiểm: lịch hủy không được tính; hủy/đổi giờ vẫn giữ bản ghi cũ; tổng phút chính xác, danh sách hơn 5 lịch không bị cắt; GET không thay đổi DB. Kiểm mutation chỉ dùng DB tạm.
- Lỗi của bộ kiểm đã sửa: khi phiên làm việc qua nửa đêm sang 14/12, ngày mặc định trùng ngày test 14/12; script cũ chờ request mới dù giá trị input không đổi nên timeout. Đã sửa helper để đợi UI hiện tại khi ngày trùng; chạy lại PASS. Lỗi này thuộc script kiểm, không phải dữ liệu sản phẩm.

## 3. Hồ sơ nộp Bài 14

- Sản phẩm: mã nguồn app và API; cách chạy ở README.md.
- Bộ khởi động: AGENTS.md, docs/design/, docs/handoff.md có lời giao mẫu.
- Kết quả lượt đầu: docs/implementation-report.md.
- Lệch, sửa tài liệu và chạy lại: docs/handoff-review.md, docs/rerun-report.md.
- Minh chứng: toàn bộ ảnh và kết quả kiểm trong evidence/.
