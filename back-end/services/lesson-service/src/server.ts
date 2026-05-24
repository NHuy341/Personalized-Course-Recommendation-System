import dotenv from "dotenv";
import path from "path";

// __dirname = back-end/services/lesson-service/src
dotenv.config({ path: path.resolve(__dirname, "../../../.env") });

import app from "./app";
import { connectDB } from "../../../shared/config/db";

const PORT = process.env.LESSON_SERVICE_PORT || 5004;

connectDB();

app.listen(PORT, () => {
  console.log(`Lesson Service running on http://localhost:${PORT}`);
});
