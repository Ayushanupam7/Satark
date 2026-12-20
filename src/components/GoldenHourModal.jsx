"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  X,
  PhoneCall,
  ExternalLink,
  AlertTriangle,
  Check,
  FileText,
  MessageCircle,
  ShieldAlert,
  Building2,
  Clock,
} from "lucide-react";
import {
  BANK_UPI_HELPLINES,
  TIME_ELAPSED_OPTIONS,
  buildWhatsAppAlertUrl,
} from "@/lib/shareUtils";

const EVIDENCE_CHECKLIST = [
  "Screenshot the scammer's WhatsApp/SMS chat & phone number (do NOT delete chat yet)",
  "Copy the 12-digit UPI UTR / Transaction Reference ID from your payment app",
  "Screenshot the bank debit SMS showing date, time & amount",
  "Note down the recipient's UPI ID or bank account number shown on receipt",
];

export default function GoldenHourModal({
  isOpen,
  onClose,
  onOpenComplaintDraft,
}) {
  const [selectedBankId, setSelectedBankId] = useState("sbi");
  const [amountLost, setAmountLost] = useState("");
  const [timeElapsedId, setTimeElapsedId] = useState("under-15");
  const [checked, setChecked] = useState({});

  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKey = (e) => {
      if (e.key === "Escape") onClose?.();
    };
    window.addEventListener("keydown", handleKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKey);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const bank =
    BANK_UPI_HELPLINES.find((b) => b.id === selectedBankId) ||
    BANK_UPI_HELPLINES[0];
  const timeOption =
    TIME_ELAPSED_OPTIONS.find((t) => t.id === timeElapsedId) ||
    TIME_ELAPSED_OPTIONS[0];
  const readyCount = Object.values(checked).filter(Boolean).length;

  const toggleItem = (idx) => {
    setChecked((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  const whatsappUrl = buildWhatsAppAlertUrl({
    title: `Emergency Cyber Fraud Rescue Checklist (${bank.name})`,
    riskLevel: "GOLDEN HOUR HELP",
    summary: `If money was debited via ${bank.fullName}${
      amountLost ? ` (₹${amountLost})` : ""
    }, immediately dial 1930 AND call ${bank.name} fraud desk at ${bank.fraudLine}.`,
    tip: `Keep your 12-digit UPI UTR ID, debit SMS screenshot, and scammer number ready before calling 1930.`,
  });

  const handleOpenDraft = () => {
    const prefilledIncident = `URGENT FINANCIAL FRAUD REPORT: I have lost ${
      amountLost ? `₹${amountLost}` : "money (amount to be filled)"
    } via ${bank.fullName} approximately ${timeOption.label.toLowerCase()} ago. Requesting immediate Golden Hour account freeze and investigation under NCRP / 1930. Please add UTR / Txn Ref ID: [ENTER 12-DIGIT UTR ID] and scammer phone/UPI ID: [ENTER SCAMMER DETAILS].`;
    onOpenComplaintDraft?.({
      tab: "text",
      title: `Emergency ${bank.name} Fraud Draft`,
      text: prefilledIncident,
    });
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="golden-hour-title"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/85 backdrop-blur-md p-0 sm:p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose?.();
      }}
    >
      <motion.div
        initial={{ opacity: 0, y: 24, scale: 0.985 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
        className="relative flex max-h-[94vh] w-full sm:max-w-3xl flex-col overflow-hidden rounded-t-3xl sm:rounded-3xl border border-rose-500/40 bg-white dark:bg-[#0B1120] shadow-2xl"
      >
        {/* Urgent Top Strip */}
        <div className="h-1.5 w-full bg-gradient-to-r from-rose-500 via-amber-500 to-rose-500" />

        {/* Header */}
        <div className="flex items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 bg-rose-500/8 px-4 sm:px-6 py-3.5 sm:py-4 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-500 text-white shadow-md shadow-rose-500/25">
              <ShieldAlert className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <h2
                id="golden-hour-title"
                className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white truncate"
              >
                Golden Hour Emergency Rescue
              </h2>
              <p className="text-xs text-rose-700 dark:text-rose-300 font-medium truncate">
                Stay calm — acting fast helps banks freeze the money
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close emergency rescue modal"
            className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-2 text-slate-500 hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 sm:space-y-5">
          {/* 1. Primary Instant Dial 1930 Banner */}
          <div className="rounded-2xl border border-rose-500/40 bg-gradient-to-br from-rose-500/15 via-amber-500/10 to-transparent p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-wider text-rose-700 dark:text-rose-300">
                <span className="h-2 w-2 rounded-full bg-rose-500 animate-ping" />
                {timeOption.urgency}
              </span>
              <p className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
                Step 1: Call 1930 Right Now
              </p>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                {timeOption.note}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:flex sm:flex-col gap-2 w-full sm:w-auto shrink-0">
              <a
                href="tel:1930"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-rose-500 px-5 py-2.5 text-sm font-extrabold text-white hover:bg-rose-400 shadow-lg shadow-rose-500/25 transition-colors"
              >
                <PhoneCall className="h-4 w-4" />
                <span>Dial 1930 Now</span>
              </a>
              <a
                href="https://cybercrime.gov.in"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-4 py-2 text-xs font-semibold text-slate-800 dark:text-slate-200 hover:border-[#F59E0B] transition-colors"
              >
                <span>cybercrime.gov.in</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>

          {/* 2. Quick 3-Field Details */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/60 p-4 space-y-4">
            {/* Bank / UPI Picker */}
            <div className="space-y-2">
              <label className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                <Building2 className="h-3.5 w-3.5 text-[#F59E0B]" />
                <span>Which Bank / UPI App was used?</span>
              </label>
              <div className="flex flex-wrap gap-1.5">
                {BANK_UPI_HELPLINES.map((b) => {
                  const active = selectedBankId === b.id;
                  return (
                    <button
                      key={b.id}
                      type="button"
                      onClick={() => setSelectedBankId(b.id)}
                      className={`rounded-full px-3 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                        active
                          ? "bg-[#F59E0B] text-slate-950 shadow-xs"
                          : "border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-700 dark:text-slate-300 hover:border-[#F59E0B]"
                      }`}
                    >
                      {b.name}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Amount + Time Elapsed */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div className="space-y-1.5">
                <label
                  htmlFor="rescue-amount"
                  className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400"
                >
                  Approx. Amount Lost (₹)
                </label>
                <input
                  id="rescue-amount"
                  type="text"
                  inputMode="numeric"
                  placeholder="e.g., 15000"
                  value={amountLost}
                  onChange={(e) => setAmountLost(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2 text-sm font-mono text-slate-900 dark:text-white focus:border-[#F59E0B] focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  <Clock className="h-3.5 w-3.5 text-[#F59E0B]" />
                  <span>When did it happen?</span>
                </label>
                <div className="grid grid-cols-2 gap-1.5">
                  {TIME_ELAPSED_OPTIONS.map((opt) => {
                    const active = timeElapsedId === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setTimeElapsedId(opt.id)}
                        className={`rounded-lg border px-2 py-1.5 text-[11px] font-bold transition-colors cursor-pointer ${
                          active
                            ? "border-rose-500 bg-rose-500/15 text-rose-700 dark:text-rose-300"
                            : "border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-600 dark:text-slate-300"
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* 3. Bank-Specific Instant Freeze Card */}
          <div className="rounded-2xl border border-amber-500/35 bg-amber-500/8 p-4 sm:p-5 space-y-3">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="space-y-1">
                <p className="text-xs font-bold uppercase tracking-wider text-amber-800 dark:text-[#F59E0B]">
                  Step 2: Freeze {bank.fullName}
                </p>
                <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed max-w-lg">
                  {bank.actionTip}
                </p>
              </div>

              <a
                href={`tel:${bank.fraudLine.replace(/\s+/g, "")}`}
                className="inline-flex items-center gap-2 rounded-xl bg-[#F59E0B] px-4 py-2 text-xs sm:text-sm font-extrabold text-slate-950 hover:bg-amber-400 transition-colors shrink-0"
              >
                <PhoneCall className="h-4 w-4" />
                <span>{bank.fraudLine}</span>
              </a>
            </div>
          </div>

          {/* 4. Evidence Checklist for 1930 Operator */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] p-4 sm:p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                <AlertTriangle className="h-4 w-4 text-[#F59E0B]" />
                <span>Step 3: Keep Ready for 1930 Operator</span>
              </h3>
              <span className="font-mono text-xs font-bold text-emerald-600 dark:text-emerald-400">
                {readyCount}/{EVIDENCE_CHECKLIST.length} ready
              </span>
            </div>

            <ul className="space-y-2">
              {EVIDENCE_CHECKLIST.map((line, idx) => {
                const done = Boolean(checked[idx]);
                return (
                  <li
                    key={idx}
                    onClick={() => toggleItem(idx)}
                    className={`flex items-start gap-3 rounded-xl border p-3 text-xs sm:text-sm transition-all cursor-pointer select-none ${
                      done
                        ? "border-emerald-500/35 bg-emerald-500/5 text-slate-500 dark:text-slate-400 line-through"
                        : "border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 text-slate-800 dark:text-slate-200 hover:border-[#F59E0B]/60"
                    }`}
                  >
                    <span
                      className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border text-[11px] font-bold ${
                        done
                          ? "border-emerald-500 bg-emerald-500 text-slate-950"
                          : "border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
                      }`}
                    >
                      {done && <Check className="h-3.5 w-3.5 stroke-[3]" />}
                    </span>
                    <span className="leading-relaxed">{line}</span>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] px-4 sm:px-6 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 shrink-0">
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-3.5 py-2 text-xs sm:text-sm font-bold text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/20 transition-colors"
          >
            <MessageCircle className="h-4 w-4" />
            <span>Share Rescue Steps</span>
          </a>

          <button
            type="button"
            onClick={handleOpenDraft}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-[#F59E0B] px-4 py-2.5 sm:py-2 text-xs sm:text-sm font-extrabold text-slate-950 hover:bg-amber-400 transition-colors cursor-pointer sm:ml-auto"
          >
            <FileText className="h-4 w-4" />
            <span>Generate 1930 Complaint Draft</span>
          </button>
        </div>
      </motion.div>
    </div>
  );
}
