import { writeFile, mkdir } from 'node:fs/promises';
const pages = {
  'index':'Lịch sử, một hành trình sống động', 'visitor-preview':'Khám phá trục thời gian', 'login':'Đăng nhập', 'register':'Đăng ký', 'forgot-password':'Khôi phục tài khoản',
  'student-dashboard':'Màn hình chính', 'student-timeline':'Trục thời gian', 'student-causality':'Sơ đồ nhân quả', 'student-quiz':'Quiz ôn tập', 'student-submission':'Được giao', 'student-courses':'Khóa học', 'student-feed':'Bảng tin',
  'teacher-dashboard':'Màn hình chính', 'teacher-event-manage':'Quản lý sự kiện', 'teacher-timeline-build':'Dựng trục thời gian', 'teacher-causality-build':'Dựng sơ đồ nhân quả', 'teacher-assignment':'Bài tập', 'teacher-exams':'Đề thi', 'teacher-classes':'Quản lý lớp', 'teacher-questions':'Ngân hàng câu hỏi', 'teacher-courses':'Khóa học', 'teacher-library':'Kho nội dung', 'teacher-feed':'Bảng tin lớp',
  'admin-dashboard':'Tổng quan hệ thống', 'admin-user-management':'Quản lý tài khoản', 'admin-config':'Cấu hình & giai đoạn', 'profile':'Hồ sơ cá nhân', 'settings':'Cài đặt', 'notifications':'Thông báo', 'trash':'Thùng rác', '403':'Không có quyền truy cập', '404':'Không tìm thấy trang'
};
for(const [page,title] of Object.entries(pages)){
const html = `<!doctype html>
<html lang="vi">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="description" content="Sử Ký Ngày Nay — Không gian dạy và học Lịch sử THPT. Khám phá trục thời gian, hiểu nhân quả và ôn tập chủ động.">
  <meta name="theme-color" content="#9e2435">
  <title>${title} · Sử Ký Ngày Nay</title>
  <link rel="icon" type="image/jpeg" href="/assets/photos/history-3.jpg">
  <link rel="stylesheet" href="/css/style.css">
  <link rel="stylesheet" href="/css/student.css">
  <link rel="stylesheet" href="/css/teacher.css">
  <link rel="stylesheet" href="/css/admin.css">
  <link rel="stylesheet" href="/css/tet.css">
  <link rel="stylesheet" href="/css/navigation.css">
  <link rel="stylesheet" href="/css/appearance.css">
  <link rel="stylesheet" href="/css/appearance-panel.css">
  <script type="module" src="/js/app.js"></script>
</head>
<body data-page="${page}">
  <a class="skip-link" href="#main-content">Đi tới nội dung chính</a>
  <div id="app"><main class="boot-screen" aria-live="polite"><span class="loader"></span><p>Đang mở không gian Lịch sử…</p></main></div>
  <div id="toast-root" role="status" aria-live="polite"></div>
  <noscript>Vui lòng bật JavaScript để sử dụng Sử Ký Ngày Nay.</noscript>
</body>
</html>
`;
await writeFile(new URL('../'+page+'.html',import.meta.url),html);
}
await mkdir(new URL('../assets',import.meta.url),{recursive:true});
console.log(`Đã tạo ${Object.keys(pages).length} trang HTML.`);
