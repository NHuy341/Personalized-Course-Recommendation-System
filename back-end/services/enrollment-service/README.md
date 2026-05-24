# Enrollment Service

Service quản lý việc đăng ký khóa học của học viên.

## Mô tả

Enrollment Service chịu trách nhiệm:
- Đăng ký khóa học (enroll)
- Quản lý tiến độ học tập (progress)
- Theo dõi các bài học đã hoàn thành
- Quản lý trạng thái enrollment (active, completed, dropped)
- Tích hợp với Payment Service để xử lý thanh toán

## Workflow hoạt động

### 1. Đăng ký khóa học (Enroll Course)

```
User enroll course → Kiểm tra đã enroll chưa → Tạo enrollment → Update course stats → Update user enrolledCourses → Trả về enrollment
```

**Chi tiết:**
1. User (đã đăng nhập) chọn khóa học để đăng ký
2. Kiểm tra user đã enroll khóa học này chưa
3. Kiểm tra course tồn tại
4. Tạo enrollment record với:
   - `userId`: ID của user
   - `courseId`: ID của khóa học
   - `enrolledAt`: Thời gian đăng ký
   - `paymentStatus`: 
     - "paid" nếu course.price === 0 (khóa học miễn phí)
     - "pending" nếu course có giá (cần thanh toán)
   - `progressPercent`: 0
   - `status`: "active"
5. Tăng `totalEnrollments` của course lên 1
6. Thêm `courseId` vào `enrolledCourses` của user
7. Trả về enrollment với thông tin user và course đã populate

### 2. Lấy danh sách enrollments của user (Get My Enrollments)

```
Request từ user đã đăng nhập → Filter theo status (optional) → Query enrollments → Populate course info → Trả về danh sách
```

**Chi tiết:**
1. Lấy `userId` từ JWT token
2. Query enrollments với `userId`
3. Có thể filter theo `status` (active, completed, dropped)
4. Populate thông tin course và instructor
5. Sort theo `enrolledAt` (mới nhất trước)
6. Trả về danh sách enrollments

### 3. Kiểm tra enrollment (Check Enrollment)

```
Request với courseId → Kiểm tra user đã enroll chưa → Trả về isEnrolled và enrollment info
```

**Chi tiết:**
1. Lấy `userId` từ JWT token (nếu có)
2. Tìm enrollment với `userId`, `courseId`, và `status !== "dropped"`
3. Trả về:
   - `isEnrolled`: true/false
   - `enrollment`: enrollment object hoặc null

### 4. Lấy tất cả enrollments (Get All Enrollments)

```
Request (Admin only) → Filter theo userId/courseId/status/paymentStatus → Query → Populate user và course → Trả về danh sách
```

**Chi tiết:**
1. Chỉ Admin mới có quyền
2. Có thể filter theo:
   - `userId`: Lọc theo user
   - `courseId`: Lọc theo course
   - `status`: Lọc theo trạng thái
   - `paymentStatus`: Lọc theo trạng thái thanh toán
3. Populate thông tin user và course
4. Sort theo `enrolledAt` (mới nhất trước)
5. Trả về danh sách

### 5. Lấy chi tiết enrollment (Get Enrollment by ID)

```
Request với enrollmentId → Tìm enrollment → Kiểm tra quyền → Populate user và course → Trả về chi tiết
```

**Chi tiết:**
1. Tìm enrollment theo ID
2. Kiểm tra quyền truy cập:
   - Admin: có quyền xem tất cả
   - Instructor: có quyền xem enrollments của courses họ dạy
   - User: chỉ xem được enrollment của chính mình
3. Populate thông tin user và course
4. Trả về enrollment details

### 6. Cập nhật enrollment (Update Enrollment)

```
Request với enrollmentId và data → Kiểm tra quyền (Admin/Instructor) → Cập nhật fields → Trả về enrollment đã cập nhật
```

**Chi tiết:**
1. Chỉ Admin và Instructor (của course đó) có quyền
2. Có thể cập nhật:
   - `progressPercent`: Tiến độ học tập (0-100)
   - `status`: active, completed, dropped
   - `score`: Điểm số (0-100)
   - `certificateUrl`: Link chứng chỉ
   - `paymentStatus`: pending, paid, refunded
