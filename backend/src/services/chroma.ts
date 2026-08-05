import { ChromaClient } from "chromadb";
import { config } from "../config/env.js";

export function createChromaClient(): ChromaClient {
  if (!config.chromaUrl) {
    throw new Error("CHROMA_URL is required. Set it in the environment.");
  }

  const url = new URL(config.chromaUrl);
  const port = url.port
    ? Number(url.port)
    : url.protocol === "https:"
      ? 443
      : 8000;

  return new ChromaClient({
    host: url.hostname,
    port,
    ssl: url.protocol === "https:",
  });
}

export async function isChromaReachable(): Promise<boolean> {
  if (!config.chromaUrl) return false;

  const base = config.chromaUrl.replace(/\/$/, "");
  const endpoints = [`${base}/api/v2/heartbeat`, `${base}/api/v1/heartbeat`];

  for (const endpoint of endpoints) {
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 2500);
      const response = await fetch(endpoint, { signal: controller.signal });
      clearTimeout(timeout);
      if (response.ok) return true;
    } catch {
      // try next
    }
  }

  return false;
}

export async function getCollectionChunkCount(): Promise<number> {
  const client = createChromaClient();
  try {
    const collection = await client.getCollection({
      name: config.chromaCollection,
    });
    return await collection.count();
  } catch {
    return 0;
  }
}

export async function hasExistingEmbeddings(): Promise<boolean> {
  const count = await getCollectionChunkCount();
  return count > 0;
}
