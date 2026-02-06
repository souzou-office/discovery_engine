import { NextRequest, NextResponse } from "next/server";
import { computeEmbedding } from "@/lib/embeddings";
import { preprocessText } from "@/lib/preprocessor";
import { searchByEmbedding, getPaperCount, addPapers } from "@/lib/vector-store";
import { loadDemoData } from "@/lib/demo-data";

/**
 * POST /api/papers/search - Vector similarity search
 */
export async function POST(request: NextRequest) {
  try {
    // Auto-load demo data if store is empty
    if (getPaperCount() === 0) {
      addPapers(loadDemoData());
    }

    const body = await request.json();
    const { query, topK = 5 } = body;

    if (!query || typeof query !== "string") {
      return NextResponse.json(
        { success: false, error: "Query is required" },
        { status: 400 }
      );
    }

    const cleanQuery = preprocessText(query);

    let queryEmbedding: number[];
    try {
      queryEmbedding = await computeEmbedding(cleanQuery);
    } catch {
      // Fallback: mock embedding for demo
      const dim = 16;
      const emb: number[] = [];
      let hash = 0;
      for (let i = 0; i < cleanQuery.length; i++) {
        hash = (hash * 31 + cleanQuery.charCodeAt(i)) & 0x7fffffff;
      }
      for (let i = 0; i < dim; i++) {
        hash = (hash * 1103515245 + 12345) & 0x7fffffff;
        emb.push((hash / 0x7fffffff) * 2 - 1);
      }
      const mag = Math.sqrt(emb.reduce((s, v) => s + v * v, 0));
      queryEmbedding = emb.map((v) => v / mag);
    }

    const results = searchByEmbedding(queryEmbedding, topK);

    return NextResponse.json({
      success: true,
      data: { results, query: cleanQuery },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json(
      { success: false, error: message },
      { status: 500 }
    );
  }
}
