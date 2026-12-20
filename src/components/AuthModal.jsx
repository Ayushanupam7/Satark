"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  X,
  Shield,
  FileText,
  UserCheck,
  AlertCircle,
  Lock,
} from "lucide-react";
import {
  signUpUser,
  loginUser,
  loginQuickDemoCitizen,
  markGuestBottomPromptSeen,
} from "@/lib/authStore";

export default function AuthModal({
  isOpen,
  onClose,
  onAuthSuccess,
  reason = "bottom-scroll", // "bottom-scroll" | "save-draft" | "navbar"
}) {
  const [mode, setMode] = useState("signup"); // "signup" | "login"
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [cityState, setCityState] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isOpen) return;
    setError("");
    const handleKeyDown = (e) => {
      if (e.key === "Escape") handleDismiss();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen]);

  if (!isOpen) return null;

  function handleDismiss() {
    markGuestBottomPromptSeen();
    onClose?.();
  }

  const handleSubmit = (e) => {
    e.preventDefault();
    setError("");
    try {
      const user =
        mode === "signup"
          ? signUpUser({ fullName, email, password, phone, cityState })
          : loginUser({ email, password });

      markGuestBottomPromptSeen();
      onAuthSuccess?.(user);
      onClose?.();
    } catch (err) {
      setError(err.message || "Authentication failed.");
    }
  };

  const handleDemoLogin = () => {
    setError("");
    const user = loginQuickDemoCitizen();
    markGuestBottomPromptSeen();
    onAuthSuccess?.(user);
    onClose?.();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="satark-auth-title"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/80 backdrop-blur-sm p-0 sm:p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) handleDismiss();
      }}
    >
      <motion.div
        initial={{ opacity: 0, y: 28, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
        className="relative w-full sm:max-w-md overflow-hidden rounded-t-3xl sm:rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1120] shadow-2xl"
      >
        {/* Top Accent Strip */}
        <div className="h-1 w-full bg-gradient-to-r from-[#F59E0B] via-[#F97316] to-amber-400" />

        <div className="p-6 sm:p-7 space-y-5 max-h-[90vh] overflow-y-auto">
          {/* Header */}
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F59E0B]/15 border border-[#F59E0B]/35 text-[#F59E0B]">
                <Shield className="h-5 w-5" />
              </div>
              <div>
                <h2
                  id="satark-auth-title"
                  className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white"
                >
                  {reason === "save-draft"
                    ? "Sign in to Save Your Complaint Draft"
                    : "Save Your 1930 Complaint Drafts"}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Auto-fill &amp; store cybercrime drafts safely on your account
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleDismiss}
              aria-label="Close sign in prompt"
              className="rounded-xl border border-slate-200 dark:border-slate-800 p-1.5 text-slate-500 hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Why Sign In Callout */}
          <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3.5 flex items-start gap-3 text-xs sm:text-[13px] text-slate-700 dark:text-slate-200">
            <FileText className="h-4 w-4 text-[#F59E0B] shrink-0 mt-0.5" />
            <p className="leading-relaxed">
              Logged-in citizens can <strong>save edited 1930 complaint drafts</strong> and auto-fill Name, Mobile &amp; City so reports are ready to submit in seconds.
            </p>
          </div>

          {/* Segmented Mode Switcher: Sign Up | Log In */}
          <div className="grid grid-cols-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900 p-1">
            <button
              type="button"
              onClick={() => {
                setMode("signup");
                setError("");
              }}
              className={`rounded-lg py-2 text-xs sm:text-sm font-bold transition-colors cursor-pointer ${
                mode === "signup"
                  ? "bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs"
                  : "text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              Sign Up
            </button>
            <button
              type="button"
              onClick={() => {
                setMode("login");
                setError("");
              }}
              className={`rounded-lg py-2 text-xs sm:text-sm font-bold transition-colors cursor-pointer ${
                mode === "login"
                  ? "bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs"
                  : "text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              Log In
            </button>
          </div>

          {/* Auth Form */}
          <form onSubmit={handleSubmit} className="space-y-3.5">
            {mode === "signup" && (
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  Full Name (auto-fills complaint draft) *
                </label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g., Arjun Mehta"
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:border-[#F59E0B] focus:outline-none"
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                Email Address *
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:border-[#F59E0B] focus:outline-none"
              />
            </div>

            {mode === "signup" && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    Mobile (optional)
                  </label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98201 44120"
                    className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:border-[#F59E0B] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    City &amp; State (optional)
                  </label>
                  <input
                    type="text"
                    value={cityState}
                    onChange={(e) => setCityState(e.target.value)}
                    placeholder="Pune, Maharashtra"
                    className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:border-[#F59E0B] focus:outline-none"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                Password *
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:border-[#F59E0B] focus:outline-none"
              />
            </div>

            {error && (
              <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-700 dark:text-rose-200 flex items-center gap-2">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              className="w-full rounded-xl bg-[#F59E0B] py-3 text-sm font-bold text-slate-950 shadow-lg shadow-amber-500/20 hover:bg-amber-400 transition-colors cursor-pointer"
            >
              {mode === "signup"
                ? "Create Account & Enable Saved Drafts"
                : "Log In to Satark"}
            </button>
          </form>

          {/* 1-Click Live Demo Citizen Login */}
          <div className="space-y-2.5 pt-1 border-t border-slate-200 dark:border-slate-800">
            <button
              type="button"
              onClick={handleDemoLogin}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 py-2.5 text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200 hover:border-[#F59E0B] transition-colors cursor-pointer"
            >
              <UserCheck className="h-4 w-4 text-[#F59E0B]" />
              <span>1-Click Demo Login (Arjun Mehta • Pune)</span>
            </button>

            <div className="flex items-center justify-between text-[11px] text-slate-400 px-1">
              <span className="inline-flex items-center gap-1">
                <Lock className="h-3 w-3 text-emerald-500" />
                Stored locally on your browser
              </span>
              <button
                type="button"
                onClick={handleDismiss}
                className="font-medium text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 cursor-pointer"
              >
                Continue as Guest →
              </button>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
