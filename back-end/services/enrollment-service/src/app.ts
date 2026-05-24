import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import cookieParser from "cookie-parser";
import enrollmentRoutes from "./routes/enrollmentRoutes";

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

// Health check
app.get("/api/enrollments/health", (req, res) => {
    res.json({ status: "ok", service: "enrollment-service" });
});

// Routes
app.use("/api/enrollments", enrollmentRoutes);

export default app;

