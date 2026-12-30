# Đề xuất sản phẩm — BTL-09 TimeLine

## Bài toán

Học sinh THPT dễ nhầm các mốc lịch sử và học thuộc sự kiện mà chưa hiểu quan hệ, bối cảnh. Giáo viên cần công cụ dựng học liệu trực quan, giao bài, theo dõi và phản hồi trong một không gian nhất quán.

## Mục tiêu và đối tượng

TimeLine phục vụ **duy nhất môn Lịch sử THPT**, với bốn vai trò: Khách, Học sinh, Giáo viên, Quản trị viên. Phạm vi gốc theo `DE_TAI_TIMELINE.md`; giao diện và luồng quản lý học tập tham khảo bản Azota đã quan sát qua `AZOTA_GIAO_VIEN.md` và ảnh trang chủ học sinh do người dùng cung cấp.

Thiết kế dùng tên TimeLine, nội dung và SVG minh họa riêng: sidebar xanh chàm, vùng nội dung sáng, card bo góc, hành động theo ngữ cảnh, trang rỗng có hướng dẫn. Không sử dụng logo Azota hoặc tuyên bố sản phẩm liên kết với Azota.

## Nghiệp vụ chính

- Khách xem giới thiệu, xem timeline công khai, đăng ký học sinh/giáo viên.
- Học sinh xem việc cần làm, tìm học liệu, khám phá timeline kéo/phóng to và chi tiết, truy vết sơ đồ nhân quả, làm quiz có giải thích, nộp bài, xem điểm/phản hồi, theo dõi khóa học và bảng tin.
- Giáo viên quản lý sự kiện/giai đoạn, xây timeline/sơ đồ, soạn câu hỏi và đề thi, quản lý lớp/khóa học/học liệu, giao bài theo lớp/thời hạn, chấm và trả nhận xét.
- Admin quản lý tài khoản, vai trò/trạng thái, cấu hình, giai đoạn, tổng quan và khôi phục dữ liệu đã lưu trữ.

Luồng minh họa xuyên vai trò: **Giáo viên tạo bài → chọn lớp và xuất bản → học sinh thấy bài → nộp nội dung/tệp → giáo viên chấm hoặc yêu cầu làm lại → học sinh xem phản hồi**.

## Phương pháp truyền đạt

1. Timeline tương tác: nhìn thấy thứ tự, khoảng cách và chi tiết các dấu mốc.
2. Sơ đồ nhân quả: đọc nhãn quan hệ, truy vết nhánh, phân biệt nguyên nhân với bối cảnh tiếp nối.
3. Quiz có giải thích: tự kiểm tra và hiểu vì sao đáp án đúng.
4. Gallery minh họa gắn sự kiện và giai đoạn.

Nội dung mẫu 1858–1975 có nguồn Bảo tàng Lịch sử quốc gia/Cục Văn thư và Lưu trữ nhà nước; xem `data-sources.md`. SVG là tranh minh họa, không phải ảnh tư liệu lịch sử.

## Công nghệ và dữ liệu

HTML semantic, CSS responsive, JavaScript ES modules, `db.json`, LocalStorage. Node.js cung cấp server local và bước build static; không cần khóa API hoặc framework. Schema, module và API nội bộ ở `architecture.md`. Có 32 route HTML, kiểm kê tại `screen-list.md`.

Tài khoản và phân quyền là mô phỏng frontend; dữ liệu cùng origin được chia sẻ giữa các vai trò trên trình duyệt. Chưa có backend xác thực, đồng bộ cloud, email khôi phục hay dịch vụ livestream. Không đưa các điều khiển thanh toán/quảng cáo của Azota vào phạm vi bài tập một môn.

## Minh chứng và tiêu chí hoàn thành

Đối chiếu `requirements-matrix.md`, chạy kiểm tra/build và thực hiện các luồng liên vai trò. Lưu kết quả thực tế trong `SLENDER_STATE.md` và README. Mỗi thành viên cần hiểu và tự thực hiện được một lát cắt end-to-end.

Các thành viên tự quay OBS có mặt/giọng, giải thích mã, sửa tại chỗ và commit thật. Figma/Canva, board Trello/Jira/Notion, tên thành viên, nhánh/PR và link video chỉ được ghi khi có minh chứng thật; tài liệu này không xác nhận chúng đã tồn tại.
