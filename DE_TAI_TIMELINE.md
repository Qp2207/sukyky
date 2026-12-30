# Ghi nhớ đề tài BTL-09 — TimeLine

Nguồn đã đọc trực tiếp từ tab Chrome do người dùng chia sẻ: <https://vietcodedi.id.vn/projects/topics/9?class=46>.
Ngày đọc: 30/12/2026; ngày địa phương do ứng dụng cung cấp, múi giờ Asia/Bangkok.
Phạm vi ghi nhớ: toàn bộ 25 mục và phần nguyên tắc phạm vi bắt buộc của đề bài. Đây là bản hệ thống hóa yêu cầu; ví dụ/gợi ý được ghi riêng với nội dung bắt buộc.

Thông báo đầu trang: **CSE122: điểm danh và BTL vẫn mở; chốt kết quả BTL lúc 23:59 ngày 03/01/2027**. Đây là mốc chốt kết quả được thông báo, trang không ghi múi giờ trong thông báo này.

## Thông tin chung

- Tên: **TimeLine — Hệ thống hỗ trợ giảng dạy và học tập môn Lịch sử**.
- Mã: **BTL-09**. Học phần: **Phát triển ứng dụng Web cơ bản — CSE122**.
- Đối tượng: môn Lịch sử phổ thông, giáo dục THPT.
- Nhóm: **3 sinh viên**.
- Sản phẩm: **Web Frontend nguyên mẫu**, nhiều trang, nhiều vai trò, CRUD, responsive, tương tác JavaScript.
- Dữ liệu: mock API qua JSON Server / MockAPI / LocalStorage; JSON và public API cũng được nêu ở mục dữ liệu.
- AI: **tùy chọn nâng cao**.
- Nguyên tắc minh chứng: **mỗi giao diện thực tế đã duyệt trong bảng kiểm kê = 1 video OBS giảng giải**, sinh viên phải hiểu và làm lại được sản phẩm.

## 1. Lĩnh vực

Giáo dục trung học phổ thông / Giảng dạy Lịch sử.

## 2. Tóm tắt sản phẩm

Giúp giáo viên dựng học liệu trực quan bằng trục thời gian tương tác, sơ đồ nhân quả, gallery sự kiện. Giúp học sinh ghi nhớ sự kiện, nắm quan hệ nhân - quả và chuỗi diễn biến trực quan, sinh động. Tập trung frontend nhiều trang, nhiều vai trò và dữ liệu qua mock API.

## 3. Ngữ cảnh

Lịch sử THPT có nhiều mốc thời gian, sự kiện, nhân vật gây quá tải ghi nhớ. Học sinh thường thuộc mốc nhưng chưa hiểu quan hệ nhân quả. Giáo viên cần công cụ trình bày chuỗi thời gian, quan hệ và gallery minh họa để học sinh hình dung bối cảnh.

## 4. Phát biểu vấn đề

- **P1:** Nhiều mốc rời rạc, khó nhớ và dễ nhầm sự kiện.
- **P2:** Học thuộc mốc mà không nắm quan hệ nhân - quả.
- **P3:** Giáo viên tốn thời gian dựng slide, chấm câu hỏi; thiếu kênh tương tác để học sinh tự ôn.
- **P4:** Thiếu hình ảnh, bối cảnh minh họa gắn sự kiện để hiểu sâu.

## 5. Mục tiêu

- **O1:** Chuyển bài toán dạy - học Lịch sử thành frontend có hành trình người dùng rõ ràng.
- **O2:** Đầy đủ giao diện các vai trò: Khách 3, Học sinh 5, Giáo viên 5, Admin 3.
- **O3:** CRUD/trạng thái cho thời kỳ, sự kiện, timeline, sơ đồ nhân quả, bài tập, nộp bài.
- **O4:** JavaScript/DOM để vẽ timeline và sơ đồ tương tác, tìm kiếm, lọc, validation.
- **O5:** Dữ liệu qua mock API / LocalStorage / MockAPI.
- **O6:** Đề xuất tối thiểu 3 ý tưởng AI mô phỏng frontend, thuộc phần **tùy chọn nâng cao, không bắt buộc**.
- **O7:** Làm việc nhóm bằng Trello/Jira/Notion và Git/GitHub theo nhánh + PR.

## 6. Các vai trò

