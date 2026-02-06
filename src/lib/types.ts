// ===== Paper Types =====

export interface Paper {
  id: string; // ArXiv ID (e.g., "2301.12345")
  title: string;
  authors: string[];
  abstract: string;
  categories: string[];
  published: string; // ISO date string
  updated: string;
  url: string;
}

export interface PaperWithEmbedding extends Paper {
  embedding: number[];
}

// ===== Engine Types =====

export type PatternType =
  | "contradiction"
  | "analogy"
  | "integration"
  | "reversal"
  | "anomaly";

export interface ReActStep {
  type: "thought" | "action" | "observation";
  content: string;
  timestamp: string;
}

export interface QuestionCandidate {
  id: string;
  question: string;
  patternType: PatternType;
  sourcePapers: string[]; // ArXiv IDs
  claimA: string;
  claimB: string;
  contradictionScore: number; // 0.0 - 1.0
  reasoningTrace: ReActStep[];
  noveltyIndicator: boolean;
  createdAt: string;
}

// ===== Search Types =====

export interface SearchResult {
  paper: Paper;
  score: number; // cosine similarity
}

// ===== API Response Types =====

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}

// ===== Engine Status =====

export type EngineStatus = "idle" | "running" | "completed" | "error";

export interface EngineRunRequest {
  seedPaperId?: string;
  strategy: "negation" | "same_topic" | "premise_contradiction" | "temporal";
  maxLoops?: number;
}

export interface EngineRunResult {
  status: EngineStatus;
  questions: QuestionCandidate[];
  totalSteps: number;
  reasoningTrace: ReActStep[];
}
