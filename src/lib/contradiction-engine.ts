import OpenAI from "openai";
import type {
  Paper,
  QuestionCandidate,
  ReActStep,
  EngineRunResult,
  SearchResult,
} from "./types";
import { computeEmbedding } from "./embeddings";
import { searchByEmbedding, getPaper, getAllPapers } from "./vector-store";
import { preprocessText } from "./preprocessor";
import { addQuestion } from "./store";

const MAX_LOOPS = 3;

function getOpenAI(): OpenAI {
  return new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
}

function generateId(): string {
  return `q_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

function now(): string {
  return new Date().toISOString();
}

/**
 * Call the LLM for reasoning steps.
 */
async function llmCall(systemPrompt: string, userPrompt: string): Promise<string> {
  const openai = getOpenAI();
  const model = process.env.OPENAI_MODEL || "gpt-4o-mini";

  const response = await openai.chat.completions.create({
    model,
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: userPrompt },
    ],
    temperature: 0.7,
    max_tokens: 1500,
  });

  return response.choices[0]?.message?.content || "";
}

/**
 * Extract claims from a paper's abstract using LLM.
 */
async function extractClaims(paper: Paper): Promise<string[]> {
  const response = await llmCall(
    `You are a scientific claim extractor. Given a physics paper abstract, extract the key claims or conclusions as a JSON array of strings. Each claim should be a self-contained statement. Return ONLY a JSON array, no other text.`,
    `Title: ${paper.title}\n\nAbstract: ${paper.abstract}`
  );

  try {
    const cleaned = response.replace(/```json?\n?/g, "").replace(/```/g, "").trim();
    return JSON.parse(cleaned);
  } catch {
    // Fallback: split by sentences
    return preprocessText(paper.abstract)
      .split(/[.!?]+/)
      .map((s) => s.trim())
      .filter((s) => s.length > 30);
  }
}

/**
 * Generate a negation query for vector search.
 */
async function generateSearchQuery(
  claim: string,
  strategy: string
): Promise<string> {
  const strategyPrompts: Record<string, string> = {
    negation: `Generate a search query that would find papers contradicting or negating this claim. Return ONLY the search query text, nothing else.\n\nClaim: "${claim}"`,
    same_topic: `Generate a search query to find papers on the same topic that might reach different conclusions. Return ONLY the search query text, nothing else.\n\nClaim: "${claim}"`,
    premise_contradiction: `Generate a search query to find papers whose conclusions would undermine the premises of this claim. Return ONLY the search query text, nothing else.\n\nClaim: "${claim}"`,
    temporal: `Generate a search query to find recent papers that may have updated or overturned this finding. Return ONLY the search query text, nothing else.\n\nClaim: "${claim}"`,
  };

  const prompt = strategyPrompts[strategy] || strategyPrompts.negation;
  return llmCall("You are a scientific search query generator.", prompt);
}

/**
 * Evaluate if two claims are contradictory and generate a question.
 */
async function evaluateContradiction(
  paperA: Paper,
  claimA: string,
  paperB: Paper,
  claimB: string
): Promise<{ isContradiction: boolean; score: number; question: string; reasoning: string }> {
  const response = await llmCall(
    `You are an expert at identifying scientific contradictions. Analyze whether two claims from different papers contradict each other. Respond in JSON format with these fields:
- "isContradiction": boolean
- "score": number between 0.0 and 1.0 indicating contradiction severity
- "question": a scientific question that arises from this potential contradiction
- "reasoning": brief explanation of why this is or isn't a contradiction
Return ONLY valid JSON.`,
    `Paper A: "${paperA.title}"
Claim A: "${claimA}"

Paper B: "${paperB.title}"
Claim B: "${claimB}"

Are these claims contradictory? If so, what scientific question arises from this contradiction?`
  );

  try {
    const cleaned = response.replace(/```json?\n?/g, "").replace(/```/g, "").trim();
    return JSON.parse(cleaned);
  } catch {
    return {
      isContradiction: false,
      score: 0,
      question: "",
      reasoning: "Failed to parse LLM response",
    };
  }
}

/**
 * Run the contradiction discovery engine using a ReAct loop.
 */
export async function runContradictionEngine(params: {
  seedPaperId?: string;
  strategy?: string;
  maxLoops?: number;
}): Promise<EngineRunResult> {
  const { strategy = "negation", maxLoops = MAX_LOOPS } = params;
  const trace: ReActStep[] = [];
  const questions: QuestionCandidate[] = [];

  // Select seed paper
  let seedPaper: Paper | undefined;
  if (params.seedPaperId) {
    const paperWithEmb = getPaper(params.seedPaperId);
    if (paperWithEmb) {
      const { embedding: _, ...paper } = paperWithEmb;
      seedPaper = paper;
    }
  }

  if (!seedPaper) {
    const allPapers = getAllPapers();
    if (allPapers.length === 0) {
      return {
        status: "error",
        questions: [],
        totalSteps: 0,
        reasoningTrace: [
          {
            type: "thought",
            content: "No papers in the index. Please fetch papers first.",
            timestamp: now(),
          },
        ],
      };
    }
    seedPaper = allPapers[Math.floor(Math.random() * allPapers.length)];
  }

  trace.push({
    type: "thought",
    content: `Selected seed paper: "${seedPaper.title}" (${seedPaper.id}). Will extract claims and search for contradictions using ${strategy} strategy.`,
    timestamp: now(),
  });

  // Extract claims from seed paper
  const claims = await extractClaims(seedPaper);

  trace.push({
    type: "observation",
    content: `Extracted ${claims.length} claims from seed paper: ${claims.map((c, i) => `\n${i + 1}. ${c}`).join("")}`,
    timestamp: now(),
  });

  // ReAct loop for each claim
  for (let loop = 0; loop < Math.min(maxLoops, claims.length); loop++) {
    const claim = claims[loop];

    // Thought: plan search
    trace.push({
      type: "thought",
      content: `Analyzing claim ${loop + 1}: "${claim}". Will generate search query to find potentially contradicting papers.`,
      timestamp: now(),
    });

    // Action: generate search query and search
    const searchQuery = await generateSearchQuery(claim, strategy);
    trace.push({
      type: "action",
      content: `Searching vector index with query: "${searchQuery}"`,
      timestamp: now(),
    });

    const queryEmbedding = await computeEmbedding(searchQuery);
    const searchResults: SearchResult[] = searchByEmbedding(
      queryEmbedding,
      5,
      [seedPaper.id]
    );

    trace.push({
      type: "observation",
      content: `Found ${searchResults.length} candidate papers: ${searchResults.map((r) => `\n- "${r.paper.title}" (score: ${r.score.toFixed(3)})`).join("")}`,
      timestamp: now(),
    });

    // Evaluate each candidate for contradiction
    for (const result of searchResults.slice(0, 3)) {
      trace.push({
        type: "thought",
        content: `Evaluating potential contradiction between seed paper and "${result.paper.title}"...`,
        timestamp: now(),
      });

      // Extract claims from candidate paper
      const candidateClaims = await extractClaims(result.paper);
      if (candidateClaims.length === 0) continue;

      // Check the most relevant claim
      const candidateClaim = candidateClaims[0];
      const evaluation = await evaluateContradiction(
        seedPaper,
        claim,
        result.paper,
        candidateClaim
      );

      if (evaluation.isContradiction && evaluation.score >= 0.3) {
        const question: QuestionCandidate = {
          id: generateId(),
          question: evaluation.question,
          patternType: "contradiction",
          sourcePapers: [seedPaper.id, result.paper.id],
          claimA: claim,
          claimB: candidateClaim,
          contradictionScore: evaluation.score,
          reasoningTrace: [...trace],
          noveltyIndicator: evaluation.score >= 0.7,
          createdAt: now(),
        };

        questions.push(question);
        addQuestion(question);

        trace.push({
          type: "observation",
          content: `CONTRADICTION FOUND (score: ${evaluation.score.toFixed(2)}): ${evaluation.question}\nReasoning: ${evaluation.reasoning}`,
          timestamp: now(),
        });
      } else {
        trace.push({
          type: "observation",
          content: `No significant contradiction found with "${result.paper.title}" (score: ${evaluation.score.toFixed(2)}). ${evaluation.reasoning}`,
          timestamp: now(),
        });
      }
    }
  }

  trace.push({
    type: "thought",
    content: `Engine completed. Found ${questions.length} potential contradiction(s) from ${claims.length} claims analyzed.`,
    timestamp: now(),
  });

  return {
    status: "completed",
    questions,
    totalSteps: trace.length,
    reasoningTrace: trace,
  };
}