| Vai trò | Trách nhiệm chính |
| --- | --- |
| Khách | Xem giới thiệu khóa học, timeline mẫu công khai. |
| Học sinh | Khám phá timeline, học sơ đồ nhân quả, làm quiz, xem tiến độ. |
| Giáo viên | Dựng thời kỳ, sự kiện, timeline, sơ đồ nhân quả; giao bài; chấm và phản hồi. |
| Quản trị viên | Quản lý tài khoản, chủ đề/giai đoạn, cấu hình, báo cáo. |

## 7. Hành trình người dùng tổng quát

Khám phá / đăng nhập → nghiệp vụ chính theo vai trò → xem trạng thái / dữ liệu / phản hồi → (tùy chọn) AI phân tích, gợi ý hoặc tạo nội dung → người dùng Chấp nhận / Sửa / Từ chối / Lưu → vai trò vận hành duyệt / xử lý → dashboard / báo cáo / hoàn tất.

## §. Nguyên tắc phạm vi bắt buộc

**Độ đầy đủ của nghiệp vụ > số lượng giao diện.** “3 giao diện/vai trò” là ngưỡng tối thiểu chống làm ít, không phải mục tiêu. Phải có toàn bộ màn hình cần thiết để nghiệp vụ chạy từ đầu đến cuối.

### Bảng kiểm kê trước khi viết mã

Bắt buộc có các cột: **Vai trò | Mục tiêu | Nhiệm vụ | Màn hình | Tệp | CRUD/Trạng thái | Người phụ trách**. Bảng nền tảng ở mục 8 dưới đây lưu đủ các cột này.

### Trạng thái cần bao phủ

Đang tải; Rỗng; Thành công; Lỗi; Vô hiệu hóa; Đang chờ; Bị từ chối; Hoàn thành; Đã hủy/Lưu trữ khi phù hợp.

### Màn hình dùng chung cần xem xét trong bảng kiểm kê

`index.html`, `login.html`, `register.html`, `forgot-password.html`, `profile.html`, `settings.html`, `notifications.html`, `403.html`, `404.html`.

`index.html` và `register.html` đã có trong 16 màn hình nền tảng, không cộng trùng. Đề không ấn định một tổng số cuối cùng cho toàn bộ sản phẩm.

### Định nghĩa hoàn thành mỗi màn hình

- Bản mô phỏng Figma/Canva.
- HTML ngữ nghĩa.
- CSS hoàn chỉnh + responsive.
- Tương tác JavaScript.
- Kiểm tra hợp lệ biểu mẫu.
- Dữ liệu mock API / JSON.
- Trạng thái rỗng + tải/lỗi khi hợp lý.
- Khả năng tiếp cận cơ bản.
- PR đã review, merge `dev`.
- Video OBS giảng giải + chứng minh “làm lại được”.
- README / bảng kiểm kê cập nhật.

### Lát cắt dọc cho từng sinh viên

Bản mô phỏng → HTML → CSS → JavaScript → Dữ liệu → Responsive → Nhánh Git → Commit → PR → Video OBS giảng giải.

**Mỗi sinh viên tự hoàn thành ít nhất một luồng end-to-end và giảng giải được nó.**

### AI thất bại, nếu có AI

Mỗi AI feature cần trạng thái không đủ dữ liệu / không chắc chắn / lỗi, cùng các thao tác Chỉnh sửa / Thử lại / Bỏ qua / Báo cáo / Dùng thủ công.

### Bảo vệ / chỉnh sửa ngẫu nhiên

Giảng viên có thể yêu cầu thay đổi nhỏ trong **5–10 phút**: thêm filter, đổi table thành card, thêm field + validation, xử lý API rỗng, đổi responsive, thêm trạng thái. Mục đích: kiểm tra khả năng hiểu và làm lại.

## 8. Danh sách 16 giao diện nền tảng bắt buộc

Giữ nguyên tên tệp theo đề. C = tạo, R = đọc, U = sửa, D = xóa.

