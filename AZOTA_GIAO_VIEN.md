# Ghi nhớ giao diện giáo viên Azota

Ngày quan sát: **30/12/2026**. Nguồn: tab Chrome Azota đang đăng nhập do người dùng chia sẻ, bắt đầu tại <https://azota.vn/vi/admin/dashboard>.

Mục đích: ghi nhận bố cục, cấu trúc chức năng và các luồng giao diện để tham khảo khi tiếp tục TimeLine. Yêu cầu của TimeLine vẫn được lưu trong [DE_TAI_TIMELINE.md](DE_TAI_TIMELINE.md).

Phương pháp: đọc giao diện trực tiếp qua accessibility tree, DOM và ảnh màn hình desktop; mở các trang và form để xem. Không nhập nội dung, lưu nháp, xuất bản, giao bài, chấm điểm hay thay đổi cấu hình. Cuối phiên đã trả tab về màn hình chính.

## 1. Khung giao diện và phong cách

- Sidebar dọc hẹp bên trái, chủ yếu dùng biểu tượng; nền xanh chàm. Mục đang chọn có nền sáng nổi bật.
- Vùng nội dung nền xám tím rất nhạt, card trắng, viền nhẹ, bo góc, khoảng cách thoáng.
- Thanh trên có tra cứu theo link/ID ở trang chủ, hoặc Quay lại ở trang con; các nút Point/VIP, thông báo và tài khoản hiển thị vai trò Giáo viên.
- Nút hành động chính thường nền xanh chàm; nút phụ nền trắng, viền nhạt.
- Danh sách dùng thanh công cụ tìm kiếm/lọc/sắp xếp, bảng hoặc card; nhãn trạng thái giúp đọc nhanh.
- Trang rỗng có biểu tượng, câu giải thích và nút tạo phù hợp.
- Hộp thoại phù hợp thao tác tạo đơn giản; trang riêng phù hợp biên tập nội dung dài.
- Chỉ quan sát desktop; chưa kiểm tra bố cục mobile hoặc responsive.

## 2. Màn hình chính

Đường dẫn: `/vi/admin/dashboard`.

Nhóm **Hay dùng** gồm bốn thẻ lớn:

| Thẻ | Mô tả hiển thị |
| --- | --- |
| Bài tập | Giao và theo dõi bài về nhà. |
| Đề thi | Tạo đề, tổ chức thi, chấm điểm. |
| Quản lý lớp | Lớp, học sinh, điểm số. |
| Khóa học | Bài giảng video, theo dõi tiến độ. |

Nhóm **Nội dung & Công cụ**: Ngân hàng câu hỏi, Kho nội dung, Quản lý giáo viên, Azota Live.

Liên kết phụ: chuyển đổi số cho nhà trường; Thùng rác; Hướng dẫn; Đề xuất tính năng VIP; Mẹo; CTV kết nối trường học; Cộng đồng hỗ trợ. Những liên kết phụ và Azota Live chỉ được thấy ở trang chủ, chưa mở sâu.

## 3. Bài tập

Đường dẫn danh sách: `/vi/admin/testbank/document-management/1/0/1`.

Trạng thái quan sát: chưa có bài tập. Có giải thích “Tạo bài tập rồi giao cho lớp để học sinh nộp bài”, nút **Tạo bài tập** và **Tạo phiếu bài tập Toán**.

Đã mở form **Tạo bài tập mới** tại `/vi/admin/homework/add-new-homework/0`.

### Nội dung chính bên trái

- **Thông tin bài tập:** Tên bắt buộc; Khối học; Môn học; Mục đích tạo bài tập.
- **Nội dung:** khu vực thêm tệp và trình soạn thảo văn bản.
- Tệp được giao diện mô tả: ảnh, PDF, Word, Excel, audio, video. Chưa thử tải tệp.
- Thanh soạn thảo hiển thị in đậm, in nghiêng, màu nền, canh trái/giữa/phải/đều và toàn màn hình.
- **Giao cho lớp:** tìm nhóm lớp, tìm lớp, bộ lọc, chọn tất cả và checkbox từng lớp; có bộ đếm số lớp đã chọn.

