"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  ShieldCheck,
  AlertTriangle,
  ShieldAlert,
  Volume2,
  Square,
  Cpu,
  Clock,
  Lock,
  Check,
  MessageCircle,
} from "lucide-react";
import { LANGUAGES } from "@/lib/samples";
import { buildWhatsAppAlertUrl } from "@/lib/shareUtils";

export function getRiskTheme(riskLevel) {
  if (riskLevel === "SAFE") {
    return {
      badge:
        "bg-emerald-500/15 border-emerald-500/40 text-emerald-700 dark:text-emerald-300",
      bannerBg:
        "from-emerald-500/12 via-emerald-500/5 to-transparent border-emerald-500/30",
      stroke: "#10b981",
      dot: "bg-emerald-500",
      Icon: ShieldCheck,
    };
  }
  if (riskLevel === "SUSPICIOUS") {
    return {
      badge:
        "bg-amber-500/15 border-amber-500/40 text-amber-800 dark:text-amber-300",
      bannerBg:
        "from-amber-500/12 via-amber-500/5 to-transparent border-amber-500/35",
      stroke: "#f59e0b",
      dot: "bg-amber-500",
      Icon: AlertTriangle,
    };
  }
  return {
    badge:
      "bg-rose-500/15 border-rose-500/45 text-rose-700 dark:text-rose-300",
    bannerBg:
      "from-rose-500/15 via-rose-500/5 to-transparent border-rose-500/40",
    stroke: "#f43f5e",
    dot: "bg-rose-500",
    Icon: ShieldAlert,
  };
}

