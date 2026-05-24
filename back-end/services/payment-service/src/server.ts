import dotenv from "dotenv";
import path from "path";

// __dirname = back-end/services/payment-service/src
dotenv.config({ path: path.resolve(__dirname, "../../../.env") });

import app from "./app";
import { connectDB } from "../../../shared/config/db";

const PORT = process.env.PAYMENT_SERVICE_PORT || 5009;

connectDB();

app.listen(PORT, () => {
  console.log(`Payment Service running on http://localhost:${PORT}`);
});
