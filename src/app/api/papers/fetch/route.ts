import { NextRequest, NextResponse } from "next/server";
import { fetchArxivPapers } from "@/lib/arxiv";
import { preprocessText } from "@/lib/preprocessor";
import { computeEmbeddings } from "@/lib/embeddings";
import { addPapers } from "@/lib/vector-store";
import type { PaperWithEmbedding } from "@/lib/types";

/**
 * POST /api/papers/fetch - Fetch papers from ArXiv and index them
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      categories = ["hep-th", "gr-qc", "quant-ph"],
      query,
      maxResults = 20,
    } = body;

    // Fetch from ArXiv
    const papers = await fetchArxivPapers({ categories, query, maxResults });

    if (papers.length === 0) {
      return NextResponse.json({
        success: true,
        data: { indexed: 0, message: "No papers found for the given query." },
      });
    }

    // Preprocess abstracts
    const cleanTexts = papers.map((p) =>
      preprocessText(`${p.title}. ${p.abstract}`)
    );

    // Compute embeddings
    let embeddings: number[][];
    try {
      embeddings = await computeEmbeddings(cleanTexts);
    } catch (error) {
      // If OpenAI API is not configured, use mock embeddings
      const dim = 16;
      embeddings = cleanTexts.map((text) => {
        const emb: number[] = [];
        let hash = 0;
        for (let i = 0; i < text.length; i++) {
          hash = (hash * 31 + text.charCodeAt(i)) & 0x7fffffff;
        }
        for (let i = 0; i < dim; i++) {
          hash = (hash * 1103515245 + 12345) & 0x7fffffff;
          emb.push((hash / 0x7fffffff) * 2 - 1);
        }
        const mag = Math.sqrt(emb.reduce((s, v) => s + v * v, 0));
        return emb.map((v) => v / mag);
      });
    }

    // Combine papers with embeddings
    const papersWithEmbeddings: PaperWithEmbedding[] = papers.map((paper, i) => ({
      ...paper,
      embedding: embeddings[i],
    }));

    // Add to vector store
    addPapers(papersWithEmbeddings);

    return NextResponse.json({
      success: true,
      data: {
        indexed: papersWithEmbeddings.length,
        papers: papers.map((p) => ({ id: p.id, title: p.title })),
      },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json(
      { success: false, error: message },
      { status: 500 }
    );
  }
}
