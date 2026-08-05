export type PipelinePhase =
  | "checking"
  | "ready"
  | "offline"
  | "ingesting"
  | "querying"
  | "error";

export const INGEST_STEPS = [
  "Scan data folder",
  "Load PDFs",
  "Split text",
  "Embed with Nomic",
  "Store in Chroma",
] as const;

export const QUERY_STEPS = [
  "Embed query",
  "Search ChromaDB",
  "Build prompt",
  "Call Groq",
] as const;