3. Nếu `status = "completed"` và chưa có `completedAt`, tự động set `completedAt`
4. Trả về enrollment đã cập nhật

### 7. Cập nhật tiến độ bài học (Update Lesson Progress)

```
User hoàn thành lesson → Kiểm tra enrollment → Cập nhật completedLessons → Tính lại progressPercent → Trả về progress
```

**Chi tiết:**
1. User đánh dấu lesson là completed hoặc uncompleted
2. Tìm enrollment của user cho course đó
3. Kiểm tra user đã enroll
4. Cập nhật `completedLessons`:
   - Nếu `completed = true`: Thêm lessonId vào array (nếu chưa có)
   - Nếu `completed = false`: Xóa lessonId khỏi array
5. Tính lại `progressPercent`:
   - `progressPercent = (completedLessons.length / totalLessons) * 100`
6. Lưu enrollment
7. Trả về `completedLessons` và `progressPercent`

### 8. Lấy tiến độ khóa học (Get User Course Progress)

```
Request với courseId → Tìm enrollment → Trả về completedLessons và progressPercent
```

**Chi tiết:**
1. Lấy `userId` từ JWT token
2. Tìm enrollment với `userId` và `courseId`
3. Trả về:
   - `completedLessons`: Array các lessonId đã hoàn thành
   - `progressPercent`: Phần trăm hoàn thành (0-100)

## Tích hợp với Payment Service

- Khi enroll khóa học có giá, `paymentStatus = "pending"`
- User cần thanh toán qua Payment Service
- Sau khi thanh toán thành công, Payment Service sẽ cập nhật `paymentStatus = "paid"`
- User chỉ có thể truy cập lessons khi `paymentStatus = "paid"` hoặc course miễn phí

## Cài đặt

```bash
npm install
```

## Cấu hình

Tạo file `.env`:

```env
ENROLLMENT_SERVICE_PORT=5005
MONGO_URI=mongodb+srv://<username>:<pw>@cluster0.mru7bvx.mongodb.net/E-Learning?retryWrites=true&w=majority&appName=Cluster0
```

## Chạy service

```bash
npm run dev
```

Service sẽ chạy trên port 5005.

## API Endpoints

### POST /api/enrollments
Đăng ký khóa học (yêu cầu authentication)

Body:
```json
{
  "courseId": "course_id"
}
```

### GET /api/enrollments/my
Lấy danh sách enrollments của user hiện tại (yêu cầu authentication)

Query Parameters:
- `status`: Lọc theo trạng thái (active, completed, dropped)

### GET /api/enrollments/check/:courseId
Kiểm tra user đã enroll khóa học chưa (yêu cầu authentication)

### DELETE /api/enrollments/:enrollmentId
Hủy đăng ký (yêu cầu authentication, chỉ có thể hủy của chính mình)

### GET /api/enrollments
Lấy tất cả enrollments (Admin only)

Query Parameters:
- `userId`: Lọc theo user
- `courseId`: Lọc theo course
- `status`: Lọc theo trạng thái
- `paymentStatus`: Lọc theo trạng thái thanh toán

### GET /api/enrollments/:id
Lấy chi tiết enrollment (Admin/Instructor/Owner)

### PUT /api/enrollments/:id
Cập nhật enrollment (Admin/Instructor)

Body:
```json
{
  "progressPercent": 50,
  "status": "active",
  "score": 85,
  "certificateUrl": "https://...",
  "paymentStatus": "paid"
}
```

### PUT /api/enrollments/lesson/:lessonId/progress
Cập nhật tiến độ bài học (yêu cầu authentication)

Body:
```json
{
  "completed": true
}
```

### GET /api/enrollments/progress/:courseId
Lấy tiến độ khóa học của user (yêu cầu authentication)

## Lưu ý

- User phải đăng nhập để enroll khóa học
- Khóa học miễn phí tự động có `paymentStatus = "paid"`
- Khóa học có giá cần thanh toán trước khi truy cập lessons
- Progress được tính tự động dựa trên số lesson đã hoàn thành
- Khi hủy enrollment, course stats và user enrolledCourses được cập nhật