| Vai trò | Mục tiêu | Nhiệm vụ | Màn hình | Tệp | CRUD/Trạng thái | Người phụ trách |
| --- | --- | --- | --- | --- | --- | --- |
| Khách | Giới thiệu khóa Lịch sử | Xem tổng quan chương trình, giai đoạn nổi bật | Trang chủ Khách | `index.html` | R | SV1 |
| Khách | Xem thử nội dung học liệu | Xem timeline mẫu công khai | Preview trục thời gian | `visitor-preview.html` | R | SV1 |
| Khách | Đăng ký tài khoản | Tạo tài khoản học sinh/giáo viên | Đăng ký | `register.html` | C | SV1 |
| Học sinh | Nắm tiến độ học tập | Xem sự kiện đã học, điểm quiz | Dashboard | `student-dashboard.html` | R | SV1 |
| Học sinh | Khám phá sự kiện theo thời gian | Duyệt timeline tương tác, xem chi tiết sự kiện | Trục thời gian | `student-timeline.html` | R | SV1 |
| Học sinh | Hiểu quan hệ nhân quả | Xem sơ đồ, phóng to chi tiết, truy vết chuỗi | Sơ đồ nhân quả | `student-causality.html` | R | SV1 |
| Học sinh | Ôn tập sự kiện | Làm quiz trắc nghiệm, xem giải thích | Quiz ôn tập | `student-quiz.html` | C/R | SV1 |
| Học sinh | Nộp bài & xem phản hồi | Làm bài tự luận, nộp, xem điểm/phản hồi | Nộp bài | `student-submission.html` | C/R | SV1 |
| Giáo viên | Tổng quan lớp | Xem danh sách học sinh, điểm, hoạt động | Dashboard GV | `teacher-dashboard.html` | R | SV2 |
| Giáo viên | Dựng sự kiện & thời kỳ | Nhập thời kỳ, sự kiện, mốc thời gian | Quản lý sự kiện | `teacher-event-manage.html` | C/R/U/D | SV2 |
| Giáo viên | Dựng trục thời gian | Xây timeline gắn các sự kiện | Dựng trục thời gian | `teacher-timeline-build.html` | C/R/U/D | SV2 |
| Giáo viên | Dựng sơ đồ nhân quả | Nối sự kiện theo quan hệ nhân - quả | Dựng sơ đồ nhân quả | `teacher-causality-build.html` | C/R/U/D | SV2 |
| Giáo viên | Giao & chấm bài | Giao bài, hạn nộp, chấm, phản hồi | Giao & chấm bài | `teacher-assignment.html` | C/R/U | SV2 |
| Quản trị viên | Quản trị hệ thống | Xem người dùng, nội dung, hoạt động | Dashboard Admin | `admin-dashboard.html` | R | SV3 |
| Quản trị viên | Quản lý tài khoản | Tạo/vô hiệu hóa tài khoản, gán vai trò, lớp | Quản lý tài khoản | `admin-user-management.html` | C/R/U/D | SV3 |
| Quản trị viên | Cấu hình & giai đoạn | Quản lý giai đoạn lịch sử, chủ đề | Cấu hình | `admin-config.html` | C/R/U | SV3 |

Phân bố: **Khách 3 + Học sinh 5 + Giáo viên 5 + Admin 3**. Bổ sung màn hình theo nghiệp vụ và bảng kiểm kê đã duyệt.

## 9. Chuẩn chi tiết từng giao diện đã duyệt

Tệp HTML đúng tên; điều hướng nhất quán; nội dung chính phù hợp (card/list/table/form/dashboard/mô phỏng học liệu); trạng thái tải/rỗng/lỗi; responsive; tương tác JS có ý nghĩa; validation; mock API.

Nếu có AI: Nhập → Xử lý → Kết quả → Giải thích → Người dùng kiểm soát.

Quy tắc CRUD: với dữ liệu nghiệp vụ, thay Xóa bằng **Hủy / Lưu trữ / Vô hiệu hóa / Đóng** khi hợp lý.

## 10. Ma trận thực thể & CRUD gợi ý

| Thực thể | Tạo | Đọc | Sửa | Xóa/Lưu trữ | Nội dung |
| --- | --- | --- | --- | --- | --- |
| `users` | Có | Có | Có | Có/Archive | Tài khoản, lớp, vai trò, điểm trung bình. |
| `periods` | Có | Có | Có | Có/Archive | Thời kỳ/giai đoạn lịch sử. |
| `events` | Có | Có | Có | Có/Archive | Tên, mốc thời gian, mô tả, ảnh minh họa. |
| `timelines` | Có | Có | Có | Có/Archive | Timeline gắn nhiều sự kiện. |
| `causalityLinks` | Có | Có | Có | Có/Archive | Quan hệ nhân - quả giữa hai sự kiện. |
| `quizQuestions` | Có | Có | Có | Có/Archive | Câu hỏi trắc nghiệm sự kiện. |
| `quizResults` | Có | Có | Không | Có/Archive | Kết quả ôn tập. |
| `assignments` | Có | Có | Có | Có/Archive | Câu hỏi tự luận, hạn nộp. |
| `submissions` | Có | Có | Có | Có/Archive | Bài nộp, điểm, phản hồi giáo viên. |

