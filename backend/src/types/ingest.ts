export interface IngestResult {
  dataDir: string;
  filesScanned: number;
  filesLoaded: string[];
  pagesLoaded: number;
  chunksCreated: number;
  collectionName: string;
}
