"use client";

import { useEffect, useState } from "react";
import type { Paper, EngineRunResult, EngineStatus } from "@/lib/types";
import { EngineTrace, StatusIndicator } from "@/components/engine-panel";
import { QuestionCard } from "@/components/question-card";

export default function EnginePage() {
  const [papers, setPapers] = useState<Paper[]>([]);
  const [selectedPaper, setSelectedPaper] = useState("");
  const [strategy, setStrategy] = useState("negation");
  const [maxLoops, setMaxLoops] = useState("3");
  const [status, setStatus] = useState<EngineStatus>("idle");
  const [result, setResult] = useState<EngineRunResult | null>(null);
  const [error, setError] = useState("");
  const [expandedQ, setExpandedQ] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/papers")
      .then((r) => r.json())
      .then((data) => {
        if (data.success) setPapers(data.data.papers);
      })
      .catch(() => {});
  }, []);

  async function runEngine() {
    setStatus("running");
    setResult(null);
    setError("");

    try {
      const res = await fetch("/api/engine/run", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          seedPaperId: selectedPaper || undefined,
          strategy,
          maxLoops: parseInt(maxLoops) || 3,
        }),
      });

      const data = await res.json();
      if (data.success) {
        setResult(data.data);
        setStatus(data.data.status);
      } else {
        setError(data.error || "Engine failed");
        setStatus("error");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unknown error");
      setStatus("error");
    }
  }

  const strategies = [
    {
      value: "negation",
      label: "Negation Search",
      desc: "Search for papers that negate the seed paper's claims",
    },
    {
      value: "same_topic",
      label: "Same Topic",
      desc: "Find papers on the same topic with different conclusions",
    },
    {
      value: "premise_contradiction",
      label: "Premise Contradiction",
      desc: "Find papers whose conclusions undermine the seed's premises",
    },
    {
      value: "temporal",
      label: "Temporal",
      desc: "Find papers that may have updated or overturned the findings",
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-white">
            Contradiction Engine
          </h1>
          <p className="text-sm text-[var(--muted)] mt-1">
            ReAct reasoning loop for discovering scientific contradictions
          </p>
        </div>
        <StatusIndicator status={status} />
      </div>

      {/* Configuration */}
      <div className="border border-[var(--card-border)] rounded-lg bg-[var(--card)] p-4 space-y-4">
        <h2 className="text-sm font-medium text-white">Configuration</h2>

        {/* Seed Paper */}
        <div>
          <label className="block text-xs text-[var(--muted)] mb-1">
            Seed Paper (optional - random if not selected)
          </label>
          <select
            value={selectedPaper}
            onChange={(e) => setSelectedPaper(e.target.value)}
            className="w-full px-3 py-2 rounded-md bg-black/30 border border-[var(--card-border)] text-sm text-white focus:outline-none focus:border-indigo-500/50"
          >
            <option value="">Random</option>
            {papers.map((p) => (
              <option key={p.id} value={p.id}>
                [{p.id}] {p.title.slice(0, 80)}...
              </option>
            ))}
          </select>
        </div>

        {/* Strategy */}
        <div>
          <label className="block text-xs text-[var(--muted)] mb-2">
            Search Strategy
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {strategies.map((s) => (
              <button
                key={s.value}
                onClick={() => setStrategy(s.value)}
                className={`text-left p-3 rounded-lg border transition-colors ${
                  strategy === s.value
                    ? "border-indigo-500/50 bg-indigo-500/10"
                    : "border-[var(--card-border)] hover:border-white/20"
                }`}
              >
                <div className="text-xs font-medium text-white">
                  {s.label}
                </div>
                <div className="text-[10px] text-[var(--muted)] mt-0.5">
                  {s.desc}
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Max Loops */}
        <div>
          <label className="block text-xs text-[var(--muted)] mb-1">
            Max Loops
          </label>
          <input
            type="number"
            min="1"
            max="5"
            value={maxLoops}
            onChange={(e) => setMaxLoops(e.target.value)}
            className="w-20 px-3 py-2 rounded-md bg-black/30 border border-[var(--card-border)] text-sm text-white focus:outline-none focus:border-indigo-500/50"
          />
        </div>

        {/* Run Button */}
        <button
          onClick={runEngine}
          disabled={status === "running"}
          className={`w-full py-3 rounded-lg text-sm font-medium text-white transition-all ${
            status === "running"
              ? "bg-indigo-600/50 cursor-not-allowed animate-pulse-glow"
              : "bg-indigo-600 hover:bg-indigo-500"
          }`}
        >
          {status === "running"
            ? "Running ReAct Loop..."
            : "Run Contradiction Engine"}
        </button>

        {error && (
          <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-xs text-red-400">
            {error}
            {error.includes("OPENAI_API_KEY") || error.includes("API") ? (
              <p className="mt-1 text-[var(--muted)]">
                Set OPENAI_API_KEY in environment variables to enable the engine.
              </p>
            ) : null}
          </div>
        )}
      </div>

      {/* Results */}
      {result && (
        <div className="space-y-4">
          {/* Summary */}
          <div className="border border-[var(--card-border)] rounded-lg bg-[var(--card)] p-4">
            <h2 className="text-sm font-medium text-white mb-2">Results</h2>
            <div className="flex gap-6 text-xs text-[var(--muted)]">
              <span>
                Questions found:{" "}
                <span className="text-white font-medium">
                  {result.questions.length}
                </span>
              </span>
              <span>
                Total steps:{" "}
                <span className="text-white font-medium">
                  {result.totalSteps}
                </span>
              </span>
            </div>
          </div>

          {/* Questions */}
          {result.questions.length > 0 && (
            <div className="space-y-3">
              <h3 className="text-sm font-medium text-white">
                Discovered Contradictions
              </h3>
              {result.questions.map((q) => (
                <QuestionCard
                  key={q.id}
                  question={q}
                  expanded={expandedQ === q.id}
                  onToggle={() =>
                    setExpandedQ(expandedQ === q.id ? null : q.id)
                  }
                />
              ))}
            </div>
          )}

          {/* Trace */}
          <EngineTrace steps={result.reasoningTrace} />
        </div>
      )}
    </div>
  );
}
