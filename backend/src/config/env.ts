import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(__dirname, "../../..");

function envString(name: string, fallback: string): string {
  const value = process.env[name];
  return value && value.trim() !== "" ? value : fallback;
}

function envNumber(name: string, fallback: number): number {
  const raw = process.env[name];
  if (!raw) return fallback;
  const parsed = Number(raw);
  return Number.isFinite(parsed) ? parsed : fallback;
}

export const config = {
  nodeEnv: envString("NODE_ENV", "development"),
  host: envString("HOST", "0.0.0.0"),
  port: envNumber("PORT", 3001),
  corsOrigin: envString("CORS_ORIGIN", "*"),
  dataDir: process.env.DATA_DIR
    ? path.resolve(process.env.DATA_DIR)
    : path.join(projectRoot, "RAG DATA"),
  chromaUrl: envString("CHROMA_URL", "http://localhost:8000"),
  chromaCollection: envString("CHROMA_COLLECTION", "rag-explorer"),
  nomicApiKey: process.env.NOMIC_API_KEY || "",
  nomicModel: envString("NOMIC_MODEL", "nomic-embed-text-v1.5"),
  chunkSize: envNumber("CHUNK_SIZE", 1000),
  chunkOverlap: envNumber("CHUNK_OVERLAP", 200),
  queryTopK: envNumber("QUERY_TOP_K", 4),
  groqApiKey: process.env.GROQ_API_KEY || "",
  groqModel: envString("GROQ_MODEL", "llama-3.3-70b-versatile"),
} as const;
