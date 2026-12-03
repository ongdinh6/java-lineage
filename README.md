# Gia phả Java

Web ôn phỏng vấn Middle Java Developer, song ngữ Việt và Anh. React, Vite, Tailwind CSS, TypeScript.

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # kiểm tra kiểu và build ra dist/
```

## Thêm một bài viết

1. Thêm một mục vào file của nhánh trong `src/content/` (ví dụ `core.ts`). TypeScript báo lỗi nếu thiếu một ngôn ngữ.
2. Thêm `id` của bài vào `roadmap` trong `src/content/index.ts`.
3. Nếu bài liên quan tới nhánh khác, thêm một dòng vào `kinships`. Nếu tên quá dài cho ô trên gia phả, thêm vào `shortTitles`.

Bài tự xuất hiện ở gia phả, trang tìm kiếm và phỏng vấn thử.

## Deploy

Web dùng đường dẫn thật (`/articles/hashmap`), nên host tĩnh cần trả `index.html` cho mọi đường dẫn không phải file.

Phân tích backend: [docs/BACKEND.md](docs/BACKEND.md)
