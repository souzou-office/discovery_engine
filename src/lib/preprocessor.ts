/**
 * Text preprocessor for scientific papers.
 *
 * Core insight: In physics papers, the meaning of equations is always
 * also described in natural language. Stripping LaTeX math and keeping
 * only text preserves sufficient semantic information for embedding
 * while dramatically reducing noise and cost.
 */

/** Remove inline math ($...$) */
function stripInlineMath(text: string): string {
  return text.replace(/\$[^$]+\$/g, " ");
}

/** Remove display math (\\[...\\], \\(...\\), \begin{equation}...\end{equation}) */
function stripDisplayMath(text: string): string {
  let result = text;
  result = result.replace(/\\\[[\s\S]*?\\\]/g, " ");
  result = result.replace(/\\\([\s\S]*?\\\)/g, " ");
  result = result.replace(/\\begin\{(?:equation|align|gather|multline)\*?\}[\s\S]*?\\end\{(?:equation|align|gather|multline)\*?\}/g, " ");
  return result;
}

/** Remove LaTeX commands like \cite{}, \ref{}, \textbf{}, etc. */
function stripLatexCommands(text: string): string {
  let result = text;
  // Remove \command{content} - keep content for text formatting commands
  result = result.replace(/\\(?:textbf|textit|emph|text|mathrm)\{([^}]*)\}/g, "$1");
  // Remove \command{content} - discard content for ref/cite commands
  result = result.replace(/\\(?:cite|ref|label|eqref|footnote)\{[^}]*\}/g, " ");
  // Remove remaining \commands
  result = result.replace(/\\[a-zA-Z]+/g, " ");
  return result;
}

/** Normalize whitespace */
function normalizeWhitespace(text: string): string {
  return text.replace(/\s+/g, " ").trim();
}

/** Main preprocessing pipeline */
export function preprocessText(text: string): string {
  let result = text;
  result = stripDisplayMath(result);
  result = stripInlineMath(result);
  result = stripLatexCommands(result);
  result = normalizeWhitespace(result);
  return result;
}

/** Extract key claims from preprocessed abstract text */
export function extractSentences(text: string): string[] {
  return text
    .split(/[.!?]+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 20);
}
