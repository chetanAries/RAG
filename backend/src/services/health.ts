import fs from "node:fs/promises";
import path from "node:path";
import { config } from "../config/env.js";
import {
  getCollectionChunkCount,
  isChromaReachable,
} from "../services/chroma.js";
import type { HealthReport } from "../types/health.js";

async function countPdfDocuments(dir: string): Promise<number> {
  try {
    const entries = await fs.readdir(dir, { withFileTypes: true });
    let count = 0;

    for (const entry of entries) {
      const fullPath = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        count += await countPdfDocuments(fullPath);
      } else if (entry.isFile() && entry.name.toLowerCase().endsWith(".pdf")) {
        count += 1;
      }
    }

    return count;
  } catch {
    return 0;
  }
}

export async function buildHealthReport(): Promise<HealthReport> {
  const chroma = await isChromaReachable();
  const [documents, chunks] = await Promise.all([
    countPdfDocuments(config.dataFolder),
    chroma ? getCollectionChunkCount() : Promise.resolve(0),
  ]);

  return {
    api: true,
    chroma,
    groq: Boolean(config.groqApiKey),
    embeddings: Boolean(config.nomicApiKey),
    documents,
    chunks,
  };
}
