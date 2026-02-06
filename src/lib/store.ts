import type { QuestionCandidate } from "./types";

/**
 * In-memory store for generated question candidates.
 * Can be replaced with a database for production.
 */

const questions: Map<string, QuestionCandidate> = new Map();

export function addQuestion(question: QuestionCandidate): void {
  questions.set(question.id, question);
}

export function getQuestion(id: string): QuestionCandidate | undefined {
  return questions.get(id);
}

export function getAllQuestions(): QuestionCandidate[] {
  return Array.from(questions.values()).sort(
    (a, b) => b.contradictionScore - a.contradictionScore
  );
}

export function getQuestionCount(): number {
  return questions.size;
}

export function clearQuestions(): void {
  questions.clear();
}
