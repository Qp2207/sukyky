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
- Bộ vận hành ban đầu giữ nguyên các bản ghi mẫu. Danh mục học tập được mở rộng bằng gói `world-history-v1`: 52 sự kiện, 8 giai đoạn, 8 trục thời gian, 8 khóa học/16 bài học, 24 câu ôn tập và 8 quan hệ bổ sung; không áp giới hạn 5–8 bản ghi lên kho nội dung.
- Bản ghi xóa khỏi danh sách được lưu trữ bằng `archived`; có thể khôi phục. Export/import JSON được kiểm tra cấu trúc, id trùng, khóa nguy hiểm, tham chiếu và một số ràng buộc nghiệp vụ.

## Kiểm thử dữ liệu

Chạy `node --test tests/store.test.mjs`. Các ca kiểm tra: dữ liệu mẫu; clone và persist sau tải lại module; archive/restore; điểm/ngày/tham chiếu/quan hệ tự nối; rollback khi hết bộ nhớ; import lỗi không làm hỏng dữ liệu; tài khoản vô hiệu hóa; đăng ký không tự nâng thành admin; bản khôi phục dữ liệu lỗi và reset.

## Bổ sung lịch sử thế giới — 30/12/2026

Phạm vi và quy ước của gói `world-history-v1` được ghi tại [Danh mục lịch sử thế giới](world-history.md). Các mốc được diễn giải ngắn bằng lời riêng; trường `source` của từng sự kiện dẫn tới nguồn gốc để đọc tiếp. Nội dung không tuyên bố thay thế đầy đủ sách giáo khoa.

Đối chiếu cấu trúc chủ đề với [Chương trình môn Lịch sử — Bộ Giáo dục và Đào tạo](https://congbaocdn.chinhphu.vn/CongBaoCP/CongBao/2022/8/37685/41532-1-693-694.pdf): lớp 10 có văn minh thế giới và cách mạng công nghiệp; lớp 11 có cách mạng tư sản, chủ nghĩa xã hội và độc lập dân tộc; lớp 12 có trật tự thế giới sau 1945, Chiến tranh lạnh và ASEAN. Hai cuộc chiến tranh thế giới được đưa vào dưới dạng tuyến bối cảnh bổ trợ cho các chủ đề này.

Nguồn ưu tiên gồm UNESCO, Thư viện Quốc hội Hoa Kỳ, các bảo tàng khoa học/lịch sử, Quốc hội Anh, Thư viện Quốc hội Nhật Bản, Văn khố Hoa Kỳ, Liên hợp quốc, NASA, ASEAN và cổng thông tin Liên minh châu Âu. Một số website có thể chặn truy cập tự động hoặc thay đổi giao diện; danh mục đã bỏ các URL trả 404 được phát hiện trong đợt kiểm tra.

Ngày cổ đại hoặc chỉ biết theo năm/thế kỉ dùng `datePrecision` và `dateLabel`; không gán ngày 1/1 để giả độ chính xác. Dữ liệu lấy năm đại diện để sắp xếp những mốc theo thế kỉ, còn nhãn hiển thị nêu rõ độ xấp xỉ.

Các ảnh di tích Việt Nam cũ không được tái sử dụng làm ảnh minh họa trực tiếp cho lịch sử thế giới. Các sự kiện chưa có ảnh tư liệu dùng bản đồ định vị.

Các mũi tên mới phân biệt tiền đề kĩ thuật, bối cảnh lịch sử và hiệu lực pháp lí; phần diễn giải nêu các nhân tố khác hoặc giới hạn của mô hình.

## Chủ đề Việt Nam cấp THPT

Gói `thpt-vn-v1` bổ sung 38 mốc vào 8 mốc Việt Nam đã có. Học sinh có thể mở từng chủ đề từ trang chủ, chọn phạm vi Việt Nam và đọc nguồn ngay trong phần chi tiết sự kiện.

| Lớp | Chủ đề bổ sung |
| --- | --- |
| 10 | Văn Lang – Âu Lạc, Champa, Phù Nam và văn minh Đại Việt |
| 11 | Khởi nghĩa, chiến tranh bảo vệ Tổ quốc và các cuộc cải cách trong lịch sử Việt Nam |
| 12 | Kháng chiến, thống nhất, Đổi mới và hội nhập quốc tế |

Các mốc thuộc nhiều chủ đề có thể được dùng để ôn tập ở nhiều khối. Dấu chấm trên bản đồ chỉ một địa điểm tham khảo liên quan đến sự kiện. Khi có nhiều địa điểm, chú thích nêu rõ điểm được chọn.
