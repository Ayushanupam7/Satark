"use client";

import { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import {
  X,
  Calendar,
  Clock,
  ExternalLink,
  AlertOctagon,
  XCircle,
  CheckCircle2,
  ArrowRight,
  PhoneCall,
  Loader2,
  FileText,
  MessageCircle,
} from "lucide-react";
import { CATEGORY_GUIDANCE } from "@/lib/samples";
import { buildWhatsAppAlertUrl } from "@/lib/shareUtils";

export default function NewsDetailModal({
  item,
  isOpen,
  onClose,
  onAnalyzeScam,
}) {
  const [brief, setBrief] = useState(null);
  const [isRefining, setIsRefining] = useState(false);
  const [showCompactTitle, setShowCompactTitle] = useState(false);
  const scrollRef = useRef(null);

  // Close on Escape & lock background scroll
  useEffect(() => {
    if (!isOpen || !item) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e) => {
      if (e.key === "Escape") onClose?.();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, item, onClose]);

  // Populate immediate structured details & fetch live story-specific brief
  useEffect(() => {
    if (!isOpen || !item) return;

    const guide =
      CATEGORY_GUIDANCE[item.category] || CATEGORY_GUIDANCE["Phishing Links"];

    const initialBrief = {
      in_short:
        Array.isArray(item.keyPoints) && item.keyPoints.length > 0
          ? item.keyPoints
          : [
            `${item.source || "Cyber Advisory"}: ${item.title}`,
            item.summary || `Active ${item.category} alert in India.`,
            guide.whatToDo[0],
          ],
      cause: item.cause || guide.cause,
      what_not_to_do:
        Array.isArray(item.whatNotToDo) && item.whatNotToDo.length > 0
          ? item.whatNotToDo
          : guide.whatNotToDo,
      what_to_do:
        Array.isArray(item.whatToDo) && item.whatToDo.length > 0
          ? item.whatToDo
          : guide.whatToDo,
      simulated_scam_message: item.sampleText || "",
    };

    setBrief(initialBrief);
    setShowCompactTitle(false);
    if (scrollRef.current) scrollRef.current.scrollTop = 0;

    // Fetch live AI-tailored brief for dynamic RSS headlines
    let cancelled = false;
    setIsRefining(true);
    fetch("/api/news-brief", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ item }),
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!cancelled && data && Array.isArray(data.in_short)) {
          setBrief(data);
        }
      })
      .catch(() => {
        // keep instant structured brief
      })
      .finally(() => {
        if (!cancelled) setIsRefining(false);
      });

    return () => {
      cancelled = true;
    };
  }, [isOpen, item]);

  if (!isOpen || !item || !brief) return null;

  const isCritical = item.severity === "critical";

  const handleLaunchAnalyzer = () => {
    onAnalyzeScam?.({
      ...item,
      sampleText: brief.simulated_scam_message || item.sampleText,
    });
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="satark-news-detail-title"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/80 backdrop-blur-md p-0 sm:p-4 lg:p-6"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose?.();
      }}
    >
      <motion.div
        initial={{ opacity: 0, y: 24, scale: 0.985 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
        className="relative flex max-h-[94vh] w-full sm:max-w-4xl flex-col overflow-hidden rounded-t-3xl sm:rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1120] shadow-2xl"
      >
        {/* Compact Sticky Top Bar (always slim, shows headline once user scrolls past banner) */}
        <div
          className={`flex items-center justify-between gap-3 px-4 sm:px-6 py-3 shrink-0 z-20 border-b transition-colors duration-200 ${
            showCompactTitle
              ? "bg-white/95 dark:bg-[#0B1120]/95 backdrop-blur-md border-slate-200 dark:border-slate-800"
              : "bg-slate-950 text-white border-slate-800/80"
          }`}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-bold shrink-0 ${
                showCompactTitle
                  ? "border-slate-300 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white"
                  : "border-white/20 bg-white/10 text-white"
              }`}
            >
              <span
                className={`h-2 w-2 rounded-full ${
                  isCritical ? "bg-rose-500" : "bg-[#F59E0B]"
                }`}
              />
              <span>{item.category}</span>
            </span>

            {showCompactTitle ? (
              <span className="text-sm font-bold text-slate-900 dark:text-white truncate">
                {item.title}
              </span>
            ) : (
              <span className="rounded-md border border-white/15 bg-white/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-slate-200 truncate">
                {item.source}
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close news details"
            className={`inline-flex items-center gap-1 rounded-xl border px-2.5 py-1.5 transition-colors cursor-pointer shrink-0 ${
              showCompactTitle
                ? "border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:border-[#F59E0B]"
                : "border-white/20 bg-white/10 text-slate-100 hover:bg-white/20"
            }`}
          >
            <span className="hidden sm:inline font-mono text-[10px] uppercase">
              Esc
            </span>
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Unified Scroll Area: Hero Banner scrolls up smoothly so bottom details get full viewport */}
        <div
          ref={scrollRef}
          onScroll={(e) => {
            setShowCompactTitle(e.currentTarget.scrollTop > 110);
          }}
          className="flex-1 overflow-y-auto bg-slate-50/70 dark:bg-[#0B1120]"
        >
          {/* Compact Hero Image Banner (scrolls away cleanly) */}
          <div className="relative min-h-[145px] sm:min-h-[168px] w-full overflow-hidden bg-slate-950 flex flex-col justify-end px-5 sm:px-7 py-4 sm:py-5">
            <img
              src={item.image || "/alerts/new-year-links.png"}
              alt={item.imageAlt || item.title}
              onError={(e) => {
                e.currentTarget.onerror = null;
                e.currentTarget.src = "/alerts/new-year-links.png";
              }}
              className="absolute inset-0 h-full w-full object-cover object-center opacity-80"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-[#060B17] via-[#0B1120]/75 to-[#050914]/35"
            />

            <div className="relative z-10 space-y-1.5">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-300">
                <span className="inline-flex items-center gap-1 font-medium text-amber-300">
                  <Calendar className="h-3.5 w-3.5" />
                  <span>{item.date}</span>
                </span>
                <span aria-hidden="true">•</span>
                <span className="inline-flex items-center gap-1 font-mono text-[11px] text-slate-300">
                  <Clock className="h-3 w-3" />
                  <span>{item.updatedText}</span>
                </span>
              </div>

              <h2
                id="satark-news-detail-title"
                className="text-lg sm:text-2xl font-extrabold tracking-tight text-white leading-snug"
              >
                {item.title}
              </h2>
            </div>
          </div>

          {/* Briefing Content */}
          <div className="p-4 sm:p-6 space-y-4">
          {/* 1. In Short — Key Takeaways */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] p-4 sm:p-5 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                <FileText className="h-4 w-4 text-[#F59E0B]" />
                <span>In Short — What Happened</span>
              </span>
              {isRefining && (
                <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-amber-600 dark:text-[#F59E0B]">
                  <Loader2 className="h-3 w-3 animate-spin" />
                  <span>Updating live brief...</span>
                </span>
              )}
            </div>

            <ul className="space-y-2">
              {(brief.in_short || []).map((pt, i) => (
                <li
                  key={i}
                  className="flex items-start gap-3 text-sm leading-relaxed text-slate-800 dark:text-slate-100"
                >
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#F59E0B]" />
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* 2. Root Cause (How Scammers Execute This) */}
          <div className="rounded-2xl border border-amber-500/30 bg-amber-500/8 p-4 sm:p-5 space-y-1.5">
            <h3 className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-800 dark:text-[#F59E0B]">
              <AlertOctagon className="h-4 w-4" />
              <span>Cause &amp; Scam Mechanism</span>
            </h3>
            <p className="text-sm leading-relaxed text-slate-800 dark:text-slate-200">
              {brief.cause}
            </p>
          </div>

          {/* 3. Side-by-Side Prevention: What NOT To Do vs What To Do */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* DON'TS */}
            <div className="rounded-2xl border border-rose-500/30 bg-white dark:bg-[#0F172A] p-4 sm:p-5 space-y-2.5">
              <h3 className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-rose-600 dark:text-rose-400">
                <XCircle className="h-4 w-4" />
                <span>What NOT To Do</span>
              </h3>
              <ul className="space-y-2">
                {(brief.what_not_to_do || []).map((dont, i) => (
                  <li
                    key={i}
                    className="flex items-start gap-2.5 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-slate-200"
                  >
                    <span className="mt-0.5 font-bold text-rose-500 shrink-0">
                      ✕
                    </span>
                    <span>{dont}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* DO'S / PREVENTION */}
            <div className="rounded-2xl border border-emerald-500/30 bg-white dark:bg-[#0F172A] p-4 sm:p-5 space-y-2.5">
              <h3 className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                <CheckCircle2 className="h-4 w-4" />
                <span>What To Do (Prevention)</span>
              </h3>
              <ul className="space-y-2">
                {(brief.what_to_do || []).map((todo, i) => (
                  <li
                    key={i}
                    className="flex items-start gap-2.5 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-slate-200"
                  >
                    <span className="mt-0.5 font-bold text-emerald-500 shrink-0">
                      ✓
                    </span>
                    <span>{todo}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
          </div>
        </div>

        {/* Sticky Footer Bar */}
        <div className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] px-4 sm:px-6 py-3 flex flex-col sm:flex-row sm:flex-wrap sm:items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <a
              href="tel:1930"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 sm:px-3.5 py-2 text-xs font-bold text-slate-700 dark:text-slate-200 hover:border-[#F59E0B] transition-colors"
            >
              <PhoneCall className="h-3.5 w-3.5 text-[#F59E0B]" />
              <span>1930 Helpline</span>
            </a>

            <a
              href={buildWhatsAppAlertUrl({
                title: item.title,
                riskLevel: `${item.category.toUpperCase()} ALERT`,
                summary: brief.in_short?.[0] || item.summary,
                tip: brief.what_to_do?.[0] || "",
              })}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-3 sm:px-3.5 py-2 text-xs font-bold text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/20 transition-colors"
            >
              <MessageCircle className="h-3.5 w-3.5" />
              <span>Warn Family</span>
            </a>

            {item.url && (
              <a
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 sm:px-3.5 py-2 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:border-[#F59E0B] transition-colors"
              >
                <span>Full Source</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            )}
          </div>

          <button
            type="button"
            onClick={handleLaunchAnalyzer}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-[#F59E0B] px-5 py-2.5 text-sm font-extrabold text-slate-950 shadow-lg shadow-amber-500/20 hover:bg-amber-400 transition-all cursor-pointer sm:ml-auto"
          >
            <span>⚡ Analyse Similar Scam</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </motion.div>
    </div>
  );
}
