import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import reviewRoutes from "./routes/reviewRoutes";

const app = express();
app.use(cookieParser());

app.use(
  cors({
    origin: "http://localhost:3000",
    credentials: true,
  })
);

app.use(express.json());

// mount routes
app.use("/api/reviews", reviewRoutes);

// health check
app.get("/api/reviews/health", (req, res) => {
  res.json({ status: "ok", service: "review-service" });
});

export default app;
