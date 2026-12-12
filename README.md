# Học Tiếng Anh Cùng Q — Web Thi Trắc Nghiệm + Cloned Browser Gemini + n8n

Dự án luyện từ vựng & làm bài kiểm tra tiếng Anh chuyên ngành (đã import sẵn toàn bộ **Unit 1 – Unit 6** từ file Excel của bạn).

## Tính năng chính
- **Bài kiểm tra đa dạng (4 chế độ + Tổng hợp):**
  - Trắc nghiệm Anh → Việt kèm hình ảnh minh họa, câu ví dụ & phát âm.
  - Trắc nghiệm Việt → Anh theo ngữ cảnh câu ví dụ.
  - Nghe phát âm + Hình ảnh minh họa.
  - Điền từ tiếng Anh vào câu ví dụ.
- **Câu ví dụ có từ khóa (Keyword Highlight):** Tự động tô vàng các từ khóa liên quan; bấm trực tiếp vào từ khóa hoặc nút **Đọc câu / Phát âm** để nghe (hỗ trợ giọng US/UK và tốc độ 0.7x / 1.0x / 1.15x).
- **Import file Excel (`.xlsx`, `.xls`, `.csv`):** Upload bảng tính mới trực tiếp trong tab **Excel & n8n**.
- **Cloned Chrome Browser Gemini:** Mở một profile Chrome riêng biệt (`.chrome-gemini-profile`) để bạn đăng nhập tài khoản Google vào `gemini.google.com`, sau đó tự động sinh hình ảnh minh họa lưu vào `public/images/`.
- **Tích hợp n8n:** File workflow sẵn sàng import tại `n8n/hoctienganhcungq-workflow.json`.

## Hướng dẫn chạy

```powershell
# 1. Chạy ứng dụng web bài thi (http://localhost:5173)
npm run dev

# 2. Mở Cloned Chrome Browser để bạn đăng nhập tài khoản Google vào Gemini (1 lần duy nhất)
npm run gemini:login

# 3a. Tạo hình ảnh minh họa hàng loạt bằng Gemini Browser (ví dụ: 5 từ đầu của Unit 1)
npm run gemini:generate -- --unit "UNIT 1" --limit 5

# 3b. Hoặc mở Gemini Browser Bridge (cổng 3456) để bấm "Tạo ảnh Gemini" trực tiếp từ Web App / n8n
npm run gemini:server
```

## Import vào n8n
1. Mở n8n → **Workflows** → **Import from File** → chọn `n8n/hoctienganhcungq-workflow.json`.
2. Bật **Active** và copy Webhook URL dán vào tab **Excel & n8n** trên web app.
