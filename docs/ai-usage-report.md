# Khai báo công cụ hỗ trợ AI

Ngày lập: **30/12/2026**. Đây là khai báo cho bản mã được hỗ trợ tạo trong phiên làm việc hiện tại. Nhật ký tự học/chỉnh sửa của từng sinh viên cần phản ánh đúng hoạt động sau đó của nhóm.

## Công cụ và phạm vi

Sử dụng ChatGPT/Codex để đọc yêu cầu BTL-09; đọc giao diện Azota được người dùng cấp; tổ chức kiến trúc, kiểm kê route; viết HTML/CSS/JavaScript, dữ liệu JSON mẫu, SVG minh họa, scripts build/server, kiểm thử và tài liệu. Các tác vụ được chia song song cho các agent trong cùng workspace.

Dùng công cụ trình duyệt để quan sát giao diện; tìm nguồn bảo tàng/lưu trữ cho sự kiện. Không lấy dữ liệu thật của học sinh từ Azota làm seed. Toàn bộ tài khoản, lớp, bài nộp và điểm trong seed là hư cấu.

## Yêu cầu chính người dùng đã đưa ra

1. Đọc và ghi nhớ đề BTL-09 TimeLine — hỗ trợ dạy/học Lịch sử.
2. Đọc bản giáo viên Azota, tham khảo bố cục và các luồng.
3. Đọc bản học sinh Azota; ảnh trang chủ được cung cấp, đọc sâu bằng công cụ bị chặn trong phiên đó nên không tuyên bố đã kiểm tra mọi trang học sinh Azota.
4. Xây website theo đề với tính năng quản lý học tập và giao diện tham khảo Azota, chỉ dành cho môn Lịch sử.

## Phần AI hỗ trợ tạo

- Khung giao diện, route HTML, style và SVG minh họa.
- JavaScript giao diện bốn vai trò; mock API/repository LocalStorage.
- Nội dung mẫu, câu hỏi, bài tập/khóa học/đề thi và quan hệ dữ liệu.
- Server/build/check và kiểm thử dữ liệu.
- Các tài liệu yêu cầu, kiến trúc, nguồn dữ liệu, kiểm kê và phân công đề xuất.

## Chỉnh sửa và kiểm chứng trong phiên

- Bộ mẫu ban đầu có 5–8 bản ghi cho chín entity bắt buộc. Theo yêu cầu bổ sung lịch sử thế giới, các collection học liệu được mở rộng; bộ mẫu tài khoản/bài nộp/điểm giữ nguyên.
- Bổ sung chủ đề thế giới có nguồn, bộ lọc phạm vi/khối lớp và cơ chế cộng thêm catalog để giữ dữ liệu người dùng trên website đã xuất bản.
- Rà soát tham chiếu, ngày, điểm, tài khoản vô hiệu hóa, clone/persistence và import lỗi.
- Sửa sai lệch escape regex ở một số hàm initials/kiểm tra tên trang khi rà soát mã.
- Bổ sung allowlist protocol URL và MIME tệp; chặn `javascript:`, HTML/SVG nhúng và dữ liệu prototype không an toàn.
- Chạy `node --test tests/store.test.mjs`: 10 ca pass tại thời điểm hoàn thiện lớp dữ liệu. Kết quả build và kiểm thử giao diện cuối cùng xem README/`SLENDER_STATE.md`, không suy diễn từ kiểm thử store.

Đây là các chỉnh sửa do công cụ AI thực hiện trong phiên, **không ghi thành phần tự sửa của sinh viên**. Nhóm chưa cung cấp nhật ký tự sửa, lỗi đã tự giải quyết hoặc bài học cá nhân; báo cáo này không thay thế các minh chứng đó.

## Mock so với thật

| Phần | Mức triển khai |
| --- | --- |
| HTML/CSS/JS và tương tác trong trình duyệt | Mã chạy thật trong frontend local |
| CRUD, bài nộp, quiz, điểm, thông báo | Dữ liệu mô phỏng, lưu thật vào LocalStorage cùng origin |
| Đăng nhập, phân quyền | Mô phỏng frontend; không có xác thực máy chủ |
| Khôi phục mật khẩu | Yêu cầu local cho admin; chưa có gửi email |
| AI trong sản phẩm | Không bắt buộc và không kết nối LLM thật |
| Hình sự kiện | SVG minh họa của dự án; không phải ảnh tư liệu |
| Dữ liệu lịch sử | Diễn giải ngắn, có nguồn để kiểm chứng |
| Figma/Canva, board, GitHub PR, OBS | Chỉ xác nhận khi nhóm thực hiện và cung cấp minh chứng thật |

## Yêu cầu tự học và bảo vệ

Trước khi nộp, mỗi sinh viên cần đọc mã phần nhận phụ trách, chạy thử, giải thích bằng lời của mình, tự thay đổi một field/filter/trạng thái và làm lại được trong thời gian bảo vệ. Không nộp đoạn mã chưa hiểu. Video OBS do các thành viên tự quay với mặt và giọng theo đề.
