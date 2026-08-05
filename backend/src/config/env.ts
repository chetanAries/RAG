import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(__dirname, "../../..");

function envString(name: string, fallback = ""): string {
  const value = process.env[name];
  return value && value.trim() !== "" ? value : fallback;
}

function envNumber(name: string, fallback: number): number {
  const raw = process.env[name];
  if (!raw) return fallback;
  const parsed = Number(raw);
  return Number.isFinite(parsed) ? parsed : fallback;
}

/** Prefer DATA_FOLDER; keep DATA_DIR as a backward-compatible alias. */
function resolveDataFolder(): string {
  const fromEnv = process.env.DATA_FOLDER || process.env.DATA_DIR;
  if (fromEnv && fromEnv.trim() !== "") {
    return path.resolve(fromEnv);
  }
  return path.join(projectRoot, "RAG DATA");
}

const dataFolder = resolveDataFolder();

export const config = {
  nodeEnv: envString("NODE_ENV", "development"),
  host: envString("HOST", "0.0.0.0"),
  port: envNumber("PORT", 3001),
  corsOrigin: envString("CORS_ORIGIN", "*"),
  dataFolder,
  /** Alias for older call sites / docs */
  dataDir: dataFolder,
  chromaUrl: envString("CHROMA_URL"),
  chromaCollection: envString("CHROMA_COLLECTION", "rag-explorer"),
  nomicApiKey: envString("NOMIC_API_KEY"),
  nomicModel: envString("NOMIC_MODEL", "nomic-embed-text-v1.5"),
  chunkSize: envNumber("CHUNK_SIZE", 1000),
  chunkOverlap: envNumber("CHUNK_OVERLAP", 200),
  queryTopK: envNumber("QUERY_TOP_K", 4),
  groqApiKey: envString("GROQ_API_KEY"),
  groqModel: envString("GROQ_MODEL", "llama-3.3-70b-versatile"),
  autoIngestOnStartup:
    envString("AUTO_INGEST_ON_STARTUP", "true").toLowerCase() !== "false",
} as const;
