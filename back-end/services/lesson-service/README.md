# Lesson Service

Service quản lý các bài học (lessons) trong khóa học.

## Mô tả

Lesson Service chịu trách nhiệm:
- Tạo, đọc, cập nhật, xóa bài học
- Quản lý thứ tự bài học (orderIndex)
- Quản lý nội dung bài học (video, resources)
- Kiểm tra quyền truy cập (instructor chỉ quản lý lessons của courses họ dạy)

## Workflow hoạt động

### 1. Tạo bài học (Create Lesson)

```
Instructor/Admin tạo lesson → Validate course → Kiểm tra quyền → Tạo lesson → Trả về lesson mới
```

**Chi tiết:**
1. Instructor hoặc Admin cung cấp thông tin lesson:
   - `courseId`: ID của khóa học
   - `title`: Tiêu đề bài học
   - `description`: Mô tả (optional)
   - `contentUrl`: URL video/nội dung
   - `videoName`: Tên video (optional)
   - `orderIndex`: Thứ tự trong khóa học
   - `durationMinutes`: Thời lượng (phút)
   - `resources`: Array các tài liệu đính kèm
2. Kiểm tra course tồn tại
3. Kiểm tra quyền:
   - Admin: có quyền tạo lesson cho mọi course
   - Instructor: chỉ tạo được lesson cho courses họ được gán
4. Validate và format resources array
5. Tạo lesson trong database
6. Trả về lesson đã tạo

### 2. Lấy danh sách bài học theo khóa học (Get Lessons by Course)

```
Request với courseId → Validate courseId → Query lessons → Sort theo orderIndex → Trả về danh sách
```

**Chi tiết:**
1. Nhận `courseId` từ params
2. Validate ObjectId
3. Query tất cả lessons với `courseId`
4. Sort theo:
   - `orderIndex` (tăng dần)
   - `createdAt` (nếu orderIndex giống nhau)
5. Trả về danh sách lessons

### 3. Lấy chi tiết bài học (Get Lesson by ID)

```
Request với lessonId → Validate lessonId → Tìm lesson → Trả về chi tiết
```

**Chi tiết:**
1. Nhận `lessonId` từ params
2. Validate ObjectId
3. Tìm lesson trong database
4. Nếu không tìm thấy → 404
5. Trả về lesson details

### 4. Cập nhật bài học (Update Lesson)

```
Request với lessonId và data → Kiểm tra quyền → Validate → Cập nhật → Trả về lesson đã cập nhật
```

**Chi tiết:**
1. Nhận `lessonId` từ params và data từ body
2. Tìm lesson trong database
3. Tìm course liên quan
4. Kiểm tra quyền:
   - Admin: có quyền sửa mọi lesson
   - Instructor: chỉ sửa được lessons của courses họ dạy
5. Nếu instructor cố gắng đổi `courseId` → 403
6. Cập nhật các fields được cung cấp
7. Trả về lesson đã cập nhật

### 5. Xóa bài học (Delete Lesson)

```
Request với lessonId → Kiểm tra quyền → Xóa lesson → Trả về thành công
```

**Chi tiết:**
1. Nhận `lessonId` từ params
2. Tìm lesson trong database
3. Tìm course liên quan
4. Kiểm tra quyền:
   - Admin: có quyền xóa mọi lesson
   - Instructor: chỉ xóa được lessons của courses họ dạy
5. Xóa lesson
6. Trả về thông báo thành công

## Tích hợp với Enrollment Service

- Lesson Service không trực tiếp kiểm tra enrollment
- Enrollment Service sử dụng lesson data để:
  - Tính số lesson tổng cộng của course
  - Cập nhật `completedLessons` khi user hoàn thành lesson
  - Tính `progressPercent` dựa trên số lesson đã hoàn thành

## Cài đặt

```bash
npm install
```

## Cấu hình

Tạo file `.env`:

```env
LESSON_SERVICE_PORT=5004
MONGO_URI=mongodb+srv://<username>:<pw>@cluster0.mru7bvx.mongodb.net/E-Learning?retryWrites=true&w=majority&appName=Cluster0
```

## Chạy service

```bash
npm run dev
```

Service sẽ chạy trên port 5004.

## API Endpoints

### GET /api/lessons/course/:courseId
Lấy danh sách bài học theo khóa học (public)

### GET /api/lessons/:lessonId
Lấy chi tiết bài học (public)

### POST /api/lessons
Tạo bài học mới (Instructor/Admin, yêu cầu authentication)

Body:
```json
{
  "courseId": "course_id",
  "title": "Lesson Title",
  "description": "Lesson Description",
  "contentUrl": "https://...",
  "videoName": "video.mp4",
  "orderIndex": 1,
  "durationMinutes": 30,
  "resources": [
    {
      "name": "PDF Document",
      "url": "https://..."
    }
  ]
}
```

### PUT /api/lessons/:lessonId
Cập nhật bài học (Instructor/Admin, yêu cầu authentication)

Body: (tương tự POST, tất cả fields đều optional)

### DELETE /api/lessons/:lessonId
Xóa bài học (Instructor/Admin, yêu cầu authentication)

## Lưu ý

- `orderIndex` quyết định thứ tự hiển thị bài học trong khóa học
- Instructor chỉ có thể quản lý lessons của courses họ được gán
- Không thể đổi `courseId` của lesson (trừ Admin)
- Resources là array các object có `name` và `url`
- Lesson Service không kiểm tra enrollment, việc này được xử lý ở frontend hoặc Enrollment Service

