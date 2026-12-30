# Trạng thái Sử Ký Ngày Nay

- Mục tiêu hiện tại: mục điều hướng đang chọn có đường cong lõm trên/dưới nối vùng nội dung theo ảnh tham chiếu; hoa đào và hoa mai thật rơi; bỏ ảnh vòm Mừng xuân. Giữ thương hiệu Sử Ký Ngày Nay và ảnh chụp có nguồn.
- Build identity: frontend ES modules nhiều tệp HTML, Node static server, LocalStorage/mock JSON.
- Nguồn yêu cầu nền: DE_TAI_TIMELINE.md, AZOTA_GIAO_VIEN.md và ảnh trang chủ học sinh do người dùng cung cấp. Yêu cầu hiện tại: thanh điều hướng Tết, ảnh thật và tên Sử Ký Ngày Nay.
- Bảng kiểm kê: docs/screen-list.md (32 màn hình), lập trước code.
- Hợp đồng module/schema: docs/architecture.md.
- Đã làm: sidebar đỏ son/vàng; mục đang chọn cong nối liền vùng nội dung, tự đổi theo trang; 16 bông hoa đào/mai rơi và xoay nhẹ (mobile hiển thị 8); bỏ hoàn toàn markup và CSS ảnh vòm. Nút tạm dừng lưu tùy chọn và hỗ trợ prefers-reduced-motion.
- Ảnh: 10 ảnh chụp Wikimedia Commons cùng 2 PNG hoa trong suốt 160×160 cắt/tách nền từ ảnh đào Nhật Tân và mai vàng có sẵn. Không tổng hợp nội dung ảnh. Tác giả, giấy phép, nguồn gốc, vùng cắt và SHA-256 trong credits.json; tài liệu docs/image-sources.md. Nút Nguồn ảnh hiển thị đủ 12 nguồn.
- Dữ liệu: giữ nguyên khóa LocalStorage, chuyển đường dẫn ảnh stock SVG cũ sang JPEG khi normalize; giữ ảnh riêng, nội dung, phiên đăng nhập, tên tùy chỉnh.
- Touched đợt hiện tại: js/app.js, js/festival.js, css/tet.css, css/navigation.css, scripts/generate-pages.mjs, 32 tệp HTML; assets/photos/flower-peach.png, flower-apricot.png, credits.json; docs/image-sources.md và tệp trạng thái này.
- Kiểm tra: npm test 12/12; npm run check đạt; npm run build thành công. 32 trang HTML/256 tham chiếu tài nguyên hợp lệ; SHA-256 đủ 12 ảnh; hai PNG có alpha, 160×160 và HTTP 200 image/png.
- Kiểm tra trình duyệt đợt hiện tại: đường cong ở Trang chủ và Khóa học nối đúng cạnh phải sidebar (x=96); hoa tải đủ, ảnh vòm không còn; tắt hiệu ứng ẩn hoa đúng; mobile 390px không tràn ngang, giữ điều hướng dưới; bảng ghi công có hai ảnh hoa; không có lỗi console.
- Preview kiểm tra: Node server cổng 4174. Cổng 4173 đã tồn tại trước thay đổi, giữ nguyên tiến trình đó.
- Xuất bản hoàn tất: mã nguồn đã đẩy lên repository công khai Qp2207/sukyky; GitHub Pages phục vụ main/root tại https://qp2207.github.io/sukyky/.
- Tương thích Pages: HTML/nav/redirect dùng đường dẫn tương đối; js/paths.js lấy base từ module; store chuẩn hóa ảnh/thông báo seed và import theo base; bảng nguồn ảnh tải từ URL module; form giáo viên giữ đúng lựa chọn ảnh. Hoạt động ở cả / và /sukyky/.
- Kiểm tra trước xuất bản: npm test 18/18; npm run check đạt; npm run build thành công (32 trang HTML); kiểm tra resolver, seed/import và 320 tham chiếu HTML đạt.
- Touched xuất bản: README.md, .nojekyll, SLENDER_STATE.md, js/paths.js và các module liên quan đường dẫn, scripts/generate-pages.mjs, 32 HTML; Git main và origin đã cấu hình.
- Kiểm tra live: workflow Pages số 2 thành công (run 52744523728), mã ứng dụng 6b89554; trang chủ tải đủ giao diện và 20 ảnh, không có ảnh lỗi hoặc tràn ngang; mở được dashboard và trang dựng trục thời gian theo vai trò tại /sukyky/.
- Next: yêu cầu xuất bản đã hoàn tất; các lần git push main tiếp theo tự triển khai Pages.
