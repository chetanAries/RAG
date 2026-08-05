import fs from "node:fs/promises";
import path from "node:path";
import { config } from "../config/env.js";
import { isChromaReachable } from "./chroma.js";
import type { ServiceCheck, SystemStatus } from "../types/status.js";

async function checkChroma(): Promise<ServiceCheck> {
  const reachable = await isChromaReachable();
  if (reachable) {
    return {
      id: "chroma",
      name: "ChromaDB",
      required: true,
      state: "ok",
      detail: `Reachable at ${config.chromaUrl}`,
    };
  }

  return {
    id: "chroma",
    name: "ChromaDB",
    required: true,
    state: "down",
    detail: `Not reachable at ${config.chromaUrl}`,
    hint: `Start ChromaDB and ensure CHROMA_URL points to it (current: ${config.chromaUrl}).`,
  };
}

async function checkDataDir(): Promise<ServiceCheck> {
  try {
    const stats = await fs.stat(config.dataFolder);
    if (!stats.isDirectory()) {
      return {
        id: "data",
        name: "Data folder",
        required: true,
        state: "missing",
        detail: `Path is not a directory: ${config.dataFolder}`,
        hint: "Set DATA_FOLDER or create the RAG DATA folder.",
      };
    }

    const pdfCount = await countPdfs(config.dataFolder);
    if (pdfCount === 0) {
      return {
        id: "data",
        name: "Data folder",
        required: true,
        state: "warning",
        detail: `Folder found, but no PDFs yet (${config.dataFolder})`,
        hint: "Add .pdf files into the data folder before ingest.",
      };
    }

    return {
      id: "data",
      name: "Data folder",
      required: true,
      state: "ok",
      detail: `${pdfCount} PDF file${pdfCount === 1 ? "" : "s"} in ${config.dataFolder}`,
    };
  } catch {
    return {
      id: "data",
      name: "Data folder",
      required: true,
      state: "missing",
      detail: `Folder not found: ${config.dataFolder}`,
      hint: "Create the data folder and add PDFs. Set DATA_FOLDER if needed.",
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
