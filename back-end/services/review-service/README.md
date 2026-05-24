# Review Service

Service quản lý đánh giá và nhận xét của học viên về khóa học.

## Mô tả

Review Service chịu trách nhiệm:
- Tạo, đọc, cập nhật, xóa đánh giá
- Tính toán rating trung bình của khóa học
- Quản lý testimonials (đánh giá nổi bật)
- Đảm bảo chỉ học viên đã enroll mới được đánh giá

## Workflow hoạt động

### 1. Tạo đánh giá (Create Review)

```
User tạo review → Kiểm tra enrollment → Kiểm tra đã review chưa → Tạo review → Tính lại rating trung bình → Trả về review
```

**Chi tiết:**
1. User (đã đăng nhập) cung cấp:
   - `courseId`: ID của khóa học
   - `rating`: Điểm đánh giá (1-5)
   - `comment`: Nhận xét (optional)
2. Validate:
   - `courseId` và `rating` là bắt buộc
   - `rating` phải từ 1 đến 5
   - `courseId` phải là ObjectId hợp lệ
3. Kiểm tra course tồn tại
4. Kiểm tra enrollment (trừ Admin):
   - User phải đã enroll khóa học với `status = "active"`
5. Kiểm tra đã review chưa:
   - Mỗi user chỉ được review 1 lần cho mỗi course
6. Tạo review trong database
7. Tính lại `ratingAvg` của course:
   - Aggregate tất cả reviews của course
   - Tính trung bình rating
   - Làm tròn 1 chữ số thập phân
   - Cập nhật `course.ratingAvg`
8. Trả về review đã tạo

### 2. Lấy đánh giá theo khóa học (Get Reviews by Course)

```
Request với courseId → Validate → Query reviews → Populate user info → Sort → Trả về danh sách
```

**Chi tiết:**
1. Nhận `courseId` từ params
2. Validate ObjectId
3. Query tất cả reviews với `courseId`
4. Populate thông tin user (name, avatar)
5. Sort theo `createdAt` (mới nhất trước)
6. Trả về danh sách reviews

### 3. Cập nhật đánh giá (Update Review)

```
Request với reviewId và data → Kiểm tra quyền → Validate → Cập nhật → Tính lại rating → Trả về review đã cập nhật
```

**Chi tiết:**
1. Nhận `reviewId` từ params và data từ body (`rating`, `comment`)
2. Tìm review trong database
3. Kiểm tra quyền:
   - Admin: có quyền sửa mọi review
   - User: chỉ sửa được review của chính mình
4. Validate `rating` (nếu có): phải từ 1 đến 5
5. Cập nhật review
6. Tính lại `ratingAvg` của course (tương tự create)
7. Trả về review đã cập nhật

### 4. Xóa đánh giá (Delete Review)

```
Request với reviewId → Kiểm tra quyền → Lưu courseId → Xóa review → Tính lại rating → Trả về thành công
```

**Chi tiết:**
1. Nhận `reviewId` từ params
2. Tìm review trong database
3. Lưu `courseId` trước khi xóa
4. Kiểm tra quyền:
   - Admin: có quyền xóa mọi review
   - User: chỉ xóa được review của chính mình
5. Xóa review
6. Tính lại `ratingAvg` của course:
   - Nếu không còn review nào → `ratingAvg = 0`
   - Nếu còn reviews → tính trung bình mới
7. Trả về thông báo thành công

### 5. Lấy testimonials (Get Testimonial Reviews)

```
Request → Query reviews nổi bật → Populate user và course → Format data → Trả về danh sách
```

**Chi tiết:**
1. Query reviews với điều kiện:
   - `rating >= 3` (ít nhất 3 sao)
   - `comment` không rỗng
2. Populate thông tin user (name) và course (title, thumbnailUrl)
3. Sort theo `createdAt` (mới nhất trước)
4. Limit 10 reviews
5. Format data để hiển thị:
   - `userName`: Tên user
   - `comment`: Nhận xét
   - `rating`: Điểm đánh giá
   - `title`: Tên khóa học
   - `thumbnailUrl`: Ảnh khóa học
6. Trả về danh sách testimonials

### 6. Tính lại rating trung bình (Recalculate Course Rating)

**Internal function** được gọi khi:
- Tạo review mới
- Cập nhật review
- Xóa review

**Chi tiết:**
1. Aggregate tất cả reviews của course
2. Tính:
   - `avgRating`: Trung bình rating
   - `totalReviews`: Tổng số reviews
3. Cập nhật `course.ratingAvg`:
   - Nếu có reviews: làm tròn 1 chữ số thập phân
   - Nếu không có reviews: `ratingAvg = 0`

## Cài đặt

```bash
npm install
```

## Cấu hình

Tạo file `.env`:

```env
REVIEW_SERVICE_PORT=5007
MONGO_URI=mongodb+srv://<username>:<pw>@cluster0.mru7bvx.mongodb.net/E-Learning?retryWrites=true&w=majority&appName=Cluster0
```

## Chạy service

```bash
npm run dev
```

Service sẽ chạy trên port 5007.

## API Endpoints

### POST /api/reviews
Tạo đánh giá mới (yêu cầu authentication, phải đã enroll)

Body:
```json
{
  "courseId": "course_id",
  "rating": 5,
  "comment": "Great course!"
}
```

### GET /api/reviews/course/:courseId
Lấy danh sách đánh giá theo khóa học (public)

### PUT /api/reviews/:reviewId
Cập nhật đánh giá (yêu cầu authentication, chỉ review của chính mình hoặc Admin)

Body:
```json
{
  "rating": 4,
  "comment": "Updated comment"
}
```

### DELETE /api/reviews/:reviewId
Xóa đánh giá (yêu cầu authentication, chỉ review của chính mình hoặc Admin)

### GET /api/reviews/testimonials
Lấy danh sách testimonials (đánh giá nổi bật) (public)

## Lưu ý

- Chỉ học viên đã enroll khóa học mới được đánh giá (trừ Admin)
- Mỗi user chỉ được review 1 lần cho mỗi course
- Rating phải từ 1 đến 5
- `ratingAvg` của course được tự động cập nhật khi có thay đổi reviews
- Testimonials chỉ hiển thị reviews có rating >= 3 và có comment
- User chỉ có thể sửa/xóa review của chính mình (trừ Admin)

