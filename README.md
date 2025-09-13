
# Algorithm Visualizer (Vite + React + Tailwind + Babel/Legacy)

Dự án đã được đóng gói để bạn chạy ngay với Vite, hỗ trợ Tailwind và Framer Motion.
Có cấu hình Babel (.babelrc) và plugin-legacy để tạo bundle tương thích trình duyệt cũ hơn khi cần.

## Cách chạy (Windows/Mac/Linux)

1) Cài Node.js (khuyến nghị bản LTS). Kiểm tra:
   ```bash
   node -v
   npm -v
   ```

2) Cài phụ thuộc và chạy dev:
   ```bash
   npm install
   npm run dev
   ```
   → Mở địa chỉ hiển thị (thường http://localhost:5173).

3) Build production:
   ```bash
   npm run build
   npm run preview
   ```

### Lưu ý cho Windows PowerShell
Nếu gặp lỗi `running scripts is disabled on this system` khi dùng npm:
Mở PowerShell bình thường (không cần Administrator) và chạy:
```powershell
Set-ExecutionPolicy -Scope CurrentUser RemoteSigned
```
Sau đó đóng/mở lại PowerShell.

## Nơi đặt mã của bạn
Thành phần gốc lấy từ file **algorithm-visualizer.jsx** (bản bạn đã cung cấp) nằm trong `src/`.
Bạn có thể sửa trực tiếp file đó để phát triển tiếp.
