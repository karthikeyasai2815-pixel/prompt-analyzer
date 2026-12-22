"use client";

import React, { useState, useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import Animated3DText from "@/components/Animated3DText";

function GoogleIcon({ className = "w-5 h-5" }) {
  return (
    <svg className={className} width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
      />
    </svg>
  );
}

function CloseIcon({ className = "w-5 h-5" }) {
  return (
    <svg className={className} width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
    </svg>
  );
}

function SpinnerIcon({ className = "w-5 h-5 animate-spin" }) {
  return (
    <svg className={className} width="20" height="20" fill="none" viewBox="0 0 24 24">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth={4}></circle>
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
    </svg>
  );
}

function formatAuthError(err) {
  const code = err?.code || "";
  switch (code) {
    case "auth/invalid-credential":
    case "auth/user-not-found":
    case "auth/wrong-password":
      return "Invalid email or password. Please check your credentials and try again.";
    case "auth/email-already-in-use":
      return "An account with this email already exists. Try signing in instead.";
    case "auth/weak-password":
      return "Password must be at least 6 characters long.";
    case "auth/invalid-email":
      return "Please enter a valid email address.";
    case "auth/popup-closed-by-user":
      return "Google sign-in popup was closed before completing.";
    case "auth/cancelled-popup-request":
      return "Another sign-in popup is already open.";
    case "auth/too-many-requests":
      return "Too many attempts. Please wait a moment and try again.";
    case "auth/unauthorized-domain":
      return "This domain is not authorized in your Firebase Console Authentication settings.";
    default:
      return err?.message || "Authentication failed. Please try again.";
  }
}

export default function AuthModal({ isOpen, onClose, required = false }) {
  const { signInWithGoogle, signInWithEmail, signUpWithEmail, isConfigured } = useAuth();
  const [mode, setMode] = useState("signin"); // "signin" | "signup"
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  const handleClose = () => {
    if (required) return;
    setError(null);
    onClose?.();
  };

  useEffect(() => {
    if (!isOpen || required) return;
    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        setError(null);
        onClose?.();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, required, onClose]);

  if (!isOpen) return null;

  const handleGoogleSignIn = async () => {
    setError(null);
    setSubmitting(true);
    try {
      await signInWithGoogle();
      if (!required) handleClose();
    } catch (err) {
      setError(formatAuthError(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleEmailSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    if (!email.trim() || !password) {
      setError("Please enter both email and password.");
      return;
    }
    setSubmitting(true);
    try {
      if (mode === "signin") {
        await signInWithEmail(email.trim(), password);
      } else {
        await signUpWithEmail(email.trim(), password);
      }
      setEmail("");
      setPassword("");
      if (!required) handleClose();
    } catch (err) {
      setError(formatAuthError(err));
    } finally {
      setSubmitting(false);
    }
  };

  const authHeading =
    mode === "signin"
      ? "Sign in to Prompt Optimizer"
      : "Create your Prompt Optimizer account";

  return (
    <div
      className="auth-3d-backdrop fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
      onClick={required ? undefined : handleClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
    >
      <div
        className="auth-card-3d-enter bg-[#1e1f20] border border-[#303134] rounded-2xl w-full max-w-md p-6 sm:p-7 shadow-2xl relative flex flex-col gap-5"
        onClick={(e) => e.stopPropagation()}
      >
        {!required && (
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close sign in dialog"
            className="absolute top-4 right-4 p-1.5 rounded-lg text-[#9aa0a6] hover:text-white hover:bg-[#303134] transition-colors cursor-pointer"
          >
            <CloseIcon className="w-5 h-5" />
          </button>
        )}

        <div className={`flex flex-col gap-1.5 ${required ? "" : "pr-6"}`}>
          <Animated3DText
            key={mode}
            as="h2"
            id="auth-modal-title"
            text={authHeading}
            className="text-xl sm:text-2xl font-bold leading-snug"
            charClassName="bg-gradient-to-r from-white via-blue-100 to-purple-200 bg-clip-text text-transparent"
            staggerMs={35}
          />
          <p key={`sub-${mode}`} className="auth-subtitle-reveal text-xs sm:text-sm text-[#9aa0a6]">
            {mode === "signin"
              ? "Access your personalized prompt optimization workspace."
              : "Sign up with Google or email and password to get started."}
          </p>
        </div>

        {!isConfigured && (
          <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs leading-relaxed">
            Firebase credentials are not configured in <code className="font-mono">.env.local</code> yet. Add your <code className="font-mono">FIREBASE_*</code> values and restart the dev server to enable sign-in.
          </div>
        )}

        {/* Mode Switch Tabs */}
        <div className="grid grid-cols-2 p-1 rounded-xl bg-[#131314] border border-[#303134]">
          <button
            type="button"
            onClick={() => {
              setMode("signin");
              setError(null);
            }}
            className={`py-2 text-xs sm:text-sm font-semibold rounded-lg transition-all cursor-pointer ${
              mode === "signin"
                ? "bg-[#282a2c] text-white shadow-sm"
                : "text-[#9aa0a6] hover:text-[#e3e3e8]"
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => {
              setMode("signup");
              setError(null);
            }}
            className={`py-2 text-xs sm:text-sm font-semibold rounded-lg transition-all cursor-pointer ${
              mode === "signup"
                ? "bg-[#282a2c] text-white shadow-sm"
                : "text-[#9aa0a6] hover:text-[#e3e3e8]"
            }`}
          >
            Create Account
          </button>
        </div>

        {/* Google Sign-In Button */}
        <div className="auth-google-reveal flex flex-col gap-5">
          <button
            type="button"
            onClick={handleGoogleSignIn}
            disabled={submitting}
            className="w-full py-2.5 px-4 rounded-xl bg-[#131314] hover:bg-[#282a2c] border border-[#3c4043] hover:border-[#5f6368] text-[#e3e3e8] text-sm font-medium flex items-center justify-center gap-2.5 transition-all disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
          >
            <GoogleIcon className="w-5 h-5" />
            <span>Continue with Google</span>
          </button>

          {/* Divider */}
          <div className="flex items-center gap-3">
            <div className="h-px flex-1 bg-[#303134]" />
            <span className="text-[11px] uppercase tracking-wider text-[#9aa0a6] font-medium">
              or with email
            </span>
            <div className="h-px flex-1 bg-[#303134]" />
          </div>
        </div>

        {/* Email & Password Form */}
        <form onSubmit={handleEmailSubmit} className="auth-form-reveal flex flex-col gap-3.5">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="auth-email" className="text-xs font-medium text-[#bdc1c6]">
              Email address
            </label>
            <input
              id="auth-email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full bg-[#131314] text-[#e3e3e8] placeholder-[#5f6368] text-sm px-3.5 py-2.5 rounded-xl border border-[#303134] focus:outline-none focus:border-blue-500/60 focus:ring-2 focus:ring-blue-500/15 transition-all"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="auth-password" className="text-xs font-medium text-[#bdc1c6]">
              Password
            </label>
            <input
              id="auth-password"
              type="password"
              autoComplete={mode === "signin" ? "current-password" : "new-password"}
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={mode === "signup" ? "At least 6 characters" : "Enter your password"}
              className="w-full bg-[#131314] text-[#e3e3e8] placeholder-[#5f6368] text-sm px-3.5 py-2.5 rounded-xl border border-[#303134] focus:outline-none focus:border-blue-500/60 focus:ring-2 focus:ring-blue-500/15 transition-all"
            />
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs leading-relaxed">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full mt-1 py-2.5 px-4 rounded-xl bg-[#4285f4] hover:bg-[#5a95f5] text-white text-sm font-semibold shadow-[0_2px_14px_rgba(66,133,244,0.35)] hover:shadow-[0_4px_20px_rgba(66,133,244,0.5)] transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 cursor-pointer"
          >
            {submitting ? (
              <>
                <SpinnerIcon className="w-5 h-5 animate-spin text-blue-100" />
                <span>{mode === "signin" ? "Signing in..." : "Creating account..."}</span>
              </>
            ) : (
              <span>{mode === "signin" ? "Sign In with Email" : "Create Account"}</span>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
