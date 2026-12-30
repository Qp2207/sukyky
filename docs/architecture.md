# Kiến trúc triển khai

- HTML nhiều trang đúng tên đề; CSS và JavaScript ES modules dùng chung. Không cần framework hoặc khóa API.
- `js/app.js` khởi động; `js/core.js` chứa UI helpers; `js/store.js` cung cấp dữ liệu local từ `db.json`.
- `js/student.js`, `js/teacher.js`, `js/admin.js`, `js/common.js` phụ trách từng nhóm giao diện.
- `css/style.css` chứa design tokens, shell và component chung; CSS student/teacher chứa canvas và layout đặc thù.
- `js/history.js` dùng chung bộ lọc Việt Nam/thế giới, khối lớp và nhãn năm trước Công nguyên; thẻ kiến thức thế giới không dùng ảnh địa danh Việt Nam làm ảnh sự kiện.
- `node server.mjs` chạy server local. `npm run build` tạo bản static trong `dist`.
- Dữ liệu được lưu một khóa LocalStorage, session một khóa session/local storage. Mọi vai trò đọc cùng bộ dữ liệu trên cùng origin. Đây là mô phỏng frontend, không phải cơ chế phân quyền máy chủ.

## Hợp đồng module

`store` export từ `js/store.js`: `init()` async; `all(collection)` gồm cả archived; `list(collection)` bỏ archived; `find(collection,id)` so khớp id dạng chuỗi; `add(collection,values)`; `update(collection,id,patch)`; `archive(collection,id)`; `restore(collection,id)`; `user()`; `setUser(id)`; `logout()`; `login(email,password)` async; `register(values)` async; `exportData()` trả JSON string; `importData(string)` validation + persist; `subscribe(fn)`; `notify(userId,title,message,href)`; `reset()`. Mọi mutation trả bản ghi đã lưu hoặc ném Error.

`js/core.js` export `icon(name,size=20)`, `esc(value)`, `toast(message,type='success')`, `openModal({title,body,footer='',wide=false,onMount})`, `closeModal()`, `empty(title,description,actionHtml='')`, `badge(status)`, `formatDate(value)`, `download(name,text,type='text/plain')`, `pageHeader(title,subtitle='',actions='')`, `currentPage()`. `openModal` trả phần tử dialog; `onMount(dialog)` gọi sau khi mở. Form handler nằm trong module tương ứng.

Mỗi module export `async renderX(page,root)` với page là tên tệp không có `.html`, root là phần tử main; module tự gắn handler sau render. Có thể import UI helpers từ core và store từ store. Không tạo vòng import app.

## Schema dữ liệu thống nhất

Tất cả entity: `id`, `createdAt`, `updatedAt`, `archived` tùy chọn.

- users: name, email, password (chỉ tài khoản demo/local), role student/teacher/admin, classId, active, avatar/color. Tài khoản demo `student@timeline.vn`, `teacher@timeline.vn`, `admin@timeline.vn`; mật khẩu `Timeline@123`.
- periods: name, startYear, endYear, description, color, image.
- events: periodId, name, year, date, desc, significance, image, location, source, status published/draft.
- timelines: periodId, title, description, eventIds, status, teacherId.
- causalityLinks: fromEventId, toEventId, label, description, periodId, teacherId.
- quizQuestions: periodId, eventId, question, options (4 strings), answer (index 0-3), explanation, difficulty, teacherId.
- quizResults: userId, quizId (examId hoặc 'practice'), score (thang 10), correct, total, answers, questionIds.
- assignments: title, description, classIds, teacherId, periodId, dueDate, startDate, status published/draft, allowLate, showResult, attachments (name/type/dataUrl tùy chọn).
- submissions: assignmentId, userId, content, attachments, status submitted/graded/returned, score (null khi chưa chấm), feedback, submittedAt.
- classes: name, grade, schoolYear, teacherId, description, code.
- courses: title, description, grade, periodId, classIds, teacherId, image, sequential, status, lessons (id/title/description/eventIds/optional timelineId).
- enrollments: userId, courseId, completedLessonIds, lastLessonId.
- exams: title, description, classIds, teacherId, periodId, questionIds, duration, dueDate, status published/draft, showResult.
- posts: title, content, classIds, teacherId, pinned.
- materials: title, description, periodId, teacherId, type, url/image.
- notifications: userId, title, message, href, read.
- progress: userId, eventId.
- settings: object, không phải collection; mặc định appName/timeLine, dark false.

## Học liệu mở rộng và dữ liệu đã lưu

- Nội dung mở rộng có `catalog`, `scope` và `grades`; `scope: world` đánh dấu lịch sử thế giới. Dữ liệu Việt Nam ban đầu giữ nguyên ID số; học liệu thế giới dùng ID chuỗi `world-*`.
- Mốc chỉ xác định theo năm/thế kỷ không có ngày giả: `year` dùng để xếp trục, `datePrecision` và `dateLabel` mô tả độ chính xác; năm âm hiển thị TCN.
- Khi khởi động, store bổ sung những catalog chưa có trong `seedCatalogs` của dữ liệu lưu. Các bản ghi đã tồn tại, bản lưu trữ, phiên đăng nhập và tiến độ không bị ghi đè.
- Import JSON là lựa chọn dữ liệu chủ động: store không tự lấp lại học liệu bị bỏ khỏi tệp import bằng phiên bản catalog hiện tại. Các phiên bản catalog mới hơn vẫn có thể được bổ sung sau này.
- Nếu lưu bản nâng cấp thất bại, store giữ dữ liệu gốc và báo trạng thái để có thể thử lại, không reset dữ liệu người dùng.

## CSS chung

Sử dụng classes: `.page-head`, `.page-title`, `.muted`, `.small`, `.eyebrow`, `.card`, `.card-body`, `.card-head`, `.btn` (+ `.btn-primary`, `.btn-soft`, `.btn-danger`, `.btn-sm`, `.btn-icon`), `.badge`, `.toolbar`, `.search-field`, `.field`, `.form-grid`, `.form-actions`, `.two-col`, `.grid-2`, `.grid-3`, `.grid-4`, `.table-wrap`, `.data-table`, `.tabs`, `.tab`, `.active`, `.empty-state`, `.stats-grid`, `.stat-card`, `.progress-bar`, `.avatar`, `.stack`, `.split`, `.pill`, `.check-row`. Form label+input/select/textarea bên trong `.field`; thêm required/min/max đúng nghiệp vụ. Toàn bộ HTML render escape dữ liệu người dùng.
