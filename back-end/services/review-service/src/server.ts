import dotenv from "dotenv";
import path from "path";

// __dirname = back-end/services/review-service/src
dotenv.config({ path: path.resolve(__dirname, "../../../.env") });

import app from "./app";
import { connectDB } from "../../../shared/config/db";

const PORT = process.env.REVIEW_SERVICE_PORT || 5007;

connectDB();

app.listen(PORT, () => {
  console.log(`Review Service running on http://localhost:${PORT}`);
});
