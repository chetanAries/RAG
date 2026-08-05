import { Chroma } from "@langchain/community/vectorstores/chroma";
import { NomicEmbeddings } from "@langchain/nomic";
import { config } from "../config/env.js";

export function createDocumentEmbeddings(): NomicEmbeddings {
  if (!config.nomicApiKey) {
    throw new Error(
      "NOMIC_API_KEY is required. Set it in the environment or .env file."
    );
  }

  return new NomicEmbeddings({
    apiKey: config.nomicApiKey,
    model: config.nomicModel,
    taskType: "search_document",
  });
}

export function createQueryEmbeddings(): NomicEmbeddings {
  if (!config.nomicApiKey) {
    throw new Error(
      "NOMIC_API_KEY is required. Set it in the environment or .env file."
    );
  }

  return new NomicEmbeddings({
    apiKey: config.nomicApiKey,
    model: config.nomicModel,
    taskType: "search_query",
  });
}

export async function getChromaStore(
  embeddings: NomicEmbeddings = createQueryEmbeddings()
): Promise<Chroma> {
  return Chroma.fromExistingCollection(embeddings, {
    collectionName: config.chromaCollection,
    url: config.chromaUrl,
  });
}
