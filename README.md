# My Simple Blog

Dự án này bao gồm hai phần: **Backend** (Node.js/Express) và **Frontend** (React.js).

## 🚀 Hướng dẫn cài đặt và chạy dự án

Bạn cần mở 2 cửa sổ/tab Terminal (Command Line) để chạy song song cả backend và frontend.

### 1️⃣ Khởi động Backend
Backend cung cấp các API dữ liệu cho blog (chạy ở cổng `8080`).

Mở Terminal thứ nhất và chạy các lệnh sau:
```bash
# Di chuyển vào thư mục backend
cd backend

# Cài đặt các thư viện cần thiết
npm install

# Khởi động server
npm start
```
Thấy thông báo `Server đang chạy tại http://localhost:8080` tức là backend đã thành công!

### 2️⃣ Khởi động Frontend
Frontend là giao diện người dùng hiển thị bài viết (chạy ở cổng thường là `3000`).

Mở Terminal thứ hai và chạy các lệnh sau:
```bash
# Di chuyển vào thư mục frontend
cd frontend

# Cài đặt các thư viện cần thiết
npm install

# Khởi động ứng dụng React
npm start
```
Trình duyệt sẽ tự động mở trang web ở địa chỉ `http://localhost:3000`.

---

## 📝 Thông tin thông số cấu hình bổ sung
- **Môi trường kết nối**: Hệ thống frontend sẽ tự động nhận diện API của backend tại địa chỉ `http://localhost:8080`. Bạn có thể thay đổi đường dẫn của file cấu hình nếu host máy chủ lên hosting thực tế bằng cách khai báo `.env` thay vì dùng mặc định (tham khảo `frontend/src/config.js`).
- **Tài khoản mặc định (Test)**: 
  - Username: `admin`
  - Password: `123`
