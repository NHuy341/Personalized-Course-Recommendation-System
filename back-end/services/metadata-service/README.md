# Metadata Service

Service quản lý Majors và Skills trong hệ thống.

## Mô tả

Metadata Service chịu trách nhiệm quản lý dữ liệu metadata của hệ thống:
- Majors (Chuyên ngành): Quản lý danh sách các chuyên ngành học tập
- Skills (Kỹ năng): Quản lý danh sách các kỹ năng được phân loại theo category

## Workflow hoạt động

### 1. Quản lý Majors

#### Lấy tất cả Majors (Get All Majors)
```
Request → Query majors → Sort theo name → Trả về danh sách
```

**Chi tiết:**
1. Query tất cả majors từ database
2. Sort theo `name` (A-Z)
3. Trả về danh sách majors

#### Tạo Major mới (Create Major) - Admin Only
```
Admin tạo major → Validate name → Kiểm tra trùng lặp → Tạo major → Trả về major mới
```

**Chi tiết:**
1. Chỉ Admin mới có quyền
2. Nhận `name` từ body
3. Validate: name không được rỗng
4. Kiểm tra major đã tồn tại chưa (case-insensitive)
5. Tạo major mới
6. Trả về major đã tạo

#### Cập nhật Major (Update Major) - Admin Only
```
Admin cập nhật major → Validate → Kiểm tra trùng lặp → Cập nhật → Trả về major đã cập nhật
```

**Chi tiết:**
1. Chỉ Admin mới có quyền
2. Nhận `id` từ params và `name` từ body
3. Validate: name không được rỗng
4. Tìm major trong database
5. Kiểm tra name mới không trùng với major khác
6. Cập nhật name
7. Trả về major đã cập nhật

#### Xóa Major (Delete Major) - Admin Only
```
Admin xóa major → Tìm major → Xóa → Trả về thành công
```

**Chi tiết:**
1. Chỉ Admin mới có quyền
2. Nhận `id` từ params
3. Tìm và xóa major
4. Trả về thông báo thành công

### 2. Quản lý Skills

#### Lấy tất cả Skills (Get All Skills)
```
Request → Query skills → Sort theo category và name → Group theo category → Format → Trả về danh sách
```

**Chi tiết:**
1. Query tất cả skills từ database
2. Sort theo `category` và `name` (A-Z)
3. Group skills theo category
4. Format thành structure:
   - `skills`: Danh sách tất cả skills
   - `groupedSkills`: Skills được group theo category (dùng cho dropdown)
5. Trả về cả 2 formats

#### Tạo Skill mới (Create Skill) - Admin Only
```
Admin tạo skill → Validate name và category → Kiểm tra trùng lặp → Tạo skill → Trả về skill mới
```

**Chi tiết:**
1. Chỉ Admin mới có quyền
2. Nhận `name` và `category` từ body
3. Validate: cả name và category đều không được rỗng
4. Kiểm tra skill đã tồn tại trong category chưa
5. Tạo skill mới
6. Trả về skill đã tạo

#### Cập nhật Skill (Update Skill) - Admin Only
```
Admin cập nhật skill → Validate → Kiểm tra trùng lặp → Cập nhật → Trả về skill đã cập nhật
```

**Chi tiết:**
1. Chỉ Admin mới có quyền
2. Nhận `id` từ params và `name`, `category` từ body
3. Validate: cả name và category đều không được rỗng
4. Tìm skill trong database
5. Kiểm tra name và category mới không trùng với skill khác
6. Cập nhật name và category
7. Trả về skill đã cập nhật

#### Xóa Skill (Delete Skill) - Admin Only
```
Admin xóa skill → Tìm skill → Xóa → Trả về thành công
```

**Chi tiết:**
1. Chỉ Admin mới có quyền
2. Nhận `id` từ params
3. Tìm và xóa skill
4. Trả về thông báo thành công

## Cài đặt

```bash
npm install
```

## Cấu hình

Tạo file `.env`:

```env
METADATA_SERVICE_PORT=5006
MONGO_URI=mongodb+srv://<username>:<pw>@cluster0.mru7bvx.mongodb.net/E-Learning?retryWrites=true&w=majority&appName=Cluster0
```

## Chạy service

```bash
npm run dev
```

Service sẽ chạy trên port 5006.

## API Endpoints

### Majors

#### GET /api/metadata/majors
Lấy tất cả majors (public)

Response:
```json
{
  "majors": [
    {
      "_id": "...",
      "name": "Computer Science"
    }
  ]
}
```

#### POST /api/metadata/majors
Tạo major mới (Admin only, yêu cầu authentication)

Body:
```json
{
  "name": "Computer Science"
}
```

#### PUT /api/metadata/majors/:id
Cập nhật major (Admin only, yêu cầu authentication)

Body:
```json
{
  "name": "Updated Name"
}
```

#### DELETE /api/metadata/majors/:id
Xóa major (Admin only, yêu cầu authentication)

### Skills

#### GET /api/metadata/skills
Lấy tất cả skills (public)

Response:
```json
{
  "skills": [...],
  "groupedSkills": [
    {
      "label": "Programming",
      "options": [
        { "label": "JavaScript", "value": "JavaScript" }
      ]
    }
  ]
}
```

#### POST /api/metadata/skills
Tạo skill mới (Admin only, yêu cầu authentication)

Body:
```json
{
  "name": "JavaScript",
  "category": "Programming"
}
```

#### PUT /api/metadata/skills/:id
Cập nhật skill (Admin only, yêu cầu authentication)

Body:
```json
{
  "name": "Updated Skill",
  "category": "Updated Category"
}
```

#### DELETE /api/metadata/skills/:id
Xóa skill (Admin only, yêu cầu authentication)

## Lưu ý

- Service cần kết nối với MongoDB (cấu hình trong `.env`)
- Chỉ Admin mới có quyền tạo/sửa/xóa majors và skills
- Tất cả users đều có thể đọc danh sách majors và skills
- Majors và Skills được sử dụng trong:
  - User profile (major, skills)
  - Course filtering và recommendation
  - Search và matching algorithms
- Skills được phân loại theo category để dễ quản lý và hiển thị




