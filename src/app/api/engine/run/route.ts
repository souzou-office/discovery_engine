import { NextRequest, NextResponse } from "next/server";
import { runContradictionEngine } from "@/lib/contradiction-engine";
import { getPaperCount, addPapers } from "@/lib/vector-store";
import { loadDemoData } from "@/lib/demo-data";

export const maxDuration = 60; // Allow up to 60s for Vercel Pro

/**
 * POST /api/engine/run - Run the contradiction discovery engine
 */
export async function POST(request: NextRequest) {
  try {
    // Auto-load demo data if store is empty
    if (getPaperCount() === 0) {
      addPapers(loadDemoData());
    }

    const body = await request.json();
    const { seedPaperId, strategy = "negation", maxLoops = 3 } = body;

    const result = await runContradictionEngine({
      seedPaperId,
      strategy,
      maxLoops,
    });

    return NextResponse.json({
      success: true,
      data: result,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json(
      { success: false, error: message },
      { status: 500 }
    );
  }
}
