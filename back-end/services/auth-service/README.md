# Auth Service

Service xử lý xác thực và quản lý người dùng trong hệ thống.

## Mô tả

Auth Service chịu trách nhiệm:
- Đăng ký tài khoản mới
- Đăng nhập/đăng xuất
- Xác thực email
- Quên mật khẩu và đặt lại mật khẩu
- Thay đổi mật khẩu
- Quản lý JWT tokens

## Workflow hoạt động

### 1. Đăng ký (Registration)

```
User đăng ký → Tạo user mới → Hash password → Tạo verification token → Gửi email xác thực → Trả về thông báo
```

**Chi tiết:**
1. User cung cấp: name, email, password
2. Kiểm tra email đã tồn tại chưa
3. Tạo email verification token (32 bytes hex, hết hạn sau 24 giờ)
4. Hash password bằng bcrypt (10 rounds)
5. Lưu user với `emailVerified: false`
6. Gửi email xác thực chứa link với token
7. Trả về thông báo yêu cầu xác thực email

### 2. Xác thực Email (Email Verification)

```
User click link trong email → Verify token → Cập nhật emailVerified = true → Xóa token → Trả về thành công
```

**Chi tiết:**
1. User click link: `/api/auth/verify-email?token=xxx`
2. Tìm user với token hợp lệ và chưa hết hạn
3. Cập nhật `emailVerified: true`
4. Xóa `emailVerificationToken` và `emailVerificationExpires`
5. User có thể đăng nhập

### 3. Đăng nhập (Login)

```
User đăng nhập → Kiểm tra email/password → Kiểm tra email đã verify → Tạo JWT token → Set cookie → Trả về user info
```

**Chi tiết:**
1. User cung cấp: email, password
2. Tìm user theo email
3. So sánh password với bcrypt
4. Kiểm tra `emailVerified === true` (bắt buộc)
5. Tạo JWT token (expires: 1 day)
6. Set cookie `token` (httpOnly, sameSite: lax)
7. Trả về thông tin user (không có password)

### 4. Quên mật khẩu (Forgot Password)

```
User yêu cầu reset → Tạo reset token → Gửi email reset → Trả về thông báo
```

**Chi tiết:**
1. User cung cấp email
2. Tìm user theo email (nếu không tìm thấy vẫn trả về success để bảo mật)
3. Tạo reset token (32 bytes hex, hết hạn sau 1 giờ)
4. Lưu `resetPasswordToken` và `resetPasswordExpires`
5. Gửi email chứa link reset password
6. Trả về thông báo (không tiết lộ email có tồn tại hay không)

### 5. Đặt lại mật khẩu (Reset Password)

```
User click link reset → Verify token → Hash password mới → Cập nhật password → Xóa token → Auto verify email nếu chưa → Trả về thành công
```

**Chi tiết:**
1. User cung cấp: token, password mới
2. Tìm user với token hợp lệ và chưa hết hạn
3. Hash password mới
4. Cập nhật password
5. Xóa reset token
6. Nếu email chưa verify, tự động verify luôn
7. Trả về thành công

### 6. Thay đổi mật khẩu (Change Password)

```
User đổi password → Verify password cũ → Hash password mới → Cập nhật → Trả về thành công
```

**Chi tiết:**
1. User phải đã đăng nhập (có JWT token)
2. User cung cấp: oldPassword, newPassword, confirmPassword
3. Verify oldPassword
4. Kiểm tra newPassword === confirmPassword
5. Hash password mới
6. Cập nhật password
7. Trả về thành công

### 7. Đăng xuất (Logout)

```
User logout → Clear cookie → Trả về thành công
```

**Chi tiết:**
1. Xóa cookie `token`
2. Trả về thông báo thành công

### 8. Gửi lại email xác thực (Resend Verification)

```
User yêu cầu gửi lại → Tạo token mới → Gửi email → Trả về thành công
```

**Chi tiết:**
1. User cung cấp email
2. Kiểm tra user tồn tại và email chưa verify
3. Tạo token mới (hết hạn sau 24 giờ)
4. Gửi email xác thực
5. Trả về thành công

## Cài đặt

```bash
npm install
```

## Cấu hình

Tạo file `.env`:

```env
AUTH_SERVICE_PORT=5001
JWT_SECRET=your_jwt_secret_key_here
MONGO_URI=mongodb+srv://<username>:<pw>@cluster0.mru7bvx.mongodb.net/E-Learning?retryWrites=true&w=majority&appName=Cluster0
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_app_password
```

## Chạy service

```bash
npm run dev
```

Service sẽ chạy trên port 5001.

## API Endpoints

### POST /api/auth/register
Đăng ký tài khoản mới

Body:
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123"
}
```

### POST /api/auth/login
Đăng nhập

Body:
```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

### POST /api/auth/logout
Đăng xuất

### GET /api/auth/verify-email?token=xxx
Xác thực email

### POST /api/auth/resend-verification
Gửi lại email xác thực

Body:
```json
{
  "email": "john@example.com"
}
```

### POST /api/auth/forgot-password
Yêu cầu reset password

Body:
```json
{
  "email": "john@example.com"
}
```

### POST /api/auth/reset-password
Đặt lại password

Body:
```json
{
  "token": "reset_token",
  "password": "new_password"
}
```

### POST /api/auth/change-password
Thay đổi password (yêu cầu authentication)

Body:
```json
{
  "oldPassword": "old_password",
  "newPassword": "new_password",
  "confirmPassword": "new_password"
}
```

## Lưu ý

- Tất cả passwords được hash bằng bcrypt với 10 rounds
- JWT tokens có thời hạn 1 ngày
- Email verification là bắt buộc trước khi đăng nhập
- Reset password token hết hạn sau 1 giờ
- Email verification token hết hạn sau 24 giờ
- Service sử dụng nodemailer để gửi email

