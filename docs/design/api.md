# Hợp đồng API v1

`GET /api/overview?date=2026-12-14` — ngày bắt buộc, YYYY-MM-DD, ngày lịch hợp lệ (không nhận 2026-02-30). Response 400 `{ "error": "Ngày không hợp lệ" }` nếu sai/thiếu. API chỉ đọc DB.

200:
```json
{
  "date": "2026-12-14",
  "summary": {"bookingCount": 2, "bookedRoomCount": 2, "roomCount": 3, "totalMinutes": 120},
  "rooms": [
    {"id": 1, "name": "Phòng Sen", "capacity": 6, "bookingCount": 1, "totalMinutes": 60},
    {"id": 2, "name": "Phòng Trúc", "capacity": 10, "bookingCount": 1, "totalMinutes": 60},
    {"id": 3, "name": "Phòng Mai", "capacity": 20, "bookingCount": 0, "totalMinutes": 0}
  ],
  "bookings": [
    {"id": 1, "roomId": 1, "roomName": "Phòng Sen", "owner": "Nam", "title": "Họp nhóm tuần", "date": "2026-12-14", "startTime": "09:00", "endTime": "10:00"},
    {"id": 3, "roomId": 2, "roomName": "Phòng Trúc", "owner": "Hà", "title": "Phỏng vấn", "date": "2026-12-14", "startTime": "13:30", "endTime": "14:30"}
  ]
}
```

Mọi lịch trong response có `cancelled_at IS NULL`, cùng ngày truy vấn. Rooms lấy toàn bộ DB, thứ tự id tăng. Bookings theo startTime tăng. Không lọc owner. Không phân trang hay cắt bớt danh sách. Response rỗng vẫn có rooms, summary đúng 0. Lỗi server trả JSON 500 và UI cho Thử lại. API cũ giữ nguyên.
