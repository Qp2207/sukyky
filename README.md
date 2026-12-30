# Sử Ký Ngày Nay

Hệ thống hỗ trợ giảng dạy và học tập môn Lịch sử — BTL-09 CSE122.

Website: https://qp2207.github.io/sukyky/

## Nội dung học tập

Khám phá lịch sử Việt Nam và thế giới qua trục thời gian, sự kiện có nguồn, bài học và câu hỏi ôn tập có giải thích. Bộ lọc phạm vi và khối lớp giúp chọn các chủ đề lớp 10, 11, 12.

Thư viện có 46 sự kiện Việt Nam, 52 sự kiện thế giới, 21 trục thời gian, 21 khóa học và 55 câu hỏi. Mỗi sự kiện có bản đồ định vị và liên kết nguồn.

Xem nhanh [lớp 10](https://qp2207.github.io/sukyky/visitor-preview.html?scope=&grade=10) · [lớp 11](https://qp2207.github.io/sukyky/visitor-preview.html?scope=&grade=11) · [lớp 12](https://qp2207.github.io/sukyky/visitor-preview.html?scope=&grade=12) · [lịch sử thế giới](https://qp2207.github.io/sukyky/visitor-preview.html?scope=world)

Học liệu mở rộng tự bổ sung vào dữ liệu trình duyệt đã lưu; bài làm, tiến độ và nội dung tự chỉnh sửa được giữ lại. Đây là bộ chủ đề chọn lọc để học và ôn tập, không thay thế toàn bộ sách giáo khoa. Nguồn sự kiện và quy ước niên đại: `docs/data-sources.md`.

## Chạy trên máy

Yêu cầu Node.js 20 trở lên, không cần cài thư viện ngoài.

```sh
npm start
```

Mở http://127.0.0.1:4173.

## Kiểm tra và build

```sh
npm test
npm run check
npm run build
```

Bản build tĩnh được tạo trong `dist/`. GitHub Pages phục vụ nhánh `main`, thư mục gốc.

Ứng dụng mô phỏng frontend; dữ liệu và phiên đăng nhập lưu trong trình duyệt. Tài khoản mẫu và kiến trúc được mô tả tại `docs/architecture.md`.

Nguồn và giấy phép ảnh: `docs/image-sources.md`.
