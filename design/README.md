# Thiết kế TimeLine

Phong cách tham khảo bố cục Azota do người dùng cung cấp: sidebar xanh chàm, nền sáng, card trắng bo góc, form giao bài hai cột và điều hướng theo vai trò. Thương hiệu, SVG minh họa và nội dung của dự án là TimeLine.

- `tokens.json`: màu, font, spacing, bo góc.
- `mockups/desktop-student.svg`: mockup vector màn hình học sinh desktop.
- `mockups/mobile-student.svg`: phiên bản mobile.
- `mockups/screen-overview.svg`: bảng bố cục toàn bộ 32 màn hình; các thumbnail là wireframe tổng quát, không phải ảnh chụp sản phẩm.
- `user-flows.mmd`: sơ đồ luồng vai trò.

SVG có thể kéo thả vào Figma để nhóm tạo file thiết kế và bổ sung frame chi tiết từng màn hình. Chưa có file Figma/Canva hoặc liên kết được xuất bản; tài liệu này không xác nhận thay thế minh chứng đó. Bản triển khai chạy được là nguồn đối chiếu hành vi tương tác.

Thiết kế hỗ trợ desktop 1440px, tablet 768px và mobile 390px. Các breakpoint CSS cụ thể nằm trong stylesheet của shell và từng module. Trạng thái tải/lỗi/rỗng được xử lý bằng component tương ứng; các trạng thái nghiệp vụ phản ánh dữ liệu.
