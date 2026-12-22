"use client";

import React from "react";
import { useAuth } from "@/context/AuthContext";
import AuthModal from "@/components/AuthModal";

export default function AuthGate({ children }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-[#131314] relative overflow-hidden text-slate-100 flex flex-col items-center justify-center px-4 font-sans">
        <div className="gemini-ambient-glow animate-glow-drift pointer-events-none" />
        <div className="relative z-10 flex flex-col items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-[#1e1f20] border border-[#303134] flex items-center justify-center shadow-xl">
            <svg
              className="w-6 h-6 animate-spin text-blue-400"
              width="24"
              height="24"
              fill="none"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth={3.5}
              />
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
              />
            </svg>
          </div>
          <p className="text-xs sm:text-sm font-medium text-[#9aa0a6] tracking-wide">
            Checking session...
          </p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-[#131314] relative overflow-hidden text-slate-100 flex flex-col items-center justify-center font-sans">
        <div className="gemini-ambient-glow animate-glow-drift pointer-events-none" />
        <AuthModal isOpen={true} required={true} onClose={() => {}} />
      </div>
    );
  }

  return <>{children}</>;
}
