"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import type { Paper, QuestionCandidate } from "@/lib/types";

interface Stats {
  paperCount: number;
  questionCount: number;
  recentPapers: Paper[];
  recentQuestions: QuestionCandidate[];
}

export default function DashboardPage() {
  const [stats, setStats] = useState<Stats>({
    paperCount: 0,
    questionCount: 0,
    recentPapers: [],
    recentQuestions: [],
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const [papersRes, questionsRes] = await Promise.all([
          fetch("/api/papers"),
          fetch("/api/questions"),
        ]);
        const papersData = await papersRes.json();
        const questionsData = await questionsRes.json();

        setStats({
          paperCount: papersData.data?.total || 0,
          questionCount: questionsData.data?.total || 0,
          recentPapers: (papersData.data?.papers || []).slice(0, 5),
          recentQuestions: (questionsData.data?.questions || []).slice(0, 3),
        });
      } catch {
        // Silently handle errors for dashboard
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  return (
    <div className="space-y-8">
      {/* Hero */}
      <div className="text-center py-8">
        <h1 className="text-3xl font-bold text-white">
          Scientific Discovery Engine
        </h1>
        <p className="text-[var(--muted)] mt-2 max-w-2xl mx-auto text-sm leading-relaxed">
          ArXiv物理論文のベクトル検索とLLM推論による科学的矛盾の自動発見システム。
          <br />
          人間が読み切れない数万本の論文から「まだ誰も気づいていない矛盾」を見つけ出す。
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="border border-[var(--card-border)] rounded-lg p-5 bg-[var(--card)]">
          <p className="text-[10px] uppercase tracking-wider text-[var(--muted)]">
            Indexed Papers
          </p>
          <p className="text-3xl font-bold text-white mt-1">
            {loading ? "-" : stats.paperCount}
          </p>
          <Link
            href="/papers"
            className="text-xs text-indigo-400 hover:text-indigo-300 mt-2 inline-block"
          >
            View all &rarr;
          </Link>
        </div>
        <div className="border border-[var(--card-border)] rounded-lg p-5 bg-[var(--card)]">
          <p className="text-[10px] uppercase tracking-wider text-[var(--muted)]">
            Questions Generated
          </p>
          <p className="text-3xl font-bold text-white mt-1">
            {loading ? "-" : stats.questionCount}
          </p>
          <Link
            href="/questions"
            className="text-xs text-indigo-400 hover:text-indigo-300 mt-2 inline-block"
          >
            View all &rarr;
          </Link>
        </div>
        <div className="border border-[var(--card-border)] rounded-lg p-5 bg-[var(--card)]">
          <p className="text-[10px] uppercase tracking-wider text-[var(--muted)]">
            Engine
          </p>
          <p className="text-3xl font-bold text-white mt-1">Contradiction</p>
          <Link
            href="/engine"
            className="text-xs text-indigo-400 hover:text-indigo-300 mt-2 inline-block"
          >
            Run engine &rarr;
          </Link>
        </div>
      </div>

      {/* Architecture Overview */}
      <div className="border border-[var(--card-border)] rounded-lg bg-[var(--card)] p-6">
        <h2 className="text-sm font-semibold text-white mb-4">
          Architecture
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 rounded-lg bg-black/20 border border-[var(--card-border)]">
            <div className="text-xs font-medium text-indigo-400 mb-1">
              Data Layer
            </div>
            <p className="text-xs text-[var(--muted)] leading-relaxed">
              ArXiv APIから論文アブストラクトを取得。LaTeX数式を除去し、テキストのみをOpenAI
              Embeddingsでベクトル化。コサイン類似度でベクトル検索。
            </p>
          </div>
          <div className="p-4 rounded-lg bg-black/20 border border-[var(--card-border)]">
            <div className="text-xs font-medium text-purple-400 mb-1">
              Engine Layer
            </div>
            <p className="text-xs text-[var(--muted)] leading-relaxed">
              ReActループ（思考→検索→観察）でLLMが論文間の矛盾を探索。
              否定検索・同一トピック検索・前提矛盾検索・時系列矛盾検索の4戦略。
            </p>
          </div>
          <div className="p-4 rounded-lg bg-black/20 border border-[var(--card-border)]">
            <div className="text-xs font-medium text-pink-400 mb-1">
              Output Layer
            </div>
            <p className="text-xs text-[var(--muted)] leading-relaxed">
              発見された矛盾を「問い候補」として構造化出力。
              矛盾度スコア・根拠論文・推論過程ログを付与。
            </p>
          </div>
        </div>
      </div>

      {/* Quick Start */}
      <div className="border border-[var(--card-border)] rounded-lg bg-[var(--card)] p-6">
        <h2 className="text-sm font-semibold text-white mb-4">Quick Start</h2>
        <div className="space-y-3 text-xs text-[var(--muted)]">
          <div className="flex items-start gap-3">
            <span className="shrink-0 w-5 h-5 rounded-full bg-indigo-500/20 text-indigo-300 flex items-center justify-center text-[10px] font-bold">
              1
            </span>
            <p>
              <Link href="/papers" className="text-indigo-400 hover:underline">
                Papers
              </Link>
              {" "}ページでデモ論文を確認、またはArXivから新しい論文を取得してインデックスに追加
            </p>
          </div>
          <div className="flex items-start gap-3">
            <span className="shrink-0 w-5 h-5 rounded-full bg-indigo-500/20 text-indigo-300 flex items-center justify-center text-[10px] font-bold">
              2
            </span>
            <p>
              <Link href="/engine" className="text-indigo-400 hover:underline">
                Engine
              </Link>
              {" "}ページで矛盾発見エンジンを起動。シード論文と検索戦略を選んでReActループを実行
            </p>
          </div>
          <div className="flex items-start gap-3">
            <span className="shrink-0 w-5 h-5 rounded-full bg-indigo-500/20 text-indigo-300 flex items-center justify-center text-[10px] font-bold">
              3
            </span>
            <p>
              <Link
                href="/questions"
                className="text-indigo-400 hover:underline"
              >
                Questions
              </Link>
              {" "}ページで生成された「問い候補」を確認。矛盾度スコアと推論過程を検証
            </p>
          </div>
        </div>
      </div>

      {/* Design Insight */}
      <div className="border border-indigo-500/20 rounded-lg bg-indigo-500/5 p-6">
        <h2 className="text-sm font-semibold text-indigo-300 mb-2">
          Core Design Insight: Why Ignoring Math Works
        </h2>
        <p className="text-xs text-[var(--muted)] leading-relaxed">
          物理学の論文では、数式の意味は必ず自然言語でも説明される。
          「光速は真空中で一定である」「速度は観測者間で線形に合成される」といった記述が必ず存在する。
          数式はその厳密な表現に過ぎない。アインシュタインも「光と一緒に走ったら光は止まるのか」
          という自然言語の思考実験から出発した。数式は後から来た。
          これにより、インデックス構築時は数式を完全に無視し、テキストのみをベクトル化することで、
          コストを極限まで下げつつ十分な意味情報を保持できる。
        </p>
      </div>
    </div>
  );
}
