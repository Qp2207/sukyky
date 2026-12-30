# Phân công nhóm 3 sinh viên

Đây là **phương án phân công theo đề**, không phải ghi nhận ai đã viết mã. Chưa có tên hoặc tài khoản GitHub của thành viên do nhóm cung cấp.

| Vai trò nhóm | Luồng phụ trách đề xuất | Tệp/module chính | Trách nhiệm chéo |
| --- | --- | --- | --- |
| SV1 | Khách đăng ký/đăng nhập; học sinh học timeline, nhân quả, quiz, khóa học và nộp bài | `js/student.js`, phần khách/auth trong `js/common.js`, `css/student.css` | Responsive, điều hướng, khả năng tiếp cận và review một PR của SV2 |
| SV2 | Giáo viên dựng sự kiện/học liệu, giao bài, chấm và phản hồi | `js/teacher.js`, `css/teacher.css` | JavaScript, schema/mock data, review một PR của SV3 |
| SV3 | Admin quản trị tài khoản/giai đoạn; tích hợp shell, dữ liệu và build | `js/admin.js`, `js/app.js`, `js/core.js`, `js/store.js`, CSS chung và scripts | Nhất quán giao diện, kiểm thử tích hợp, phát hành, review một PR của SV1 |

Mỗi thành viên vẫn phải có **HTML + CSS + JavaScript + dữ liệu + responsive + Git + PR + video OBS và khả năng làm lại**. Không chia một người chỉ HTML, người khác chỉ CSS.

## Lát cắt có thể dùng để trình bày

- SV1: mở bài được giao → nhập bài/tệp → validation → nộp → tải lại còn dữ liệu → đọc nhận xét.
- SV2: tạo bài theo lớp → xuất bản → mở bài nộp → nhập điểm/nhận xét → học sinh nhận thông báo.
- SV3: tạo hoặc vô hiệu hóa tài khoản → kiểm tra trạng thái → archive/restore nội dung → export/import dữ liệu hợp lệ và xử lý tệp lỗi.

Mỗi người tự vẽ/giải thích thiết kế cho luồng, tìm hiểu module liên quan, thực hiện một chỉnh sửa nhỏ và quay lại bằng OBS. Nhóm tự thực hiện commit/PR bằng tài khoản thật; không gán sẵn lịch sử do AI tạo thành đóng góp của sinh viên.

## Quy trình nhóm theo đề

Task → `feature/...` → code → commit Conventional Commit → push → PR → người khác review → merge `dev` → kiểm thử → merge `main`.

Board đề xuất: Tồn đọng → Cần làm → Đang làm → Chờ duyệt → Hoàn thành. Mỗi task gắn mã, route, người phụ trách, deadline, nhánh, commit/PR và video thật.

Chưa tạo thay nhóm: tài khoản board, PR GitHub, thiết kế Figma/Canva hoặc video OBS. Các thành viên tự quay video và chịu trách nhiệm giải thích/làm lại mã của phần nhận phụ trách.
