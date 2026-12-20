"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import {
  Shield,
  PhoneCall,
  ArrowRight,
  Calendar,
  Clock,
  RefreshCw,
  ExternalLink,
  History,
  User,
  LogOut,
  Bookmark,
  BookOpen,
  ShieldAlert,
} from "lucide-react";
import AnalyzerModal from "@/components/AnalyzerModal";
import AuthModal from "@/components/AuthModal";
import NewsDetailModal from "@/components/NewsDetailModal";
import GoldenHourModal from "@/components/GoldenHourModal";
import DemoVideoSection from "@/components/DemoVideoSection";
import Footer from "@/components/Footer";
import OpeningPreloader from "@/components/OpeningPreloader";
import HowAnalysisWorksSection from "@/components/HowAnalysisWorksSection";
import TechStackSection from "@/components/TechStackSection";
import { ThemeToggleButton } from "@/components/ui/skiper-ui/skiper26";
import { ALERT_CATEGORIES, SCAM_ALERTS_DEC_2026 } from "@/lib/samples";
import { getScanHistory, subscribeScanHistory } from "@/lib/scanHistory";
import {
  getCurrentUser,
  subscribeAuthChange,
  logoutUser,
  hasSeenGuestBottomPrompt,
  markGuestBottomPromptSeen,
  getSavedDrafts,
  personalizeComplaintDraft,
  saveComplaintDraft,
} from "@/lib/authStore";

