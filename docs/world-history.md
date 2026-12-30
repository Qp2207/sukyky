# Danh mục lịch sử thế giới cấp THPT

Gói nội dung: `world-history-v1`. Biên soạn và đối chiếu ngày 30/12/2026.

Gói bổ sung gồm **52 sự kiện, 8 giai đoạn, 8 trục thời gian công khai, 8 khóa học với 16 bài học, 24 câu ôn tập có giải thích và 8 quan hệ có chú giải**. Các bản ghi Việt Nam và dữ liệu vận hành cũ được giữ nguyên.

Đây là các tuyến kiến thức tiêu biểu, không phải toàn bộ nội dung của mọi bộ sách giáo khoa. Khối lớp thể hiện chủ đề học tập gợi ý; nhiều mốc có thể dùng để liên hệ xuyên lớp.

| Tuyến nội dung | Khối lớp | Số mốc | Nội dung học |
| --- | --- | ---: | --- |
| Văn minh thế giới cổ – trung đại | 10 | 6 | Nhận diện một số thành tựu chữ viết, kiến trúc, chính trị và giáo dục của các nền văn minh; so sánh trong bối cảnh riêng. |
| Phục hưng và các cuộc cách mạng công nghiệp | 10 | 7 | Từ phổ biến tri thức đến cơ giới hóa, giao thông và điện; phân tích cả cơ hội lẫn biến đổi xã hội do tiến bộ kĩ thuật. |
| Cách mạng tư sản và chuyển biến ở châu Á | 11 | 6 | So sánh những con đường thay đổi nhà nước, quyền công dân và cải cách; tránh xem mọi quốc gia phát triển theo một khuôn mẫu. |
| Chiến tranh, cách mạng và khủng hoảng 1914–1945 | 11, 12 | 7 | Tuyến bối cảnh bổ trợ: chiến tranh thế giới, cách mạng Nga, nỗ lực hòa bình và khủng hoảng kinh tế trước năm 1945. |
| Trật tự thế giới và Chiến tranh lạnh | 12 | 8 | Theo dõi sự hình thành các thiết chế quốc tế, đối đầu hai cực và những bước chuyển dẫn tới kết thúc Chiến tranh lạnh. |
| Độc lập dân tộc ở châu Á và châu Phi | 11, 12 | 6 | Nhận diện sự đa dạng của con đường giành độc lập, quyền tự quyết và đấu tranh chống phân biệt chủng tộc. |
| ASEAN: hình thành và phát triển | 12 | 6 | Học các cột mốc hợp tác khu vực, mở rộng thành viên và xây dựng Cộng đồng ASEAN; gắn Việt Nam với lịch sử Đông Nam Á. |
| Liên kết châu Âu và xu thế hợp tác quốc tế | 12 | 6 | Theo dõi quá trình liên kết từ ngành kinh tế đến các thiết chế chung; phân biệt các cộng đồng châu Âu, EU và khu vực đồng euro. |

## Cách đọc và học

Mỗi sự kiện có mô tả, ý nghĩa, địa điểm và liên kết nguồn. Khóa học chia thành hai bài có câu hỏi định hướng so sánh và phân tích. Các câu ôn tập phân biệt những mốc thường bị nhầm, chẳng hạn kí và có hiệu lực của văn kiện, đình chiến và hòa ước, ngày tháng theo hai hệ lịch.

Cổ đại và trung đại có những mốc chỉ xác định theo thế kỉ. Trường `year` dùng một năm đại diện để sắp xếp, còn `dateLabel` cho biết độ chính xác; `date` chỉ tồn tại khi có một ngày được đối chiếu. `year < 0` biểu thị năm trước Công nguyên, không có năm 0 trong cách diễn đạt lịch sử.

Hai cuộc chiến tranh thế giới là bối cảnh bổ trợ. Những hệ quả thuộc địa, tổn thất chiến tranh, giới hạn quyền công dân và tác động xã hội của công nghiệp hóa được nhắc ngay trong mô tả để tránh chỉ liệt kê thành tựu hoặc học thuộc mốc.

## Nhóm nguồn đối chiếu

- Văn minh: Library of Congress, UNESCO World Heritage Centre, Bộ Du lịch và Cổ vật Ai Cập, APSARA National Authority.
- Phục hưng và công nghiệp: Library of Congress, NASA Earth Observatory, Science Museum Group, National Railway Museum, US National Park Service.
- Cách mạng và cải cách: UK Parliament, US National Archives, Élysée, National Diet Library of Japan.
- Chiến tranh và khủng hoảng: Imperial War Museums, National WWI Museum and Memorial, United Nations Geneva, Federal Reserve History, US National Archives.
- Quan hệ quốc tế sau 1945: United Nations, Truman Presidential Library, NATO, US Office of the Historian, NASA, John F. Kennedy Presidential Library, Berlin.de.
- Giải phóng dân tộc: Bảo tàng Hội nghị Á – Phi thuộc Bộ Ngoại giao Indonesia, National Army Museum, United Nations, Chính phủ Nam Phi.
- ASEAN: trang thành lập, Hiệp ước Thân thiện và Hợp tác, danh mục Hiến chương, ấn phẩm kỉ niệm 50 năm, Tuyên bố Kuala Lumpur về thành lập Cộng đồng năm 2015.
- Liên kết châu Âu: cổng thông tin chính thức EU, các niên biểu 1945–1959, 1970–1979, 1990–1999 và 2000–2009.

Liên kết cụ thể nằm trong trường `source` của từng sự kiện trong `db.json`, đồng thời có thể mở từ chi tiết sự kiện trên website.

## Quy ước dữ liệu và cập nhật

Các bản ghi mới dùng ID chuỗi `world-*`, catalog `world-history-v1`, scope `world`, danh sách `grades` và dấu thời gian. Các khóa học công khai có `classIds: []`. Không thay đổi ID số của dữ liệu trước đó.

Gói có thể được hợp nhất vào dữ liệu trình duyệt đang dùng; việc nâng nội dung cần giữ nguyên bài làm, điểm, tiến độ, khóa học tự tạo, ảnh riêng và lựa chọn giao diện của người dùng. Không yêu cầu người dùng xóa dữ liệu để nhìn thấy nội dung bổ sung.

Kiểm thử kiểm tra số lượng nội dung, nguồn/mô tả/ý nghĩa, tham chiếu giữa sự kiện và trục/bài học/câu hỏi, độ chính xác ngày tháng và các trường hợp nâng phiên bản.
