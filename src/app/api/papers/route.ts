import { NextResponse } from "next/server";
import { getAllPapers, getPaperCount, addPapers } from "@/lib/vector-store";
import { loadDemoData } from "@/lib/demo-data";

/**
 * GET /api/papers - List all indexed papers
 */
export async function GET() {
  // Auto-load demo data if store is empty
  if (getPaperCount() === 0) {
    addPapers(loadDemoData());
  }

  const papers = getAllPapers();
  return NextResponse.json({
    success: true,
    data: {
      papers,
      total: papers.length,
    },
  });
}
