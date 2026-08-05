export interface HealthReport {
  api: boolean;
  chroma: boolean;
  groq: boolean;
  embeddings: boolean;
  documents: number;
  chunks: number;
}
