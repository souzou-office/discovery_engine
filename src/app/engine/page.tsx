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
        setError(data.error || "エンジンの実行に失敗しました");
        setStatus("error");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "不明なエラー");
      setStatus("error");
    }
  }

  const strategies = [
    {
      value: "negation",
      label: "否定検索",
      desc: "シード論文の主張を否定する論文を検索する",
    },
    {
      value: "same_topic",
      label: "同一トピック検索",
      desc: "同じトピックで異なる結論に達した論文を探す",
    },
    {
      value: "premise_contradiction",
      label: "前提矛盾検索",
      desc: "シード論文の前提を覆す結論を持つ論文を探す",
    },
    {
      value: "temporal",
      label: "時系列矛盾検索",
      desc: "知見を更新・覆した可能性のある論文を探す",
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-white">
            矛盾発見エンジン
          </h1>
          <p className="text-sm text-[var(--muted)] mt-1">
            ReActループによる科学的矛盾の自動探索
          </p>
        </div>
        <StatusIndicator status={status} />
      </div>

      {/* Configuration */}
      <div className="border border-[var(--card-border)] rounded-lg bg-[var(--card)] p-4 space-y-4">
        <h2 className="text-sm font-medium text-white">設定</h2>

        {/* Seed Paper */}
        <div>
          <label className="block text-xs text-[var(--muted)] mb-1">
            シード論文（未選択の場合はランダム）
          </label>
          <select
            value={selectedPaper}
            onChange={(e) => setSelectedPaper(e.target.value)}
            className="w-full px-3 py-2 rounded-md bg-black/30 border border-[var(--card-border)] text-sm text-white focus:outline-none focus:border-indigo-500/50"
          >
            <option value="">ランダム</option>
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
            検索戦略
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
            最大ループ数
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
            ? "ReActループ実行中..."
            : "矛盾発見エンジンを実行"}
        </button>

        {error && (
          <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-xs text-red-400">
            {error}
            {error.includes("OPENAI_API_KEY") || error.includes("API") ? (
              <p className="mt-1 text-[var(--muted)]">
                エンジンを動かすには環境変数にOPENAI_API_KEYを設定してください。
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
            <h2 className="text-sm font-medium text-white mb-2">実行結果</h2>
            <div className="flex gap-6 text-xs text-[var(--muted)]">
              <span>
                発見した問い:{" "}
                <span className="text-white font-medium">
                  {result.questions.length}件
                </span>
              </span>
              <span>
                総ステップ数:{" "}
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
                発見された矛盾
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
