import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import cookieParser from "cookie-parser";
import userRoutes from "./routes/userRoutes";

const app = express();
app.use(cookieParser());

app.use(
  cors({
    origin: "http://localhost:3000",
    credentials: true,
  })
);

app.use(express.json());
app.use(express.urlencoded({ extended: true })); // thêm cái này

app.get("/api/users/health", (req, res) => {
  res.json({ status: "ok", service: "user-service" });
});

app.use("/api/users", userRoutes);

export default app;