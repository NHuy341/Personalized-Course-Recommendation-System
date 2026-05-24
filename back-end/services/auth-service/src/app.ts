import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import cookieParser from "cookie-parser";
import authRoutes from "./routes/authRoutes";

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

app.get("/api/auth/health", (req, res) => {
    res.json({ status: "ok", service: "auth-service" });
});

// Routes
app.use("/api/auth", authRoutes);

export default app;

