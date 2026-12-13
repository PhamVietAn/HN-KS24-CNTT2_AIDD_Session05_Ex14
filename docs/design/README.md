# Thiết kế Tổng quan — S05 Bài 14

## Nhu cầu và quyết định
Người dùng: chị Linh điều phối phòng họp và nhân viên muốn nhìn tình hình chung của cả nhóm, không chỉ lịch của Nam. Cần quyết định ngày nào có nhiều lịch, phòng nào cần chuẩn bị và chuyển nhanh sang đặt phòng.

Phạm vi: chọn **một ngày**; xem tổng số lịch còn hiệu lực, số phòng có lịch / tổng phòng, tổng thời gian đặt, số lịch và thời gian từng phòng, danh sách tất cả lịch của ngày với nội dung, phòng, người đặt, ngày và giờ. Không gọi phòng không có lịch là “đang trống” vì không kiểm tra thời gian hiện tại. Không tính tỷ lệ sử dụng vì chưa có giờ làm việc chính thức.

## Hai phương án cùng AI
| Phương án | Nội dung | Ưu / nhược |
|---|---|---|
| A — bảng điều phối theo ngày | 3 KPI, thẻ từng phòng, bảng lịch, bộ chọn ngày | Đọc nhanh, dùng trên điện thoại tốt; chưa thấy lịch cả tuần |
| B — lịch tuần dạng lưới | Cột ngày, hàng phòng, các khối thời gian | So sánh cả tuần tốt; chật trên điện thoại và khó đọc nhiều thông tin |

**Chọn A** vì quyết định ưu tiên là chuẩn bị phòng cho một ngày; tránh làm lịch kéo thả và không che mất nội dung/người đặt. B để giai đoạn sau. Bản phác: [A](option-a.svg), [B](option-b.svg). Hình là minh họa, số liệu phải lấy API.

Ảnh PNG để xem/nộp trực tiếp: [phương án A](option-a.png), [phương án B](option-b.png).

## Bố cục và tương tác
1. Menu có Tổng quan (màn mặc định) và đủ ba mục cũ.
2. Eyebrow “KHÔNG GIAN LÀM VIỆC”, tiêu đề “Một ngày, trong tầm mắt.”; chú thích loại lịch hủy.
3. Chọn ngày mặc định hôm nay tại Việt Nam, nút Hôm nay, Làm mới và Đặt phòng. **V2:** cả hai CTA đặt phòng trên Tổng quan phải mở form với ngày đang chọn; không được rơi về ngày mẫu cứng trong BookingForm. Nếu chưa chọn ngày hợp lệ, disable CTA. Đi từ menu Đặt phòng/Phòng họp thì mặc định hôm nay tại Việt Nam. Giữ nguyên cơ chế chọn roomId từ thẻ phòng.
4. Ba KPI: Lịch đặt, Phòng có lịch (x/y), Thời gian đã đặt (giờ, phút). Không làm tròn mất phút.
5. Thẻ cho **mọi phòng**, kể cả 0 lịch; tên, sức chứa, số lịch và phút.
6. Bảng không giới hạn 5 dòng, sắp theo giờ bắt đầu tăng dần. Đủ thông tin để không phải đoán lịch của ai. Điện thoại có thể cuộn bảng trong vùng riêng, không làm tràn toàn trang.
7. Loading có role=status; lỗi API có role=alert và Thử lại, không biến lỗi thành 0. Ngày không có lịch: KPI=0, giữ danh sách phòng và thông báo rõ.

## Quy tắc tính
Lịch thuộc ngày khi `date = YYYY-MM-DD` và `cancelled_at IS NULL`, áp dụng cho tất cả owner. Khoảng giờ cùng ngày [startTime,endTime), tổng phút = tổng (end-start) của từng lịch, không gộp giữa các phòng. Phòng có lịch = số roomId phân biệt. Không sửa dữ liệu khi xem/lọc/làm mới.

## Tiêu chí nghiệm thu
- Ngày 2026-12-14 trên DB mới: 2 lịch, 2/3 phòng, 120 phút; gồm Nam và Hà.
- 2026-12-15: 1 lịch, 1/3 phòng, 90 phút. Ngày không có lịch: 0/0 phút, vẫn 3 phòng.
- Hủy một lịch: tổng giảm đúng, bản ghi cũ còn trong DB. Đổi giờ: chỉ bản mới được tính.
- Ngày không hợp lệ trả 400; UI có loading/error/empty/retry; đổi ngày nhanh không bị response cũ ghi đè.
- Không hỏng đặt phòng, hủy/đổi giờ và menu cũ; build thành công; 390px không tràn trang.
- V2: chọn 14/12 trên Tổng quan → bấm Đặt phòng → input ngày là 14/12. Tương tự CTA trong trạng thái rỗng 20/12. Kiểm cả nút từ menu và chọn phòng cũ để không rò ngày/roomId từ màn trước.

Xem [API](api.md), [mô hình dữ liệu](data-model.mmd), [luồng dữ liệu](data-flow.mmd).