### Cột tùy chọn bên phải

- **Thời gian nộp bài:** Từ / Đến; được để trống nếu không muốn giới hạn thời gian; có Đặt lại.
- **Cho xem kết quả:** Không / Có.
- **Đăng nhập để nộp bài:** Không / Có.
- Tóm tắt số lớp đã chọn và số tệp.
- Hai hành động tách biệt: **Lưu nháp** / **Xuất bản**.

Luồng đọc được từ cấu trúc form: thông tin → nội dung/tệp → lớp nhận → thời hạn/tùy chọn → nháp hoặc xuất bản. Chưa kiểm chứng validation, lưu dữ liệu hoặc hành vi sau xuất bản.

## 4. Đề thi

Đường dẫn: `/vi/admin/testbank/document-management/0/0/1`.

### Danh sách

- Nút **Tạo đề từ ngân hàng chung**, **Tạo thư mục**, **Tạo đề thi**.
- Tìm theo tên đề thi/thư mục.
- Khu vực **Mới tạo gần đây**.
- Điều hướng thư mục “Tất cả”; chuyển kiểu **Danh sách / Lưới**.
- Bảng có checkbox chọn hàng, tên, số bài đã nộp, trạng thái, đã giao cho, thời gian giao đề, thời gian tạo, giá đề thi. Một số cột có nút sắp xếp.
- Có nhãn loại và trạng thái, ví dụ Online / Đã xuất bản.

Menu **Xem thêm** của một đề đã xuất bản hiển thị:

Xem nội dung đề; Danh sách đã làm; Sao chép link; Chia sẻ; Cài đặt; Chỉnh sửa; Hủy xuất bản; Thống kê; Bảng xếp hạng; Sao chép; Cắt; Xóa. Chỉ mở mục Danh sách đã làm để đọc cấu trúc theo dõi kết quả.

### Tạo đề mới

Đã mở trang `/vi/admin/testbank/create-new-document/0`.

Vùng chính là khu kéo thả/chọn file, có File mẫu và Chọn file. Giao diện liệt kê `.pdf`, `.docx`, `.xlsx`, `.azt`, `.tex`, `.zip`, ảnh; mô tả nhận dạng ảnh chụp, cả viết tay, và ảnh chỉ hỗ trợ số hóa. Đây là nội dung hiển thị, chưa thử chất lượng nhận dạng.

Cột bên liệt kê các cách **Tạo trực tuyến**:

- Soạn đề trực quan, nhãn Mới.
- Tự soạn Đề thi / Bài tập, nhãn Cũ.
- Theo ma trận của Sở, nhãn Mới.
- Đề thi tương tác.
- Đề thi đánh giá năng lực.
- Từ Ma trận đề.
- Từ file Excel.

Nhóm **Chấm offline**: Nhập đáp án thủ công; Nhập bằng văn bản; Từ file Excel. Chưa mở các trình soạn/nhập này.

### Danh sách đã thi

Đã mở từ menu Danh sách đã làm của một đề có kết quả. Giao diện thể hiện:

- Các nhóm GIAO CHO, NỘI DUNG và Danh sách đã thi với bộ đếm.
- Copy link, Chia sẻ, Nhật ký hoạt động, Thao tác khác.
- Liên kết Cài đặt, Thống kê, Bảng xếp hạng, Sửa.
- Tìm theo Tên/SĐT/Email, Bộ lọc, Hiển thị dạng danh sách, Xuất file.
- Nhóm lớp, chọn tất cả, Chấm File Scan, Nhập nhận xét.
- Thẻ kết quả có điểm, lần thi, thời gian làm bài, thời gian nộp và trạng thái nhận xét.

