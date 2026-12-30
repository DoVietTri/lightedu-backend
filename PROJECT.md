# Hệ thống quản lý trung tâm dạy thêm, học thêm

## 1. Mục tiêu

Quản lý học viên, lớp học, điểm danh, học phí, doanh thu, tài liệu và bài giảng cho một trung tâm có **nhiều cơ sở**.

## 2. Công nghệ

| Thành phần | Công nghệ                               |
| ---------- | --------------------------------------- |
| Frontend   | React, TypeScript, Vite, Ant Design     |
| Backend    | NestJS, TypeScript                      |
| Database   | PostgreSQL, TypeORM                     |
| Lưu file   | AWS S3 (bucket riêng tư, presigned URL) |
| Xác thực   | JWT                                     |

## 3. Vai trò

| Vai trò    | Đối tượng         | Phạm vi dữ liệu      |
| ---------- | ----------------- | -------------------- |
| `admin`    | Chủ trung tâm     | Tất cả cơ sở         |
| `staff`    | Giáo vụ, thu ngân | Cơ sở được gán       |
| `teacher`  | Giáo viên         | Lớp và buổi mình dạy |
| `guardian` | Phụ huynh         | Con của mình         |
| `student`  | Học sinh          | Bản thân             |
