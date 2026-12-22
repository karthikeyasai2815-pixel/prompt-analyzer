"use client";

import { useCallback, useSyncExternalStore } from "react";
import { useAuth } from "@/context/AuthContext";
import {
  EMPTY_HISTORY,
  HISTORY_UPDATED_EVENT,
  buildHistoryEntryFromAnalysis,
  clearHistory as clearStoredHistory,
  deleteHistoryEntry,
  getHistory,
  getHistoryStorageKey,
  saveHistoryEntry,
  toggleHistoryFavorite,
} from "@/lib/historyService";

export function usePromptHistory() {
  const { user, loading: authLoading } = useAuth();
  const userId = user?.uid || "guest";
  const storageKey = getHistoryStorageKey(userId);

  const subscribe = useCallback(
    (onStoreChange) => {
      if (typeof window === "undefined") {
        return () => {};
      }

      const handleStorage = (event) => {
        if (!event.key || event.key === storageKey) {
          onStoreChange();
        }
      };

      const handleCustomUpdate = (event) => {
        if (!event.detail?.storageKey || event.detail.storageKey === storageKey) {
          onStoreChange();
        }
      };

      window.addEventListener("storage", handleStorage);
      window.addEventListener(HISTORY_UPDATED_EVENT, handleCustomUpdate);

      return () => {
        window.removeEventListener("storage", handleStorage);
        window.removeEventListener(HISTORY_UPDATED_EVENT, handleCustomUpdate);
      };
    },
    [storageKey]
  );

  const getSnapshot = useCallback(() => getHistory(userId), [userId]);
  const getServerSnapshot = useCallback(() => EMPTY_HISTORY, []);

  const entries = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const addAnalysisEntry = useCallback(
    (originalPrompt, analysisData) => {
      const entry = buildHistoryEntryFromAnalysis(originalPrompt, analysisData);
      return saveHistoryEntry(userId, entry);
    },
    [userId]
  );

  const toggleFavorite = useCallback(
    (entryId) => toggleHistoryFavorite(userId, entryId),
    [userId]
  );

  const deleteEntry = useCallback(
    (entryId) => deleteHistoryEntry(userId, entryId),
    [userId]
  );

  const clearAll = useCallback(() => clearStoredHistory(userId), [userId]);

  return {
    entries,
    userId,
    isAuthenticated: Boolean(user),
    isLoading: authLoading,
    addAnalysisEntry,
    toggleFavorite,
    deleteEntry,
    clearAll,
  };
}
