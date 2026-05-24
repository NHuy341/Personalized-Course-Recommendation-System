import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import cookieParser from "cookie-parser";
import paymentRoutes from "./routes/paymentRoutes";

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
app.get("/api/payments/health", (req, res) => {
  res.json({ status: "ok", service: "payment-service" });
});

// Routes
app.use("/api/payments", paymentRoutes);

export default app;

