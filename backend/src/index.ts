import "dotenv/config";
import app from "./app.js";
import { config } from "./config/env.js";

app.listen(config.port, () => {
  console.log(`RAG Explorer API listening on http://localhost:${config.port}`);
  console.log(`DATA_DIR: ${config.dataDir}`);
});
