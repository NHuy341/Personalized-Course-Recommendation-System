import dotenv from "dotenv";
import path from "path";

// __dirname = back-end/services/auth-service/src
dotenv.config({ path: path.resolve(__dirname, "../../../.env") });

import app from "./app";
import { connectDB } from "../../../shared/config/db";

const PORT = process.env.AUTH_SERVICE_PORT || 5001;

connectDB();

app.listen(PORT, () => {
  console.log(`Auth Service running on http://localhost:${PORT}`);
});
