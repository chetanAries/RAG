import { ChatGroq } from "@langchain/groq";
import { HumanMessage, SystemMessage } from "@langchain/core/messages";
import { config } from "../config/env.js";
import type { QueryResult, RetrievedChunk } from "../types/query.js";
import {
  createQueryEmbeddings,
  getChromaStore,
} from "./vectorstore.js";

function buildPrompt(query: string, chunks: RetrievedChunk[]): string {
  const context = chunks
    .map(
      (chunk, index) =>
        `[Chunk ${index + 1}]\n${chunk.content}`
    )
    .join("\n\n");

  return [
    "You are a helpful assistant that answers questions using only the provided context.",
    "If the context does not contain enough information, say you do not know.",
    "Do not invent facts that are not supported by the context.",
    "",
    "Context:",
    context || "(no relevant context found)",
    "",
    `Question: ${query}`,
    "",
    "Answer:",
  ].join("\n");
}

function createGroqClient(): ChatGroq {
  if (!config.groqApiKey) {
    throw new Error(
      "GROQ_API_KEY is required. Set it in the environment or .env file."
    );
  }

  return new ChatGroq({
    apiKey: config.groqApiKey,
    model: config.groqModel,
    temperature: 0,
  });
}

export async function runQuery(query: string): Promise<QueryResult> {
  const trimmed = query.trim();
  if (!trimmed) {
    throw new Error("Query must be a non-empty string.");
  }

  const embeddings = createQueryEmbeddings();
  const vectorStore = await getChromaStore(embeddings);

  const results = await vectorStore.similaritySearchWithScore(
    trimmed,
    config.queryTopK
  );

  const chunks: RetrievedChunk[] = results.map(([doc, score]) => ({
    content: doc.pageContent,
    metadata: doc.metadata ?? {},
    score: typeof score === "number" ? score : null,
  }));

  const prompt = buildPrompt(trimmed, chunks);
  const llm = createGroqClient();

  const response = await llm.invoke([
    new SystemMessage(
      "You answer questions strictly from the provided context. Be concise and accurate."
    ),
    new HumanMessage(prompt),
  ]);

  const answer =
    typeof response.content === "string"
      ? response.content
      : JSON.stringify(response.content);

  return {
    query: trimmed,
    answer,
    chunks,
    prompt,
  };
}
