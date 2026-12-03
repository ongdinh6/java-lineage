# Có cần backend không?

**Chưa cần ở giai đoạn này.** Toàn bộ tính năng hiện có chạy được chỉ với frontend: bài viết nằm trong code, tiến độ và điểm phỏng vấn nằm trong `localStorage`. Nên đưa web lên dùng thử trước, rồi thêm backend khi gặp một trong các nhu cầu dưới đây.

## Giới hạn khi không có backend

| Giới hạn | Khi nào thành vấn đề |
| --- | --- |
| Tiến độ chỉ nằm trên một trình duyệt | Bạn học trên cả điện thoại và máy tính |
| Thêm hoặc sửa bài phải sửa code và deploy | Có người viết bài không phải lập trình viên, hoặc số bài tăng nhiều |
| Người học tự chấm điểm | Muốn điểm khách quan hơn |
| Không biết câu nào nhiều người trả lời sai | Muốn cải thiện nội dung dựa trên số liệu |

## Tính năng backend, theo thứ tự nên làm

### 1. Tài khoản và đồng bộ tiến độ
- Đăng nhập bằng Google hoặc GitHub (OAuth2), không cần tự lưu mật khẩu.
- Lưu bài đã thuộc và lịch sử phỏng vấn.
- Lần đăng nhập đầu: gộp dữ liệu đang có trong `localStorage` lên server.
- Web vẫn dùng được khi không đăng nhập.

### 2. Quản lý nội dung
- CRUD bài viết, câu hỏi và quan hệ họ hàng, đủ hai ngôn ngữ.
- Trạng thái nháp và xuất bản; chặn xuất bản khi thiếu một ngôn ngữ.
- Phân quyền `ADMIN` và `USER`.

### 3. Phỏng vấn thông minh hơn
- Lưu chi tiết từng câu trả lời và các ý còn thiếu.
- Ưu tiên hỏi lại câu từng trả lời kém (spaced repetition).
- AI chấm câu trả lời và hỏi xoáy. Phần này **bắt buộc** có backend để giữ kín API key, cần giới hạn số lượt mỗi người vì tốn chi phí theo lượt dùng.

### 4. Cộng đồng (chỉ khi đã có người dùng)
- Bình luận, đóng góp câu hỏi đã gặp, kiểm duyệt.

## Đề xuất kỹ thuật

Spring Boot, Spring Security, Spring Data JPA, PostgreSQL, Flyway. Ngoài việc phù hợp, tự làm backend này cũng cho bạn một dự án thật để kể khi phỏng vấn.

### Bảng dữ liệu

```
users            id, email, name, role, created_at
branches         id, parent_id, name, position
articles         id, branch_id, slug, weight, code, status
article_texts    article_id, lang, title, summary, body, trap     PK (article_id, lang)
kinships         article_a, article_b, why_vi, why_en
questions        id, article_id (null = câu tình huống), text_vi, text_en
question_points  id, question_id, text_vi, text_en, position
learned          user_id, article_id, learned_at                  PK (user_id, article_id)
interviews       id, user_id, lang, score, finished_at
interview_answers  id, interview_id, question_id, notes, seconds
answer_points    answer_id, point_id                              PK (answer_id, point_id)
```

### API của bước 1

| Method | Đường dẫn | Việc |
| --- | --- | --- |
| GET | `/api/me` | Người dùng hiện tại |
| GET | `/api/me/learned` | Danh sách bài đã thuộc |
| PUT, DELETE | `/api/me/learned/{articleId}` | Đánh dấu, bỏ đánh dấu (idempotent) |
| GET, POST | `/api/me/interviews` | Lịch sử, lưu một buổi |
| POST | `/api/me/import` | Gộp dữ liệu từ `localStorage` |

## Frontend đã chuẩn bị gì

- Tiến độ và lịch sử đi qua [`src/store.ts`](../src/store.ts). Ở bước 1 chủ yếu sửa file này, cộng thêm giao diện đăng nhập và trạng thái lỗi mạng.
- Nội dung đi qua [`src/content/index.ts`](../src/content/index.ts) với kiểu dữ liệu gần với các bảng ở trên. Ở bước 2, các trang cần thêm trạng thái đang tải vì hiện nay nội dung có sẵn ngay.

## Cần bạn quyết định trước khi làm

1. Web cho riêng bạn hay mở cho nhiều người? Nếu chỉ mình bạn, có thể dừng ở việc xuất và nhập file tiến độ, không cần backend.
2. Có muốn AI chấm điểm không? Nếu có, nên làm sớm ngay sau bước 1 và bỏ qua bước 2.
