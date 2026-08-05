import fs from "node:fs/promises";
import path from "node:path";
import { PDFLoader } from "@langchain/community/document_loaders/fs/pdf";
import { Chroma } from "@langchain/community/vectorstores/chroma";
import { Document } from "@langchain/core/documents";
import { RecursiveCharacterTextSplitter } from "@langchain/textsplitters";
import { config } from "../config/env.js";
import type { IngestResult } from "../types/ingest.js";
import { createDocumentEmbeddings } from "./vectorstore.js";

type ChromaMetadataValue = string | number | boolean | null;

async function ensureDataDir(dataDir: string): Promise<void> {
  try {
    const stats = await fs.stat(dataDir);
    if (!stats.isDirectory()) {
      throw new Error(`DATA_FOLDER is not a directory: ${dataDir}`);
    }
  } catch (error) {
    const err = error as NodeJS.ErrnoException;
    if (err.code === "ENOENT") {
      throw new Error(`DATA_FOLDER does not exist: ${dataDir}`);
    }
    throw error;
  }
}

async function scanPdfFiles(dataDir: string): Promise<string[]> {
  const entries = await fs.readdir(dataDir, { withFileTypes: true });
  const pdfPaths: string[] = [];

  for (const entry of entries) {
    const fullPath = path.join(dataDir, entry.name);

    if (entry.isDirectory()) {
      const nested = await scanPdfFiles(fullPath);
      pdfPaths.push(...nested);
      continue;
    }

    if (entry.isFile() && entry.name.toLowerCase().endsWith(".pdf")) {
      pdfPaths.push(fullPath);
    }
  }

  return pdfPaths.sort((a, b) => a.localeCompare(b));
}

async function loadPdfs(pdfPaths: string[]): Promise<{
  documents: Document[];
  filesLoaded: string[];
}> {
  const documents: Document[] = [];
  const filesLoaded: string[] = [];

  for (const pdfPath of pdfPaths) {
    const loader = new PDFLoader(pdfPath);
    const docs = await loader.load();
    documents.push(...docs);
    filesLoaded.push(path.basename(pdfPath));
  }

  return { documents, filesLoaded };
}

/**
 * Chroma only accepts primitive metadata values.
 * PDFLoader nests objects under `pdf` / `loc`, which must be flattened.
 */
function sanitizeMetadata(
  metadata: Record<string, unknown>
): Record<string, ChromaMetadataValue> {
  const clean: Record<string, ChromaMetadataValue> = {};

  const source = metadata.source;
  if (typeof source === "string") {
    clean.source = source;
    clean.filename = path.basename(source);
  }

  const loc = metadata.loc;
  if (loc && typeof loc === "object") {
    const locRecord = loc as Record<string, unknown>;
    if (typeof locRecord.pageNumber === "number") {
      clean.pageNumber = locRecord.pageNumber;
    }
    const lines = locRecord.lines;
    if (lines && typeof lines === "object") {
      const lineRecord = lines as Record<string, unknown>;
      if (typeof lineRecord.from === "number") clean.locFrom = lineRecord.from;
      if (typeof lineRecord.to === "number") clean.locTo = lineRecord.to;
    }
  }

  const pdf = metadata.pdf;
  if (pdf && typeof pdf === "object") {
    const pdfRecord = pdf as Record<string, unknown>;
    if (typeof pdfRecord.version === "string") {
      clean.pdfVersion = pdfRecord.version;
    }
    if (typeof pdfRecord.totalPages === "number") {
      clean.totalPages = pdfRecord.totalPages;
    }
    const info = pdfRecord.info;
    if (info && typeof info === "object") {
      const infoRecord = info as Record<string, unknown>;
      if (typeof infoRecord.Title === "string") clean.title = infoRecord.Title;
      if (typeof infoRecord.Author === "string") clean.author = infoRecord.Author;
    }
  }

  for (const [key, value] of Object.entries(metadata)) {
    if (key === "pdf" || key === "loc" || key in clean) continue;
    if (
      typeof value === "string" ||
      typeof value === "number" ||
      typeof value === "boolean" ||
      value === null
    ) {
      clean[key] = value;
    }
  }

  return clean;
}

function sanitizeDocuments(documents: Document[]): Document[] {
  return documents.map(
    (doc) =>
      new Document({
        pageContent: doc.pageContent,
        metadata: sanitizeMetadata(doc.metadata ?? {}),
      })
  );
}

export async function runIngestion(): Promise<IngestResult> {
  const dataDir = config.dataFolder;
  await ensureDataDir(dataDir);

  const pdfPaths = await scanPdfFiles(dataDir);
  if (pdfPaths.length === 0) {
    throw new Error(`No PDF files found in ${dataDir}`);
  }

  const { documents, filesLoaded } = await loadPdfs(pdfPaths);

  const splitter = new RecursiveCharacterTextSplitter({
    chunkSize: config.chunkSize,
    chunkOverlap: config.chunkOverlap,
  });
  const chunks = sanitizeDocuments(await splitter.splitDocuments(documents));

  await Chroma.fromDocuments(chunks, createDocumentEmbeddings(), {
    collectionName: config.chromaCollection,
    url: config.chromaUrl,
  });

  return {
    dataDir,
    filesScanned: pdfPaths.length,
    filesLoaded,
    pagesLoaded: documents.length,
    chunksCreated: chunks.length,
    collectionName: config.chromaCollection,
  };
}
