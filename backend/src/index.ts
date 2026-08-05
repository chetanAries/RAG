import "dotenv/config";
import app from "./app.js";
import { config } from "./config/env.js";
import { maybeIngestOnStartup } from "./services/startupIngest.js";

app.listen(config.port, config.host, () => {
  console.log(
    `RAG Explorer API listening on http://${config.host}:${config.port}`
  );
  console.log(`DATA_FOLDER: ${config.dataFolder}`);
  console.log(`CHROMA_URL: ${config.chromaUrl}`);

  void maybeIngestOnStartup();
});