## 11. Kĩ năng truyền đạt kiến thức — điểm nhấn sáng tạo

Đề xác định đây là mục quan trọng nhất: sản phẩm phải truyền đạt Lịch sử **trực quan, sinh động, dễ hiểu**, bên cạnh CRUD.

1. **Timeline tương tác** — `student-timeline.html`: dải thời gian ngang, các mốc sự kiện, kéo/phóng to, bấm xem chi tiết và hình minh họa. Giúp thấy trình tự, tính tuần tự, bước nhảy giữa thời kỳ.
2. **Sơ đồ nhân - quả** — `student-causality.html`: nút và mũi tên A dẫn đến B, truy vết chuỗi, phóng to nhánh. Giúp hiểu logic và vì sao diễn biến xảy ra.
3. **Quiz có giải thích** — `student-quiz.html`: trắc nghiệm mốc/nhân vật/điển tích; từng câu có giải thích bối cảnh và liên hệ timeline. Giúp tự kiểm tra, sửa sai ngay và nhớ lâu.
4. **Gallery sự kiện** — phần gallery của `student-timeline.html`: ảnh/tư liệu minh họa, chú thích, lọc theo giai đoạn. Giúp hình dung bối cảnh và ghi nhớ.

**MVP yêu cầu tối thiểu ba cách đầu.** Gallery là cách thứ tư được mô tả trong đề.

## 12. Ý tưởng AI tùy chọn nâng cao

AI không bắt buộc; đề gợi ý mở rộng sau phần cốt lõi:

- **AI-1:** Gợi ý đặt sự kiện vào đúng giai đoạn của timeline và tóm tắt ý nghĩa.
- **AI-2:** Gợi ý sự kiện nguyên nhân/hệ quả khi chọn một sự kiện để truy vết chuỗi.
- **AI-3:** Sinh câu hỏi trắc nghiệm từ sự kiện/giai đoạn; giáo viên duyệt trước khi đưa vào quiz.

Mỗi ý tưởng có thể mô phỏng bằng JSON / JS theo quy tắc; API LLM là tùy chọn.

Luồng trải nghiệm khi triển khai: **Input → Validation → Processing → Result → Explanation → Accept/Edit/Reject → Save**. Cần xử lý các trạng thái AI thất bại đã nêu tại nguyên tắc phạm vi.

## 13. Dữ liệu giả lập / API

JSON / LocalStorage / JSON Server / MockAPI / public API, có `db.json` gợi ý. **Mỗi entity 5–8 bản ghi mẫu**, có **id, timestamps** và trường phù hợp nghiệp vụ. Tổng danh sách gồm 9 entity ở mục 10.

Đoạn JSON dưới đây là **ví dụ nguyên bản của đề**, chỉ minh họa 5 entity và số ít bản ghi, không phải bộ dữ liệu hoàn chỉnh:

```json
{
  "users": [
    { "id": 1, "name": "Nguyen Van A", "role": "student", "class": "11B2", "avgScore": 8.0 },
    { "id": 2, "name": "Tran Thi B", "role": "teacher", "class": "11B2", "avgScore": 0 }
  ],
  "periods": [
    { "id": 1, "name": "Lịch sử Việt Nam 1858–1945", "startYear": 1858, "endYear": 1945 }
  ],
  "events": [
    { "id": 1, "periodId": 1, "name": "Pháp nổ súng xâm lược Đà Nẵng", "year": 1858, "desc": "...", "image": "danang1858.jpg" },
    { "id": 2, "periodId": 1, "name": "Cách mạng tháng Tám", "year": 1945, "desc": "...", "image": "august1945.jpg" }
  ],
  "timelines": [
    { "id": 1, "periodId": 1, "title": "Tiến trình chống Pháp", "eventIds": [1,2] }
  ],
  "causalityLinks": [
    { "id": 1, "fromEventId": 1, "toEventId": 2, "label": "tạo điều kiện cho" }
  ]
}
```

## 14. Gợi ý prompt và cách dùng AI

AI là công cụ học: nắm logic trước, kiểm chứng, tự sửa, giải thích lại được.

