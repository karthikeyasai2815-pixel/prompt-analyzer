"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  updateDoc,
  writeBatch,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import HeaderNav from "@/components/HeaderNav";
import HistoryDetailModal from "@/components/HistoryDetailModal";
import { useAuth } from "@/context/AuthContext";
import { normalizeFirestorePromptDoc } from "@/hooks/usePromptHistory";
import { setPendingReloadEntry } from "@/lib/historyService";

function SearchIcon({ className = "w-4 h-4" }) {
  return (
    <svg className={className} width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-4.35-4.35m0 0A7.5 7.5 0 105.1 5.1a7.5 7.5 0 0011.55 11.55z" />
    </svg>
  );
}

function StarIcon({ filled = false, className = "w-4 h-4" }) {
  return (
    <svg
      className={className}
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill={filled ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth={2}
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z"
      />
    </svg>
  );
}

function CopyIcon({ className = "w-4 h-4" }) {
  return (
    <svg className={className} width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
    </svg>
  );
}

function CheckIcon({ className = "w-4 h-4" }) {
  return (
    <svg className={className} width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
    </svg>
  );
}

function RotateCcwIcon({ className = "w-4 h-4" }) {
  return (
    <svg className={className} width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M3 10h10a8 8 0 018 8v2M3 10l6 6m-6-6l6-6" />
    </svg>
  );
}

function TrashIcon({ className = "w-4 h-4" }) {
  return (
    <svg className={className} width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
    </svg>
  );
}

function HistoryEmptyIcon({ className = "w-10 h-10" }) {
  return (
    <svg className={className} width="40" height="40" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  );
}

function SparklesIcon({ className = "w-4 h-4" }) {
  return (
    <svg className={className} width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
    </svg>
  );
}

function SpinnerIcon({ className = "w-6 h-6 animate-spin" }) {
  return (
    <svg className={className} width="24" height="24" fill="none" viewBox="0 0 24 24">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth={3.5} />
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
    </svg>
  );
}

export default function HistoryPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();

  const [entries, setEntries] = useState([]);
  const [loadingHistory, setLoadingHistory] = useState(true);
  const [historyError, setHistoryError] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterMode, setFilterMode] = useState("all"); // "all" | "favorites"
  const [selectedEntryId, setSelectedEntryId] = useState(null);
  const [copiedId, setCopiedId] = useState(null);
  const [isClearConfirmOpen, setIsClearConfirmOpen] = useState(false);

  // Redirect unauthenticated visitors to sign in
  useEffect(() => {
    if (!authLoading && !user) {
      router.replace("/");
    }
  }, [authLoading, user, router]);

  // Fetch logged-in user's saved prompts from Firestore ordered by createdAt desc
  useEffect(() => {
    if (!user || !db) {
      return;
    }

    const promptsRef = collection(db, "users", user.uid, "prompts");
    const promptsQuery = query(promptsRef, orderBy("createdAt", "desc"));

    const unsubscribe = onSnapshot(
      promptsQuery,
      (snapshot) => {
        setEntries(snapshot.docs.map(normalizeFirestorePromptDoc));
        setHistoryError(null);
        setLoadingHistory(false);
      },
      (err) => {
        console.error("Failed to fetch Firestore prompt history:", err);
        setHistoryError("Unable to load saved prompts from Cloud Firestore. Please try again.");
        setLoadingHistory(false);
      }
    );

    return () => unsubscribe();
  }, [user]);

  const favoritesCount = useMemo(
    () => entries.filter((entry) => entry.isFavorite).length,
    [entries]
  );

  const filteredEntries = useMemo(() => {
    const queryText = searchQuery.trim().toLowerCase();
    return entries.filter((entry) => {
      if (filterMode === "favorites" && !entry.isFavorite) {
        return false;
      }
      if (!queryText) return true;

      const haystack = [
        entry.originalPrompt,
        entry.optimizedPrompt,
        entry.improvementsSummary,
        entry.winnerName,
        ...(entry.weaknesses || []),
      ]
        .join(" ")
        .toLowerCase();

      return haystack.includes(queryText);
    });
  }, [entries, filterMode, searchQuery]);

  const activeEntry = useMemo(
    () => entries.find((entry) => entry.id === selectedEntryId) || null,
    [entries, selectedEntryId]
  );

  const handleCopyPrompt = async (entry) => {
    const text = entry?.optimizedPrompt;
    if (!text) return;

    try {
      if (navigator?.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        const textarea = document.createElement("textarea");
        textarea.value = text;
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand("copy");
        document.body.removeChild(textarea);
      }
      setCopiedId(entry.id);
      setTimeout(() => {
        setCopiedId((prev) => (prev === entry.id ? null : prev));
      }, 2000);
    } catch (err) {
      console.error("Clipboard copy failed:", err);
    }
  };

  const handleDeleteEntry = async (entryId) => {
    if (!user || !db || !entryId) return;
    try {
      await deleteDoc(doc(db, "users", user.uid, "prompts", entryId));
      if (selectedEntryId === entryId) {
        setSelectedEntryId(null);
      }
    } catch (err) {
      console.error("Failed to delete prompt from Firestore:", err);
      setHistoryError("Failed to delete prompt entry. Please try again.");
    }
  };

  const handleToggleFavorite = async (entryId) => {
    if (!user || !db || !entryId) return;
    const target = entries.find((item) => item.id === entryId);
    if (!target) return;

    try {
      await updateDoc(doc(db, "users", user.uid, "prompts", entryId), {
        isFavorite: !target.isFavorite,
      });
    } catch (err) {
      console.error("Failed to update favorite status in Firestore:", err);
    }
  };

  const handleConfirmClearAll = async () => {
    if (!user || !db) return;
    try {
      const batch = writeBatch(db);
      for (const entry of entries) {
        batch.delete(doc(db, "users", user.uid, "prompts", entry.id));
      }
      await batch.commit();
      setSelectedEntryId(null);
      setIsClearConfirmOpen(false);
    } catch (err) {
      console.error("Failed to clear Firestore history:", err);
      setHistoryError("Failed to clear all prompt history. Please try again.");
      setIsClearConfirmOpen(false);
    }
  };

  const handleReloadIntoEditor = (entry) => {
    setPendingReloadEntry(entry);
    router.push("/");
  };

  if (authLoading || !user) {
    return (
      <div className="min-h-screen bg-[#131314] relative overflow-hidden text-slate-100 flex flex-col items-center justify-center px-4 font-sans">
        <div className="gemini-ambient-glow animate-glow-drift pointer-events-none" />
        <div className="relative z-10 flex flex-col items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-[#1e1f20] border border-[#303134] flex items-center justify-center shadow-xl">
            <SpinnerIcon className="w-6 h-6 animate-spin text-blue-400" />
          </div>
          <p className="text-xs sm:text-sm font-medium text-[#9aa0a6] tracking-wide">
            {authLoading ? "Checking session..." : "Redirecting to Sign In..."}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#131314] relative overflow-hidden text-slate-100 flex flex-col font-sans">
      {/* Gemini-style ambient glow layer */}
      <div className="gemini-ambient-glow animate-glow-drift pointer-events-none" />

      <HeaderNav />

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 pt-6 pb-12 sm:pt-10 sm:pb-16 flex flex-col gap-6 relative z-10">
        {/* Page Header */}
        <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="flex flex-col gap-1.5">
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight bg-gradient-to-r from-white via-blue-100 to-purple-200 bg-clip-text text-transparent">
                Prompt History
              </h1>
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-[#1e1f20] border border-[#303134] text-[#9aa0a6]">
                {user.email}
              </span>
            </div>
            <p className="text-sm text-[#9aa0a6]">
              Synced to your Cloud Firestore account. Inspect past optimizations, copy rewrites, or reload prompts to iterate further.
            </p>
          </div>

          {entries.length > 0 && (
            <button
              type="button"
              onClick={() => setIsClearConfirmOpen(true)}
              className="self-start sm:self-auto px-3.5 py-2 rounded-xl bg-[#1e1f20] hover:bg-rose-500/10 border border-[#303134] hover:border-rose-500/35 text-xs font-medium text-[#bdc1c6] hover:text-rose-300 transition-all flex items-center gap-1.5 cursor-pointer"
            >
              <TrashIcon className="w-4 h-4" />
              <span>Clear All History</span>
            </button>
          )}
        </header>

        {historyError && (
          <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs sm:text-sm">
            {historyError}
          </div>
        )}

        {/* Search & Filter Toolbar */}
        {entries.length > 0 && (
          <section className="bg-[#1e1f20] border border-[#303134] rounded-2xl p-3.5 sm:p-4 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 shadow-lg">
            {/* Search Input */}
            <div className="relative flex-1">
              <SearchIcon className="w-4 h-4 text-[#9aa0a6] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by prompt keywords, improvements, or model..."
                className="w-full bg-[#131314] text-[#e3e3e8] placeholder-[#5f6368] text-sm pl-10 pr-9 py-2 rounded-xl border border-[#303134] focus:outline-none focus:border-blue-500/60 focus:ring-2 focus:ring-blue-500/15 transition-all"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  aria-label="Clear search"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-[#9aa0a6] hover:text-white cursor-pointer"
                >
                  &times;
                </button>
              )}
            </div>

            {/* All vs Favorites Toggle */}
            <div className="inline-flex items-center p-1 rounded-xl bg-[#131314] border border-[#303134] self-start sm:self-auto">
              <button
                type="button"
                onClick={() => setFilterMode("all")}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  filterMode === "all"
                    ? "bg-[#282a2c] text-white shadow-sm"
                    : "text-[#9aa0a6] hover:text-[#e3e3e8]"
                }`}
              >
                All ({entries.length})
              </button>
              <button
                type="button"
                onClick={() => setFilterMode("favorites")}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 cursor-pointer ${
                  filterMode === "favorites"
                    ? "bg-[#282a2c] text-amber-300 shadow-sm"
                    : "text-[#9aa0a6] hover:text-[#e3e3e8]"
                }`}
              >
                <StarIcon filled={filterMode === "favorites"} className="w-3.5 h-3.5" />
                <span>Favorites ({favoritesCount})</span>
              </button>
            </div>
          </section>
        )}

        {/* Loading Skeleton */}
        {loadingHistory ? (
          <section className="flex flex-col gap-3.5">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="bg-[#1e1f20] border border-[#303134] rounded-2xl p-5 flex flex-col gap-3 animate-pulse"
              >
                <div className="h-5 w-48 rounded-full bg-[#282a2c]" />
                <div className="h-4 w-3/4 rounded bg-[#282a2c]" />
                <div className="h-14 w-full rounded-xl bg-[#131314]" />
              </div>
            ))}
          </section>
        ) : entries.length === 0 ? (
          /* Empty State (No history at all) */
          <section className="bg-[#1e1f20] border border-[#303134] rounded-2xl p-10 sm:p-14 text-center flex flex-col items-center justify-center gap-4 shadow-xl">
            <div className="w-16 h-16 rounded-2xl bg-[#131314] border border-[#303134] flex items-center justify-center text-blue-400">
              <HistoryEmptyIcon className="w-8 h-8" />
            </div>
            <div className="flex flex-col gap-1.5 max-w-md">
              <h2 className="text-lg sm:text-xl font-bold text-white">
                No prompt history yet
              </h2>
              <p className="text-sm text-[#9aa0a6] leading-relaxed">
                Every prompt you analyze and optimize is automatically saved to your account with its score improvement and full breakdown.
              </p>
            </div>
            <Link
              href="/"
              className="mt-1 px-5 py-2.5 rounded-xl bg-[#4285f4] hover:bg-[#5a95f5] text-white text-sm font-semibold shadow-[0_2px_14px_rgba(66,133,244,0.35)] hover:shadow-[0_4px_22px_rgba(66,133,244,0.5)] transition-all flex items-center gap-2"
            >
              <SparklesIcon className="w-4 h-4 text-blue-100" />
              <span>Analyze Your First Prompt</span>
            </Link>
          </section>
        ) : filteredEntries.length === 0 ? (
          /* Filtered Empty State */
          <section className="bg-[#1e1f20] border border-[#303134] rounded-2xl p-10 text-center flex flex-col items-center justify-center gap-3 shadow-lg">
            <p className="text-base font-semibold text-white">
              No matching prompts found
            </p>
            <p className="text-xs sm:text-sm text-[#9aa0a6]">
              {filterMode === "favorites" && favoritesCount === 0
                ? "You haven't starred any prompts yet. Click the star icon on any entry to save it to Favorites."
                : "Try adjusting your search keywords or switching back to All prompts."}
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery("");
                setFilterMode("all");
              }}
              className="mt-1 px-4 py-2 rounded-xl bg-[#131314] hover:bg-[#282a2c] border border-[#303134] text-xs font-medium text-[#e3e3e8] transition-colors cursor-pointer"
            >
              Reset Search &amp; Filters
            </button>
          </section>
        ) : (
          /* History Card List */
          <section className="flex flex-col gap-3.5">
            {filteredEntries.map((entry) => {
              const originalScore = entry.metrics?.originalScore ?? 0;
              const optimizedScore = entry.metrics?.optimizedScore ?? entry.metrics?.overallScore ?? 0;
              const delta = optimizedScore - originalScore;
              const isCopied = copiedId === entry.id;

              return (
                <article
                  key={entry.id}
                  onClick={() => setSelectedEntryId(entry.id)}
                  className="bg-[#1e1f20] border border-[#303134] hover:border-[#4285f4]/45 rounded-2xl p-5 flex flex-col gap-3.5 shadow-lg transition-all cursor-pointer group"
                >
                  {/* Card Top Meta Row */}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                        {originalScore} &rarr; {optimizedScore}
                        {delta > 0 ? ` (+${delta})` : ""}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#4285f4]/15 text-blue-300 border border-[#4285f4]/25">
                        {entry.winnerName || "Gemini"}
                      </span>
                      <span className="text-xs text-[#9aa0a6]">
                        {entry.formattedDate}
                      </span>
                    </div>

                    {/* Quick Action Buttons */}
                    <div
                      className="flex items-center gap-1.5"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <button
                        type="button"
                        onClick={() => handleCopyPrompt(entry)}
                        title="Copy optimized prompt"
                        className={`px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-all flex items-center gap-1.5 cursor-pointer ${
                          isCopied
                            ? "bg-emerald-500/20 border-emerald-500/40 text-emerald-300"
                            : "bg-[#131314] border-[#303134] text-[#bdc1c6] hover:text-white hover:bg-[#282a2c]"
                        }`}
                      >
                        {isCopied ? (
                          <>
                            <CheckIcon className="w-3.5 h-3.5" />
                            <span className="hidden sm:inline">Copied</span>
                          </>
                        ) : (
                          <>
                            <CopyIcon className="w-3.5 h-3.5" />
                            <span className="hidden sm:inline">Copy</span>
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => handleReloadIntoEditor(entry)}
                        title="Re-load into editor"
                        className="px-2.5 py-1.5 rounded-lg text-xs font-medium border border-[#303134] bg-[#131314] text-[#bdc1c6] hover:text-white hover:bg-[#282a2c] transition-all flex items-center gap-1.5 cursor-pointer"
                      >
                        <RotateCcwIcon className="w-3.5 h-3.5 text-blue-400" />
                        <span className="hidden sm:inline">Reload</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleToggleFavorite(entry.id)}
                        title={entry.isFavorite ? "Remove from Favorites" : "Add to Favorites"}
                        aria-label={entry.isFavorite ? "Unstar prompt" : "Star prompt"}
                        className={`p-1.5 rounded-lg border transition-all cursor-pointer ${
                          entry.isFavorite
                            ? "bg-amber-500/15 border-amber-500/40 text-amber-300"
                            : "bg-[#131314] border-[#303134] text-[#9aa0a6] hover:text-amber-300 hover:bg-[#282a2c]"
                        }`}
                      >
                        <StarIcon filled={entry.isFavorite} className="w-4 h-4" />
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDeleteEntry(entry.id)}
                        title="Delete entry"
                        aria-label="Delete history entry"
                        className="p-1.5 rounded-lg border border-[#303134] bg-[#131314] text-[#9aa0a6] hover:text-rose-300 hover:bg-rose-500/15 hover:border-rose-500/30 transition-all cursor-pointer"
                      >
                        <TrashIcon className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Original Prompt Preview */}
                  <div className="flex flex-col gap-1">
                    <span className="text-[11px] uppercase tracking-wider font-semibold text-[#9aa0a6]">
                      Original Prompt
                    </span>
                    <p className="text-sm sm:text-base font-medium text-white line-clamp-2 leading-relaxed group-hover:text-blue-100 transition-colors">
                      {entry.originalPrompt}
                    </p>
                  </div>

                  {/* Optimized & Feedback Snippet */}
                  <div className="p-3 rounded-xl bg-[#131314] border border-[#303134] flex flex-col gap-1">
                    <div className="flex items-center justify-between text-[11px] text-[#9aa0a6]">
                      <span className="font-semibold text-blue-300">Optimized Preview</span>
                      <span>Click card for full side-by-side view &rarr;</span>
                    </div>
                    <p className="text-xs sm:text-sm text-[#bdc1c6] line-clamp-2 leading-relaxed">
                      {entry.optimizedPrompt}
                    </p>
                  </div>
                </article>
              );
            })}
          </section>
        )}
      </main>

      {/* Footer */}
      <footer className="w-full border-t border-[#303134] py-6 text-center text-xs text-[#9aa0a6] relative z-10">
        Prompt Analyzer &amp; Optimizer &bull; Powered by Next.js, Tailwind CSS &amp; Google Gemini 2.5 Flash
      </footer>

      {/* Side-by-Side Detail Modal */}
      <HistoryDetailModal
        entry={activeEntry}
        onClose={() => setSelectedEntryId(null)}
        onToggleFavorite={handleToggleFavorite}
        onDelete={handleDeleteEntry}
        onReload={handleReloadIntoEditor}
        onCopy={handleCopyPrompt}
        isCopied={Boolean(activeEntry && copiedId === activeEntry.id)}
      />

      {/* Clear All Confirmation Modal */}
      {isClearConfirmOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
          onClick={() => setIsClearConfirmOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="clear-history-title"
        >
          <div
            className="bg-[#1e1f20] border border-[#303134] rounded-2xl w-full max-w-md p-6 shadow-2xl flex flex-col gap-4"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 id="clear-history-title" className="text-lg font-bold text-white">
              Clear all prompt history?
            </h2>
            <p className="text-sm text-[#9aa0a6] leading-relaxed">
              This will permanently remove all {entries.length} saved prompt{entries.length === 1 ? "" : "s"} (including starred favorites) from your account ({user.email}). This action cannot be undone.
            </p>
            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setIsClearConfirmOpen(false)}
                className="px-4 py-2 rounded-xl bg-[#131314] hover:bg-[#282a2c] border border-[#303134] text-xs sm:text-sm font-medium text-[#bdc1c6] hover:text-white transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmClearAll}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
              >
                Yes, Clear All
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
