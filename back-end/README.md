# Backend - E-Learning Platform

Hệ thống backend sử dụng kiến trúc microservices với Node.js, TypeScript, Express và MongoDB.

## Tổng quan

Hệ thống bao gồm các microservices sau:

1. **API Gateway** (Port 5000) - Điểm vào duy nhất, điều hướng requests
2. **Auth Service** (Port 5001) - Xác thực và quản lý người dùng
3. **User Service** (Port 5002) - Quản lý thông tin người dùng
4. **Course Service** (Port 5003) - Quản lý khóa học
5. **Lesson Service** (Port 5004) - Quản lý bài học
6. **Enrollment Service** (Port 5005) - Quản lý đăng ký khóa học
7. **Metadata Service** (Port 5006) - Quản lý Majors và Skills
8. **Review Service** (Port 5007) - Quản lý đánh giá khóa học
9. **Recommendation Service** (Port 5008) - Đề xuất khóa học
10. **Payment Service** (Port 5009) - Xử lý thanh toán qua PayPal

## Yêu cầu hệ thống

- Node.js >= 18.x
- npm >= 9.x
- MongoDB >= 6.x
- PayPal Developer Account (cho Payment Service)

## Cài đặt

### 1. Clone repository và cài đặt dependencies

```bash
# Cài đặt dependencies cho root và tất cả services
npm install
```

### 2. Cấu hình môi trường

Tạo file `.env` trong thư mục `back-end` theo file `.env_example`

**Lưu ý:** Mỗi service có thể có file `.env` riêng hoặc sử dụng `.env` chung ở root.

### 3. Cấu hình MongoDB

Đảm bảo MongoDB đang chạy:

```bash
# Nếu dùng MongoDB local
mongod

# Hoặc sử dụng MongoDB Atlas (cloud)
# Cập nhật MONGO_URI trong .env
```

### Chạy tất cả services cùng lúc

```bash
# Terminal 1: API Gateway
npm run dev:api-gateway

# Terminal 2: Auth Service
npm run dev:auth

# Terminal 3: User Service
npm run dev:user

# Terminal 4: Course Service
npm run dev:course

# Terminal 5: Lesson Service
npm run dev:lesson

# Terminal 6: Enrollment Service
npm run dev:enrollment

# Terminal 7: Metadata Service
npm run dev:metadata

# Terminal 8: Review Service
npm run dev:review

# Terminal 9: Recommendation Service
npm run dev:recommendation

# Terminal 10: Payment Service
npm run dev:payment
```

## Kiểm tra services

### Health Check

Truy cập API Gateway health endpoint:

```bash
curl http://localhost:5000/health
```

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

## Cấu trúc thư mục

```
back-end/
├── services/              # Các microservices
│   ├── api-gateway/      # API Gateway
│   ├── auth-service/     # Authentication Service
│   ├── user-service/     # User Management Service
│   ├── course-service/   # Course Management Service
│   ├── lesson-service/   # Lesson Management Service
│   ├── enrollment-service/ # Enrollment Service
│   ├── metadata-service/  # Metadata Service
│   ├── review-service/    # Review Service
│   ├── recommendation-service/ # Recommendation Service
│   └── payment-service/   # Payment Service
├── shared/               # Shared code
│   ├── config/          # Database config
│   ├── middleware/      # Shared middleware
│   └── models/          # Shared Mongoose models
├── package.json         # Root package.json
└── README.md           # File này
```

## Build cho production

```bash
# Build tất cả services
npm run build

# Hoặc build từng service
npm run build:api-gateway
npm run build:auth
# ...
```

## Tài liệu chi tiết

Xem README của từng service để biết thêm chi tiết:

- [API Gateway README](./services/api-gateway/README.md)
- [Auth Service README](./services/auth-service/README.md)
- [User Service README](./services/user-service/README.md)
- [Course Service README](./services/course-service/README.md)
- [Lesson Service README](./services/lesson-service/README.md)
- [Enrollment Service README](./services/enrollment-service/README.md)
- [Metadata Service README](./services/metadata-service/README.md)
- [Review Service README](./services/review-service/README.md)
- [Recommendation Service README](./services/recommendation-service/README.md)
- [Payment Service README](./services/payment-service/README.md)
