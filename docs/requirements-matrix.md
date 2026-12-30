# Ma trận đối chiếu yêu cầu và mã nguồn

Phạm vi theo `DE_TAI_TIMELINE.md`; kiểm kê màn hình trước code ở `screen-list.md`. Bảng này chỉ chỉ vị trí hiện thực, không thay thế kiểm thử hoặc xác nhận minh chứng học phần. Kết quả kiểm tra thực tế được ghi trong README và `SLENDER_STATE.md`.

## 32 màn hình

Tất cả route dùng HTML wrapper riêng, `js/app.js` làm shell/điều hướng/guard, `js/core.js` cung cấp component chung và `css/style.css` cung cấp giao diện responsive.

| # | Route HTML | Module | Nghiệp vụ chính |
| --- | --- | --- | --- |
| 1 | `index.html` | `js/common.js` | Giới thiệu, xem mẫu, vào không gian demo |
| 2 | `visitor-preview.html` | `js/student.js` | Timeline công khai, đọc sự kiện |
| 3 | `login.html` | `js/common.js` | Đăng nhập, tài khoản mẫu |
| 4 | `register.html` | `js/common.js` | Tạo học sinh/giáo viên, validation |
| 5 | `forgot-password.html` | `js/common.js` | Gửi yêu cầu hỗ trợ local tới admin |
| 6 | `student-dashboard.html` | `js/student.js` | Việc cần làm, tiến độ, tiếp tục học |
| 7 | `student-timeline.html` | `js/student.js` | Timeline kéo/phóng to, sự kiện, gallery |
| 8 | `student-causality.html` | `js/student.js` | Sơ đồ quan hệ, truy vết, phóng to |
| 9 | `student-quiz.html` | `js/student.js` | Quiz/đề thi, giải thích, kết quả |
| 10 | `student-submission.html` | `js/student.js` | Bài được giao, nộp/tái nộp, điểm/phản hồi |
| 11 | `student-courses.html` | `js/student.js` | Khóa học, bài học, hoàn thành/tiến độ |
| 12 | `student-feed.html` | `js/student.js` | Đọc bảng tin lớp |
| 13 | `teacher-dashboard.html` | `js/teacher.js` | Thao tác nhanh, tổng quan |
| 14 | `teacher-event-manage.html` | `js/teacher.js` | Tạo/sửa/lưu trữ sự kiện và giai đoạn |
| 15 | `teacher-timeline-build.html` | `js/teacher.js` | Chọn/sắp xếp sự kiện, lưu timeline |
| 16 | `teacher-causality-build.html` | `js/teacher.js` | Tạo/sửa/loại bỏ liên kết nhân quả |
| 17 | `teacher-assignment.html` | `js/teacher.js` | Giao lớp/thời hạn, bài nộp, chấm/nhận xét |
| 18 | `teacher-exams.html` | `js/teacher.js` | Tạo đề từ câu hỏi, xem kết quả |
| 19 | `teacher-classes.html` | `js/teacher.js` | Lớp/học sinh/bảng điểm, xuất CSV |
| 20 | `teacher-questions.html` | `js/teacher.js` | CRUD câu hỏi có giải thích |
| 21 | `teacher-courses.html` | `js/teacher.js` | CRUD khóa học và bài học |
| 22 | `teacher-library.html` | `js/teacher.js` | Kho học liệu, tìm/lọc |
| 23 | `teacher-feed.html` | `js/teacher.js` | Bảng tin theo lớp, ghim tin |
| 24 | `admin-dashboard.html` | `js/admin.js` | Tổng quan người dùng/nội dung |
| 25 | `admin-user-management.html` | `js/admin.js` | Tài khoản/vai trò/lớp/trạng thái |
| 26 | `admin-config.html` | `js/admin.js` | Giai đoạn và cấu hình |
| 27 | `profile.html` | `js/common.js` | Hồ sơ cá nhân |
| 28 | `settings.html` | `js/common.js` | Dark mode, export/import, reset dữ liệu mẫu |
| 29 | `notifications.html` | `js/common.js` | Đọc/đánh dấu thông báo |
| 30 | `trash.html` | `js/common.js` | Khôi phục nội dung lưu trữ |
| 31 | `403.html` | `js/common.js` | Trạng thái không đủ quyền |
| 32 | `404.html` | `js/common.js` | Trạng thái không tìm thấy trang |

## Yêu cầu xuyên suốt

| Yêu cầu | Vị trí / cách đối chiếu |
| --- | --- |
| Bốn vai trò | `app.js`, đăng nhập/common và module role |
| Một môn Lịch sử | Shell, form giáo viên, `store.updateSettings`, seed |
| 16 màn hình nền tảng + luồng bổ sung | 32 route trong bảng trên |
| CRUD ý nghĩa | `teacher.js`, `admin.js`, `store.js`; archive/restore thay xóa vĩnh viễn |
| Timeline trực quan | Student timeline; teacher timeline builder |
| Nhân quả có giải thích | Student causality; teacher causality builder; `causalityLinks` |
| Quiz có giải thích | Student quiz, teacher question/exam, `quizQuestions`/`quizResults` |
| Gallery/học liệu | Event image/source và teacher library |
| Giao → nộp → chấm → phản hồi | `assignments`/`submissions`/`notifications`, hai module teacher/student |
| Bộ mẫu vận hành 5–8 bản ghi; học liệu mở rộng theo yêu cầu mới | `db.json`, kiểm thử store/catalog; gỡ giới hạn 8 đối với nội dung giáo dục |
| Timestamps, validation, tham chiếu | `store.js`, `tests/store.test.mjs` |
| Import lỗi/rollback/quota | Store và settings, kiểm thử store |
| Search/filter/form validation | Shell, teacher/student/admin và HTML form |
| Responsive, focus và dialog | CSS chung/module, `core.openModal` và HTML semantic |
| Tải/rỗng/lỗi | Khởi động app, empty helper, toast/error form |
| Nháp/xuất bản/lưu trữ | Danh sách/form giáo viên và store |
| Nguồn lịch sử | `docs/data-sources.md`, trường source trong seed |
| AI Usage Disclosure | `docs/ai-usage-report.md` |

## Minh chứng nhóm tự thực hiện

- Bản mô phỏng Figma/Canva và link thiết kế: chưa có link do nhóm cung cấp.
- Board Trello/Jira/Notion: nhóm tạo task bằng tài khoản thật.
- GitHub branch/commit/PR/review: nhóm thực hiện và ghi link thật.
- Mỗi màn hình được duyệt cần một video OBS theo đề; các thành viên tự quay, giải thích, sửa và commit tại chỗ.
- Báo cáo này không xác nhận nhóm đã hoàn tất các minh chứng trên hoặc đã được giảng viên duyệt.
