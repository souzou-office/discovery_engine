import OpenAI from "openai";

let client: OpenAI | null = null;

function getClient(): OpenAI {
  if (!client) {
    client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  }
  return client;
}

/**
 * Compute embedding for a single text using OpenAI API.
 * Uses text-embedding-3-small by default (1536 dimensions).
 */
export async function computeEmbedding(text: string): Promise<number[]> {
  const model = process.env.EMBEDDING_MODEL || "text-embedding-3-small";
  const openai = getClient();

  const response = await openai.embeddings.create({
    model,
    input: text,
  });

  return response.data[0].embedding;
}

/**
 * Compute embeddings for multiple texts in batch.
 */
export async function computeEmbeddings(texts: string[]): Promise<number[][]> {
  if (texts.length === 0) return [];

  const model = process.env.EMBEDDING_MODEL || "text-embedding-3-small";
  const openai = getClient();

  // OpenAI supports batch embedding
  const response = await openai.embeddings.create({
    model,
    input: texts,
  });

  return response.data
    .sort((a, b) => a.index - b.index)
    .map((d) => d.embedding);
}
