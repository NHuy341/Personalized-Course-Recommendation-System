# API Gateway Service

Service trung tâm quản lý và điều hướng tất cả các request đến các microservices trong hệ thống.

## Mô tả

API Gateway đóng vai trò là điểm vào duy nhất (single entry point) cho tất cả các client requests. Service này sử dụng HTTP proxy middleware để chuyển tiếp requests đến các microservices tương ứng dựa trên đường dẫn URL.

## Workflow hoạt động

### 1. Request Flow

```
Client Request → API Gateway → Proxy Middleware → Target Microservice → Response → Client
```

### 2. Các bước xử lý request

1. **Nhận request từ client**: API Gateway nhận request tại port 5000
2. **Kiểm tra route**: Xác định microservice tương ứng dựa trên URL path:
   - `/api/auth` → Auth Service (port 5001)
   - `/api/users` → User Service (port 5002)
   - `/api/courses` → Course Service (port 5003)
   - `/api/lessons` → Lesson Service (port 5004)
   - `/api/enrollments` → Enrollment Service (port 5005)
   - `/api/metadata` → Metadata Service (port 5006)
   - `/api/reviews` → Review Service (port 5007)
   - `/api/recommendations` → Recommendation Service (port 5008)
   - `/api/payments` → Payment Service (port 5009)

3. **Proxy request**: Chuyển tiếp request đến microservice tương ứng với:
   - Giữ nguyên headers (Authorization, Cookie, Content-Type)
   - Forward cookies giữa client và microservices
   - Logging request/response để debug

4. **Xử lý response**: Nhận response từ microservice và trả về cho client

### 3. Health Check

API Gateway cung cấp endpoint `/health` để kiểm tra trạng thái của tất cả các services:
- Kiểm tra từng service có đang hoạt động không
- Trả về status "up" hoặc "down" cho mỗi service

### 4. CORS Configuration

Gateway cấu hình CORS để cho phép:
- Origin: `http://localhost:3000` (frontend)
- Credentials: true (để hỗ trợ cookies)
- Methods: GET, POST, PUT, DELETE, PATCH, OPTIONS

## Cài đặt

```bash
npm install
```

## Cấu hình

Tạo file `.env` trong thư mục service:

```env
GATEWAY_PORT=5000
FRONTEND_URL=http://localhost:3000
```

## Chạy service

```bash
npm run dev
```

Service sẽ chạy trên port 5000 (hoặc port được cấu hình trong `GATEWAY_PORT`).

## API Endpoints

### GET /
Trả về thông tin về API Gateway và danh sách các services

### GET /health
Kiểm tra trạng thái của tất cả các microservices

Response:
```json
{
  "gateway": "up",
  "services": {
    "auth": "up",
    "users": "up",
    "courses": "up",
    ...
  }
}
```

## Lưu ý

- API Gateway phải chạy trước khi các microservices khác hoạt động
- Tất cả các requests từ frontend nên đi qua API Gateway
- Gateway tự động forward cookies và headers để đảm bảo authentication hoạt động đúng
- Timeout được set là 30 giây cho mỗi request