function getGreetingByHour(hour) {
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

function formatISTDateTime(date) {
  return date.toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
}

function formatPublishedOriginal(isoString, fallbackDate) {
  try {
    const parsed = new Date(isoString);
    if (Number.isNaN(parsed.getTime())) return fallbackDate;
    return parsed.toLocaleDateString("en-IN", {
      timeZone: "Asia/Kolkata",
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  } catch {
    return fallbackDate;
  }
}

export default function HomePage() {
  const [greeting, setGreeting] = useState("Good afternoon");
  const [alerts, setAlerts] = useState(SCAM_ALERTS_DEC_2026);
  const [feedMode, setFeedMode] = useState("loading"); // "loading" | "live" | "fallback"
  const [feedProvider, setFeedProvider] = useState("Syncing live India cyber alerts...");
  const [feedUpdatedAt, setFeedUpdatedAt] = useState("Syncing...");
  const [isRefreshingFeed, setIsRefreshingFeed] = useState(false);
  const [showAllAlerts, setShowAllAlerts] = useState(false);

  const [selectedCategory, setSelectedCategory] = useState("All");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalPayload, setModalPayload] = useState(null);
  const [activeNewsItem, setActiveNewsItem] = useState(null);
  const [isRescueOpen, setIsRescueOpen] = useState(false);
  const [historyCount, setHistoryCount] = useState(0);

  const [currentUser, setCurrentUser] = useState(null);
  const [savedDraftsCount, setSavedDraftsCount] = useState(0);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authModalReason, setAuthModalReason] = useState("bottom-scroll");
  const [pendingDraftToSave, setPendingDraftToSave] = useState(null);
  const [isFooterVisible, setIsFooterVisible] = useState(false);

  const bottomSentinelRef = useRef(null);
  const footerWrapRef = useRef(null);

  // Smoothly tuck the floating button away when the footer enters view so no links are covered
  useEffect(() => {
    const el = footerWrapRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      ([entry]) => setIsFooterVisible(entry.isIntersecting),
      { threshold: 0.05 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const loadLiveAlerts = useCallback(async (forceRefresh = false) => {
    setIsRefreshingFeed(true);
    try {
      const endpoint = forceRefresh ? "/api/alerts?refresh=1" : "/api/alerts";
      const res = await fetch(endpoint, { cache: "no-store" });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();

      if (Array.isArray(data.alerts) && data.alerts.length > 0) {
        setAlerts(data.alerts);
      }
      setFeedMode(data.mode === "live" ? "live" : "fallback");
      setFeedProvider(
        data.provider ||
        (data.mode === "live"
          ? "Google News India RSS (Live)"
          : "Curated Cyber Police Advisories")
      );
      setFeedUpdatedAt(
        data.updatedAtIST || `${formatISTDateTime(new Date())} IST`
      );
    } catch {
      setFeedMode("fallback");
      setFeedProvider("Curated Cyber Police Advisories (Offline Fallback)");
      setFeedUpdatedAt(`${formatISTDateTime(new Date())} IST`);
    } finally {
      setIsRefreshingFeed(false);
    }
  }, []);

  useEffect(() => {
    const now = new Date();
    setGreeting(getGreetingByHour(now.getHours()));
    setHistoryCount(getScanHistory().length);

    const user = getCurrentUser();
    setCurrentUser(user);
    setSavedDraftsCount(user ? getSavedDrafts(user.id).length : 0);

    loadLiveAlerts(false);

    const unsubHistory = subscribeScanHistory((items) => {
      setHistoryCount(items.length);
    });
    const unsubAuth = subscribeAuthChange((u) => {
      setCurrentUser(u);
      setSavedDraftsCount(u ? getSavedDrafts(u.id).length : 0);
    });

    return () => {
      unsubHistory();
      unsubAuth();
    };
  }, [loadLiveAlerts]);

  // Trigger Login / Sign Up pop-up ONCE when a Guest scrolls down to the very bottom
  useEffect(() => {
    if (currentUser) return;

    const checkScrollBottom = () => {
      if (getCurrentUser() || hasSeenGuestBottomPrompt() || isModalOpen) return;
      const scrolledEnough = window.scrollY > 260;
      const nearBottom =
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 140;

      if (scrolledEnough && nearBottom) {
        markGuestBottomPromptSeen();
        setAuthModalReason("bottom-scroll");
        setIsAuthModalOpen(true);
      }
    };

    window.addEventListener("scroll", checkScrollBottom, { passive: true });
    return () => window.removeEventListener("scroll", checkScrollBottom);
  }, [currentUser, isModalOpen]);

  const openHistoryModal = () => {
    setModalPayload({ view: "history" });
    setIsModalOpen(true);
  };

  const openSavedDraftsModal = () => {
    setModalPayload({ view: "drafts" });
    setIsModalOpen(true);
  };

  const handleRequireAuthForDraft = (draftPayload) => {
    if (draftPayload) {
      setPendingDraftToSave(draftPayload);
      setAuthModalReason("save-draft");
    } else {
      setPendingDraftToSave(null);
      setAuthModalReason("navbar");
    }
    setIsAuthModalOpen(true);
  };

  const handleAuthSuccess = (user) => {
    setCurrentUser(user);
    if (pendingDraftToSave && user) {
      const personalized = personalizeComplaintDraft(
        pendingDraftToSave.draftText,
        user
      );
      saveComplaintDraft({
        userId: user.id,
        scamType: pendingDraftToSave.scamType,
        riskLevel: pendingDraftToSave.riskLevel,
        riskScore: pendingDraftToSave.riskScore,
        draftText: personalized,
      });
      setPendingDraftToSave(null);
      setSavedDraftsCount(getSavedDrafts(user.id).length);
    }
  };

  const openBlankAnalyzer = (tab = "text") => {
    setModalPayload({
      tab: typeof tab === "string" ? tab : "text",
      text: "",
      title: "",
    });
    setIsModalOpen(true);
  };

  const openSampleInAnalyzer = (alertItem) => {
    setModalPayload({
      tab: alertItem.sampleTab || "text",
      text: alertItem.sampleText,
      title: alertItem.title,
    });
    setIsModalOpen(true);
  };

  const categoryMatchedAlerts =
    selectedCategory === "All"
      ? alerts
      : alerts.filter((item) => item.category === selectedCategory);

  const displayedAlerts =
    selectedCategory === "All" && !showAllAlerts
      ? categoryMatchedAlerts.slice(0, 5)
      : categoryMatchedAlerts;

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 dark:bg-[#0B1120] dark:text-slate-100">
      {/* Opening Multilingual Curtain Preloader */}
      <OpeningPreloader />

      {/* Clean Top Bar */}
      <nav className="sticky top-0 z-30 border-b border-slate-200/80 dark:border-slate-800/80 bg-slate-50/90 dark:bg-[#0B1120]/90 backdrop-blur-md">
        <div className="mx-auto max-w-6xl px-3.5 sm:px-8 h-14 sm:h-16 flex items-center justify-between gap-2 sm:gap-4">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <div className="flex h-8 w-8 sm:h-9 sm:w-9 shrink-0 items-center justify-center rounded-xl bg-[#F59E0B]/15 border border-[#F59E0B]/35 text-[#F59E0B]">
              <Shield className="h-4 w-4 sm:h-5 sm:w-5" />
            </div>
            <span className="text-base sm:text-lg font-bold tracking-tight text-slate-900 dark:text-white truncate">
              Satark
            </span>
            <span className="hidden sm:inline-flex items-center rounded-full border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/80 px-3 py-1 text-xs font-medium text-slate-600 dark:text-slate-300">
              Gemini 4 Sprints • AI for India
            </span>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            <button
              type="button"
              onClick={openHistoryModal}
              aria-label="Recent Scans"
              className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/90 px-2.5 sm:px-3.5 py-1.5 text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200 hover:border-[#F59E0B] transition-colors cursor-pointer"
            >
              <History className="h-3.5 w-3.5 text-[#F59E0B]" />
              <span className="hidden sm:inline">Recent Scans</span>
              {historyCount > 0 && (
                <span className="rounded-full bg-[#F59E0B] px-1.5 py-0.2 font-mono text-[10px] sm:text-[11px] font-bold text-slate-950">
                  {historyCount}
                </span>
              )}
            </button>

            <a
              href="tel:1930"
              className="hidden md:inline-flex items-center gap-2 rounded-full border border-amber-500/40 bg-amber-500/10 px-3.5 py-1.5 text-xs sm:text-sm font-semibold text-amber-700 dark:text-amber-300 hover:bg-amber-500/20 transition-colors"
            >
              <PhoneCall className="h-3.5 w-3.5" />
              <span>1930 Helpline</span>
            </a>

            {currentUser ? (
              <div className="inline-flex items-center gap-1 rounded-full border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/90 p-1 pl-3">
                <button
                  type="button"
                  onClick={openSavedDraftsModal}
                  title="View your saved 1930 complaint drafts"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-800 dark:text-slate-200 hover:text-[#F59E0B] transition-colors cursor-pointer"
                >
                  <Bookmark className="h-3.5 w-3.5 text-emerald-500" />
                  <span className="max-w-[90px] truncate">
                    {currentUser.fullName.split(" ")[0]}
                  </span>
                  {savedDraftsCount > 0 && (
                    <span className="rounded-full bg-emerald-500 px-1.5 py-0.2 font-mono text-[10px] font-bold text-slate-950">
                      {savedDraftsCount}
                    </span>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => logoutUser()}
                  title="Sign out"
                  aria-label="Sign out"
                  className="rounded-full p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-rose-500 transition-colors cursor-pointer"
                >
                  <LogOut className="h-3.5 w-3.5" />
                </button>
              </div>
            ) : (
                <button
                  type="button"
                  onClick={() => {
                    setPendingDraftToSave(null);
                    setAuthModalReason("navbar");
                    setIsAuthModalOpen(true);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/90 px-2.5 sm:px-3.5 py-1.5 text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200 hover:border-[#F59E0B] transition-colors cursor-pointer"
                >
                  <User className="h-3.5 w-3.5 text-[#F59E0B]" />
                  <span>Sign In</span>
                </button>
            )}

            <ThemeToggleButton
              variant="circle"
              start="top-right"
            />
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 sm:px-8 py-6 sm:py-12 space-y-8 sm:space-y-12">
        {/* 1. Opening Greeting Header (Clean & Minimal) */}
        <header className="space-y-3">
          <div className="sm:hidden">
            <span className="inline-flex items-center rounded-full border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 py-1 text-xs font-medium text-slate-600 dark:text-slate-300">
              Gemini 4 Sprints • AI for India
            </span>
          </div>

          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-tight">
            {currentUser
              ? `${greeting}, ${currentUser.fullName.split(" ")[0]} — Stay Satark`
              : `${greeting} — Stay Satark`}
          </h1>

          <p className="text-base sm:text-xl text-slate-600 dark:text-slate-300 max-w-3xl leading-relaxed">
            Check any suspicious screenshot, voice note, or message before money moves.
          </p>

          {/* Instant Emergency Action Row */}
          <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-2.5 sm:gap-3 pt-2">
            <button
              type="button"
              onClick={() => openBlankAnalyzer("text")}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-[#F59E0B] px-5 py-2.5 text-sm font-extrabold text-slate-950 shadow-md shadow-amber-500/20 hover:bg-amber-400 transition-all cursor-pointer"
            >
              <span aria-hidden="true">⚡</span>
              <span>Check Suspicious Message</span>
            </button>

            <button
              type="button"
              onClick={() => setIsRescueOpen(true)}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl border border-rose-500/45 bg-rose-500/10 px-4 py-2.5 text-sm font-bold text-rose-700 dark:text-rose-300 hover:bg-rose-500/20 transition-all cursor-pointer"
            >
              <ShieldAlert className="h-4 w-4 text-rose-500 shrink-0" />
              <span>Already Lost Money? Golden Hour Help</span>
            </button>
          </div>
        </header>

        {/* 2. Live Scam News & Alert Cards Grid */}
        <section aria-label="Recent Scam Alerts in India" className="space-y-6">
          <div className="flex flex-col gap-4">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-3">
                  <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                    Recent Scam Alerts in India
                  </h2>
                  <button
                    type="button"
                    onClick={() => loadLiveAlerts(true)}
                    disabled={isRefreshingFeed}
                    title="Fetch latest live cyber-fraud news"
                    className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 py-1 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:border-[#F59E0B] hover:text-amber-600 dark:hover:text-[#F59E0B] disabled:opacity-50 transition-colors cursor-pointer"
                  >
                    <RefreshCw
                      className={`h-3.5 w-3.5 ${isRefreshingFeed ? "animate-spin text-[#F59E0B]" : ""
                        }`}
                    />
                    <span>{isRefreshingFeed ? "Syncing..." : "Refresh Live"}</span>
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                  <span
                    className={`inline-flex items-center gap-1.5 font-medium ${feedMode === "live"
                      ? "text-emerald-600 dark:text-emerald-400"
                      : "text-amber-600 dark:text-amber-400"
                      }`}
                  >
                    <span
                      className={`h-2 w-2 rounded-full ${feedMode === "live"
                        ? "bg-emerald-500 animate-pulse"
                        : "bg-amber-500"
                        }`}
                    />
                    <span>{feedProvider}</span>
                  </span>
                  <span aria-hidden="true">•</span>
                  <span className="inline-flex items-center gap-1.5 font-mono text-xs sm:text-[13px]">
                    <Clock className="h-3.5 w-3.5 text-slate-400" />
                    <span>Updated at {feedUpdatedAt}</span>
                  </span>
                </div>
              </div>

              {/* Category Filter Chips */}
              <div
                role="tablist"
                aria-label="Filter scam alerts by category"
                className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar"
              >
                {ALERT_CATEGORIES.map((category) => {
                  const isActive = selectedCategory === category;
                  return (
                    <button
                      key={category}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setSelectedCategory(category)}
                      className={`shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition-all cursor-pointer ${isActive
                        ? "bg-[#F59E0B] text-slate-950 shadow-sm"
                        : "border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/80 text-slate-600 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-700"
                        }`}
                    >
                      {category}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Editorial News Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {displayedAlerts.map((item, idx) => {
              const isCritical = item.severity === "critical";
              const isLeadCard =
                selectedCategory === "All" && !showAllAlerts && idx === 0;
              const formattedDate = formatPublishedOriginal(
                item.publishedAt,
                item.date
              );

              return (
                <article
                  key={item.id}
                  onClick={() => setActiveNewsItem(item)}
                  className={`group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-200/80 dark:border-slate-700/70 bg-slate-900 shadow-lg hover:border-[#F59E0B]/75 hover:shadow-xl hover:shadow-amber-500/10 transition-all duration-300 cursor-pointer ${isLeadCard
                    ? "md:col-span-2 min-h-[290px] sm:min-h-[350px]"
                    : "min-h-[285px] sm:min-h-[340px]"
                    }`}
                >
                  {/* Full-bleed Background Photograph */}
                  <img
                    src={item.image || "/alerts/new-year-links.png"}
                    alt={item.imageAlt || item.title}
                    loading={idx < 3 ? "eager" : "lazy"}
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src = "/alerts/new-year-links.png";
                    }}
                    className="absolute inset-0 h-full w-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-105"
                  />

                  {/* Layered Editorial Gradient Scrim */}
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-[#050914] via-[#0B1120]/80 to-[#0B1120]/30 transition-opacity duration-300 group-hover:via-[#0B1120]/74"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-b from-[#050914]/65 via-transparent to-transparent"
                  />

                  {/* Top Row: Category Badge + Publisher Source (Clickable if live URL exists) */}
                  <div className="relative z-10 flex items-start justify-between gap-2 sm:gap-3 p-4 sm:p-6">
                    <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-slate-950/65 backdrop-blur-md px-3 py-1 text-xs font-semibold text-white">
                      <span
                        className={`h-2 w-2 rounded-full ${isCritical ? "bg-rose-500" : "bg-[#F59E0B]"
                          }`}
                        title={item.severityLabel}
                      />
                      <span>{item.category}</span>
                    </span>

                    {item.url ? (
                      <a
                        href={item.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        title={`Read full article on ${item.source}`}
                        className="inline-flex items-center gap-1.5 rounded-md border border-white/20 bg-slate-950/65 backdrop-blur-md px-2.5 py-1 text-[11px] font-medium uppercase tracking-wider text-slate-100 hover:border-[#F59E0B] hover:text-[#F59E0B] transition-colors"
                      >
                        <span className="truncate max-w-[115px] sm:max-w-[150px]">{item.source}</span>
                        <ExternalLink className="h-3 w-3 shrink-0" />
                      </a>
                    ) : (
                      <span className="rounded-md border border-white/15 bg-slate-950/55 backdrop-blur-md px-2.5 py-1 text-[11px] font-medium uppercase tracking-wider text-slate-200">
                        {item.source}
                      </span>
                    )}
                  </div>

                  {/* Bottom News Content Block */}
                  <div className="relative z-10 p-4 sm:p-6 pt-10 sm:pt-12 space-y-2.5 sm:space-y-3">
                    {/* Original Newsroom Date + Updated/Published Timestamp */}
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-300">
                      <time
                        dateTime={item.publishedAt}
                        className="inline-flex items-center gap-1.5 font-medium text-slate-100"
                      >
                        <Calendar className="h-3.5 w-3.5 text-[#F59E0B]" />
                        <span>{formattedDate}</span>
                      </time>
                      <span aria-hidden="true" className="text-slate-500">
                        •
                      </span>
                      <time
                        dateTime={item.updatedAt}
                        className="inline-flex items-center gap-1 font-mono text-[11px] text-slate-300/90"
                      >
                        <Clock className="h-3 w-3 text-slate-400" />
                        <span>{item.updatedText}</span>
                      </time>
                    </div>

                    {/* Headline */}
                    <h3
                      className={`font-bold tracking-tight text-white leading-snug line-clamp-2 ${isLeadCard
                        ? "text-2xl sm:text-[26px] max-w-2xl"
                        : "text-lg sm:text-xl"
                        }`}
                    >
                      {item.title}
                    </h3>

                    {/* Summary */}
                    <p
                      className={`text-sm sm:text-[15px] leading-relaxed text-slate-200/90 ${isLeadCard ? "max-w-2xl line-clamp-2" : "line-clamp-2"
                        }`}
                    >
                      {item.summary}
                    </p>

                    {/* CTA Row: Read News (Briefing Modal) + Analyse Scam */}
                    <div className="pt-3 mt-1 border-t border-white/15 flex flex-wrap items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setActiveNewsItem(item);
                        }}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-white/25 bg-white/10 backdrop-blur-md px-3 py-1.5 text-xs font-bold text-white hover:bg-white/20 hover:border-white/40 transition-colors cursor-pointer"
                      >
                        <BookOpen className="h-3.5 w-3.5 text-[#F59E0B]" />
                        <span>Read News</span>
                      </button>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          openSampleInAnalyzer(item);
                        }}
                        className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[#F59E0B] hover:text-amber-300 transition-colors cursor-pointer"
                      >
                        <span>Analyse Scam</span>
                        <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          {/* Expand Toggle + Feed Footer Note */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
              {feedMode === "live"
                ? "Live scam alerts • Auto-fetched from Indian cybercrime news feeds with offline fallback."
                : "Live scam alerts • Demo feed curated from Dec 2026 cyber police advisories."}
            </p>

            {selectedCategory === "All" && categoryMatchedAlerts.length > 5 && (
              <button
                type="button"
                onClick={() => setShowAllAlerts((prev) => !prev)}
                className="self-start sm:self-auto rounded-full border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:border-[#F59E0B] transition-colors cursor-pointer"
              >
                {showAllAlerts
                  ? "Show Top 5 Highlights"
                  : `View All ${categoryMatchedAlerts.length} Live Alerts`}
              </button>
            )}
          </div>
        </section>

        {/* How Satark Analysis Works (Scroll-Reveal 4-Step Grid) */}
        <HowAnalysisWorksSection onOpenAnalyzer={openBlankAnalyzer} />

        {/* Compact Collapsible Architecture Drawer */}
        <TechStackSection />

        {/* Product Demo Video Showcase (Above Footer) */}
        <DemoVideoSection
          onOpenAnalyzer={openBlankAnalyzer}
          onOpenRescue={() => setIsRescueOpen(true)}
        />

        {/* Bottom Sentinel Reference */}
        <div ref={bottomSentinelRef} aria-hidden="true" className="h-1" />
      </main>

      {/* Official Indian Portals & Trust Footer */}
      <div ref={footerWrapRef}>
        <Footer
          onOpenAnalyzer={openBlankAnalyzer}
          onOpenRescue={() => setIsRescueOpen(true)}
          onOpenHistory={openHistoryModal}
          onOpenDrafts={openSavedDraftsModal}
        />
      </div>

      {/* 3. Simple Floating Action Button (FAB) for Instant Analysis (tucks away over footer) */}
      <div
        className={`fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-40 transition-all duration-300 ${
          isFooterVisible
            ? "opacity-0 translate-y-4 scale-95 pointer-events-none"
            : "opacity-100 translate-y-0 scale-100"
        }`}
      >
        <button
          type="button"
          onClick={() => openBlankAnalyzer("text")}
          className="fab-pulse-ring relative inline-flex items-center gap-2 sm:gap-2.5 rounded-full bg-[#F59E0B] px-4 py-3 sm:px-6 sm:py-4 text-sm sm:text-base font-bold text-slate-950 shadow-2xl shadow-amber-500/25 hover:bg-amber-400 active:scale-[0.98] transition-all cursor-pointer"
        >
          <span aria-hidden="true">⚡</span>
          <span>Analyse Scam</span>
        </button>
      </div>

      {/* Golden Hour Emergency Rescue Modal (for victims who already lost money) */}
      <GoldenHourModal
        isOpen={isRescueOpen}
        onClose={() => setIsRescueOpen(false)}
        onOpenComplaintDraft={(payload) => {
          setIsRescueOpen(false);
          setModalPayload(payload);
          setIsModalOpen(true);
        }}
      />

      {/* News Fetched Briefing Modal (In Short + Cause + Do/Don't Prevention) */}
      <NewsDetailModal
        item={activeNewsItem}
        isOpen={Boolean(activeNewsItem)}
        onClose={() => setActiveNewsItem(null)}
        onAnalyzeScam={(enrichedItem) => {
          setActiveNewsItem(null);
          openSampleInAnalyzer(enrichedItem);
        }}
      />

      {/* Distraction-Free Modal / Bottom-Sheet Analyzer */}
      <AnalyzerModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        initialPayload={modalPayload}
        onRequireAuth={handleRequireAuthForDraft}
      />

      {/* Guest Bottom-Scroll & Save-Draft Login / Sign Up Pop-up */}
      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        onAuthSuccess={handleAuthSuccess}
        reason={authModalReason}
      />
    </div>
  );
}