export default function VerdictCard({
  result,
  selectedLanguage,
  scanMeta = null,
}) {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [speechSupported, setSpeechSupported] = useState(true);
  const [animatedScore, setAnimatedScore] = useState(0);
  const [checkedSteps, setCheckedSteps] = useState({});

  useEffect(() => {
    setSpeechSupported(
      typeof window !== "undefined" && "speechSynthesis" in window
    );
    return () => {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  useEffect(() => {
    if (!result) return;
    setAnimatedScore(0);
    setCheckedSteps({});
    const timer = setTimeout(() => {
      setAnimatedScore(
        Math.min(100, Math.max(0, Number(result.risk_score) || 0))
      );
    }, 60);
    return () => clearTimeout(timer);
  }, [result]);

  if (!result) return null;

  const { badge, bannerBg, stroke, dot, Icon } = getRiskTheme(
    result.risk_level
  );

  const radius = 34;
  const circumference = 2 * Math.PI * radius;
  const dashOffset =
    circumference - (animatedScore / 100) * circumference;

  const handleToggleSpeech = () => {
    if (!speechSupported) return;

    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }

    window.speechSynthesis.cancel();
    const langMeta =
      LANGUAGES.find((l) => l.id === selectedLanguage) || LANGUAGES[0];
    const spokenText = `${result.risk_level}. ${result.scam_type}. ${result.plain_reason}`;
    const utterance = new SpeechSynthesisUtterance(spokenText);
    utterance.lang = langMeta.speechCode;
    utterance.rate = 0.96;

    const voices = window.speechSynthesis.getVoices();
    const matchingVoice =
      voices.find(
        (v) => v.lang.toLowerCase() === langMeta.speechCode.toLowerCase()
      ) ||
      voices.find((v) =>
        v.lang.toLowerCase().startsWith(langMeta.speechCode.split("-")[0])
      );
    if (matchingVoice) {
      utterance.voice = matchingVoice;
    }

    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);
    setIsSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };

  const toggleStepCheck = (idx) => {
    setCheckedSteps((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  return (
    <div className="space-y-4">
      {/* Executive Risk Summary Card */}
      <div
        className={`relative overflow-hidden rounded-2xl border bg-gradient-to-br bg-white dark:bg-[#0F172A] p-5 sm:p-6 shadow-sm ${bannerBg}`}
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            {/* Circular SVG Risk Gauge */}
            <div className="relative flex h-20 w-20 shrink-0 items-center justify-center">
              <svg className="h-20 w-20 -rotate-90" viewBox="0 0 80 80">
                <circle
                  cx="40"
                  cy="40"
                  r={radius}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="6.5"
                  className="text-slate-200/80 dark:text-slate-800"
                />
                <circle
                  cx="40"
                  cy="40"
                  r={radius}
                  fill="none"
                  stroke={stroke}
                  strokeWidth="6.5"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={dashOffset}
                  className="transition-all duration-700 ease-out"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="font-mono text-xl font-extrabold leading-none text-slate-900 dark:text-white">
                  {animatedScore}
                </span>
                <span className="font-mono text-[10px] text-slate-400 mt-0.5">
                  RISK
                </span>
              </div>
            </div>

            <div className="space-y-2 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold tracking-wide uppercase ${badge}`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{result.risk_level}</span>
                </span>
                <span className="rounded-full border border-slate-200 dark:border-slate-700 bg-white/80 dark:bg-slate-800/90 px-3 py-1 text-xs font-semibold text-slate-800 dark:text-slate-200">
                  {result.scam_type}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 dark:text-slate-400 font-mono">
                <span className="inline-flex items-center gap-1">
                  <Cpu className="h-3.5 w-3.5 text-[#F59E0B]" />
                  <span>
                    {result.analysis_mode === "gemini"
                      ? "Live AI Scan"
                      : "Demo Fallback"}
                  </span>
                </span>

                {scanMeta?.timestampIST && (
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    <span>{scanMeta.timestampIST}</span>
                  </span>
                )}

                {scanMeta?.privacyMode && (
                  <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
                    <Lock className="h-3 w-3" />
                    <span>
                      {scanMeta.redactionCount > 0
                        ? `${scanMeta.redactionCount} PII masked`
                        : "Privacy ON"}
                    </span>
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Action Buttons: Spoken Verdict + Warn Family on WhatsApp */}
          <div className="flex flex-wrap items-center gap-2 self-start sm:self-center shrink-0">
            <button
              type="button"
              onClick={handleToggleSpeech}
              disabled={!speechSupported}
              className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2.5 text-xs sm:text-sm font-bold transition-all cursor-pointer shrink-0 ${
                isSpeaking
                  ? "border-rose-500/50 bg-rose-500 text-white shadow-md shadow-rose-500/20"
                  : "border-[#F59E0B]/60 bg-[#F59E0B] text-slate-950 hover:bg-amber-400 shadow-md shadow-amber-500/15"
              } disabled:opacity-40 disabled:cursor-not-allowed`}
            >
              {isSpeaking ? (
                <>
                  <span className="flex items-end gap-0.5 h-4">
                    {[0.4, 1, 0.6, 0.9].map((h, i) => (
                      <motion.span
                        key={i}
                        animate={{ scaleY: [h, 1, 0.35, h] }}
                        transition={{
                          repeat: Infinity,
                          duration: 0.65,
                          delay: i * 0.1,
                        }}
                        className="w-0.5 h-3.5 bg-current origin-bottom rounded-full"
                      />
                    ))}
                  </span>
                  <Square className="h-3.5 w-3.5 fill-current" />
                  <span>Stop</span>
                </>
              ) : (
                <>
                  <Volume2 className="h-4 w-4" />
                  <span>Listen</span>
                </>
              )}
            </button>

            <a
              href={buildWhatsAppAlertUrl({
                title: result.scam_type,
                riskLevel: result.risk_level,
                riskScore: result.risk_score,
                summary: result.plain_reason,
                language: selectedLanguage,
                tip: result.next_steps?.[0] || "",
              })}
              target="_blank"
              rel="noopener noreferrer"
              title="Share warning alert to family on WhatsApp"
              className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-3.5 py-2.5 text-xs sm:text-sm font-bold text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/20 transition-colors shrink-0"
            >
              <MessageCircle className="h-4 w-4" />
              <span>Warn Family</span>
            </a>
          </div>
        </div>

        {/* Plain-Language Verdict Explanation */}
        <div className="mt-4 rounded-xl border border-slate-200/80 dark:border-slate-800/90 bg-white/90 dark:bg-slate-950/70 p-4">
          <p className="text-[15px] sm:text-base leading-relaxed text-slate-800 dark:text-slate-100 font-medium">
            {result.plain_reason}
          </p>
        </div>

        {result.analysis_mode === "demo" && result.fallback_reason && (
          <p className="mt-2.5 text-[11px] font-mono text-amber-700 dark:text-amber-300/80">
            Offline / Demo Engine • {result.fallback_reason}
          </p>
        )}
      </div>

      {/* Forensic Red Flags */}
      {Array.isArray(result.red_flags) && result.red_flags.length > 0 && (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Detected Red Flags
            </h3>
            <span className="rounded-full bg-slate-100 dark:bg-slate-800 px-2 py-0.5 font-mono text-[11px] font-semibold text-slate-600 dark:text-slate-300">
              {result.red_flags.length} found
            </span>
          </div>

          <ul className="space-y-2">
            {result.red_flags.map((flag, i) => (
              <li
                key={i}
                className="flex items-start gap-3 rounded-xl border border-slate-100 dark:border-slate-800/80 bg-slate-50/70 dark:bg-slate-950/50 px-3.5 py-2.5 text-sm text-slate-700 dark:text-slate-200"
              >
                <span
                  className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${dot}`}
                />
                <span className="leading-relaxed">{flag}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Interactive Protective Next Steps Checklist */}
      {Array.isArray(result.next_steps) && result.next_steps.length > 0 && (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Immediate Safety Checklist
            </h3>
            <span className="text-[11px] text-slate-400">
              Click to mark done
            </span>
          </div>

          <ol className="space-y-2">
            {result.next_steps.map((step, idx) => {
              const done = Boolean(checkedSteps[idx]);
              return (
                <li
                  key={idx}
                  onClick={() => toggleStepCheck(idx)}
                  className={`flex items-start gap-3 rounded-xl border p-3 text-sm transition-all cursor-pointer select-none ${
                    done
                      ? "border-emerald-500/35 bg-emerald-500/5 text-slate-500 dark:text-slate-400 line-through"
                      : "border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/60 text-slate-800 dark:text-slate-200 hover:border-[#F59E0B]/50"
                  }`}
                >
                  <span
                    className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border text-[11px] font-bold transition-colors ${
                      done
                        ? "border-emerald-500 bg-emerald-500 text-slate-950"
                        : "border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-amber-600 dark:text-[#F59E0B]"
                    }`}
                  >
                    {done ? <Check className="h-3.5 w-3.5 stroke-[3]" /> : idx + 1}
                  </span>
                  <span className="leading-relaxed">{step}</span>
                </li>
              );
            })}
          </ol>
        </div>
      )}
    </div>
  );
}
