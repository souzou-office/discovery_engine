"use client";

import { useEffect, useState, useCallback } from "react";
import type { QuestionCandidate } from "@/lib/types";
import { QuestionCard } from "@/components/question-card";

export default function QuestionsPage() {
  const [questions, setQuestions] = useState<QuestionCandidate[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [filter, setFilter] = useState<"all" | "novel" | "high">("all");

  const loadQuestions = useCallback(async () => {
    try {
      const res = await fetch("/api/questions");
      const data = await res.json();
      if (data.success) {
        setQuestions(data.data.questions);
      }
    } catch {
      // Handle silently
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadQuestions();
  }, [loadQuestions]);

  const filtered = questions.filter((q) => {
    if (filter === "novel") return q.noveltyIndicator;
    if (filter === "high") return q.contradictionScore >= 0.7;
    return true;
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-white">問い候補一覧</h1>
          <p className="text-sm text-[var(--muted)] mt-1">
            {questions.length}件の問いが生成済み
          </p>
        </div>
        <button
          onClick={() => {
            setLoading(true);
            loadQuestions();
          }}
          className="px-3 py-1.5 rounded-md text-xs text-[var(--muted)] hover:text-white border border-[var(--card-border)] hover:border-white/20 transition-colors"
        >
          更新
        </button>
      </div>

      {/* Filters */}
      <div className="flex gap-2">
        {(["all", "novel", "high"] as const).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-3 py-1.5 rounded-md text-xs transition-colors ${
              filter === f
                ? "bg-indigo-500/20 text-indigo-300"
                : "text-[var(--muted)] hover:text-white hover:bg-white/5"
            }`}
          >
            {f === "all"
              ? "すべて"
              : f === "novel"
                ? "新規発見のみ"
                : "高スコア"}
          </button>
        ))}
      </div>

      {/* Questions List */}
      {loading ? (
        <p className="text-sm text-[var(--muted)]">読み込み中...</p>
      ) : filtered.length === 0 ? (
        <div className="border border-[var(--card-border)] rounded-lg bg-[var(--card)] p-8 text-center">
          <p className="text-sm text-[var(--muted)]">
            {questions.length === 0
              ? "まだ問いが生成されていません。先にエンジンを実行してください。"
              : "現在のフィルタに一致する問いがありません。"}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((q) => (
            <QuestionCard
              key={q.id}
              question={q}
              expanded={expandedId === q.id}
              onToggle={() =>
                setExpandedId(expandedId === q.id ? null : q.id)
              }
            />
          ))}
        </div>
      )}
    </div>
  );
}
