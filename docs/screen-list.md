# Kiểm kê màn hình TimeLine

Phạm vi: môn Lịch sử THPT; prototype frontend + JSON/LocalStorage. Thiết kế theo bố cục Azota được quan sát, dùng thương hiệu TimeLine và nội dung riêng. Lập trước khi viết mã ngày 30/12/2026.

| Vai trò | Mục tiêu / nhiệm vụ | Màn hình | Tệp | CRUD / trạng thái | Phụ trách đề xuất |
| --- | --- | --- | --- | --- | --- |
| Khách | Giới thiệu và khám phá học liệu | Trang chủ | index.html | R | SV1 |
| Khách | Xem timeline công khai | Xem thử | visitor-preview.html | R | SV1 |
| Chung | Đăng nhập và chọn tài khoản mẫu | Đăng nhập | login.html | R | SV1 |
| Khách | Tạo tài khoản học sinh/giáo viên | Đăng ký | register.html | C | SV1 |
| Khách | Xem hướng dẫn khôi phục tài khoản local | Quên mật khẩu | forgot-password.html | R | SV1 |
| Học sinh | Việc cần làm, tiếp tục học, tiến độ | Tổng quan | student-dashboard.html | R | SV1 |
| Học sinh | Kéo/phóng to, chi tiết sự kiện, gallery | Trục thời gian | student-timeline.html | R | SV1 |
| Học sinh | Truy vết, phóng to, quan hệ nhân quả | Sơ đồ nhân quả | student-causality.html | R | SV1 |
| Học sinh | Làm bài, giải thích, lưu kết quả | Quiz ôn tập | student-quiz.html | C/R | SV1 |
| Học sinh | Bài được giao, nộp bài, điểm/phản hồi | Được giao | student-submission.html | C/R/U | SV1 |
| Học sinh | Học chương/bài, tự ôn, tiến độ | Khóa học | student-courses.html | C/R/U | SV1 |
| Học sinh | Đọc thông báo lớp | Bảng tin | student-feed.html | R | SV1 |
| Giáo viên | Thao tác nhanh, thống kê lớp | Tổng quan | teacher-dashboard.html | R | SV2 |
| Giáo viên | Quản lý thời kỳ/sự kiện | Sự kiện | teacher-event-manage.html | C/R/U/Archive | SV2 |
| Giáo viên | Chọn/sắp xếp sự kiện, lưu/xem trước | Dựng timeline | teacher-timeline-build.html | C/R/U/Archive | SV2 |
| Giáo viên | Nối nguồn/đích, nhãn quan hệ | Dựng sơ đồ | teacher-causality-build.html | C/R/U/Archive | SV2 |
| Giáo viên | Giao bài, nháp, hạn nộp, chấm/phản hồi | Bài tập | teacher-assignment.html | C/R/U/Archive | SV2 |
| Giáo viên | Tạo đề, chọn câu, kết quả | Đề thi | teacher-exams.html | C/R/U/Archive | SV2 |
| Giáo viên | Lớp, học sinh, bảng điểm CSV | Quản lý lớp | teacher-classes.html | C/R/U/Archive | SV2 |
| Giáo viên | Câu hỏi có giải thích, mức độ | Ngân hàng câu hỏi | teacher-questions.html | C/R/U/Archive | SV2 |
| Giáo viên | Khóa học, chương/bài | Khóa học | teacher-courses.html | C/R/U/Archive | SV2 |
| Giáo viên | Kho học liệu, tìm kiếm/lọc | Kho nội dung | teacher-library.html | C/R/U/Archive | SV2 |
| Giáo viên | Thông báo cho lớp | Bảng tin lớp | teacher-feed.html | C/R/U/Archive | SV2 |
| Admin | Tổng quan người dùng/nội dung | Tổng quan | admin-dashboard.html | R | SV3 |
| Admin | Tài khoản, vai trò, vô hiệu hóa | Quản lý tài khoản | admin-user-management.html | C/R/U/Archive | SV3 |
| Admin | Giai đoạn/chủ đề/cấu hình | Cấu hình | admin-config.html | C/R/U/Archive | SV3 |
| Chung | Thông tin cá nhân | Hồ sơ | profile.html | R/U | SV3 |
| Chung | Giao diện, xuất/nhập dữ liệu local | Cài đặt | settings.html | R/U | SV3 |
| Chung | Đọc/đánh dấu thông báo | Thông báo | notifications.html | R/U | SV3 |
| Vận hành | Khôi phục bản ghi đã lưu trữ | Thùng rác | trash.html | R/U | SV3 |
| Chung | Trạng thái không đủ quyền | Không có quyền | 403.html | R | SV3 |
| Chung | Trang không tồn tại | Không tìm thấy | 404.html | R | SV3 |

Mỗi màn hình áp dụng HTML semantic, focus bàn phím, responsive, validation và trạng thái tải/rỗng/lỗi phù hợp. Video OBS, Figma/Canva, board công việc và GitHub/PR của nhóm là minh chứng thực hiện riêng; danh sách này không xác nhận các minh chứng đó đã được tạo.
