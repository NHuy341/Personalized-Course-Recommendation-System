import dotenv from "dotenv";
import path from "path";

// __dirname = back-end/services/recommendation-service/src
dotenv.config({ path: path.resolve(__dirname, "../../../.env") });

import app from "./app";
import { connectDB } from "../../../shared/config/db";

const PORT = process.env.RECOMMENDATION_SERVICE_PORT || 5008;

connectDB();

app.listen(PORT, () => {
  console.log(`Recommendation Service running on http://localhost:${PORT}`);
});
