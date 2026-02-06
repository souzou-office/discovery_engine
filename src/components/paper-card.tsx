import type { Paper } from "@/lib/types";

export function PaperCard({
  paper,
  score,
  onSelect,
}: {
  paper: Paper;
  score?: number;
  onSelect?: (id: string) => void;
}) {
  return (
    <div
      className="border border-[var(--card-border)] rounded-lg p-4 bg-[var(--card)] hover:border-indigo-500/30 transition-colors cursor-pointer animate-fade-in"
      onClick={() => onSelect?.(paper.id)}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <h3 className="text-sm font-medium text-white leading-snug line-clamp-2">
            {paper.title}
          </h3>
          <p className="text-xs text-[var(--muted)] mt-1">
            {paper.authors.slice(0, 3).join(", ")}
            {paper.authors.length > 3 && " et al."}
          </p>
        </div>
        {score !== undefined && (
          <span className="shrink-0 text-xs font-mono px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-300">
            {score.toFixed(3)}
          </span>
        )}
      </div>
      <p className="text-xs text-[var(--muted)] mt-2 line-clamp-3 leading-relaxed">
        {paper.abstract}
      </p>
      <div className="flex items-center gap-2 mt-3">
        {paper.categories.slice(0, 3).map((cat) => (
          <span
            key={cat}
            className="text-[10px] px-1.5 py-0.5 rounded bg-white/5 text-[var(--muted)]"
          >
            {cat}
          </span>
        ))}
        <span className="text-[10px] text-[var(--muted)] ml-auto">
          {paper.id}
        </span>
      </div>
    </div>
  );
}
