export interface RetrievedChunk {
  content: string;
  metadata: Record<string, unknown>;
  score: number | null;
}

export interface QuerySuccessResponse {
  success: true;
  query: string;
  answer: string;
  chunks: RetrievedChunk[];
  prompt: string;
}

export interface IngestSuccessResponse {
  success: true;
  message: string;
  dataDir: string;
  filesScanned: number;
  filesLoaded: string[];
  pagesLoaded: number;
  chunksCreated: number;
  collectionName: string;
}

export interface ApiErrorResponse {
  success: false;
  message: string;
}
