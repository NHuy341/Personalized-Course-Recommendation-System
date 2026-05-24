# Course Service

Service quản lý các khóa học trong hệ thống.

## Mô tả

Course Service chịu trách nhiệm:
- Tạo, đọc, cập nhật, xóa khóa học
- Tìm kiếm và lọc khóa học
- Gán instructor cho khóa học
- Quản lý thông tin khóa học (title, description, price, level, category, etc.)

## Workflow hoạt động

### 1. Tạo khóa học (Create Course)

```
Admin/Instructor tạo course → Validate data → Lưu vào database → Trả về course mới
```

**Chi tiết:**
1. Admin hoặc Instructor cung cấp thông tin khóa học
2. Có thể gán `instructorId` ngay khi tạo hoặc để null
3. Lưu course vào database với các thông tin:
   - title, description, thumbnailUrl
   - price, level, category
   - durationHours, instructorId
   - ratingAvg (mặc định 0)
   - totalEnrollments (mặc định 0)
4. Trả về course đã tạo

### 2. Lấy danh sách khóa học (Get Courses)

```
Request → Áp dụng filters → Query database → Sort → Trả về danh sách
```

**Chi tiết:**
1. Nhận các query parameters để filter:
   - `category`: Lọc theo danh mục
   - `level`: Lọc theo cấp độ (beginner, intermediate, advanced)
   - `minDuration`, `maxDuration`: Lọc theo thời lượng
   - `minPrice`, `maxPrice`: Lọc theo giá
   - `minRating`: Lọc theo rating tối thiểu
2. Xây dựng filter object từ query params
3. Query database với filter
4. Sort theo `createdAt` (mới nhất trước)
5. Trả về danh sách courses

### 3. Lấy chi tiết khóa học (Get Course by ID)

```
Request với courseId → Tìm course → Trả về chi tiết
```

**Chi tiết:**
1. Nhận `id` từ params
2. Tìm course trong database
3. Nếu không tìm thấy → 404
4. Trả về course details

### 4. Cập nhật khóa học (Update Course)

```
Request với courseId và data → Tìm course → Validate → Cập nhật → Trả về course đã cập nhật
```

**Chi tiết:**
1. Nhận `id` từ params và data từ body
2. Tìm course trong database
3. Nếu không tìm thấy → 404
4. Cập nhật tất cả fields được cung cấp
5. Trả về course đã cập nhật

### 5. Xóa khóa học (Delete Course)

```
Request với courseId → Tìm course → Xóa → Trả về thành công
```

**Chi tiết:**
1. Nhận `id` từ params
2. Tìm course trong database
3. Nếu không tìm thấy → 404
4. Xóa course
5. Trả về thông báo thành công

### 6. Gán instructor cho khóa học (Assign Course)

```
Request với courseId và instructorId → Validate instructor → Gán → Trả về course
```

**Chi tiết:**
1. Nhận `id` (courseId) từ params và `instructorId` từ body
2. Tìm course trong database
3. Tìm user với instructorId
4. Kiểm tra user có role là "instructor"
5. Gán `instructorId` cho course
6. Lưu và trả về course đã cập nhật

### 7. Lấy danh sách khóa học để gán (Get Courses for Assignment)

```
Request → Lấy tất cả courses → Populate instructor info → Sort → Trả về danh sách
```

**Chi tiết:**
1. Lấy tất cả courses từ database
2. Populate thông tin instructor (name, email)
3. Sort theo `createdAt` (mới nhất trước)
4. Trả về danh sách với thông tin instructor

## Cài đặt

```bash
npm install
```

## Cấu hình

Tạo file `.env`:

```env
COURSE_SERVICE_PORT=5003
MONGO_URI=mongodb+srv://<username>:<pw>@cluster0.mru7bvx.mongodb.net/E-Learning?retryWrites=true&w=majority&appName=Cluster0
```

## Chạy service

```bash
npm run dev
```

Service sẽ chạy trên port 5003.

## API Endpoints

### GET /api/courses
Lấy danh sách khóa học (có thể filter)

Query Parameters:
- `category`: Lọc theo danh mục
- `level`: Lọc theo cấp độ
- `minDuration`, `maxDuration`: Lọc theo thời lượng (giờ)
- `minPrice`, `maxPrice`: Lọc theo giá
- `minRating`: Lọc theo rating tối thiểu (1-5)

### GET /api/courses/:id
Lấy chi tiết khóa học theo ID

### POST /api/courses
Tạo khóa học mới (Admin/Instructor)

Body:
```json
{
  "title": "Course Title",
  "description": "Course Description",
  "thumbnailUrl": "https://...",
  "price": 100000,
  "level": "beginner",
  "category": "programming",
  "durationHours": 10,
  "instructorId": "instructor_id_optional"
}
```

### PUT /api/courses/:id
Cập nhật khóa học (Admin/Instructor)

### DELETE /api/courses/:id
Xóa khóa học (Admin)

### POST /api/courses/:id/assign
Gán instructor cho khóa học (Admin)

Body:
```json
{
  "instructorId": "instructor_id"
}
```

### GET /api/courses/for-assignment
Lấy danh sách khóa học kèm thông tin instructor (Admin)

## Lưu ý

- Chỉ Admin và Instructor có quyền tạo/sửa/xóa courses
- Instructor chỉ có thể sửa courses mà họ được gán
- Khi xóa course, cần xem xét các enrollments và lessons liên quan
- Rating được tính tự động từ Review Service
- totalEnrollments được cập nhật bởi Enrollment Service