1. Prompt rõ ngữ cảnh, vai trò, yêu cầu, giới hạn phạm vi.
2. Hai vòng: tạo nháp → yêu cầu giải thích / gợi ý cải thiện.
3. Chạy thử, tự giảng giải bằng lời của mình.

Ba mẫu prompt được đề đưa ra:

```text
Tôi là SV môn CSE122 đang làm BTL về môn Lịch sử. Hãy giúp tôi thiết kế trục thời gian tương tác cho giai đoạn 1858–1945.
+ Giao diện: trang khám phá trục thời gian của học sinh
+ Đối tượng: [học sinh THPT xem]
+ Yêu cầu trực quan: dải thời gian ngang, mốc sự kiện click mở chi tiết, phóng to
+ Hãy giải thích logic sau khi sinh để tôi hiểu cách dữ liệu được render.
```

```text
Tạo file db.json (JSON Server) cho hệ thống TimeLine, gồm các entity users, periods, events, timelines, causalityLinks, quizQuestions, quizResults, assignments, submissions, mỗi entity 5–8 bản ghi mẫu theo môn Lịch sử THPT, có id, timestamps, và trường phù hợp nghiệp vụ. Xuất dạng JSON hợp lệ.
```

```text
Đừng viết toàn bộ. Hãy là mentor hướng dẫn tôi từng bước làm tính năng sơ đồ nhân quả: hỏi tôi cần gì, và sau mỗi đoạn code hãy giải thích vì sao làm vậy, rồi ra một bài tập nhỏ để tôi tự làm lại.
```

Không nộp kết quả AI chưa hiểu. Khai báo công cụ, prompt chính, phần AI sinh, phần tự sửa, cách kiểm chứng, điều học được trong `docs/ai-usage-report.md`.

## 15. Phân công nhóm 3 sinh viên

| Thành viên | Phụ trách | Trách nhiệm chéo |
| --- | --- | --- |
| SV1 | Khách + Học sinh: timeline, nhân quả, quiz, nộp bài | Một phần giao diện chung, responsive. |
| SV2 | Giáo viên: sự kiện, timeline, nhân quả, giao/chấm bài | JavaScript / dữ liệu / mock API, review PR. |
| SV3 | Admin + tích hợp bố cục, điều hướng, dashboard | Nhất quán toàn dự án, phát hành. |

Trách nhiệm chéo bắt buộc: hệ thống thiết kế / điều hướng / khả năng tiếp cận; JavaScript / dữ liệu / tương tác; responsive / tích hợp / phát hành / đảm bảo chất lượng.

**Mỗi sinh viên đều có HTML + CSS + JavaScript + Git + video OBS giảng giải + phần làm lại được.**

## 16. Kho mã nguồn GitHub

- Repo gợi ý: `cse122-timeline-teamXX`.
- Nhánh: `main` / `dev` / `feature/...`.
- Quy trình: **task → branch → code → commit → push → PR → review → merge dev → test → merge main**.
- Conventional Commit: `feat:`, `fix:`, `style:`, `refactor:`, `docs:`.
- Không chấp nhận commit `update` / `done` / `final` / `fix code`; không spam commit.

## 17. Bảng công việc Trello / Jira / Notion

Board: **TỒN ĐỌNG → CẦN LÀM → ĐANG LÀM → CHỜ DUYỆT → HOÀN THÀNH**.

Mỗi task có: mã, tệp/giao diện, người phụ trách, deadline, nhánh, link PR/commit, link video OBS.

Task ví dụ: TASK-01 mockup; TASK-02 HTML role 1; TASK-03 responsive CSS; TASK-04 JS timeline; TASK-05 mock API; TASK-06 AI tùy chọn; TASK-07 kiểm thử đa trình duyệt; TASK-08 OBS + README.

## 18. Video OBS giảng giải — minh chứng chính

**Mỗi trang giao diện thực tế đã duyệt = 1 video OBS giảng giải.** Video bắt buộc có:

1. Khuôn mặt và giọng sinh viên giải thích.
2. Mở mockup Figma/Canva và nêu lý do thiết kế.
3. Mở đúng tệp HTML/CSS/JS.
4. Giải thích layout, logic nghiệp vụ, ý nghĩa từng phần UI.
5. Sửa nhỏ tại chỗ (style, filter, field...) rồi chạy lại để chứng minh.
6. Commit thay đổi lên GitHub, nói rõ task/nhánh/commit.
7. Làm lại thao tác giảng viên hoặc nhóm yêu cầu, chứng minh hiểu và làm lại được.

