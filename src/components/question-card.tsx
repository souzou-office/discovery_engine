import type { QuestionCandidate } from "@/lib/types";

function ScoreBadge({ score }: { score: number }) {
  let color = "text-red-400 bg-red-500/10";
  if (score >= 0.7) color = "text-red-400 bg-red-500/10";
  else if (score >= 0.4) color = "text-yellow-400 bg-yellow-500/10";
  else color = "text-green-400 bg-green-500/10";

  return (
    <span className={`text-xs font-mono px-2 py-0.5 rounded ${color}`}>
      {score.toFixed(2)}
    </span>
  );
}

export function QuestionCard({
  question,
  expanded,
  onToggle,
}: {
  question: QuestionCandidate;
  expanded?: boolean;
  onToggle?: () => void;
}) {
  return (
    <div
      className="border border-[var(--card-border)] rounded-lg bg-[var(--card)] animate-fade-in overflow-hidden"
      onClick={onToggle}
    >
      <div className="p-4 cursor-pointer">
        <div className="flex items-start justify-between gap-3">
          <h3 className="text-sm font-medium text-white leading-snug flex-1">
            {question.question}
          </h3>
          <div className="flex items-center gap-2 shrink-0">
            {question.noveltyIndicator && (
              <span className="text-[10px] px-1.5 py-0.5 rounded bg-purple-500/20 text-purple-300">
                NOVEL
              </span>
            )}
            <ScoreBadge score={question.contradictionScore} />
          </div>
        </div>
        <div className="mt-3 space-y-2">
          <div className="text-xs">
            <span className="text-indigo-400 font-medium">Claim A: </span>
            <span className="text-[var(--muted)]">{question.claimA}</span>
          </div>
          <div className="text-xs">
            <span className="text-pink-400 font-medium">Claim B: </span>
            <span className="text-[var(--muted)]">{question.claimB}</span>
          </div>
        </div>
        <div className="flex items-center gap-2 mt-3 text-[10px] text-[var(--muted)]">
          <span className="px-1.5 py-0.5 rounded bg-white/5">
            {question.patternType}
          </span>
          <span>
            Papers: {question.sourcePapers.join(", ")}
          </span>
        </div>
      </div>

      {expanded && question.reasoningTrace.length > 0 && (
        <div className="border-t border-[var(--card-border)] p-4 bg-black/20">
          <h4 className="text-xs font-medium text-[var(--muted)] mb-2">
            Reasoning Trace
          </h4>
          <div className="space-y-2 max-h-80 overflow-y-auto">
            {question.reasoningTrace.map((step, i) => (
              <div key={i} className="trace-step text-xs">
                <span
                  className={`font-mono font-medium ${
                    step.type === "thought"
                      ? "text-yellow-400"
                      : step.type === "action"
                        ? "text-blue-400"
                        : "text-green-400"
                  }`}
                >
                  [{step.type.toUpperCase()}]
                </span>{" "}
                <span className="text-[var(--muted)] whitespace-pre-wrap">
                  {step.content}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