Không lưu tên, điểm hay thông tin cá nhân của người làm vào tài liệu tham khảo này. Chưa mở chi tiết câu trả lời, giao diện chấm hoặc nhập nhận xét; chưa xuất tệp.

## 5. Quản lý lớp

Đường dẫn: `/vi/admin/student/manage-classroom/0`.

- Tiêu đề Danh sách lớp, bộ đếm lớp.
- Công cụ; Bộ lọc; Thêm; tìm kiếm; sắp xếp theo tên; thu gọn tất cả.
- Lớp được nhóm, có thể mở/thu gọn.
- Thẻ lớp hiển thị tên, sĩ số, năm học và menu Thao tác khác.

### Chi tiết lớp

Đã mở một lớp đang không có học sinh. Header có tên lớp, sĩ số, năm học, Mã QR vào lớp và Chia sẻ.

Năm tab:

1. **Danh sách học sinh:** Thêm, Thao tác khác, Thêm học sinh, Thêm học sinh bằng Excel.
2. **Bài tập, đề thi:** tìm kiếm, lọc, Giao bài mới. Trạng thái quan sát: chưa có bài tập/đề thi trong lớp.
3. **Bảng tin:** thấy liên kết tab, chưa mở nội dung.
4. **Bảng điểm:** đã mở, có chọn môn, tìm theo ID/tên/SĐT/email/SBD; Thêm đầu điểm có nhãn VIP; Lưu; Thao tác khác với bảng điểm. Bảng có Họ và tên, Số báo danh, Điểm tổng kết; trạng thái rỗng vì chưa có học sinh.
5. **Khóa học trong lớp:** thấy liên kết tab, chưa mở nội dung.

Chưa thêm học sinh, mời người vào lớp, chỉnh sửa điểm hoặc chia sẻ lớp.

## 6. Ngân hàng câu hỏi

Đường dẫn: `/vi/admin/question-library/dashboard/1`.

- Ban đầu có hộp giới thiệu tính năng số hóa; đã đóng để đọc màn hình.
- Trang có số ngân hàng, trạng thái chưa có ngân hàng và nút **Tạo ngân hàng mới**.
- Đã mở hộp thoại **Tạo ngân hàng câu hỏi mới**:
  - Tên ngân hàng bắt buộc.
  - Khối học.
  - Môn học.
  - Sách.
  - Đóng / Hủy / Lưu.
- Đã hủy hộp thoại trống. Chưa thấy cấu trúc chương/câu hỏi bên trong ngân hàng vì tài khoản chưa có ngân hàng.

## 7. Khóa học

Đường dẫn: `/vi/admin/course/course-list/1`.

- Bộ đếm khóa học, tìm kiếm, Bộ lọc, Sắp xếp: Theo tên, Mở rộng tất cả.
- Trạng thái rỗng giải thích mục đích: sắp xếp bài giảng/tài liệu theo chương và chia sẻ cho lớp.
- Có **Tạo khóa học** và **Tạo nhóm**.

Đã mở hộp thoại **Tạo khoá học mới**:

- Tên khóa học bắt buộc.
- Nhóm khóa học, khối học, môn học.
- Công tắc **Học tuần tự**; phần giải thích ghi học sinh hoàn thành bài hiện tại thì bài kế tiếp mới được mở.
- Mô tả dạng rich text.
- Ảnh bìa, gợi ý kích thước **1460 × 750 px**, dung lượng không quá **5 MB**.
- Checkbox **Xuất bản**, Hủy, Lưu.

Đã hủy hộp thoại trống. Chưa tạo khóa học, xem chương/bài bên trong hoặc kiểm tra khóa học tuần tự.

## 8. Quản lý giáo viên

Đường dẫn: `/vi/admin/teacher-group/0/0`.

Trang tiêu đề Quản lý giáo viên. Trạng thái chưa có nhóm/giáo viên, kèm giải thích thêm giáo viên hoặc tạo nhóm để bắt đầu phân quyền; có nút Thêm giáo viên. Chưa mở lời mời hoặc thao tác phân quyền.

