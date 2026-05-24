# User Service

Service quản lý thông tin người dùng trong hệ thống.

## Mô tả

User Service chịu trách nhiệm:
- Quản lý thông tin user (profile, settings)
- Quản lý danh sách users (Admin)
- Quản lý instructors và students
- Cập nhật profile của user

## Workflow hoạt động

### 1. Lấy thông tin user hiện tại (Get Me)

```
Request với JWT token → Extract userId → Tìm user → Loại bỏ password → Trả về user info
```

**Chi tiết:**
1. Lấy `userId` từ JWT token (middleware)
2. Tìm user trong database
3. Nếu không tìm thấy hoặc không có token → trả về `user: null`
4. Loại bỏ password khỏi response
5. Trả về thông tin user

### 2. Cập nhật profile của chính mình (Update Me)

```
Request với JWT token → Extract userId → Tìm user → Cập nhật fields → Lưu → Trả về user đã cập nhật
```

**Chi tiết:**
1. User (đã đăng nhập) cung cấp data:
   - `name`: Tên
   - `major`: Chuyên ngành
   - `skills`: Array các kỹ năng
   - `careerGoal`: Mục tiêu nghề nghiệp
2. Tìm user theo `userId` từ JWT token
3. Cập nhật các fields được cung cấp
4. Lưu user
5. Trả về user đã cập nhật

### 3. Lấy tất cả users (Get All Users) - Admin Only

```
Request từ Admin → Validate quyền → Paginate → Query users → Loại bỏ password → Trả về danh sách với pagination
```

**Chi tiết:**
1. Chỉ Admin mới có quyền
2. Nhận query parameters:
   - `page`: Trang hiện tại (mặc định: 1)
   - `limit`: Số lượng mỗi trang (mặc định: 9)
3. Tính `skip = (page - 1) * limit`
4. Đếm tổng số users
5. Query users với pagination:
   - Sort theo `createdAt` (mới nhất trước)
   - Skip và limit
6. Loại bỏ password khỏi response
7. Trả về:
   - `users`: Danh sách users
   - `pagination`: Thông tin phân trang

### 4. Cập nhật user (Update User) - Admin Only

```
Request từ Admin với userId → Validate quyền → Tìm user → Validate role → Cập nhật fields → Lưu → Trả về user đã cập nhật
```

**Chi tiết:**
1. Chỉ Admin mới có quyền
2. Nhận `id` (userId) từ params và data từ body
3. Tìm user trong database
4. Có thể cập nhật:
   - `name`: Tên
   - `email`: Email (phải unique)
   - `role`: student, instructor, admin
   - `major`: Chuyên ngành
   - `careerGoal`: Mục tiêu nghề nghiệp
   - `skills`: Array các kỹ năng
   - `bio`: Tiểu sử
5. Validate `role` phải là một trong: student, instructor, admin
6. Lưu user
7. Trả về user đã cập nhật (không có password)

### 5. Xóa user (Delete User) - Admin Only

```
Request từ Admin với userId → Validate quyền → Kiểm tra không xóa chính mình → Xóa user → Trả về thành công
```

**Chi tiết:**
1. Chỉ Admin mới có quyền
2. Nhận `id` (userId) từ params
3. Kiểm tra Admin không xóa chính mình
4. Tìm và xóa user
5. Nếu không tìm thấy → 404
6. Trả về thông báo thành công

### 6. Lấy danh sách học viên của khóa học (Get Course Students) - Admin Only

```
Request từ Admin với courseId → Validate quyền → Tìm course → Query enrollments → Filter students → Populate user info → Trả về danh sách
```

**Chi tiết:**
1. Chỉ Admin mới có quyền
2. Nhận `courseId` từ params
3. Tìm course trong database
4. Query enrollments với:
   - `courseId`
   - `status !== "dropped"`
5. Populate user info với filter `role = "student"`
6. Sort theo `enrolledAt` (mới nhất trước)
7. Format data:
   - `user`: Thông tin user
   - `enrollment`: Thông tin enrollment (enrolledAt, progressPercent, status, paymentStatus)
8. Trả về:
   - `course`: Thông tin course
   - `students`: Danh sách students
   - `total`: Tổng số students

### 7. Lấy danh sách instructors kèm courses (Get Instructors with Courses) - Admin Only

```
Request từ Admin → Validate quyền → Query instructors → Với mỗi instructor, query courses → Tính stats → Trả về danh sách
```

**Chi tiết:**
1. Chỉ Admin mới có quyền
2. Query tất cả users với `role = "instructor"`
3. Sort theo `createdAt` (mới nhất trước)
4. Với mỗi instructor:
   - Query tất cả courses được gán cho instructor
   - Tính:
     - `totalCourses`: Số lượng courses
     - `totalEnrollments`: Tổng số enrollments của tất cả courses
5. Format data:
   - `instructor`: Thông tin instructor
   - `courses`: Danh sách courses
   - `totalCourses`: Số lượng courses
   - `totalEnrollments`: Tổng enrollments
6. Trả về danh sách instructors với courses và stats

### 8. Lấy danh sách instructors (Get Instructors) - Admin Only

```
Request từ Admin → Validate quyền → Query instructors → Select fields → Sort → Trả về danh sách
```

**Chi tiết:**
1. Chỉ Admin mới có quyền
2. Query tất cả users với `role = "instructor"`
3. Select chỉ các fields: name, email, major, avatarUrl
4. Sort theo `name` (A-Z)
5. Trả về danh sách instructors

## Cài đặt

```bash
npm install
```

## Cấu hình

Tạo file `.env`:

```env
USER_SERVICE_PORT=5002
MONGO_URI=mongodb+srv://<username>:<pw>@cluster0.mru7bvx.mongodb.net/E-Learning?retryWrites=true&w=majority&appName=Cluster0
```

## Chạy service

```bash
npm run dev
```

Service sẽ chạy trên port 5002.

## API Endpoints

### GET /api/users/me
Lấy thông tin user hiện tại (yêu cầu authentication)

### PUT /api/users/me
Cập nhật profile của chính mình (yêu cầu authentication)

Body:
```json
{
  "name": "John Doe",
  "major": "Computer Science",
  "skills": ["JavaScript", "React"],
  "careerGoal": "Full-stack Developer"
}
```

### GET /api/users
Lấy tất cả users (Admin only)

Query Parameters:
- `page`: Trang (mặc định: 1)
- `limit`: Số lượng mỗi trang (mặc định: 9)

### PUT /api/users/:id
Cập nhật user (Admin only)

Body:
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "role": "instructor",
  "major": "Computer Science",
  "careerGoal": "Full-stack Developer",
  "skills": ["JavaScript", "React"],
  "bio": "Experienced developer"
}
```

### DELETE /api/users/:id
Xóa user (Admin only)

### GET /api/users/course/:courseId/students
Lấy danh sách học viên của khóa học (Admin only)

### GET /api/users/instructors/with-courses
Lấy danh sách instructors kèm courses và stats (Admin only)

### GET /api/users/instructors
Lấy danh sách instructors (Admin only)

## Lưu ý

- Tất cả passwords được loại bỏ khỏi response
- Chỉ Admin mới có quyền quản lý users
- Admin không thể xóa chính mình
- Email phải unique khi cập nhật
- Role phải là một trong: student, instructor, admin
- Service tích hợp với Enrollment Service để lấy thông tin students của course

