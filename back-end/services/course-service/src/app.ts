import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import cookieParser from "cookie-parser";
import courseRoutes from "./routes/courseRoutes";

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

app.get("/api/courses/health", (req, res) => {
    res.json({ status: "ok", service: "course-service" });
});

// Routes
app.use("/api/courses", courseRoutes);

export default app;

