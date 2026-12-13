# Minh chứng

| File | Nội dung |
|---|---|
| 01-overview-desktop.png | Tổng quan 14/12/2026: 2 lịch, 2/3 phòng, 2 giờ; có Nam và Hà |
| 02-overview-mobile.png | Cùng dữ liệu, viewport 390px; bảng cuộn trong vùng riêng |
| 03-overview-empty.png | Ngày 20/12 chưa có lịch, vẫn giữ các phòng |
| 04-overview-loading.png | Trạng thái tải khi response được cố ý làm chậm |
| 05-overview-error.png | HTTP 500 được mô phỏng qua Playwright; có nút Thử lại |
| 06-prefilled-booking.png | Sau sửa V2: form giữ ngày 14/12 từ Tổng quan |
| design-option-a.png, design-option-b.png | Ảnh bản phác SVG; không phải số liệu vận hành |
| ui-checks.json | Kết quả kiểm UI tự động sau lượt bàn giao V2 |
| api-checks.txt | Kết quả kiểm API với DB tạm |
| build-check.txt | Kết quả build sản phẩm |

Ảnh ứng dụng chụp bằng Chromium/Playwright từ app đang chạy, qua API thật và SQLite của starter (trừ lỗi/loading có mô phỏng HTTP như ghi trên). Script tạo lại: `npm run test:ui`, cần API và Vite đang chạy cùng dữ liệu seed. Không sửa DB để tạo ảnh. Đây không phải ảnh từ hệ thống đã triển khai công khai.
