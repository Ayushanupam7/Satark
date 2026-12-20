"use client";

import { useState, useEffect, useRef, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  Image as ImageIcon,
  Mic,
  MessageSquareText,
  Lock,
  Upload,
  Check,
  Loader2,
  ArrowLeft,
  AlertCircle,
  Shield,
  History,
  Trash2,
  Clock,
  Terminal,
  Link2,
  FileWarning,
  ChevronRight,
  RotateCcw,
  Bookmark,
  Copy,
  Download,
  ClipboardPaste,
  Square,
  Sparkles,
  Languages,
} from "lucide-react";
import VerdictCard from "@/components/VerdictCard";
import ActionCard from "@/components/ActionCard";
import { LANGUAGES, QUICK_MODAL_SAMPLES } from "@/lib/samples";
import { redactSensitiveText } from "@/lib/privacy";
import {
  getScanHistory,
  saveScanToHistory,
  deleteScanFromHistory,
  clearScanHistory,
  createTinyThumbnail,
} from "@/lib/scanHistory";
import {
  getCurrentUser,
  subscribeAuthChange,
  getSavedDrafts,
  deleteSavedDraft,
} from "@/lib/authStore";

const MODAL_TABS = [
  {
    id: "text",
    label: "Message / Link",
    hint: "SMS, WhatsApp, URL",
    icon: MessageSquareText,
  },
  {
    id: "image",
    label: "Screenshot",
    hint: "Drop or Ctrl+V",
    icon: ImageIcon,
  },
  {
    id: "audio",
    label: "Voice / Call",
    hint: "Upload or Record",
    icon: Mic,
  },
];

const FORENSIC_STAGES = [
  {
    id: "redact",
    title: "On-Device PII Redaction",
    sub: "Masking phone, OTP, UPI & bank IDs locally",
  },
  {
    id: "signals",
    title: "Link, Domain & APK Heuristic Scan",
    sub: "Checking lookalike URLs, TLDs & malware payloads",
  },
  {
    id: "gemini",
    title: "Gemini Multimodal Fraud Inspection",
    sub: "Evaluating coercion cues, visual spoofing & scripts",
  },
  {
    id: "report",
    title: "Verdict & 1930 NCRP Report Synthesis",
    sub: "Formatting regional explanation & complaint draft",
  },
];

