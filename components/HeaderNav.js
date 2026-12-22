"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { usePromptHistory } from "@/hooks/usePromptHistory";
import AuthModal from "@/components/AuthModal";

function SparklesIcon({ className = "w-4 h-4" }) {
  return (
    <svg className={className} width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
    </svg>
  );
}

function HistoryIcon({ className = "w-4 h-4" }) {
  return (
    <svg className={className} width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  );
}

function UserIcon({ className = "w-4 h-4" }) {
  return (
    <svg className={className} width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
    </svg>
  );
}

function LogOutIcon({ className = "w-4 h-4" }) {
  return (
    <svg className={className} width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
    </svg>
  );
}

export default function HeaderNav() {
  const pathname = usePathname();
  const { user, loading: authLoading, signOut } = useAuth();
  const { entries } = usePromptHistory();
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

  const isHome = pathname === "/";
  const isHistory = pathname === "/history";

  return (
    <>
      <nav
        aria-label="Primary Navigation"
        className="w-full max-w-6xl mx-auto px-4 sm:px-6 pt-4 sm:pt-5 flex flex-wrap items-center justify-between gap-3 relative z-20"
      >
        {/* Left: Workspace Navigation Tabs */}
        <div className="inline-flex items-center gap-1 p-1 rounded-full bg-[#1e1f20]/90 border border-[#303134] shadow-md backdrop-blur-sm">
          <Link
            href="/"
            className={`px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-medium transition-all flex items-center gap-1.5 ${
              isHome
                ? "bg-[#282a2c] text-white shadow-sm border border-[#3c4043]"
                : "text-[#9aa0a6] hover:text-[#e3e3e8]"
            }`}
          >
            <SparklesIcon className={`w-4 h-4 ${isHome ? "text-blue-400" : ""}`} />
            <span>Optimizer</span>
          </Link>

          <Link
            href="/history"
            className={`px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-medium transition-all flex items-center gap-1.5 ${
              isHistory
                ? "bg-[#282a2c] text-white shadow-sm border border-[#3c4043]"
                : "text-[#9aa0a6] hover:text-[#e3e3e8]"
            }`}
          >
            <HistoryIcon className={`w-4 h-4 ${isHistory ? "text-blue-400" : ""}`} />
            <span>History</span>
            {entries.length > 0 && (
              <span
                className={`ml-0.5 px-1.5 py-0.5 rounded-full text-[10px] font-bold leading-none ${
                  isHistory
                    ? "bg-[#4285f4]/20 text-blue-300 border border-[#4285f4]/30"
                    : "bg-[#303134] text-[#bdc1c6]"
                }`}
              >
                {entries.length}
              </span>
            )}
          </Link>
        </div>

        {/* Right: Authentication Status */}
        <div className="flex items-center justify-end">
          {authLoading ? (
            <div className="h-9 w-24 rounded-full bg-[#1e1f20] border border-[#303134] animate-pulse" />
          ) : user ? (
            <div className="flex items-center gap-2.5 bg-[#1e1f20]/90 border border-[#303134] rounded-full pl-2 pr-2 py-1.5 shadow-lg backdrop-blur-sm">
              {user.photoURL ? (
                <Image
                  src={user.photoURL}
                  alt={user.displayName || user.email || "User avatar"}
                  width={28}
                  height={28}
                  unoptimized
                  referrerPolicy="no-referrer"
                  className="w-7 h-7 rounded-full object-cover border border-[#3c4043]"
                />
              ) : (
                <div className="w-7 h-7 rounded-full bg-gradient-to-br from-[#4285f4] to-[#9b72cb] flex items-center justify-center text-xs font-bold text-white uppercase">
                  {(user.displayName || user.email || "U").charAt(0)}
                </div>
              )}
              <span className="text-xs sm:text-sm font-medium text-[#e3e3e8] max-w-[120px] sm:max-w-[200px] truncate px-1">
                {user.email || user.displayName}
              </span>
              <button
                type="button"
                onClick={signOut}
                className="px-3 py-1 rounded-full bg-[#131314] hover:bg-[#303134] border border-[#303134] text-xs font-medium text-[#bdc1c6] hover:text-white transition-colors flex items-center gap-1.5 cursor-pointer"
              >
                <LogOutIcon className="w-4 h-4" />
                <span>Sign Out</span>
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setIsAuthModalOpen(true)}
              className="px-4 py-2 rounded-full bg-[#1e1f20] hover:bg-[#282a2c] border border-[#303134] hover:border-[#4285f4]/50 text-[#e3e3e8] hover:text-white text-xs sm:text-sm font-medium shadow-md transition-all flex items-center gap-2 cursor-pointer"
            >
              <UserIcon className="w-4 h-4 text-blue-400" />
              <span>Sign In</span>
            </button>
          )}
        </div>
      </nav>

      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
      />
    </>
  );
}
