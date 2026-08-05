import fs from "node:fs/promises";
import path from "node:path";
import { config } from "../config/env.js";
import type { ServiceCheck, SystemStatus } from "../types/status.js";

async function checkChroma(): Promise<ServiceCheck> {
  const base = config.chromaUrl.replace(/\/$/, "");
  const endpoints = [`${base}/api/v2/heartbeat`, `${base}/api/v1/heartbeat`];

  for (const url of endpoints) {
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 2500);
      const response = await fetch(url, { signal: controller.signal });
      clearTimeout(timeout);

      if (response.ok) {
        return {
          id: "chroma",
          name: "ChromaDB",
          required: true,
          state: "ok",
          detail: `Reachable at ${config.chromaUrl}`,
        };
      }
    } catch {
      // try next endpoint
    }
  }

  return {
    id: "chroma",
    name: "ChromaDB",
    required: true,
    state: "down",
    detail: `Not reachable at ${config.chromaUrl}`,
    hint: 'Start with: .\\Scripts\\chroma.exe run --path "./chroma_data" --host localhost --port 8000',
  };
}

async function checkDataDir(): Promise<ServiceCheck> {
  try {
    const stats = await fs.stat(config.dataDir);
    if (!stats.isDirectory()) {
      return {
        id: "data",
        name: "Data folder",
        required: true,
        state: "missing",
        detail: `Path is not a directory: ${config.dataDir}`,
        hint: "Set DATA_DIR or create the RAG DATA folder.",
      };
    }

    const pdfCount = await countPdfs(config.dataDir);
    if (pdfCount === 0) {
      return {
        id: "data",
        name: "Data folder",
        required: true,
        state: "warning",
        detail: `Folder found, but no PDFs yet (${config.dataDir})`,
        hint: "Add .pdf files into the RAG DATA folder before ingest.",
      };
    }

    return {
      id: "data",
      name: "Data folder",
      required: true,
      state: "ok",
      detail: `${pdfCount} PDF file${pdfCount === 1 ? "" : "s"} in ${config.dataDir}`,
    };
  } catch {
    return {
      id: "data",
      name: "Data folder",
      required: true,
      state: "missing",
      detail: `Folder not found: ${config.dataDir}`,
      hint: "Create the RAG DATA folder and add PDFs.",
    };
  }
}

async function countPdfs(dir: string): Promise<number> {
  const entries = await fs.readdir(dir, { withFileTypes: true });
  let count = 0;

  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      count += await countPdfs(fullPath);
    } else if (entry.isFile() && entry.name.toLowerCase().endsWith(".pdf")) {
      count += 1;
    }
  }

  return count;
}

function checkNomic(): ServiceCheck {
  if (config.nomicApiKey) {
    return {
      id: "nomic",
      name: "Nomic embeddings",
      required: true,
      state: "ok",
      detail: `API key configured (${config.nomicModel})`,
    };
  }

  return {
    id: "nomic",
    name: "Nomic embeddings",
    required: true,
    state: "missing",
    detail: "NOMIC_API_KEY is not set",
    hint: "Add NOMIC_API_KEY to backend/.env and restart the backend.",
  };
}

function checkGroq(): ServiceCheck {
  if (config.groqApiKey) {
    return {
      id: "groq",
      name: "Groq LLM",
      required: true,
      state: "ok",
      detail: `API key configured (${config.groqModel})`,
    };
  }

  return {
    id: "groq",
    name: "Groq LLM",
    required: true,
    state: "missing",
    detail: "GROQ_API_KEY is not set",
    hint: "Add GROQ_API_KEY to backend/.env and restart the backend.",
  };
}

function checkBackend(): ServiceCheck {
  return {
    id: "backend",
    name: "Express API",
    required: true,
    state: "ok",
    detail: `Listening on port ${config.port}`,
  };
}

export async function getSystemStatus(): Promise<SystemStatus> {
  const [chroma, data] = await Promise.all([checkChroma(), checkDataDir()]);
  const services: ServiceCheck[] = [
    checkBackend(),
    chroma,
    checkNomic(),
    checkGroq(),
    data,
  ];

  const hasDown = services.some(
    (service) => service.required && (service.state === "down" || service.state === "missing")
  );
  const hasWarning = services.some((service) => service.state === "warning");

  return {
    checkedAt: new Date().toISOString(),
    overall: hasDown ? "degraded" : hasWarning ? "degraded" : "ready",
    services,
  };
}
