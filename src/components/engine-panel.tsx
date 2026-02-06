"use client";

import type { ReActStep } from "@/lib/types";

export function EngineTrace({ steps }: { steps: ReActStep[] }) {
  if (steps.length === 0) return null;

  return (
    <div className="border border-[var(--card-border)] rounded-lg bg-[var(--card)] overflow-hidden">
      <div className="px-4 py-3 border-b border-[var(--card-border)]">
        <h3 className="text-sm font-medium text-white">
          ReAct Reasoning Trace
        </h3>
        <p className="text-[10px] text-[var(--muted)] mt-0.5">
          {steps.length} steps
        </p>
      </div>
      <div className="p-4 space-y-3 max-h-[500px] overflow-y-auto">
        {steps.map((step, i) => (
          <div key={i} className="trace-step flex gap-3">
            <div className="shrink-0 mt-0.5">
              <span
                className={`inline-block w-2 h-2 rounded-full ${
                  step.type === "thought"
                    ? "bg-yellow-400"
                    : step.type === "action"
                      ? "bg-blue-400"
                      : "bg-green-400"
                }`}
              />
            </div>
            <div className="flex-1 min-w-0">
              <span
                className={`text-[10px] font-mono font-medium uppercase ${
                  step.type === "thought"
                    ? "text-yellow-400"
                    : step.type === "action"
                      ? "text-blue-400"
                      : "text-green-400"
                }`}
              >
                {step.type}
              </span>
              <p className="text-xs text-[var(--muted)] mt-0.5 whitespace-pre-wrap leading-relaxed">
                {step.content}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function StatusIndicator({
  status,
}: {
  status: "idle" | "running" | "completed" | "error";
}) {
  const config = {
    idle: { color: "bg-gray-400", label: "Idle" },
    running: { color: "bg-blue-400 animate-pulse", label: "Running" },
    completed: { color: "bg-green-400", label: "Completed" },
    error: { color: "bg-red-400", label: "Error" },
  };

  const { color, label } = config[status];

  return (
    <div className="flex items-center gap-2">
      <span className={`w-2 h-2 rounded-full ${color}`} />
      <span className="text-xs text-[var(--muted)]">{label}</span>
    </div>
  );
}
