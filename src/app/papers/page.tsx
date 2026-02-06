"use client";

import { useEffect, useState } from "react";
import type { Paper } from "@/lib/types";
import { PaperCard } from "@/components/paper-card";

export default function PapersPage() {
  const [papers, setPapers] = useState<Paper[]>([]);
  const [loading, setLoading] = useState(true);
  const [fetchLoading, setFetchLoading] = useState(false);
  const [searchLoading, setSearchLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<
    { paper: Paper; score: number }[] | null
  >(null);
  const [fetchQuery, setFetchQuery] = useState("");
  const [fetchCount, setFetchCount] = useState("10");
  const [fetchMessage, setFetchMessage] = useState("");

  useEffect(() => {
    loadPapers();
  }, []);

  async function loadPapers() {
    try {
      const res = await fetch("/api/papers");
      const data = await res.json();
      if (data.success) {
        setPapers(data.data.papers);
      }
    } catch {
      // Handle silently
    } finally {
      setLoading(false);
    }
  }

  async function handleFetch() {
    setFetchLoading(true);
    setFetchMessage("");
    try {
      const res = await fetch("/api/papers/fetch", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          query: fetchQuery || undefined,
          maxResults: parseInt(fetchCount) || 10,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setFetchMessage(`${data.data.indexed}件の論文をインデックスしました。`);
        await loadPapers();
      } else {
        setFetchMessage(`Error: ${data.error}`);
      }
    } catch (err) {
      setFetchMessage(`Error: ${err instanceof Error ? err.message : "Unknown"}`);
    } finally {
      setFetchLoading(false);
    }
  }

  async function handleSearch() {
    if (!searchQuery.trim()) return;
    setSearchLoading(true);
    try {
      const res = await fetch("/api/papers/search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: searchQuery, topK: 5 }),
      });
      const data = await res.json();
      if (data.success) {
        setSearchResults(data.data.results);
      }
    } catch {
      // Handle silently
    } finally {
      setSearchLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-white">論文一覧</h1>
        <p className="text-sm text-[var(--muted)] mt-1">
          インデックス済み: {papers.length}件
        </p>
      </div>

      {/* Fetch from ArXiv */}
      <div className="border border-[var(--card-border)] rounded-lg bg-[var(--card)] p-4">
        <h2 className="text-sm font-medium text-white mb-3">
          ArXivから論文を取得
        </h2>
        <div className="flex flex-col sm:flex-row gap-2">
          <input
            type="text"
            placeholder="検索クエリ（例: 'dark matter', 'quantum gravity'）"
            value={fetchQuery}
            onChange={(e) => setFetchQuery(e.target.value)}
            className="flex-1 px-3 py-2 rounded-md bg-black/30 border border-[var(--card-border)] text-sm text-white placeholder-[var(--muted)] focus:outline-none focus:border-indigo-500/50"
          />
          <input
            type="number"
            placeholder="件数"
            value={fetchCount}
            onChange={(e) => setFetchCount(e.target.value)}
            className="w-20 px-3 py-2 rounded-md bg-black/30 border border-[var(--card-border)] text-sm text-white focus:outline-none focus:border-indigo-500/50"
          />
          <button
            onClick={handleFetch}
            disabled={fetchLoading}
            className="px-4 py-2 rounded-md bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-sm text-white font-medium transition-colors shrink-0"
          >
            {fetchLoading ? "取得中..." : "取得"}
          </button>
        </div>
        {fetchMessage && (
          <p className="text-xs text-[var(--muted)] mt-2">{fetchMessage}</p>
        )}
        <p className="text-[10px] text-[var(--muted)] mt-2">
          埋め込み計算にはOPENAI_API_KEYが必要です。未設定の場合はデモ用のモック埋め込みが使用されます。
        </p>
      </div>

      {/* Vector Search */}
      <div className="border border-[var(--card-border)] rounded-lg bg-[var(--card)] p-4">
        <h2 className="text-sm font-medium text-white mb-3">ベクトル検索</h2>
        <div className="flex gap-2">
          <input
            type="text"
            placeholder="検索クエリ（例: 'dark matter does not exist'）"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSearch()}
            className="flex-1 px-3 py-2 rounded-md bg-black/30 border border-[var(--card-border)] text-sm text-white placeholder-[var(--muted)] focus:outline-none focus:border-indigo-500/50"
          />
          <button
            onClick={handleSearch}
            disabled={searchLoading}
            className="px-4 py-2 rounded-md bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-sm text-white font-medium transition-colors"
          >
            {searchLoading ? "検索中..." : "検索"}
          </button>
        </div>
        {searchResults && (
          <div className="mt-4 space-y-3">
            <p className="text-xs text-[var(--muted)]">
              {searchResults.length}件の結果
            </p>
            {searchResults.map((r) => (
              <PaperCard
                key={r.paper.id}
                paper={r.paper}
                score={r.score}
              />
            ))}
          </div>
        )}
      </div>

      {/* Paper List */}
      <div>
        <h2 className="text-sm font-medium text-white mb-3">全論文</h2>
        {loading ? (
          <p className="text-sm text-[var(--muted)]">読み込み中...</p>
        ) : papers.length === 0 ? (
          <p className="text-sm text-[var(--muted)]">
            まだ論文がインデックスされていません。ArXivから取得するか、デモデータが自動的に読み込まれます。
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {papers.map((paper) => (
              <PaperCard key={paper.id} paper={paper} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
