"use client";

import { useEffect, useState } from "react";
import { collection, onSnapshot, orderBy, query } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useAuth } from "@/context/AuthContext";
import { formatHistoryTimestamp } from "@/lib/historyService";

export function normalizeFirestorePromptDoc(docSnap) {
  const data = docSnap.data() || {};
  const analysis = data.analysis && typeof data.analysis === "object" ? data.analysis : {};
  const rawCreatedAt = data.createdAt;
  const createdDate =
    rawCreatedAt && typeof rawCreatedAt.toDate === "function"
      ? rawCreatedAt.toDate()
      : rawCreatedAt
      ? new Date(rawCreatedAt)
      : new Date();

  const originalScore = Number(analysis.score ?? data.score ?? 55);
  const safeOriginalScore = Number.isNaN(originalScore)
    ? 55
    : Math.max(0, Math.min(100, Math.round(originalScore)));

  const derivedOptimized = Math.max(
    safeOriginalScore,
    Math.min(98, Math.round(safeOriginalScore + (100 - safeOriginalScore) * 0.78))
  );
  const optimizedScore = Number(analysis.optimizedScore ?? derivedOptimized);
  const safeOptimizedScore = Number.isNaN(optimizedScore)
    ? derivedOptimized
    : Math.max(0, Math.min(100, Math.round(optimizedScore)));

  const clarity = Number(analysis.clarity ?? Math.min(99, Math.max(82, safeOptimizedScore - 1)));
  const specificity = Number(
    analysis.specificity ?? Math.min(99, Math.max(80, safeOptimizedScore - 2))
  );

  const weaknesses = Array.isArray(analysis.weaknesses)
    ? analysis.weaknesses
    : Array.isArray(data.weaknesses)
    ? data.weaknesses
    : [];

  const improvementsSummary =
    typeof data.analysis === "string"
      ? data.analysis
      : analysis.reason ||
        analysis.feedback ||
        (weaknesses.length > 0
          ? `Addressed ${weaknesses.length} structural gaps with clearer role, constraints, and output formatting.`
          : "Restructured with clearer persona, context, constraints, and output expectations.");

  return {
    id: docSnap.id,
    createdAt: createdDate.toISOString(),
    formattedDate: formatHistoryTimestamp(createdDate),
    originalPrompt: String(data.originalPrompt || ""),
    optimizedPrompt: String(data.optimizedPrompt || ""),
    analysis: data.analysis || null,
    metrics: {
      originalScore: safeOriginalScore,
      optimizedScore: safeOptimizedScore,
      clarity: Number.isNaN(clarity) ? 88 : clarity,
      specificity: Number.isNaN(specificity) ? 87 : specificity,
      overallScore: safeOptimizedScore,
    },
    verdict:
      analysis.verdict ||
      (safeOriginalScore >= 80
        ? "Good"
        : safeOriginalScore >= 50
        ? "Average"
        : "Needs Improvement"),
    winnerName: analysis.winnerName || "AI Optimized",
    improvementsSummary,
    weaknesses,
    isFavorite: Boolean(data.isFavorite),
  };
}

export function usePromptHistory() {
  const { user, loading: authLoading } = useAuth();
  const [snapshotState, setSnapshotState] = useState({ uid: null, entries: [] });

  useEffect(() => {
    if (!user || !db) {
      return;
    }

    const promptsRef = collection(db, "users", user.uid, "prompts");
    const q = query(promptsRef, orderBy("createdAt", "desc"));

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        setSnapshotState({
          uid: user.uid,
          entries: snapshot.docs.map(normalizeFirestorePromptDoc),
        });
      },
      (err) => {
        console.error("Failed to subscribe to Firestore prompt history:", err);
        setSnapshotState({ uid: user.uid, entries: [] });
      }
    );

    return () => unsubscribe();
  }, [user]);

  const activeUid = user?.uid || null;
  const isSynced = Boolean(activeUid && snapshotState.uid === activeUid);
  const entries = isSynced ? snapshotState.entries : [];
  const fetching = Boolean(activeUid && db && !isSynced);

  return {
    entries,
    userId: activeUid,
    isAuthenticated: Boolean(user),
    isLoading: authLoading || fetching,
  };
}
