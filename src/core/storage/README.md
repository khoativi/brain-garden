# Dữ liệu trên thiết bị

BrainGarden dùng IndexedDB qua Dexie. Schema phiên bản 1 là schema đầu tiên của MVP. Schema phiên bản 2 thêm index level, giữ nguyên bản ghi cũ và kỷ lục không có level; không gán level khi migration. Khi phát hành schema mới, thêm phiên bản Dexie và migration transaction cho dữ liệu cũ, giữ định nghĩa phiên bản đã phát hành. Kết quả phiên chơi, kỷ lục và tiến độ thử thách được cập nhật trong cùng một transaction.

Khi lưu thất bại, kết quả vẫn hiển thị và người chơi có thể tiếp tục. Tiến độ thử thách tạm thời chỉ tồn tại trong bộ nhớ của phiên ứng dụng.
