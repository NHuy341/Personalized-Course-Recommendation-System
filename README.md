# 🎓 Personalized Course Recommendation E-Learning Platform

Hệ thống E-Learning hỗ trợ học tập trực tuyến kết hợp cơ chế gợi ý khóa học cá nhân hóa dựa trên dữ liệu người dùng.
Dự án được xây dựng theo kiến trúc hiện đại với Frontend và Backend tách biệt, hỗ trợ nhiều vai trò người dùng như Student, Instructor và Admin.

## 🚀 Giới thiệu tổng quan

Mục tiêu của dự án là xây dựng một nền tảng học trực tuyến có khả năng:

* Quản lý khóa học và nội dung học tập
* Theo dõi tiến độ học tập của học viên
* Hỗ trợ thanh toán khóa học
* Phân quyền nhiều vai trò người dùng
* Đề xuất khóa học phù hợp cho từng cá nhân

Hệ thống áp dụng mô hình **Content-Based Recommendation** để phân tích hồ sơ người học và nội dung khóa học nhằm đưa ra các gợi ý phù hợp nhất.

---

## 🧠 Course Recommendation System

Hệ thống gợi ý khóa học sử dụng:

* **TF-IDF (Term Frequency - Inverse Document Frequency)**
* **Cosine Similarity**

Để tính toán độ tương đồng giữa:

* Hồ sơ người học
* Nội dung khóa học

Sau đó trả về danh sách các khóa học phù hợp nhất cho từng người dùng.

---

## 🛠️ Tech Stack

### Frontend

* Next.js
* React
* TypeScript
* Tailwind CSS

### Backend

* Node.js
* Express.js
* Microservices Architecture
* API Gateway

### Database

* MongoDB
* Mongoose

### Other Services

* JWT Authentication
* Nodemailer
* PayPal Checkout SDK

---

## 👥 User Roles

### Guest

* Xem danh sách khóa học
* Xem chi tiết khóa học
* Đăng ký tài khoản

### Student

* Đăng ký & thanh toán khóa học
* Học tập và theo dõi tiến độ
* Đánh giá khóa học
* Nhận gợi ý khóa học cá nhân hóa

### Instructor

* Quản lý khóa học
* Quản lý nội dung bài học

### Admin

* Quản lý người dùng
* Quản lý khóa học
* Quản lý hệ thống

---

## 📦 Project Structure

```bash
.
├── frontend/   # Client application
├── backend/    # Server & microservices
└── README.md
```

> README chi tiết cho từng phần được đặt trong thư mục `frontend` và `backend`.

---

## ✨ Features

* Authentication & Authorization
* Course Management
* Lesson Management
* Learning Progress Tracking
* Course Review & Rating
* Online Payment Integration
* Personalized Recommendation System
* Responsive UI
* RESTful API Architecture

---

## 📚 Learning Outcomes

Thông qua dự án, nhóm đã:

* Tiếp cận kiến trúc Microservices thực tế
* Làm việc với hệ thống phân quyền
* Nghiên cứu thuật toán Recommendation System
* Nâng cao kỹ năng teamwork và quản lý source code
* Tích lũy kinh nghiệm với các công nghệ web hiện đại

---

## 📌 Notes

* Dự án được migrate từ GitLab sang GitHub nên lịch sử commit hiện tại không phản ánh toàn bộ quá trình phát triển.
* README tổng quan được đặt tại repository root.
* README chi tiết được đặt riêng trong từng module `frontend` và `backend`.

---

## 👨‍💻 Authors

* Nguyễn Đức Trung
* Nguyễn Nhật Huy

---

## 📄 License

This project is developed for educational and research purposes.
