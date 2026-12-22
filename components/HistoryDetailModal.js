"use client";

import React, { useEffect } from "react";

function CloseIcon({ className = "w-5 h-5" }) {
  return (
    <svg className={className} width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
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

export default function HistoryDetailModal({
  entry,
  onClose,
  onToggleFavorite,
  onDelete,
  onReload,
  onCopy,
  isCopied,
}) {
  useEffect(() => {
    if (!entry) return;
    const handleKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [entry, onClose]);

  if (!entry) return null;

  const { metrics, weaknesses = [] } = entry;
  const originalScore = metrics?.originalScore ?? 0;
  const optimizedScore = metrics?.optimizedScore ?? metrics?.overallScore ?? 0;
  const scoreDelta = optimizedScore - originalScore;

  const metricBars = [
    { label: "Original Score", value: originalScore, color: "bg-amber-400" },
    { label: "Clarity", value: metrics?.clarity ?? optimizedScore, color: "bg-blue-400" },
    { label: "Specificity", value: metrics?.specificity ?? optimizedScore, color: "bg-purple-400" },
    { label: "Overall Optimized", value: optimizedScore, color: "bg-emerald-400" },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-3 sm:p-6"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="history-detail-title"
    >
      <div
        className="bg-[#1e1f20] border border-[#303134] rounded-2xl w-full max-w-5xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Modal Header */}
        <div className="p-4 sm:p-6 bg-[#282a2c] border-b border-[#303134] flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-col gap-1">
            <div className="flex flex-wrap items-center gap-2">
              <h2 id="history-detail-title" className="text-lg font-bold text-white">
                Prompt Optimization Breakdown
              </h2>
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#4285f4]/15 text-blue-300 border border-[#4285f4]/30">
                {entry.winnerName || "AI Optimized"}
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                {originalScore} &rarr; {optimizedScore}
                {scoreDelta > 0 ? ` (+${scoreDelta})` : ""}
              </span>
            </div>
            <p className="text-xs text-[#9aa0a6]">{entry.formattedDate}</p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close detail view"
            className="p-2 rounded-xl text-[#9aa0a6] hover:text-white hover:bg-[#303134] transition-colors cursor-pointer"
          >
            <CloseIcon className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 flex flex-col gap-6">
          {/* Side-by-Side Comparison */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Original Prompt */}
            <div className="bg-[#131314] border border-[#303134] rounded-xl flex flex-col overflow-hidden">
              <div className="px-4 py-2.5 bg-[#282a2c]/60 border-b border-[#303134] flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#9aa0a6]">
                  Original Prompt
                </span>
                <span className="text-[11px] text-[#9aa0a6]">
                  {entry.originalPrompt.length} chars
                </span>
              </div>
              <div className="p-4 text-sm text-[#bdc1c6] whitespace-pre-wrap leading-relaxed max-h-64 overflow-y-auto">
                {entry.originalPrompt}
              </div>
            </div>

            {/* Optimized Prompt */}
            <div className="bg-[#131314] border border-[#4285f4]/35 rounded-xl flex flex-col overflow-hidden shadow-[0_0_20px_rgba(66,133,244,0.08)]">
              <div className="px-4 py-2.5 bg-[#4285f4]/10 border-b border-[#4285f4]/25 flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-blue-300">
                  Optimized Prompt
                </span>
                <span className="text-[11px] text-blue-300/80">
                  {entry.optimizedPrompt.length} chars
                </span>
              </div>
              <div className="p-4 text-sm text-[#e3e3e8] whitespace-pre-wrap leading-relaxed max-h-64 overflow-y-auto selection:bg-blue-500/40 selection:text-white">
                {entry.optimizedPrompt}
              </div>
            </div>
          </div>

          {/* Metrics & Analysis Breakdown */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Metrics Card */}
            <div className="bg-[#131314] border border-[#303134] rounded-xl p-4 sm:p-5 flex flex-col gap-3.5">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#9aa0a6]">
                Quality Metrics Breakdown
              </h3>
              <div className="flex flex-col gap-3">
                {metricBars.map((metric) => (
                  <div key={metric.label} className="flex flex-col gap-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-[#bdc1c6] font-medium">{metric.label}</span>
                      <span className="text-white font-semibold">{metric.value}/100</span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-[#303134] overflow-hidden">
                      <div
                        className={`h-full rounded-full ${metric.color}`}
                        style={{ width: `${Math.min(100, Math.max(0, metric.value))}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Key Improvements & Weaknesses */}
            <div className="bg-[#131314] border border-[#303134] rounded-xl p-4 sm:p-5 flex flex-col gap-3">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#9aa0a6]">
                Key Improvements &amp; Feedback
              </h3>
              <p className="text-sm text-[#e3e3e8] leading-relaxed">
                {entry.improvementsSummary}
              </p>

              {weaknesses.length > 0 && (
                <div className="pt-2 border-t border-[#303134] flex flex-col gap-2">
                  <span className="text-xs font-medium text-amber-400">
                    Addressed Weaknesses ({weaknesses.length})
                  </span>
                  <ul className="flex flex-col gap-1.5">
                    {weaknesses.map((item, idx) => (
                      <li key={idx} className="text-xs text-[#bdc1c6] flex items-start gap-2 leading-relaxed">
                        <span className="w-1.5 h-1.5 rounded-full bg-amber-400 mt-1.5 shrink-0" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Footer Quick Actions */}
        <div className="p-4 sm:px-6 bg-[#282a2c] border-t border-[#303134] flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onToggleFavorite(entry.id)}
              className={`px-3.5 py-2 rounded-xl text-xs font-medium border transition-all flex items-center gap-1.5 cursor-pointer ${
                entry.isFavorite
                  ? "bg-amber-500/15 border-amber-500/40 text-amber-300"
                  : "bg-[#131314] border-[#303134] text-[#bdc1c6] hover:text-white hover:bg-[#303134]"
              }`}
            >
              <StarIcon filled={entry.isFavorite} className="w-4 h-4" />
              <span>{entry.isFavorite ? "Starred" : "Star"}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                onDelete(entry.id);
                onClose();
              }}
              className="px-3.5 py-2 rounded-xl text-xs font-medium border border-[#303134] bg-[#131314] hover:bg-rose-500/15 hover:border-rose-500/30 text-[#bdc1c6] hover:text-rose-300 transition-all flex items-center gap-1.5 cursor-pointer"
            >
              <TrashIcon className="w-4 h-4" />
              <span>Delete</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => onReload(entry)}
              className="px-4 py-2 rounded-xl border border-[#3c4043] bg-[#131314] hover:bg-[#303134] text-[#e3e3e8] hover:text-white text-xs sm:text-sm font-medium transition-all flex items-center gap-2 cursor-pointer"
            >
              <RotateCcwIcon className="w-4 h-4 text-blue-400" />
              <span>Re-load into Editor</span>
            </button>

            <button
              type="button"
              onClick={() => onCopy(entry)}
              className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all flex items-center gap-2 cursor-pointer ${
                isCopied
                  ? "bg-emerald-500 text-white"
                  : "bg-[#4285f4] hover:bg-[#5a95f5] text-white shadow-[0_2px_12px_rgba(66,133,244,0.35)]"
              }`}
            >
              {isCopied ? (
                <>
                  <CheckIcon className="w-4 h-4" />
                  <span>Copied!</span>
                </>
              ) : (
                <>
                  <CopyIcon className="w-4 h-4" />
                  <span>Copy Optimized Prompt</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
