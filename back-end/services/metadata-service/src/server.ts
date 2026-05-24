import dotenv from "dotenv";
import path from "path";

// __dirname = back-end/services/metadata-service/src
dotenv.config({ path: path.resolve(__dirname, "../../../.env") });

import app from "./app";
import { connectDB } from "../../../shared/config/db";

const PORT = process.env.METADATA_SERVICE_PORT || 5006;

connectDB();

app.listen(PORT, () => {
  console.log(`Metadata Service running on http://localhost:${PORT}`);
});
