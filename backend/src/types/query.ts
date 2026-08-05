export interface RetrievedChunk {
  content: string;
  metadata: Record<string, unknown>;
  score: number | null;
}

export interface QueryResult {
  query: string;
  answer: string;
  chunks: RetrievedChunk[];
  prompt: string;
}