Tên ví dụ:

```text
SV1-01-student-timeline.mp4
SV2-01-teacher-causality-build.mp4
SV3-01-admin-user-management.mp4
```

## 19. Figma / Canva

Trước khi code: sơ đồ trang, luồng người dùng, bảng kiểm kê màn hình, wireframe, mockup desktop, bản responsive, hướng dẫn thành phần tối thiểu, trạng thái tải/rỗng/lỗi.

## 20. Cấu trúc kho mã nguồn gợi ý

```text
project-root/
├── README.md
├── docs/ (project-proposal, screen-list, team-assignment, ai-usage-report)
├── design/ (figma-link.txt, mockups/)
├── pages/
├── assets/ (images, icons, data/)
├── css/ (style.css, responsive.css)
├── js/ (main.js, api.js, modules/)
└── db.json (mock API — JSON Server / MockAPI)
```

## 21. Khai báo công cụ hỗ trợ — AI Usage Disclosure

Tệp `docs/ai-usage-report.md` nêu: công cụ (ChatGPT/Claude/Gemini/Copilot...), prompt chính, phần AI sinh, phần tự chỉnh sửa, lỗi gặp phải, cách kiểm chứng, điều học được, tính năng mock so với thật.

Khai báo việc sử dụng AI hỗ trợ làm bài tách biệt với việc có xây tính năng AI trong sản phẩm hay không.

## 22. Phạm vi sản phẩm tối thiểu — MVP

### Bắt buộc

- Đủ vai trò và toàn bộ màn hình theo bảng kiểm kê.
- Navigation xuyên suốt; responsive; CRUD mô phỏng có ý nghĩa; search/filter/form validation.
- Mock API / JSON.
- Tối thiểu ba cách truyền đạt kiến thức: **timeline tương tác, sơ đồ nhân quả, quiz ôn tập**.
- Minh chứng Trello + Git (nhánh/PR) + OBS giảng giải từng màn hình.
- Làm lại được khi bị hỏi.

### Nên có

Biểu đồ/dashboard; thông báo nổi; trạng thái rỗng/tải/lỗi; component và token dùng lại; chế độ tối/sáng.

Các trạng thái rỗng/tải/lỗi dù được nhắc lại ở nhóm này vẫn đã được quy định tại chuẩn từng màn hình và định nghĩa hoàn thành khi phù hợp.

### Có thì tốt, không bắt buộc

Ý tưởng AI nâng cao; LLM API thật; hoạt ảnh vi mô; PWA; cá nhân hóa.

## 23. Tiêu chí duyệt đề

Giảng viên kiểm tra được chuỗi:

**Ngữ cảnh → Vấn đề → Mục tiêu → Vai trò → Màn hình → Bản mô phỏng → Công việc → Nhánh → Commit → PR → Video OBS giảng giải → Làm lại được → Sản phẩm.**

## 24. Đánh giá — thang điểm gợi ý

| Hạng mục | Tỉ trọng |
| --- | --- |
| Tính đầy đủ nghiệp vụ + chất lượng frontend | 30% |
| Truyền đạt kiến thức trực quan (mục 11) | 25% |
| OBS giảng giải + khả năng làm lại khi bảo vệ | 30% |
| Git/GitHub + Trello + AI usage disclosure | 15% |

## 25. Chuẩn đầu ra mong đợi

Sinh viên chứng minh được: phân tích vấn đề; chia hệ thống theo vai trò/màn hình; thiết kế UI/UX bằng Figma/Canva; HTML semantic; CSS/Bootstrap + responsive; JavaScript DOM/sự kiện/biểu mẫu; JSON/mock API; sáng tạo cách truyền đạt kiến thức; Git/GitHub; teamwork; giảng giải và làm lại được sản phẩm.

## Cách dùng bản ghi nhớ

Đối chiếu tệp này khi tiếp tục thiết kế, triển khai hoặc rà soát BTL-09 trong workspace `D:\baitaplon`. Các tên SV1/SV2/SV3 là vai trò phân công gợi ý trong đề; chưa có tên thành viên cụ thể. Tài liệu này lưu yêu cầu, không xác nhận đã thiết kế, viết mã, kiểm thử sản phẩm hay hoàn thành minh chứng.
