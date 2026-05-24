import dotenv from "dotenv";
import path from "path";

// __dirname = back-end/services/course-service/src
dotenv.config({ path: path.resolve(__dirname, "../../../.env") });

import app from "./app";
import { connectDB } from "../../../shared/config/db";

const PORT = process.env.COURSE_SERVICE_PORT || 5003;

connectDB();

app.listen(PORT, () => {
  console.log(`Course Service running on http://localhost:${PORT}`);
});
