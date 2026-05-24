# Recommendation Service

Service đề xuất khóa học phù hợp cho người dùng dựa trên profile và sở thích.

## Mô tả

Recommendation Service sử dụng thuật toán NLP (Natural Language Processing) để phân tích profile của user và đề xuất các khóa học phù hợp nhất.

## Workflow hoạt động

### 1. Chuẩn bị dữ liệu (Prepare Recommendation Data)

```
Lấy user profile → Lấy tất cả courses → Lấy enrollments của user → Build course texts → Build user profile text → Trả về data
```

**Chi tiết:**
1. Tìm user theo `userId`
2. Lấy tất cả courses từ database
3. Lấy tất cả enrollments của user để xác định courses đã enroll
4. Build course texts:
   - Với mỗi course, tạo text mô tả từ:
     - Title
     - Description
     - Category
     - Level
     - Skills (nếu có)
5. Build user profile text:
   - Từ thông tin user:
     - Major
     - Skills
     - Career Goal
6. Trả về:
   - `enrolledCourseIds`: Danh sách ID các courses đã enroll
   - `courseTexts`: Array các course với text mô tả
   - `userProfileText`: Text mô tả profile của user

### 2. Đề xuất khóa học (Get Course Recommendations)

```
Nhận userId → Prepare data → Filter courses đã enroll → Tính similarity → Sort → Lấy top K → Trả về recommendations
```

**Chi tiết:**
1. Nhận `userId` từ params
2. Gọi `prepareRecommendationData()` để lấy data
3. Filter courses:
   - Loại bỏ các courses user đã enroll
   - Chỉ giữ lại courses chưa enroll
4. Tính similarity:
   - Sử dụng thuật toán NLP (TF-IDF, cosine similarity)
   - So sánh `userProfileText` với mỗi `courseText`
   - Tính điểm similarity (0-1)
5. Sort courses theo điểm similarity (cao nhất trước)
6. Lấy top K courses (mặc định 5)
7. Trả về danh sách recommendations với:
   - Course ID
   - Course details
   - Similarity score

### 3. Thuật toán Recommendation

Service sử dụng thư viện `natural` (Node.js NLP library) để:
- Tokenize text (chia nhỏ thành từ)
- Tính TF-IDF (Term Frequency - Inverse Document Frequency)
- Tính cosine similarity giữa user profile và course descriptions
- Rank courses theo độ tương đồng

**Các yếu tố được xem xét:**
- Major của user vs Category của course
- Skills của user vs Skills required của course
- Career Goal của user vs Learning outcomes của course
- Level phù hợp với user

## Cài đặt

```bash
npm install
```

## Cấu hình

Tạo file `.env`:

```env
RECOMMENDATION_SERVICE_PORT=5008
MONGO_URI=mongodb+srv://<username>:<pw>@cluster0.mru7bvx.mongodb.net/E-Learning?retryWrites=true&w=majority&appName=Cluster0
```

## Chạy service

```bash
npm run dev
```

Service sẽ chạy trên port 5008.

## API Endpoints

### GET /api/recommendations/:userId
Lấy danh sách khóa học được đề xuất cho user

Query Parameters:
- `topK`: Số lượng khóa học muốn đề xuất (mặc định: 5)

Response:
```json
{
  "recommendations": [
    {
      "id": "course_id",
      "title": "Course Title",
      "description": "...",
      "similarity": 0.85
    }
  ]
}
```

## Lưu ý

- Service chỉ đề xuất các khóa học user chưa enroll
- Recommendations được tính dựa trên:
  - Major của user
  - Skills của user
  - Career Goal của user
- Thuật toán sử dụng NLP để tìm courses phù hợp nhất
- Kết quả được sắp xếp theo độ tương đồng (similarity score)
- Service yêu cầu user phải có profile đầy đủ (major, skills, careerGoal) để có kết quả tốt nhất

