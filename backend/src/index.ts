import "dotenv/config";
import app from "./app.js";
import { config } from "./config/env.js";

app.listen(config.port, config.host, () => {
  console.log(
    `RAG Explorer API listening on http://${config.host}:${config.port}`
  );
  console.log(`DATA_DIR: ${config.dataDir}`);
  console.log(`CHROMA_URL: ${config.chromaUrl}`);
});
