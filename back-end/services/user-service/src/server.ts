import dotenv from "dotenv";
import path from "path";

// __dirname = back-end/services/user-service/src
dotenv.config({ path: path.resolve(__dirname, "../../../.env") });

import app from "./app";
import { connectDB } from "../../../shared/config/db";

const PORT = process.env.USER_SERVICE_PORT || 5002;

connectDB();

app.listen(PORT, () => {
  console.log(`User Service running on http://localhost:${PORT}`);
});