function formatBytes(bytes = 0) {
  if (!bytes) return "";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function formatRecordSeconds(sec = 0) {
  const mins = String(Math.floor(sec / 60)).padStart(2, "0");
  const rem = String(sec % 60).padStart(2, "0");
  return `${mins}:${rem}`;
}

function extractInputSignals(text = "") {
  const urls = text.match(/https?:\/\/[^\s"'<>]+/gi) || [];
  const hasApk = /\.apk\b/i.test(text);
  const hasUrgency =
    /\b(urgent|immediately|block|suspend|disconnect|arrest|warrant|cbi|police|otp|cvv|upi pin|turant)\b/i.test(
      text
    );
  let firstHost = "";
  if (urls[0]) {
    try {
      firstHost = new URL(urls[0]).hostname;
    } catch {
      firstHost = urls[0].slice(0, 32);
    }
  }
  return { urls, firstHost, hasApk, hasUrgency };
}

function riskPillStyle(riskLevel) {
  if (riskLevel === "SAFE") {
    return "border-emerald-500/40 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300";
  }
  if (riskLevel === "SUSPICIOUS") {
    return "border-amber-500/40 bg-amber-500/15 text-amber-800 dark:text-amber-300";
  }
  return "border-rose-500/45 bg-rose-500/15 text-rose-700 dark:text-rose-300";
}

export default function AnalyzerModal({
  isOpen,
  onClose,
  initialPayload,
  onRequireAuth,
}) {
  const [viewMode, setViewMode] = useState("scan"); // "scan" | "history" | "drafts"
  const [historyFilter, setHistoryFilter] = useState("ALL");
  const [historyItems, setHistoryItems] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);
  const [savedDrafts, setSavedDrafts] = useState([]);
  const [copiedDraftId, setCopiedDraftId] = useState(null);

  const [activeTab, setActiveTab] = useState("text");
  const [selectedLanguage, setSelectedLanguage] = useState("English");
  const [privacyMode, setPrivacyMode] = useState(true);
  const [textInput, setTextInput] = useState("");
  const [sourceAlertTitle, setSourceAlertTitle] = useState("");
  const [fileInfo, setFileInfo] = useState(null);
  const [isDragging, setIsDragging] = useState(false);

  // Live microphone recording state
  const [isRecordingMic, setIsRecordingMic] = useState(false);
  const [recordSeconds, setRecordSeconds] = useState(0);
  const mediaRecorderRef = useRef(null);
  const mediaStreamRef = useRef(null);
  const audioChunksRef = useRef([]);

  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [progressStep, setProgressStep] = useState(0);
  const [elapsedMs, setElapsedMs] = useState(0);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);
  const [activeScanMeta, setActiveScanMeta] = useState(null);

  const imageInputRef = useRef(null);
  const audioInputRef = useRef(null);
  const scrollContainerRef = useRef(null);

  const stopMicStreamCleanup = () => {
    try {
      if (
        mediaRecorderRef.current &&
        mediaRecorderRef.current.state !== "inactive"
      ) {
        mediaRecorderRef.current.stop();
      }
    } catch {
      // ignore
    }
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((t) => t.stop());
      mediaStreamRef.current = null;
    }
    setIsRecordingMic(false);
  };

  // Load history, saved drafts & sync incoming payload when modal opens
  useEffect(() => {
    if (!isOpen) {
      stopMicStreamCleanup();
      return;
    }
    setHistoryItems(getScanHistory());
    const user = getCurrentUser();
    setCurrentUser(user);
    setSavedDrafts(user ? getSavedDrafts(user.id) : []);

    const unsub = subscribeAuthChange((u) => {
      setCurrentUser(u);
      setSavedDrafts(u ? getSavedDrafts(u.id) : []);
    });

    if (initialPayload?.view === "history") {
      setViewMode("history");
      setResult(null);
      setError("");
      return unsub;
    }

    if (initialPayload?.view === "drafts") {
      setViewMode("drafts");
      setResult(null);
      setError("");
      return unsub;
    }

    setViewMode("scan");
    if (initialPayload) {
      setActiveTab(initialPayload.tab || "text");
      setTextInput(initialPayload.text || "");
      setSourceAlertTitle(initialPayload.title || "");
      setFileInfo(null);
      setResult(null);
      setActiveScanMeta(null);
      setError("");
    }
    return unsub;
  }, [isOpen, initialPayload]);

  // Recording stopwatch
  useEffect(() => {
    if (!isRecordingMic) {
      setRecordSeconds(0);
      return;
    }
    const id = setInterval(() => {
      setRecordSeconds((s) => s + 1);
    }, 1000);
    return () => clearInterval(id);
  }, [isRecordingMic]);

  // Close on Escape, Ctrl+Enter submit, lock scroll, and Ctrl+V image paste
  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e) => {
      if (e.key === "Escape") onClose?.();
      if (
        (e.metaKey || e.ctrlKey) &&
        e.key === "Enter" &&
        viewMode === "scan" &&
        !isAnalyzing &&
        !result
      ) {
        e.preventDefault();
        document.getElementById("satark-analyze-submit-btn")?.click();
      }
    };

    const handlePaste = (e) => {
      if (isAnalyzing || result || viewMode !== "scan") return;
      const items = e.clipboardData?.items;
      if (!items) return;
      for (const item of items) {
        if (item.type.startsWith("image/")) {
          const file = item.getAsFile();
          if (file) {
            e.preventDefault();
            setActiveTab("image");
            readUploadedFile(file, "image");
            break;
          }
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("paste", handlePaste);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("paste", handlePaste);
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, [isOpen, onClose, isAnalyzing, result, viewMode]);

  // Live forensic timer & stage progression while analyzing
  useEffect(() => {
    if (!isAnalyzing) {
      setProgressStep(0);
      setElapsedMs(0);
      return;
    }
    const startTs = Date.now();
    setProgressStep(0);
    setElapsedMs(0);

    const timer = setInterval(() => {
      const ms = Date.now() - startTs;
      setElapsedMs(ms);
      if (ms < 450) setProgressStep(0);
      else if (ms < 950) setProgressStep(1);
      else if (ms < 1550) setProgressStep(2);
      else setProgressStep(3);
    }, 70);

    return () => clearInterval(timer);
  }, [isAnalyzing]);

  const redactionPreview = useMemo(
    () =>
      privacyMode
        ? redactSensitiveText(textInput)
        : { redactedText: textInput, redactionCount: 0, categories: [] },
    [privacyMode, textInput]
  );

  const signals = useMemo(() => extractInputSignals(textInput), [textInput]);

  if (!isOpen) return null;

  function readUploadedFile(file, expectedKind) {
    setError("");
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = reader.result;
      const base64 =
        typeof dataUrl === "string" ? dataUrl.split(",")[1] || "" : "";
      setFileInfo({
        kind: expectedKind,
        name: file.name || `pasted-${expectedKind}-${Date.now()}.png`,
        size: file.size || 0,
        mimeType:
          file.type || (expectedKind === "image" ? "image/png" : "audio/mp3"),
        dataUrl,
        base64,
      });
    };
    reader.readAsDataURL(file);
  }

  const handleFileChange = (e, expectedKind) => {
    const file = e.target.files?.[0];
    if (!file) return;
    readUploadedFile(file, expectedKind);
  };

  const handleDrop = (e, expectedKind) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer?.files?.[0];
    if (!file) return;
    if (expectedKind === "image" && !file.type.startsWith("image/")) {
      setError("Please drop a valid image file (PNG, JPG, WEBP).");
      return;
    }
    if (expectedKind === "audio" && !file.type.startsWith("audio/")) {
      setError("Please drop a valid audio recording (MP3, WAV, M4A, OGG).");
      return;
    }
    readUploadedFile(file, expectedKind);
  };

  const handleStartMicRecording = async () => {
    setError("");
    if (
      typeof navigator === "undefined" ||
      !navigator.mediaDevices?.getUserMedia
    ) {
      setError("Microphone recording is not supported in this browser.");
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaStreamRef.current = stream;
      audioChunksRef.current = [];
      const recorder = new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) {
          audioChunksRef.current.push(ev.data);
        }
      };

      recorder.onstop = () => {
        const mimeType = recorder.mimeType || "audio/webm";
        const blob = new Blob(audioChunksRef.current, { type: mimeType });
        const file = new File([blob], `live-voice-note-${Date.now()}.webm`, {
          type: mimeType,
        });
        readUploadedFile(file, "audio");
        if (mediaStreamRef.current) {
          mediaStreamRef.current.getTracks().forEach((t) => t.stop());
          mediaStreamRef.current = null;
        }
        setIsRecordingMic(false);
      };

      recorder.start();
      setIsRecordingMic(true);
    } catch {
      setError(
        "Could not access microphone. Allow mic permission or upload an audio file instead."
      );
    }
  };

  const handleStopMicRecording = () => {
    try {
      if (
        mediaRecorderRef.current &&
        mediaRecorderRef.current.state !== "inactive"
      ) {
        mediaRecorderRef.current.stop();
      }
    } catch {
      stopMicStreamCleanup();
    }
  };

  const handlePasteClipboardText = async () => {
    try {
      const clip = await navigator.clipboard.readText();
      if (clip) {
        setTextInput(clip);
        setError("");
      }
    } catch {
      setError("Press Ctrl + V inside the text box to paste.");
    }
  };

  const clearFile = () => {
    stopMicStreamCleanup();
    setFileInfo(null);
    if (imageInputRef.current) imageInputRef.current.value = "";
    if (audioInputRef.current) audioInputRef.current.value = "";
  };

  const handleResetToForm = () => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setResult(null);
    setActiveScanMeta(null);
    setViewMode("scan");
    setError("");
  };

  const handleOpenHistoryEntry = (entry) => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setSelectedLanguage(entry.language || "English");
    setResult(entry.result);
    setActiveScanMeta({
      timestampIST: entry.timestampIST,
      privacyMode: entry.privacyMode,
      redactionCount: entry.redactionCount,
      fromHistory: true,
      snippet: entry.snippet,
      fileName: entry.fileName,
      inputType: entry.inputType,
      thumbnail: entry.thumbnail,
    });
    setViewMode("scan");
    setTimeout(() => {
      scrollContainerRef.current?.scrollTo({ top: 0, behavior: "smooth" });
    }, 40);
  };

  const handleDeleteHistoryItem = (e, id) => {
    e.stopPropagation();
    setHistoryItems(deleteScanFromHistory(id));
  };

  const handleClearAllHistory = () => {
    setHistoryItems(clearScanHistory());
  };

  const handleAnalyze = async (e) => {
    e?.preventDefault();
    setError("");

    if (isRecordingMic) {
      handleStopMicRecording();
    }

    const hasText = textInput.trim().length > 0;
    const hasFile = Boolean(fileInfo?.base64);

    if (!hasText && !hasFile) {
      setError(
        "Upload a screenshot, record/attach a voice note, or paste a suspicious message/link to scan."
      );
      return;
    }

    const startedAt = Date.now();
    setIsAnalyzing(true);
    setResult(null);
    setActiveScanMeta(null);

    try {
      const redactedObj = privacyMode
        ? redactSensitiveText(textInput)
        : { redactedText: textInput, redactionCount: 0, categories: [] };
      const payloadText = redactedObj.redactedText;

      const minWait = new Promise((resolve) => setTimeout(resolve, 1850));

      const [response, tinyThumb] = await Promise.all([
        fetch("/api/analyze", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            text: payloadText,
            language: selectedLanguage,
            inputType: activeTab,
            fileData: fileInfo?.base64 || null,
            mimeType: fileInfo?.mimeType || null,
            fileName: fileInfo?.name || "",
            privacyMode,
          }),
        }),
        fileInfo?.kind === "image" && fileInfo?.dataUrl
          ? createTinyThumbnail(fileInfo.dataUrl)
          : Promise.resolve(null),
        minWait,
      ]);

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Analysis failed. Please try again.");
      }

      const durationMs = Date.now() - startedAt;
      const nowIST =
        new Date().toLocaleString("en-IN", {
          timeZone: "Asia/Kolkata",
          day: "numeric",
          month: "short",
          hour: "numeric",
          minute: "2-digit",
          hour12: true,
        }) + " IST";

      const updatedHistory = saveScanToHistory({
        inputType: activeTab,
        title:
          sourceAlertTitle ||
          fileInfo?.name ||
          payloadText.slice(0, 52) ||
          data.scam_type,
        fileName: fileInfo?.name || "",
        thumbnail: tinyThumb,
        snippet:
          payloadText ||
          (fileInfo?.name ? `[${activeTab.toUpperCase()}] ${fileInfo.name}` : ""),
        language: selectedLanguage,
        privacyMode,
        redactionCount: redactedObj.redactionCount,
        durationMs,
        result: data,
      });

      setHistoryItems(updatedHistory);
      setActiveScanMeta({
        timestampIST: nowIST,
        privacyMode,
        redactionCount: redactedObj.redactionCount,
        durationMs,
        fromHistory: false,
      });
      setProgressStep(FORENSIC_STAGES.length - 1);
      setResult(data);

      setTimeout(() => {
        scrollContainerRef.current?.scrollTo({ top: 0, behavior: "smooth" });
      }, 60);
    } catch (err) {
      setError(err.message || "Unexpected error while analysing.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const computedPercent = Math.min(
    94,
    Math.round((1 - Math.exp(-elapsedMs / 1150)) * 100)
  );

  const filteredHistory =
    historyFilter === "ALL"
      ? historyItems
      : historyItems.filter((item) => item.result?.risk_level === historyFilter);

  const liveTelemetryLogs = [
    privacyMode
      ? `[gemma-local] Masked ${redactionPreview.redactionCount} sensitive token(s)${
          redactionPreview.categories.length
            ? ` (${redactionPreview.categories.join(", ")})`
            : " • Zero raw PII exposed"
        }`
      : `[privacy] Direct cloud analysis active (local redaction disabled)`,
    activeTab === "image" && fileInfo
      ? `[vision-ocr] Scanning "${fileInfo.name}" (${formatBytes(fileInfo.size)}) for spoofed UI & QR traps`
      : activeTab === "audio" && fileInfo
        ? `[audio-asr] Analysing "${fileInfo.name}" (${formatBytes(fileInfo.size)}) for coercion & CBI scripts`
        : signals.firstHost
          ? `[url-radar] Inspecting domain "${signals.firstHost}"${signals.hasApk ? " + .apk payload signature" : ""}`
          : `[url-radar] Scanning tokens${signals.hasApk ? " • Malicious .apk marker detected" : " for phishing & UPI traps"}`,
    `[ai-engine] Running multimodal fraud classifier (output: ${selectedLanguage})...`,
    `[ncrp-1930] Synthesizing spoken explanation & cybercrime.gov.in complaint draft...`,
  ];

  const NAV_VIEWS = [
    { id: "scan", label: "Scanner", icon: Sparkles, count: 0 },
    {
      id: "history",
      label: "History",
      icon: History,
      count: historyItems.length,
    },
    {
      id: "drafts",
      label: "Drafts",
      icon: Bookmark,
      count: savedDrafts.length,
    },
  ];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="satark-analyzer-title"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/80 backdrop-blur-md p-0 sm:p-4 lg:p-6"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose?.();
      }}
    >
      <motion.div
        initial={{ opacity: 0, y: 24, scale: 0.985 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
        className="relative flex max-h-[94vh] w-full sm:max-w-5xl flex-col overflow-hidden rounded-t-3xl sm:rounded-3xl border border-slate-200/90 dark:border-slate-800 bg-slate-50 dark:bg-[#0B1120] shadow-2xl"
      >
        {/* Subtle Top Amber Rim */}
        <div className="h-[2px] w-full bg-gradient-to-r from-transparent via-[#F59E0B] to-transparent opacity-80" />

        {/* Mobile Grab Handle */}
        <div className="sm:hidden flex justify-center pt-2 pb-0.5">
          <span className="h-1.5 w-12 rounded-full bg-slate-300 dark:bg-slate-700" />
        </div>

        {/* ============================================================= */}
        {/* COMMAND BAR HEADER                                            */}
        {/* ============================================================= */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 sm:gap-3 border-b border-slate-200/80 dark:border-slate-800/90 bg-white/90 dark:bg-[#0F172A]/90 backdrop-blur-md px-4 sm:px-7 py-3 sm:py-3.5">
          <div className="flex items-center gap-3 min-w-0">
            {result && !isAnalyzing && viewMode === "scan" ? (
              <button
                type="button"
                onClick={handleResetToForm}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 px-3.5 py-2 text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-100 hover:border-[#F59E0B] transition-colors cursor-pointer"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>Scan Another</span>
              </button>
            ) : (
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#F59E0B]/25 to-amber-500/5 border border-[#F59E0B]/40 text-[#F59E0B] shadow-inner">
                <Shield className="h-5 w-5" />
              </div>
            )}

            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h2
                  id="satark-analyzer-title"
                  className="text-base sm:text-lg font-extrabold tracking-tight text-slate-900 dark:text-white truncate"
                >
                  Satark Scam Analyzer
                </h2>
              </div>

              {sourceAlertTitle && !result && viewMode === "scan" && !isAnalyzing ? (
                <p className="text-xs font-medium text-amber-600 dark:text-[#F59E0B] truncate">
                  Loaded sample: {sourceAlertTitle}
                </p>
              ) : (
                <p className="text-xs text-slate-500 dark:text-slate-400 truncate hidden sm:block">
                  Multimodal screenshot, voice &amp; phishing inspection with 1930 auto-drafting
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-2.5 w-full sm:w-auto sm:ml-auto justify-between sm:justify-end">
            {/* Animated Segmented View Switcher */}
            {!isAnalyzing && (
              <div className="inline-flex flex-1 sm:flex-initial items-center rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100/90 dark:bg-slate-950 p-1">
                {NAV_VIEWS.map((nav) => {
                  const NavIcon = nav.icon;
                  const active = viewMode === nav.id;
                  return (
                    <button
                      key={nav.id}
                      type="button"
                      onClick={() => setViewMode(nav.id)}
                      className={`relative flex-1 sm:flex-initial inline-flex items-center justify-center gap-1 sm:gap-1.5 rounded-lg px-2 sm:px-3 py-1.5 text-[11px] sm:text-xs font-bold transition-colors cursor-pointer ${
                        active
                          ? "text-slate-950 dark:text-white"
                          : "text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="analyzer-top-nav-pill"
                          transition={{
                            type: "spring",
                            stiffness: 380,
                            damping: 32,
                          }}
                          className="absolute inset-0 rounded-lg bg-white dark:bg-slate-800 shadow-xs"
                        />
                      )}
                      <span className="relative z-10 inline-flex items-center gap-1.5">
                        <NavIcon className="h-3.5 w-3.5 text-[#F59E0B]" />
                        <span>{nav.label}</span>
                        {nav.count > 0 && (
                          <span
                            className={`rounded-full px-1.5 py-0.2 font-mono text-[10px] font-extrabold ${
                              nav.id === "drafts"
                                ? "bg-emerald-500 text-slate-950"
                                : "bg-[#F59E0B] text-slate-950"
                            }`}
                          >
                            {nav.count}
                          </span>
                        )}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}

            <button
              type="button"
              onClick={onClose}
              aria-label="Close analyzer"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-2.5 py-2 text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white transition-colors cursor-pointer"
            >
              <span className="hidden lg:inline font-mono text-[10px] uppercase tracking-wider px-1">
                Esc
              </span>
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* ============================================================= */}
        {/* SCROLLABLE WORKSPACE BODY                                     */}
        {/* ============================================================= */}
        <div
          ref={scrollContainerRef}
          className="flex-1 overflow-y-auto p-5 sm:p-7"
        >
          {/* =========================================================== */}
          {/* 1. RECENT SCAN HISTORY VIEW                                 */}
          {/* =========================================================== */}
          {!isAnalyzing && viewMode === "history" && (
            <div className="space-y-4">
              {historyItems.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-800 bg-white/70 dark:bg-[#0F172A]/60 p-12 text-center space-y-3">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F59E0B]/15 text-[#F59E0B]">
                    <History className="h-6 w-6" />
                  </div>
                  <div className="space-y-1">
                    <p className="text-base font-bold text-slate-900 dark:text-white">
                      No recent scans yet
                    </p>
                    <p className="text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto">
                      Every screenshot, voice note, or message you scan is stored locally on your device (with sensitive PII masked) for instant recall.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setViewMode("scan")}
                    className="inline-flex items-center gap-2 rounded-xl bg-[#F59E0B] px-5 py-2.5 text-sm font-bold text-slate-950 hover:bg-amber-400 transition-colors cursor-pointer"
                  >
                    <span>Run First Scan</span>
                  </button>
                </div>
              ) : (
                <>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      {[
                        { id: "ALL", label: `All (${historyItems.length})` },
                        { id: "HIGH RISK SCAM", label: "High Risk" },
                        { id: "SUSPICIOUS", label: "Suspicious" },
                        { id: "SAFE", label: "Safe" },
                      ].map((f) => (
                        <button
                          key={f.id}
                          type="button"
                          onClick={() => setHistoryFilter(f.id)}
                          className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
                            historyFilter === f.id
                              ? "bg-[#F59E0B] text-slate-950"
                              : "border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] text-slate-600 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-700"
                          }`}
                        >
                          {f.label}
                        </button>
                      ))}
                    </div>

                    <button
                      type="button"
                      onClick={handleClearAllHistory}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] px-3 py-1.5 text-xs font-semibold text-slate-500 hover:text-rose-600 dark:hover:text-rose-400 hover:border-rose-500/40 transition-colors cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>Clear History</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                    {filteredHistory.map((entry) => {
                      const TypeIcon =
                        entry.inputType === "image"
                          ? ImageIcon
                          : entry.inputType === "audio"
                            ? Mic
                            : MessageSquareText;

                      return (
                        <div
                          key={entry.id}
                          onClick={() => handleOpenHistoryEntry(entry)}
                          className="group flex items-start justify-between gap-3.5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] p-4 hover:border-[#F59E0B]/70 shadow-xs transition-all cursor-pointer"
                        >
                          <div className="flex items-start gap-3.5 min-w-0 flex-1">
                            {entry.thumbnail ? (
                              <img
                                src={entry.thumbnail}
                                alt="Scanned screenshot thumbnail"
                                className="h-12 w-12 rounded-xl object-cover border border-slate-300 dark:border-slate-700 shrink-0"
                              />
                            ) : (
                              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-600 dark:text-slate-300">
                                <TypeIcon className="h-5 w-5" />
                              </div>
                            )}

                            <div className="min-w-0 flex-1 space-y-1">
                              <div className="flex flex-wrap items-center gap-1.5">
                                <span
                                  className={`rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase ${riskPillStyle(
                                    entry.result?.risk_level
                                  )}`}
                                >
                                  {entry.result?.risk_score}/100 •{" "}
                                  {entry.result?.risk_level}
                                </span>
                                <span className="font-mono text-[11px] text-slate-400">
                                  {entry.language}
                                </span>
                              </div>

                              <p className="text-sm font-bold text-slate-900 dark:text-white truncate">
                                {entry.result?.scam_type}
                              </p>

                              <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-1">
                                {entry.snippet || entry.title || "Media attachment"}
                              </p>

                              <div className="flex items-center gap-2 text-[11px] font-mono text-slate-400 pt-0.5">
                                <Clock className="h-3 w-3" />
                                <span>{entry.timestampIST}</span>
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center gap-1 shrink-0 self-center">
                            <button
                              type="button"
                              onClick={(e) => handleDeleteHistoryItem(e, entry.id)}
                              aria-label="Delete scan from history"
                              className="rounded-lg p-2 text-slate-400 hover:bg-rose-500/10 hover:text-rose-500 transition-colors cursor-pointer"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                            <ChevronRight className="h-4 w-4 text-slate-400 group-hover:text-[#F59E0B] group-hover:translate-x-0.5 transition-all" />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </>
              )}
            </div>
          )}

          {/* =========================================================== */}
          {/* 2. SAVED 1930 COMPLAINT DRAFTS VIEW                         */}
          {/* =========================================================== */}
          {!isAnalyzing && viewMode === "drafts" && (
            <div className="space-y-4">
              {!currentUser ? (
                <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-800 bg-white/70 dark:bg-[#0F172A]/60 p-12 text-center space-y-3">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F59E0B]/15 text-[#F59E0B]">
                    <Bookmark className="h-6 w-6" />
                  </div>
                  <div className="space-y-1">
                    <p className="text-base font-bold text-slate-900 dark:text-white">
                      Sign in to save &amp; auto-fill complaint drafts
                    </p>
                    <p className="text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto">
                      Logged-in citizens get automatic Name, Mobile &amp; City pre-filling and persistent storage for 1930 NCRP complaint drafts.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onRequireAuth?.(null)}
                    className="inline-flex items-center gap-2 rounded-xl bg-[#F59E0B] px-5 py-2.5 text-sm font-bold text-slate-950 hover:bg-amber-400 transition-colors cursor-pointer"
                  >
                    <span>Log In / Sign Up</span>
                  </button>
                </div>
              ) : savedDrafts.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-800 bg-white/70 dark:bg-[#0F172A]/60 p-12 text-center space-y-3">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-200/70 dark:bg-slate-800 text-slate-500 dark:text-slate-400">
                    <Bookmark className="h-6 w-6" />
                  </div>
                  <div className="space-y-1">
                    <p className="text-base font-bold text-slate-900 dark:text-white">
                      No saved complaint drafts yet
                    </p>
                    <p className="text-sm text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
                      Signed in as <strong>{currentUser.fullName}</strong>. Scan any message and click &ldquo;Save&rdquo; to store your ready-to-file 1930 report here.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setViewMode("scan")}
                    className="inline-flex items-center gap-2 rounded-xl bg-[#F59E0B] px-5 py-2.5 text-sm font-bold text-slate-950 hover:bg-amber-400 transition-colors cursor-pointer"
                  >
                    <span>Scan a Message</span>
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  {savedDrafts.map((d) => (
                    <div
                      key={d.id}
                      className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] p-5 space-y-3"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold uppercase ${riskPillStyle(
                              d.riskLevel
                            )}`}
                          >
                            {d.scamType}
                          </span>
                          <span className="font-mono text-xs text-slate-500 dark:text-slate-400">
                            {d.savedAtIST}
                          </span>
                        </div>

                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={async () => {
                              try {
                                await navigator.clipboard.writeText(d.draftText);
                                setCopiedDraftId(d.id);
                                setTimeout(() => setCopiedDraftId(null), 2000);
                              } catch {
                                // ignore
                              }
                            }}
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-2.5 py-1 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-[#F59E0B] cursor-pointer"
                          >
                            {copiedDraftId === d.id ? (
                              <>
                                <Check className="h-3.5 w-3.5 text-emerald-500" />
                                <span>Copied</span>
                              </>
                            ) : (
                              <>
                                <Copy className="h-3.5 w-3.5" />
                                <span>Copy</span>
                              </>
                            )}
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              const blob = new Blob([d.draftText], {
                                type: "text/plain;charset=utf-8",
                              });
                              const url = URL.createObjectURL(blob);
                              const a = document.createElement("a");
                              a.href = url;
                              a.download = `satark-saved-draft-${d.id}.txt`;
                              document.body.appendChild(a);
                              a.click();
                              document.body.removeChild(a);
                              URL.revokeObjectURL(url);
                            }}
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-2.5 py-1 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-[#F59E0B] cursor-pointer"
                          >
                            <Download className="h-3.5 w-3.5" />
                            <span>.txt</span>
                          </button>

                          <button
                            type="button"
                            onClick={() =>
                              setSavedDrafts(deleteSavedDraft(d.id, currentUser.id))
                            }
                            aria-label="Delete saved draft"
                            className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-500/10 hover:text-rose-500 cursor-pointer"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>

                      <pre className="max-h-48 overflow-y-auto whitespace-pre-wrap rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/80 p-3.5 font-mono text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                        {d.draftText}
                      </pre>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* =========================================================== */}
          {/* 3. SPACIOUS 2-PANE SCANNER COMPOSER                         */}
          {/* =========================================================== */}
          {!isAnalyzing && viewMode === "scan" && !result && (
            <form
              onSubmit={handleAnalyze}
              className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
            >
              {/* LEFT PANE (8 cols): Multimodal Evidence Composer */}
              <div className="lg:col-span-8 space-y-4">
                {/* Sliding Modality Tabs */}
                <div
                  role="tablist"
                  aria-label="Evidence Input Type"
                  className="grid grid-cols-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] p-1.5 gap-1"
                >
                  {MODAL_TABS.map((tab) => {
                    const Icon = tab.icon;
                    const isSelected = activeTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        role="tab"
                        aria-selected={isSelected}
                        onClick={() => {
                          setActiveTab(tab.id);
                          setError("");
                        }}
                        className={`relative flex items-center justify-center sm:justify-start gap-2.5 rounded-xl px-3 py-2.5 text-left transition-colors cursor-pointer ${
                          isSelected
                            ? "text-slate-950"
                            : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
                        }`}
                      >
                        {isSelected && (
                          <motion.span
                            layoutId="scanner-modality-pill"
                            transition={{
                              type: "spring",
                              stiffness: 400,
                              damping: 32,
                            }}
                            className="absolute inset-0 rounded-xl bg-[#F59E0B] shadow-sm"
                          />
                        )}
                        <span className="relative z-10 flex items-center gap-2.5 min-w-0">
                          <Icon className="h-4 w-4 shrink-0" />
                          <span className="min-w-0">
                            <span className="block text-xs sm:text-sm font-bold leading-tight truncate">
                              {tab.label}
                            </span>
                            <span
                              className={`hidden sm:block text-[10px] leading-tight mt-0.5 truncate ${
                                isSelected
                                  ? "text-slate-900/75 font-medium"
                                  : "text-slate-400"
                              }`}
                            >
                              {tab.hint}
                            </span>
                          </span>
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Main Studio Card */}
                <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] overflow-hidden shadow-xs">
                  {/* Screenshot Dropzone */}
                  {activeTab === "image" && (
                    <div className="p-5 border-b border-slate-200 dark:border-slate-800">
                      <input
                        ref={imageInputRef}
                        type="file"
                        accept="image/*"
                        onChange={(e) => handleFileChange(e, "image")}
                        className="hidden"
                        id="modal-screenshot-upload"
                      />
                      {!fileInfo || fileInfo.kind !== "image" ? (
                        <label
                          htmlFor="modal-screenshot-upload"
                          onDragOver={(e) => {
                            e.preventDefault();
                            setIsDragging(true);
                          }}
                          onDragLeave={() => setIsDragging(false)}
                          onDrop={(e) => handleDrop(e, "image")}
                          className={`flex flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-9 text-center transition-all cursor-pointer ${
                            isDragging
                              ? "border-[#F59E0B] bg-[#F59E0B]/10 scale-[0.995]"
                              : "border-slate-300 dark:border-slate-700/90 bg-slate-50/70 dark:bg-slate-950/60 hover:border-[#F59E0B]"
                          }`}
                        >
                          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F59E0B]/15 text-[#F59E0B] mb-3">
                            <Upload className="h-6 w-6" />
                          </div>
                          <p className="text-base font-bold text-slate-900 dark:text-white">
                            Drop screenshot, click to browse, or press Ctrl + V
                          </p>
                          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
                            Detects spoofed bank UI, fake KYC notices, WhatsApp forwards &amp; UPI QR traps
                          </p>
                        </label>
                      ) : (
                        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/70 p-3.5 flex items-center justify-between gap-4">
                          <div className="flex items-center gap-3.5 min-w-0">
                            <img
                              src={fileInfo.dataUrl}
                              alt="Uploaded screenshot preview"
                              className="h-16 w-16 rounded-xl object-cover border border-slate-300 dark:border-slate-700 shrink-0"
                            />
                            <div className="min-w-0">
                              <p className="text-sm font-bold text-slate-900 dark:text-white truncate">
                                {fileInfo.name}
                              </p>
                              <p className="text-xs font-mono text-emerald-600 dark:text-emerald-400 mt-0.5">
                                Attached for Vision + OCR scan{" "}
                                {fileInfo.size
                                  ? `• ${formatBytes(fileInfo.size)}`
                                  : ""}
                              </p>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={clearFile}
                            className="rounded-xl border border-slate-300 dark:border-slate-700 p-2 text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer"
                          >
                            <X className="h-4 w-4" />
                          </button>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Audio Upload OR Live Mic Recording */}
                  {activeTab === "audio" && (
                    <div className="p-5 border-b border-slate-200 dark:border-slate-800 space-y-3">
                      <input
                        ref={audioInputRef}
                        type="file"
                        accept="audio/*"
                        onChange={(e) => handleFileChange(e, "audio")}
                        className="hidden"
                        id="modal-audio-upload"
                      />

                      {isRecordingMic ? (
                        <div className="rounded-2xl border border-rose-500/45 bg-rose-500/10 p-6 text-center space-y-4">
                          <div className="inline-flex items-center gap-2 rounded-full bg-rose-500 px-3.5 py-1 text-xs font-bold text-white">
                            <span className="h-2 w-2 rounded-full bg-white animate-ping" />
                            <span>RECORDING LIVE • {formatRecordSeconds(recordSeconds)}</span>
                          </div>
                          <p className="text-sm text-slate-700 dark:text-slate-200">
                            Speak or play the suspicious call / voice note near your microphone...
                          </p>
                          <button
                            type="button"
                            onClick={handleStopMicRecording}
                            className="inline-flex items-center gap-2 rounded-xl bg-slate-900 dark:bg-white px-5 py-2.5 text-sm font-bold text-white dark:text-slate-950 cursor-pointer"
                          >
                            <Square className="h-3.5 w-3.5 fill-current" />
                            <span>Stop &amp; Attach Audio</span>
                          </button>
                        </div>
                      ) : !fileInfo || fileInfo.kind !== "audio" ? (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <label
                            htmlFor="modal-audio-upload"
                            onDragOver={(e) => {
                              e.preventDefault();
                              setIsDragging(true);
                            }}
                            onDragLeave={() => setIsDragging(false)}
                            onDrop={(e) => handleDrop(e, "audio")}
                            className={`flex flex-col items-center justify-center rounded-2xl border-2 border-dashed p-6 text-center transition-all cursor-pointer ${
                              isDragging
                                ? "border-[#F59E0B] bg-[#F59E0B]/10"
                                : "border-slate-300 dark:border-slate-700/90 bg-slate-50/70 dark:bg-slate-950/60 hover:border-[#F59E0B]"
                            }`}
                          >
                            <Upload className="h-6 w-6 text-[#F59E0B] mb-2" />
                            <p className="text-sm font-bold text-slate-900 dark:text-white">
                              Upload Audio File
                            </p>
                            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                              MP3, WAV, M4A, WhatsApp OGG
                            </p>
                          </label>

                          <button
                            type="button"
                            onClick={handleStartMicRecording}
                            className="flex flex-col items-center justify-center rounded-2xl border border-slate-200 dark:border-slate-700/90 bg-slate-50/70 dark:bg-slate-950/60 p-6 text-center hover:border-[#F59E0B] transition-all cursor-pointer"
                          >
                            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-rose-500/15 text-rose-500 mb-2">
                              <Mic className="h-5 w-5" />
                            </div>
                            <p className="text-sm font-bold text-slate-900 dark:text-white">
                              Record Voice Note Live
                            </p>
                            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                              Use microphone right now
                            </p>
                          </button>
                        </div>
                      ) : (
                        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/70 p-4 space-y-3">
                          <div className="flex items-center justify-between gap-3">
                            <div className="min-w-0">
                              <p className="text-sm font-bold text-slate-900 dark:text-white truncate">
                                {fileInfo.name}
                              </p>
                              <p className="text-xs font-mono text-emerald-600 dark:text-emerald-400">
                                Audio ready{" "}
                                {fileInfo.size
                                  ? `• ${formatBytes(fileInfo.size)}`
                                  : ""}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={clearFile}
                              className="rounded-xl border border-slate-300 dark:border-slate-700 p-2 text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer"
                            >
                              <X className="h-4 w-4" />
                            </button>
                          </div>
                          <audio
                            controls
                            src={fileInfo.dataUrl}
                            className="w-full h-9"
                          />
                        </div>
                      )}
                    </div>
                  )}

                  {/* Unified Text / Context Composer */}
                  <div className="p-4 sm:p-5 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <label
                        htmlFor="modal-scam-textarea"
                        className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400"
                      >
                        {activeTab === "text"
                          ? "Suspicious Message, Call Transcript, or Link"
                          : "Optional Context Note"}
                      </label>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={handlePasteClipboardText}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 px-2.5 py-1 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:border-[#F59E0B] transition-colors cursor-pointer"
                        >
                          <ClipboardPaste className="h-3.5 w-3.5 text-[#F59E0B]" />
                          <span>Paste</span>
                        </button>
                        {textInput.length > 0 && (
                          <button
                            type="button"
                            onClick={() => {
                              setTextInput("");
                              setSourceAlertTitle("");
                            }}
                            className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 px-2.5 py-1 text-xs font-semibold text-slate-500 hover:text-rose-500 transition-colors cursor-pointer"
                          >
                            Clear
                          </button>
                        )}
                      </div>
                    </div>

                    <textarea
                      id="modal-scam-textarea"
                      value={textInput}
                      onChange={(e) => setTextInput(e.target.value)}
                      rows={activeTab === "text" ? 6 : 2}
                      placeholder={
                        activeTab === "text"
                          ? "Paste suspicious SMS, WhatsApp forward, CBI 'Digital Arrest' transcript, APK warning, or URL..."
                          : "Optional: add sender number or what they asked you to do..."
                      }
                      className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/70 p-3.5 text-sm sm:text-base text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:border-[#F59E0B] focus:outline-none leading-relaxed"
                    />

                    {/* Quick Demo Presets + Pre-Flight Signal Chips */}
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-[11px] font-medium text-slate-400 mr-0.5">
                          Try sample:
                        </span>
                        {QUICK_MODAL_SAMPLES.map((s) => (
                          <button
                            key={s.id}
                            type="button"
                            onClick={() => {
                              setActiveTab("text");
                              setTextInput(s.sampleText);
                              setSourceAlertTitle(s.title);
                              setError("");
                            }}
                            className="rounded-full border border-slate-200 dark:border-slate-800 bg-slate-100/80 dark:bg-slate-900 px-2.5 py-1 text-[11px] font-semibold text-slate-700 dark:text-slate-300 hover:border-[#F59E0B] hover:text-amber-600 dark:hover:text-[#F59E0B] transition-colors cursor-pointer"
                          >
                            {s.category}
                          </button>
                        ))}
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5">
                        {signals.urls.length > 0 && (
                          <span className="inline-flex items-center gap-1 rounded-full border border-amber-500/35 bg-amber-500/10 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-amber-700 dark:text-amber-300">
                            <Link2 className="h-3 w-3" />
                            {signals.firstHost}
                          </span>
                        )}
                        {signals.hasApk && (
                          <span className="inline-flex items-center gap-1 rounded-full border border-rose-500/40 bg-rose-500/10 px-2.5 py-0.5 font-mono text-[10px] font-bold text-rose-700 dark:text-rose-300">
                            <FileWarning className="h-3 w-3" />
                            .APK Flag
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Studio Action Footer */}
                  <div className="border-t border-slate-200 dark:border-slate-800 bg-slate-50/90 dark:bg-slate-900/70 px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
                    <span className="text-xs text-slate-500 dark:text-slate-400">
                      Shortcut:{" "}
                      <kbd className="rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-1.5 py-0.5 font-mono text-[10px]">
                        Ctrl + Enter
                      </kbd>
                    </span>

                    <button
                      id="satark-analyze-submit-btn"
                      type="submit"
                      className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#F59E0B] px-6 py-3 text-sm sm:text-base font-extrabold text-slate-950 shadow-lg shadow-amber-500/20 hover:bg-amber-400 active:scale-[0.99] transition-all cursor-pointer"
                    >
                      <span>⚡ Analyse for Fraud</span>
                    </button>
                  </div>
                </div>

                {error && (
                  <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-700 dark:text-rose-200 flex items-center gap-2.5">
                    <AlertCircle className="h-4 w-4 shrink-0" />
                    <span>{error}</span>
                  </div>
                )}
              </div>

              {/* RIGHT PANE (4 cols): Privacy Shield + 6 Languages + Quick History */}
              <div className="lg:col-span-4 space-y-4">
                {/* Card 1: On-Device Gemma Privacy Shield */}
                <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] p-4 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/15 text-emerald-500">
                        <Lock className="h-4 w-4" />
                      </div>
                      <div>
                        <p className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white leading-tight">
                          Privacy Mode
                        </p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400">
                          On-Device Gemma Redactor
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      role="switch"
                      aria-checked={privacyMode}
                      onClick={() => setPrivacyMode((prev) => !prev)}
                      className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors cursor-pointer ${
                        privacyMode
                          ? "bg-emerald-500"
                          : "bg-slate-300 dark:bg-slate-700"
                      }`}
                    >
                      <span
                        className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                          privacyMode ? "translate-x-6" : "translate-x-1"
                        }`}
                      />
                    </button>
                  </div>

                  <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                    {privacyMode
                      ? "Phone numbers, OTPs, UPI IDs & bank accounts are replaced with [REDACTED] locally before cloud analysis."
                      : "Local PII masking is paused. Turn ON to redact sensitive numbers."}
                  </p>

                  {privacyMode && redactionPreview.redactionCount > 0 && (
                    <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-3 space-y-1.5">
                      <div className="flex items-center justify-between text-[11px] font-mono font-bold text-emerald-700 dark:text-emerald-400">
                        <span>{redactionPreview.redactionCount} PII MASKED</span>
                        <span>{redactionPreview.categories.join(", ")}</span>
                      </div>
                      <p className="font-mono text-[11px] text-slate-600 dark:text-slate-300 line-clamp-3 break-words leading-relaxed">
                        {redactionPreview.redactedText}
                      </p>
                    </div>
                  )}
                </div>

                {/* Card 2: 6 Indian Languages Selector */}
                <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] p-4 space-y-3">
                  <div className="flex items-center gap-2">
                    <Languages className="h-4 w-4 text-[#F59E0B]" />
                    <p className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white">
                      Verdict &amp; Voice Language
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-1.5">
                    {LANGUAGES.map((lang) => {
                      const active = selectedLanguage === lang.id;
                      return (
                        <button
                          key={lang.id}
                          type="button"
                          onClick={() => setSelectedLanguage(lang.id)}
                          className={`rounded-xl border px-3 py-2 text-left transition-all cursor-pointer ${
                            active
                              ? "border-[#F59E0B] bg-[#F59E0B]/15 text-slate-900 dark:text-white"
                              : "border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50 text-slate-600 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-700"
                          }`}
                        >
                          <span className="block text-xs font-bold leading-tight">
                            {lang.shortLabel}
                          </span>
                          <span className="block text-[10px] text-slate-400 mt-0.5">
                            {lang.id}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Card 3: Quick Recent Scans */}
                {historyItems.length > 0 && (
                  <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] p-4 space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-900 dark:text-white">
                        <History className="h-3.5 w-3.5 text-[#F59E0B]" />
                        <span>Recent Scans</span>
                      </span>
                      <button
                        type="button"
                        onClick={() => setViewMode("history")}
                        className="text-[11px] font-semibold text-amber-600 dark:text-[#F59E0B] hover:underline cursor-pointer"
                      >
                        All ({historyItems.length})
                      </button>
                    </div>

                    <div className="space-y-1.5">
                      {historyItems.slice(0, 2).map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => handleOpenHistoryEntry(item)}
                          className="w-full flex items-center justify-between gap-2 rounded-xl border border-slate-100 dark:border-slate-800/80 bg-slate-50/80 dark:bg-slate-950/60 px-3 py-2 text-left hover:border-[#F59E0B]/60 transition-colors cursor-pointer"
                        >
                          <div className="min-w-0">
                            <p className="text-xs font-bold text-slate-800 dark:text-slate-100 truncate">
                              {item.result?.scam_type}
                            </p>
                            <p className="text-[10px] text-slate-400 truncate">
                              {item.timestampIST}
                            </p>
                          </div>
                          <span
                            className={`shrink-0 rounded-md border px-1.5 py-0.5 font-mono text-[10px] font-bold ${riskPillStyle(
                              item.result?.risk_level
                            )}`}
                          >
                            {item.result?.risk_score}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </form>
          )}

          {/* =========================================================== */}
          {/* 4. LIVE 2-COLUMN FORENSIC SCANNING DASHBOARD                */}
          {/* =========================================================== */}
          {isAnalyzing && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch py-2">
              {/* Left (6 cols): HUD Evidence Scanner + Big Percent */}
              <div className="lg:col-span-6 flex flex-col justify-between rounded-2xl border border-slate-800 bg-[#060B17] p-6 text-white relative overflow-hidden min-h-[300px]">
                {/* HUD Corner Reticles */}
                <span className="pointer-events-none absolute left-4 top-4 h-4 w-4 border-l-2 border-t-2 border-[#F59E0B]/80" />
                <span className="pointer-events-none absolute right-4 top-4 h-4 w-4 border-r-2 border-t-2 border-[#F59E0B]/80" />
                <span className="pointer-events-none absolute left-4 bottom-4 h-4 w-4 border-l-2 border-b-2 border-[#F59E0B]/80" />
                <span className="pointer-events-none absolute right-4 bottom-4 h-4 w-4 border-r-2 border-b-2 border-[#F59E0B]/80" />

                {/* Sweeping Laser Line */}
                <motion.div
                  animate={{ top: ["6%", "90%", "6%"] }}
                  transition={{
                    duration: 2.2,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }}
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-5 h-0.5 bg-gradient-to-r from-transparent via-[#F59E0B] to-transparent shadow-[0_0_20px_2px_rgba(245,158,11,0.85)] z-20"
                />

                <div className="relative z-10 flex items-center justify-between">
                  <span className="inline-flex items-center gap-2 rounded-full border border-amber-500/35 bg-amber-500/10 px-3 py-1 font-mono text-[11px] font-bold text-[#F59E0B]">
                    <span className="h-2 w-2 rounded-full bg-[#F59E0B] animate-ping" />
                    FORENSIC SCANNER
                  </span>
                  <span className="font-mono text-xs text-slate-400">
                    {(elapsedMs / 1000).toFixed(1)}s elapsed
                  </span>
                </div>

                {/* Middle Dynamic Evidence Preview */}
                <div className="relative z-10 my-6">
                  {activeTab === "image" && fileInfo?.dataUrl ? (
                    <div className="flex items-center gap-4">
                      <img
                        src={fileInfo.dataUrl}
                        alt="Scanning screenshot"
                        className="h-24 w-24 sm:h-28 sm:w-28 rounded-xl object-cover border border-slate-700 shrink-0"
                      />
                      <div className="space-y-1.5 min-w-0">
                        <p className="font-mono text-[11px] text-emerald-400">
                          VISION + OCR ACTIVE
                        </p>
                        <p className="text-sm font-bold text-white truncate">
                          {fileInfo.name}
                        </p>
                        <p className="text-xs text-slate-400 leading-relaxed">
                          Checking spoofed bank headers, urgency banners &amp; embedded QR payment links...
                        </p>
                      </div>
                    </div>
                  ) : activeTab === "audio" && fileInfo ? (
                    <div className="space-y-3">
                      <p className="font-mono text-[11px] text-emerald-400">
                        ACOUSTIC COERCION &amp; SCRIPT ANALYSIS
                      </p>
                      <div className="flex items-end justify-center gap-1.5 h-16">
                        {Array.from({ length: 26 }).map((_, i) => (
                          <motion.span
                            key={i}
                            animate={{
                              height: [
                                `${20 + ((i * 17) % 45)}%`,
                                `${45 + ((i * 29) % 55)}%`,
                                `${15 + ((i * 13) % 35)}%`,
                              ],
                            }}
                            transition={{
                              duration: 0.7 + (i % 4) * 0.14,
                              repeat: Infinity,
                              ease: "easeInOut",
                            }}
                            className="w-1.5 rounded-full bg-gradient-to-t from-amber-600 to-amber-300"
                          />
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div className="rounded-xl border border-slate-800/90 bg-slate-950/80 p-4 space-y-2">
                      <div className="flex items-center justify-between font-mono text-[10px]">
                        <span className="text-slate-400">TOKENIZED INPUT</span>
                        <span className="text-emerald-400">
                          {privacyMode ? "PII REDACTED" : "RAW"}
                        </span>
                      </div>
                      <p className="font-mono text-xs text-slate-300 line-clamp-4 leading-relaxed">
                        {redactionPreview.redactedText ||
                          "Inspecting submitted evidence..."}
                      </p>
                    </div>
                  )}
                </div>

                {/* Bottom Big Progress Counter */}
                <div className="relative z-10 space-y-2">
                  <div className="flex items-baseline justify-between">
                    <span className="text-xs text-slate-400 truncate pr-2">
                      {FORENSIC_STAGES[progressStep]?.title}
                    </span>
                    <span className="font-mono text-2xl font-extrabold text-[#F59E0B] tabular-nums">
                      {computedPercent}%
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-800">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#F59E0B] via-[#F97316] to-amber-300 transition-all duration-150 ease-out"
                      style={{ width: `${computedPercent}%` }}
                    />
                  </div>
                </div>
              </div>

              {/* Right (6 cols): 4-Stage Connected Stepper + Trace Console */}
              <div className="lg:col-span-6 flex flex-col justify-between gap-4">
                <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] p-5 space-y-3.5">
                  {FORENSIC_STAGES.map((stage, idx) => {
                    const isDone = idx < progressStep;
                    const isCurrent = idx === progressStep;
                    return (
                      <div
                        key={stage.id}
                        className={`flex items-start gap-3.5 rounded-xl border p-3 transition-all ${
                          isCurrent
                            ? "border-[#F59E0B] bg-[#F59E0B]/10"
                            : isDone
                              ? "border-emerald-500/35 bg-emerald-500/5"
                              : "border-slate-100 dark:border-slate-800/80 opacity-55"
                        }`}
                      >
                        <span
                          className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                            isDone
                              ? "bg-emerald-500 text-slate-950"
                              : isCurrent
                                ? "bg-[#F59E0B] text-slate-950"
                                : "bg-slate-200 dark:bg-slate-800 text-slate-500"
                          }`}
                        >
                          {isDone ? (
                            <Check className="h-3.5 w-3.5 stroke-[3]" />
                          ) : isCurrent ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : (
                            idx + 1
                          )}
                        </span>
                        <div className="min-w-0">
                          <p className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white">
                            {stage.title}
                          </p>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400">
                            {stage.sub}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="rounded-2xl border border-slate-800 bg-slate-950 p-4 font-mono text-[11px] space-y-1.5 text-slate-300">
                  <div className="flex items-center gap-1.5 text-slate-500 pb-1.5 border-b border-slate-800">
                    <Terminal className="h-3.5 w-3.5 text-[#F59E0B]" />
                    <span>satark-forensic-trace</span>
                  </div>
                  {liveTelemetryLogs
                    .slice(0, progressStep + 1)
                    .map((line, i) => (
                      <p
                        key={i}
                        className={
                          i === progressStep
                            ? "text-amber-300"
                            : "text-emerald-400/90"
                        }
                      >
                        {i < progressStep ? "✓ " : "› "}
                        {line}
                      </p>
                    ))}
                </div>
              </div>
            </div>
          )}

          {/* =========================================================== */}
          {/* 5. SIDE-BY-SIDE EXECUTIVE VERDICT & 1930 STUDIO             */}
          {/* =========================================================== */}
          {!isAnalyzing && viewMode === "scan" && result && (
            <AnimatePresence mode="wait">
              <motion.div
                key="verdict-dashboard"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.24 }}
                className="space-y-4"
              >
                {activeScanMeta?.fromHistory && (
                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] px-4 py-2.5 text-xs">
                    <span className="font-mono text-slate-600 dark:text-slate-300 truncate">
                      Saved scan from {activeScanMeta.timestampIST}
                    </span>
                    {activeScanMeta.snippet && (
                      <button
                        type="button"
                        onClick={() => {
                          setTextInput(activeScanMeta.snippet);
                          setActiveTab("text");
                          setResult(null);
                          setActiveScanMeta(null);
                        }}
                        className="inline-flex items-center gap-1 font-semibold text-amber-600 dark:text-[#F59E0B] hover:underline cursor-pointer shrink-0"
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                        <span>Edit &amp; Re-Scan</span>
                      </button>
                    )}
                  </div>
                )}

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                  <div className="lg:col-span-7">
                    <VerdictCard
                      result={result}
                      selectedLanguage={selectedLanguage}
                      scanMeta={activeScanMeta}
                    />
                  </div>
                  <div className="lg:col-span-5">
                    <ActionCard
                      result={result}
                      onRequireAuth={(pendingDraft) =>
                        onRequireAuth?.(pendingDraft)
                      }
                    />
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          )}
        </div>
      </motion.div>
    </div>
  );
}
