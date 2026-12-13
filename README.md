# IT4409 — Bài tập Fullstack: Quản lý Người dùng & Phân quyền RBAC

## 1. Cấu trúc dự án

```text
rbac-app/
├── .gitignore
├── README.md
├── backend/
│   ├── .env.example
│   ├── package.json
│   ├── server.js
│   ├── seed.js
│   ├── models/
│   │   ├── Permission.js
│   │   ├── Role.js
│   │   └── User.js
│   ├── middleware/
│   │   └── auth.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── users.js
│   │   ├── roles.js
│   │   └── permissions.js
│   └── utils/
│       ├── http.js
│       └── rbac.js
├── frontend/
│   └── index.html
└── postman/
    └── IT4409_RBAC_Tests_T01_T24.postman_collection.json
```

## 2. Chạy ứng dụng ở máy local

### Bước 1: Cài đặt và cấu hình Backend
```bash
cd backend
npm install
cp .env.example .env
```
Mở `backend/.env` và điền:
- `MONGODB_URI`: chuỗi kết nối MongoDB Atlas tới database `it4409_rbac`
- `JWT_SECRET`: chuỗi bí mật ngẫu nhiên dài (tự đặt)

Mở `backend/seed.js` và cập nhật lại tên, email thật của thành viên nhóm BTL và các bạn ngồi xung quanh, sau đó chạy seed:
```bash
npm run seed
npm start
```
Backend mặc định chạy tại `http://localhost:3001/api/v1`.

### Bước 2: Chạy Frontend
Mở `frontend/index.html` bằng **VS Code Live Server** (`http://127.0.0.1:5500` — không mở trực tiếp bằng `file://`).

### Bước 3: Chạy kiểm thử Postman (T01–T24)
1. Import file `postman/IT4409_RBAC_Tests_T01_T24.postman_collection.json` vào Postman.
2. Kiểm tra biến `baseUrl` (`http://localhost:3001/api/v1` cho local hoặc `https://<backend>.onrender.com/api/v1` cho bản online).
3. Chạy **Collection Runner** để thực thi tuần tự toàn bộ `00 - Setup` và `T01–T24`.

## 3. Tài khoản chấm bài mặc định trong `seed.js`

| Vai trò | Email | Mật khẩu |
| :--- | :--- | :--- |
| `super-admin` (bản thân) | `20235367@sis.hust.edu.vn` | `Admin@2026` |
| `super-admin` (giảng viên) | `gv.admin@sis.hust.edu.vn` | `GvAdmin@2026` |
| `user-manager` (giảng viên) | `gv.manager@sis.hust.edu.vn` | `GvManager@2026` |
| `auditor` (giảng viên) | `gv.auditor@sis.hust.edu.vn` | `GvAuditor@2026` |
| `member` (giảng viên) | `gv.member@sis.hust.edu.vn` | `GvMember@2026` |

## 4. Triển khai online (Render + Netlify + MongoDB Atlas)

1. **MongoDB Atlas:** Vào *Network Access* thêm `0.0.0.0/0`, đảm bảo database là `it4409_rbac` và chạy `node seed.js`.
2. **Backend (Render Web Service):**
   - Root Directory: `backend`
   - Build Command: `npm install`
   - Start Command: `node server.js`
   - Environment Variables: `MONGODB_URI`, `JWT_SECRET`, `ACCESS_TOKEN_TTL=3600`, `CORS_ORIGINS=https://<ten-app-frontend>.netlify.app` (không có dấu `/` ở cuối).
3. **Frontend (Netlify / GitHub Pages):**
   - Đổi `API_BASE` trong `frontend/index.html` sang `https://<ten-app-backend>.onrender.com/api/v1`.
   - Deploy thư mục `frontend/`.
