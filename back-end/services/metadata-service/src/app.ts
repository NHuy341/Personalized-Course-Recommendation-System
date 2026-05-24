import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import cookieParser from "cookie-parser";
import path from "path";
import metadataRoutes from "./routes/metadataRoutes";

const envPath = path.resolve(__dirname, "../../../.env");
dotenv.config({ path: envPath });

const app = express();
app.use(cookieParser());

app.use(
    cors({
        origin: "http://localhost:3000",
        credentials: true,
    })
);
app.use(express.json());

app.get("/api/metadata/health", (req, res) => {
    res.status(200).json({ status: "ok", service: "metadata-service" });
});

app.use("/api/metadata", metadataRoutes);

export default app;

