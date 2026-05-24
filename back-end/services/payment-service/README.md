# Payment Service

Payment service sử dụng PayPal Sandbox để xử lý thanh toán cho các khóa học.

## Mô tả

Payment Service chịu trách nhiệm:
- Tạo PayPal orders cho việc thanh toán khóa học
- Capture payments sau khi user approve
- Kiểm tra trạng thái thanh toán
- Tích hợp với Enrollment Service để cập nhật payment status

## Workflow hoạt động

### 1. Tạo Payment Order (Create Payment)

```
User enroll course → Frontend gọi create payment → Validate enrollment → Kiểm tra quyền → Lấy course info → Convert giá sang USD → Tạo PayPal order → Trả về approval URL
```

**Chi tiết:**
1. User đã enroll khóa học (enrollment với `paymentStatus: "pending"`)
2. Frontend gọi `/api/payments/create` với:
   - `enrollmentId`: ID của enrollment
   - `courseId`: ID của khóa học
3. Validate:
   - User phải đã đăng nhập
   - Enrollment phải tồn tại
   - Enrollment phải thuộc về user hiện tại
   - Enrollment chưa được thanh toán (`paymentStatus !== "paid"`)
4. Lấy thông tin course
5. Kiểm tra course có giá (nếu `price === 0` → không cần thanh toán)
6. Convert giá từ VND sang USD:
   - Nếu giá > 1000: giả định là VND, chia cho 26000
   - Nếu giá <= 1000: giả định là USD
7. Tạo PayPal order với:
   - `intent: "CAPTURE"`
   - `amount`: Giá đã convert sang USD
   - `description`: Mô tả khóa học
   - `return_url`: URL frontend khi thành công
   - `cancel_url`: URL frontend khi hủy
8. Trả về:
   - `orderId`: PayPal order ID
   - `approvalUrl`: URL để redirect user đến PayPal
   - `enrollmentId`, `courseId`

### 2. Capture Payment

```
User approve trên PayPal → PayPal redirect về frontend → Frontend gọi capture → Validate → Capture order → Cập nhật enrollment → Trả về kết quả
```

**Chi tiết:**
1. User approve payment trên PayPal
2. PayPal redirect về frontend với `token` (orderId)
3. Frontend gọi `/api/payments/capture` với:
   - `orderId`: PayPal order ID
   - `enrollmentId`: ID của enrollment
4. Validate:
   - User phải đã đăng nhập
   - Enrollment phải tồn tại
   - Enrollment phải thuộc về user hiện tại
5. Capture PayPal order
6. Kiểm tra status:
   - Nếu `status === "COMPLETED"`:
     - Cập nhật `enrollment.paymentStatus = "paid"`
     - Lưu enrollment
7. Trả về:
   - `message`: Thông báo thành công
   - `paymentStatus`: "paid"
   - `enrollment`: Enrollment đã cập nhật
   - `captureId`: PayPal capture ID

### 3. Kiểm tra Payment Status

```
Request với enrollmentId → Validate quyền → Tìm enrollment → Trả về payment status
```

**Chi tiết:**
1. User (đã đăng nhập) gọi `/api/payments/status/:enrollmentId`
2. Validate:
   - User phải đã đăng nhập
   - Enrollment phải tồn tại
   - Enrollment phải thuộc về user hiện tại
3. Trả về:
   - `paymentStatus`: pending, paid, hoặc refunded
   - `enrollment`: Thông tin enrollment

## Flow thanh toán hoàn chỉnh

```
1. User enroll khóa học có giá
   → Enrollment Service tạo enrollment với paymentStatus: "pending"

2. Frontend redirect đến /payment?enrollmentId=xxx

3. Frontend gọi POST /api/payments/create
   → Payment Service tạo PayPal order
   → Trả về approvalUrl

4. User click "Thanh toán với PayPal"
   → Redirect đến PayPal approvalUrl

5. User approve payment trên PayPal
   → PayPal redirect về /payment/success?token=xxx&enrollmentId=xxx

6. Frontend gọi POST /api/payments/capture
   → Payment Service capture order
   → Cập nhật enrollment.paymentStatus = "paid"

7. User có thể truy cập lessons
```

## Cài đặt

1. Cài đặt dependencies:
```bash
npm install
```

2. Tạo file `.env` với các biến môi trường sau:
```env
PAYPAL_CLIENT_ID=your_paypal_client_id
PAYPAL_CLIENT_SECRET=your_paypal_client_secret
PAYMENT_SERVICE_PORT=5009
MONGO_URI=mongodb+srv://<username>:<pw>@cluster0.mru7bvx.mongodb.net/E-Learning?retryWrites=true&w=majority&appName=Cluster0
FRONTEND_URL=http://localhost:3000
```

## Lấy PayPal Sandbox Credentials

1. Đăng ký tài khoản tại [PayPal Developer](https://developer.paypal.com/)
2. Tạo một Sandbox App
3. Lấy Client ID và Secret từ Sandbox App
4. Thêm vào file `.env`

**Lưu ý:** 
- Hiện tại payment service sử dụng VND làm đơn vị tiền tệ gốc
- Giá được convert sang USD cho PayPal (tỷ giá: 26000 VND = 1 USD)
- PayPal Sandbox chỉ hỗ trợ một số loại tiền tệ nhất định (USD, EUR, GBP, etc.)

## Chạy service

```bash
npm run dev
```

Service sẽ chạy tại `http://localhost:5009`

## API Endpoints

### POST /api/payments/create
Tạo PayPal order cho enrollment (yêu cầu authentication)

Body:
```json
{
  "enrollmentId": "enrollment_id",
  "courseId": "course_id"
}
```

Response:
```json
{
  "orderId": "paypal_order_id",
  "approvalUrl": "https://www.sandbox.paypal.com/...",
  "enrollmentId": "enrollment_id",
  "courseId": "course_id"
}
```

### POST /api/payments/capture
Capture payment sau khi user approve (yêu cầu authentication)

Body:
```json
{
  "orderId": "paypal_order_id",
  "enrollmentId": "enrollment_id"
}
```

Response:
```json
{
  "message": "Payment captured successfully",
  "paymentStatus": "paid",
  "enrollment": {...},
  "captureId": "paypal_capture_id"
}
```

### GET /api/payments/status/:enrollmentId
Lấy payment status của enrollment (yêu cầu authentication)

Response:
```json
{
  "paymentStatus": "paid",
  "enrollment": {...}
}
```

## Lưu ý

- Service sử dụng PayPal Sandbox cho môi trường development
- Chỉ user sở hữu enrollment mới có thể thanh toán
- Khóa học miễn phí (price = 0) không cần qua payment service
- Payment status được cập nhật tự động sau khi capture thành công
- Service tích hợp chặt chẽ với Enrollment Service

