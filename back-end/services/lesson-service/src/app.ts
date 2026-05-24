import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import cookieParser from "cookie-parser";
import lessonRoutes from "./routes/lessonRoutes";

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

app.get("/api/lessons/health", (req, res) => {
    res.json({ status: "ok", service: "lesson-service" });
});

// Routes
app.use("/api/lessons", lessonRoutes);

export default app;

