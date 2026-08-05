import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(__dirname, "../../..");

export const config = {
  port: Number(process.env.PORT) || 3001,
  dataDir: process.env.DATA_DIR
    ? path.resolve(process.env.DATA_DIR)
    : path.join(projectRoot, "RAG DATA"),
  chromaUrl: process.env.CHROMA_URL || "http://localhost:8000",
  chromaCollection: process.env.CHROMA_COLLECTION || "rag-explorer",
  nomicApiKey: process.env.NOMIC_API_KEY || "",
  nomicModel: process.env.NOMIC_MODEL || "nomic-embed-text-v1.5",
  chunkSize: Number(process.env.CHUNK_SIZE) || 1000,
  chunkOverlap: Number(process.env.CHUNK_OVERLAP) || 200,
  queryTopK: Number(process.env.QUERY_TOP_K) || 4,
  groqApiKey: process.env.GROQ_API_KEY || "",
  groqModel: process.env.GROQ_MODEL || "llama-3.3-70b-versatile",
} as const;
