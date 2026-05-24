import dotenv from "dotenv";
import path from "path";

// __dirname = back-end/services/enrollment-service/src
dotenv.config({ path: path.resolve(__dirname, "../../../.env") });

import app from "./app";
import { connectDB } from "../../../shared/config/db";

const PORT = process.env.ENROLLMENT_SERVICE_PORT || 5005;

connectDB();

app.listen(PORT, () => {
  console.log(`Enrollment Service running on http://localhost:${PORT}`);
});
