# S05 Bài 14 — Bộ khởi động cho thành viên mới

Sản phẩm của Bài 14: bộ khởi động để thành viên mới dựng màn Tổng quan chỉ từ tài liệu dự án. Có AGENTS.md, thiết kế, handoff, lời giao mẫu, kết quả hai lượt bàn giao và màn chạy với SQLite thật, không tính lịch hủy.

Đây là bộ nộp độc lập. Chạy lệnh ngay trong thư mục chứa README này; không cần tải bài còn lại. Hai bài cùng phát triển tính năng Tổng quan nên có mã nguồn nền tảng giống nhau. Chỉ chạy một bản tại một thời điểm vì dùng chung cổng 5190/5191.


## Trọng tâm Bài 14
1. Bắt đầu từ AGENTS.md và docs/handoff.md, không cần hội thoại cũ.
2. Lý do chọn số liệu Tổng quan: docs/design/README.md.
3. Lời giao mẫu: docs/handoff.md.
4. Kết quả đóng vai thành viên mới lượt đầu: docs/implementation-report.md.
5. Chỗ thiếu, sửa bộ khởi động và chạy lại: docs/handoff-review.md, docs/rerun-report.md.
6. Nhật ký: ai-log.md; ảnh: evidence/.

## Chạy sản phẩm
Yêu cầu Node.js >=22.13, khuyến nghị Node 24.

```sh
npm install
npm run server
```

Terminal thứ hai:
```sh
npm run dev
```

Mở http://localhost:5190. Chọn 14/12/2026 để xem hai lịch mẫu (Nam và Hà); ngày mặc định vẫn là hôm nay tại Việt Nam. SQLite được tạo lần đầu và giữ lại giữa các lần chạy. Không xóa DB để chụp minh chứng.

## Kiểm tra
```sh
npm run build
npm run test:api
npx playwright install chromium
npm run test:ui
```
Kiểm UI cần API và Vite đang chạy. Kiểm API tự tạo DB tạm, dùng cổng 5193; không ghi DB chính. Kiểm UI chỉ đọc và giả định các ngày mẫu chưa bị chỉnh; chi tiết ở docs/handoff.md.

## Đối chiếu đề bài
| Yêu cầu | Nơi xem |
|---|---|
| Ai dùng, quyết định gì; hai phương án và lý do chọn | [Thiết kế](docs/design/README.md) |
| Ảnh phương án A/B | [A](docs/design/option-a.svg), [B](docs/design/option-b.svg) |
| API và sơ đồ Mermaid dữ liệu/luồng | [docs/design/](docs/design/) |
| Quy ước và bảo toàn dữ liệu | [AGENTS.md](AGENTS.md) |
| Bộ khởi động, lời giao nguyên văn | [Bàn giao](docs/handoff.md) |
| Kết quả dựng trong ngữ cảnh mới | [Báo cáo triển khai](docs/implementation-report.md) |
| Lệch, sửa tài liệu và chạy lại | [Kiểm tra bàn giao](docs/handoff-review.md) |
| Nhật ký theo mẫu | [ai-log.md](ai-log.md) |
| Ảnh ứng dụng thực tế, kết quả kiểm | [evidence/](evidence/) |

Các phiên bàn giao sử dụng agent có ngữ cảnh độc lập (`fork_turns=none`), chỉ nhận lời giao và đường dẫn dự án. Đây là phiên agent riêng, không phải ảnh giả của một tab hội thoại desktop mới. Nhật ký ghi rõ cách thực hiện để người chấm đối chiếu.

## Giới hạn của starter
Ứng dụng chưa có đăng nhập/phân quyền; màn Lịch của tôi dùng người mẫu Nam có sẵn. Tổng quan xem tất cả người đặt. Không suy ra phòng đang trống hoặc tỷ lệ sử dụng từ dữ liệu chưa có giờ làm việc.
