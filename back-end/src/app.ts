import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import userRoutes from "../services/user-service/src/routes/userRoutes";
import authRoutes from "../services/auth-service/src/routes/authRoutes";
import cookieParser from "cookie-parser";
import courseRoutes from "../services/course-service/src/routes/courseRoutes";
import lessonRoutes from "../services/lesson-service/src/routes/lessonRoutes";
import reviewRoutes from "../services/review-service/src/routes/reviewRoutes";
import enrollmentRoutes from "../services/enrollment-service/src/routes/enrollmentRoutes";
import metadataRoutes from "../services/metadata-service/src/routes/metadataRoutes";
import recommendationRoutes from "../services/recommendation-service/src/routes/recommendationRoutes";
import paymentRoutes from "../services/payment-service/src/routes/paymentRoutes";

dotenv.config();

const app = express();
app.use(cookieParser());

// Middleware
app.use(
  cors({
    origin: "http://localhost:3000",
    credentials: true,
  })
);
app.use(express.json());

// Routes
app.use("/api/users", userRoutes as any);
app.use("/api/auth", authRoutes as any);
app.use("/api/courses", courseRoutes as any);
app.use("/api/lessons", lessonRoutes as any);
app.use("/api/reviews", reviewRoutes as any);
app.use("/api/enrollments", enrollmentRoutes as any);
app.use("/api/metadata", metadataRoutes as any);
app.use("/api/recommendations", recommendationRoutes as any);
app.use("/api/payments", paymentRoutes as any);

export default app;
