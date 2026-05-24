import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import cookieParser from "cookie-parser";
import recommendationRoutes from "./routes/recommendationRoutes";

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
app.get("/api/recommendations/health", (req, res) => {
  res.json({ status: "ok", service: "recommendation-service" });
});

// Routes
app.use("/api/recommendations", recommendationRoutes);

export default app;