## 9. Kho nội dung

Đường dẫn: `/vi/document-market/list-documents/0/all-documents/1`.

- Header: Kho nội dung, Bộ lọc, Tìm kiếm tài liệu.
- Danh mục bên trái: Đóng góp nội dung; Tất cả tài liệu; Tài liệu mới nhất; Bài tập, Đề thi; Tài liệu tham khảo; Bài giảng Video; Slide Powerpoint; Kế hoạch bài giảng; Nội dung của bạn.
- Nội dung chính chia thành các nhóm tài liệu; mục tài liệu hiển thị tên, khối, môn, người đăng và số lượt tải.
- Có học liệu Lịch sử trong danh mục. Chưa mở, tải hay đóng góp tài liệu.

## 10. Mẫu thiết kế có thể dùng cho TimeLine

Phần này là **đề xuất ánh xạ**, không phải chức năng đã quan sát trong Azota.

| Trang giáo viên TimeLine | Mẫu tham khảo | Cách áp dụng đề xuất |
| --- | --- | --- |
| `teacher-dashboard.html` | Trang chủ với nhóm thẻ thao tác nhanh; lớp học chia tab. | Truy cập quản lý sự kiện, dựng timeline, dựng sơ đồ, giao/chấm bài; xem tổng quan lớp, điểm và hoạt động. |
| `teacher-event-manage.html` | Danh sách đề có tìm kiếm, bảng/lưới, sắp xếp, trạng thái; trang rỗng có CTA tạo. | Quản lý thời kỳ/sự kiện bằng danh sách có tìm/lọc, tạo/sửa/lưu trữ và xem chi tiết. |
| `teacher-timeline-build.html` | Trang biên tập hai cột: nội dung chính và cột thuộc tính/hành động. | Canvas timeline và danh sách sự kiện ở vùng chính; cấu hình giai đoạn, thuộc tính, lưu và xem trước ở cột bên. |
| `teacher-causality-build.html` | Cùng bố cục biên tập hai cột. | Canvas nút/mũi tên; bảng thuộc tính nguồn, đích, nhãn quan hệ; xem trước và lưu. |
| `teacher-assignment.html` | Form tên/nội dung/tệp/lớp/thời hạn/tùy chọn; nháp/xuất bản; danh sách kết quả. | Soạn → giao lớp → theo dõi bài nộp → chấm/phản hồi, có tìm/lọc và trạng thái nghiệp vụ theo đề. |

Timeline và sơ đồ nhân quả là yêu cầu đặc thù của TimeLine; chưa thấy công cụ tương ứng trong các trang Azota đã đọc.

Ưu tiên tham khảo: khung điều hướng nhất quán, phân cấp hành động, form giao bài hai cột, danh sách có tìm/lọc/trạng thái, cấu trúc chi tiết lớp, trạng thái rỗng có hướng dẫn.

## 11. Phạm vi đã kiểm tra

- Đã đọc 8 nhóm chức năng chính: Màn hình chính; Bài tập; Đề thi; Quản lý lớp; Quản lý giáo viên; Kho nội dung; Ngân hàng câu hỏi; Khóa học.
- Đã mở form bài tập, lựa chọn tạo đề, menu một đề, danh sách đã thi, chi tiết lớp, tab bài tập/đề thi và bảng điểm, form ngân hàng câu hỏi, form khóa học.
- Đã xem ảnh bố cục trang chủ, form bài tập, trang tạo đề và khóa học.
- Một số khu vực đang rỗng nên chỉ đọc được trạng thái rỗng và form tạo.
- Chưa kiểm thử nghiệp vụ lưu/xuất bản/giao bài/chấm, quyền truy cập, thông báo, VIP, mobile hoặc các trang liên kết chưa mở.
- Đây là ghi nhớ từ phiên quan sát, không phải kết luận đã kiểm thử toàn bộ Azota.
