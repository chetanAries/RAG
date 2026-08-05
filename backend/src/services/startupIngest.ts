import { config } from "../config/env.js";
import { hasExistingEmbeddings } from "./chroma.js";
import { runIngestion } from "./ingest.js";

/**
 * On startup: ingest PDFs only when the Chroma collection has no embeddings yet.
 */
export async function maybeIngestOnStartup(): Promise<void> {
  if (!config.autoIngestOnStartup) {
    console.log("AUTO_INGEST_ON_STARTUP=false — skipping startup ingest");
    return;
  }

  if (!config.nomicApiKey) {
    console.warn("NOMIC_API_KEY missing — skipping startup ingest");
    return;
  }

  try {
    const exists = await hasExistingEmbeddings();
    if (exists) {
      console.log(
        `Embeddings already exist in collection "${config.chromaCollection}" — skipping ingest`
      );
      return;
    }

    console.log("No embeddings found — starting automatic PDF ingestion…");
    const result = await runIngestion();
    console.log(
      `Startup ingest complete: ${result.filesLoaded.length} file(s), ${result.chunksCreated} chunk(s)`
    );
  } catch (error) {
    console.error("Startup ingest failed:", error);
  }
}
