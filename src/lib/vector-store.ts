import type { Paper, PaperWithEmbedding, SearchResult } from "./types";

/**
 * In-memory vector store with cosine similarity search.
 *
 * For PoC on Vercel, this stores papers and embeddings in memory.
 * Can be replaced with Pinecone, Qdrant, pgvector, etc. for production.
 */

// Global in-memory store (persists across requests in the same serverless instance)
const papers: Map<string, PaperWithEmbedding> = new Map();

function dotProduct(a: number[], b: number[]): number {
  let sum = 0;
  for (let i = 0; i < a.length; i++) {
    sum += a[i] * b[i];
  }
  return sum;
}

function magnitude(v: number[]): number {
  let sum = 0;
  for (let i = 0; i < v.length; i++) {
    sum += v[i] * v[i];
  }
  return Math.sqrt(sum);
}

function cosineSimilarity(a: number[], b: number[]): number {
  const magA = magnitude(a);
  const magB = magnitude(b);
  if (magA === 0 || magB === 0) return 0;
  return dotProduct(a, b) / (magA * magB);
}

export function addPaper(paper: PaperWithEmbedding): void {
  papers.set(paper.id, paper);
}

export function addPapers(newPapers: PaperWithEmbedding[]): void {
  for (const paper of newPapers) {
    papers.set(paper.id, paper);
  }
}

export function getPaper(id: string): PaperWithEmbedding | undefined {
  return papers.get(id);
}

export function getAllPapers(): Paper[] {
  return Array.from(papers.values()).map(({ embedding: _, ...paper }) => paper);
}

export function getPaperCount(): number {
  return papers.size;
}

/**
 * Search for papers similar to the query embedding.
 */
export function searchByEmbedding(
  queryEmbedding: number[],
  topK: number = 10,
  excludeIds: string[] = []
): SearchResult[] {
  const excludeSet = new Set(excludeIds);
  const results: SearchResult[] = [];

  for (const [id, paper] of papers) {
    if (excludeSet.has(id)) continue;

    const score = cosineSimilarity(queryEmbedding, paper.embedding);
    const { embedding: _, ...paperWithoutEmbedding } = paper;
    results.push({ paper: paperWithoutEmbedding, score });
  }

  results.sort((a, b) => b.score - a.score);
  return results.slice(0, topK);
}

/**
 * Search for papers by category.
 */
export function searchByCategory(category: string): Paper[] {
  const results: Paper[] = [];
  for (const paper of papers.values()) {
    if (paper.categories.includes(category)) {
      const { embedding: _, ...paperWithoutEmbedding } = paper;
      results.push(paperWithoutEmbedding);
    }
  }
  return results;
}

/**
 * Clear all papers from the store.
 */
export function clearStore(): void {
  papers.clear();
}

/**
 * Export all papers with embeddings (for persistence).
 */
export function exportStore(): PaperWithEmbedding[] {
  return Array.from(papers.values());
}

/**
 * Import papers with embeddings (for loading persisted data).
 */
export function importStore(data: PaperWithEmbedding[]): void {
  papers.clear();
  for (const paper of data) {
    papers.set(paper.id, paper);
  }
}
