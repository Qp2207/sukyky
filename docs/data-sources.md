# Nguồn và quy ước dữ liệu mẫu

Tra cứu ngày **30/12/2026**. Nội dung diễn giải ngắn được biên soạn cho prototype học tập; không sao chép toàn văn tư liệu. Mỗi sự kiện trong `db.json` có trường `source`, kho học liệu có đường dẫn tương ứng. Hình SVG do dự án tự dựng là minh họa, không phải ảnh tư liệu.

| Sự kiện | Nguồn chính thống đã đối chiếu | Thông tin dùng |
| --- | --- | --- |
| Cuộc tấn công Đà Nẵng | [Bảo tàng Lịch sử quốc gia](https://baotanglichsu.vn/vi/Articles/3097/12567/ngay-1-9-1858-lien-quan-phap-tay-ban-nha-no-sung-vao-thanh-dja-nang.html) | Ngày 1/9/1858, địa điểm Đà Nẵng. |
| Đảng Cộng sản Việt Nam ra đời | [Bảo tàng Lịch sử quốc gia](https://baotanglichsu.vn/VI/Articles/3097/15722/ky-niem-84-nam-thanh-lap-djang-cong-san-viet-nam-3-2-1930-3-2-2014-con-dau-cua-djang-cong-san-djong-duong.html) | Ngày thành lập 3/2/1930; Hội nghị hợp nhất tại Hương Cảng. |
| Mặt trận Việt Minh | [Cục Văn thư và Lưu trữ nhà nước — Chương trình Việt Minh](https://luutru.gov.vn/tin-tong-hop/chuong-trinh-viet-minh-van-kien-lich-su-quan-trong-gop-phan-lam-nen-thang-loi-cua-cach-mang-thang-tam-nam-1945.htm) | Thành lập ngày 19/5/1941, mục tiêu đoàn kết giành độc lập. |
| Hà Nội tháng Tám 1945 | [Bảo tàng Lịch sử quốc gia](https://baotanglichsu.vn/VI/Articles/3096/71018/ky-niem-74-nam-cach-mang-thang-tam-thanh-cong-19-8-1945-19-8-2019-tu-ve-ha-noi-trong-nhung-ngay-thang-tam-lich-su.html) | Dấu mốc 19/8/1945 tại Hà Nội. |
| Tuyên ngôn Độc lập | [Bảo tàng Lịch sử quốc gia](https://baotanglichsuquocgia.vn/vi/Articles/3097/18462/nguoi-thiet-ke-le-djai-djoc-lap-ngay-2-9-1945.html) | Ngày 2/9/1945, Quảng trường Ba Đình. |
| Điện Biên Phủ | [Thông báo Khoa học số 1/2024 — Bảo tàng Lịch sử quốc gia (PDF)](https://baotanglichsu.vn/DataFiles/2024/08/News/Tieng%20Viet/1.8.2024/Thong%20bao%20Khoa%20hoc%20so%201%20nam%202024/004.pdf) | Chiến dịch từ 13/3 đến 7/5/1954, 56 ngày đêm. |
| Hội nghị Genève | [Cục Văn thư và Lưu trữ nhà nước](https://luutru.gov.vn/hiep-dinh-gionevo-va-loi-keu-goi-ngay-22-7-1954-cua-chu-tich-ho-chi-minh-sau-khi-hiep-dinh-gionevo-duoc-ky-ket.htm) | Các văn kiện đình chỉ chiến sự và Tuyên bố cuối cùng ngày 21/7/1954. |
| Chiến dịch Hồ Chí Minh | [Bảo tàng Lịch sử quốc gia](https://baotanglichsuquocgia.vn/vi/Articles/3097/14153/chien-dich-ho-chi-minh-lich-su-26-4-30-4-1975.html) | Chiến dịch 26–30/4/1975 và thắng lợi ngày 30/4. |

Các tên miền viết `baotanglichsu.vn` và `baotanglichsuquocgia.vn` đều xuất hiện trong kết quả xuất bản của Bảo tàng. Một số bài cũ có thể chuyển hướng hoặc tải chậm.

## Quy ước sư phạm

- `date` của sự kiện là mốc ngày dùng để xếp timeline. Với thành lập Đảng, 3/2/1930 là ngày kỷ niệm được chọn, không diễn giải Hội nghị chỉ diễn ra trong một ngày.
- Mốc Genève dùng ngày công bố Tuyên bố cuối cùng; không gộp mọi văn kiện khác nhau thành một bản ký duy nhất.
- Mốc 30/4/1975 kết thúc chiến tranh; quá trình thống nhất về mặt nhà nước hoàn tất năm 1976.
- Các mũi tên có nhãn “tiền đề”, “góp phần” hoặc “bối cảnh tiếp nối”. Không coi quan hệ trước/sau là bằng chứng một nguyên nhân trực tiếp duy nhất.
- Sơ đồ đang là mô hình giản lược để học; nội dung giải thích nhắc học sinh đọc thêm bối cảnh và các nhân tố khác.

## Tài khoản và dữ liệu vận hành

- Các tên An Nhiên, Minh Anh, lớp 12A1/11A2/10A1 và bài làm/điểm là hư cấu.
- Ba email demo: `student@timeline.vn`, `teacher@timeline.vn`, `admin@timeline.vn`; mật khẩu demo chung `Timeline@123`.
- Đăng nhập và phân vai là mô phỏng frontend; không dùng để lưu thông tin/mật khẩu thật hoặc triển khai như hệ thống xác thực production. Mật khẩu demo nằm trong dữ liệu local nhằm đáp ứng nguyên mẫu dễ chạy, không phải thiết kế máy chủ.
- Mọi vai trò dùng cùng một bộ dữ liệu LocalStorage trên cùng origin. Đổi vai không làm mất bài nộp/điểm.
- Chín entity bắt buộc có 5–8 bản ghi, `id`, `createdAt`, `updatedAt`; các collection bổ sung phục vụ luồng lớp/khóa học/đề thi.
- Bản ghi xóa khỏi danh sách được lưu trữ bằng `archived`; có thể khôi phục. Export/import JSON được kiểm tra cấu trúc, id trùng, khóa nguy hiểm, tham chiếu và một số ràng buộc nghiệp vụ.

## Kiểm thử dữ liệu

Chạy `node --test tests/store.test.mjs`. Các ca kiểm tra: dữ liệu mẫu; clone và persist sau tải lại module; archive/restore; điểm/ngày/tham chiếu/quan hệ tự nối; rollback khi hết bộ nhớ; import lỗi không làm hỏng dữ liệu; tài khoản vô hiệu hóa; đăng ký không tự nâng thành admin; bản khôi phục dữ liệu lỗi và reset.
