# Trạng thái Sử Ký Ngày Nay

- Mục tiêu hiện tại là cung cấp học liệu Lịch sử cho các lớp 10, 11, 12 và cập nhật GitHub Pages, giữ lại dữ liệu đã lưu.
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
- Đợt nội dung thế giới: bổ sung timeline/chủ đề/quiz/khóa học, bộ lọc Việt Nam–Thế giới và khối 10–12; nâng cấp catalog theo cách cộng thêm để trình duyệt đã truy cập vẫn nhận bài mới.
- Touched đợt nội dung: README.md, SLENDER_STATE.md, css/student.css, css/teacher.css, db.json, docs/ai-usage-report.md, docs/architecture.md, docs/requirements-matrix.md, js/admin.js, js/app.js, js/common.js, js/history.js, js/store.js, js/student.js, js/teacher.js, scripts/check.mjs, tests/catalog.test.mjs, tests/store.test.mjs.
- Kiểm tra trước khi đẩy bản mới: npm test đạt 24/24; npm run check đạt; npm run build thành công, tạo 32 trang HTML; 320 tham chiếu tài nguyên HTML hợp lệ; git diff --check đạt. Kiểm thử có nâng cấp catalog, giữ dữ liệu/phiên cũ, trùng ID, rollback khi hết bộ nhớ và import chủ động.

## Bản THPT ngày 30/12/2026

- Phiên bản dữ liệu thpt-vn-v1.1 có 98 sự kiện, 21 trục thời gian, 21 khóa học, 55 câu trắc nghiệm và 32 liên hệ. Đã đối chiếu các chủ đề với chương trình THPT được dẫn trong docs/data-sources.md.
- Tệp đã sửa gồm db.json, assets/photos, assets/maps, js/{app,common,core,festival,history,store,student,teacher}.js, css/{appearance,student}.css, tests/{catalog,store}.test.mjs, scripts/generate-pages.mjs, student-quiz.html, README.md và tài liệu nguồn.
- Đã kiểm tra bằng npm run build (32 trang), npm run check, npm test (27/27) và git diff --check. Đã thử đăng nhập ở 320, 390, 768 và 1280 px, mở thư viện lớp 10, tìm Cổ Loa không dấu, kiểm tra bản đồ, sơ đồ nhân quả và bộ lọc trắc nghiệm.
- Bản xem tại máy dùng cổng 4173. Sau khi xuất bản, đối chiếu main và phiên bản db.json trên GitHub Pages.
