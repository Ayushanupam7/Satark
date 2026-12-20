"use client";

import { ArrowUpRight } from "lucide-react";
import { ScrollRevealGridCards } from "@/components/ui/scroll-reveal-grid-cards";

const HOW_SATARK_WORKS_STEPS = [
  {
    step: "1",
    actionTab: "image",
    title: "Share & redact on-device",
    description:
      "Upload any suspicious WhatsApp screenshot, call recording, or SMS link. Privacy Mode automatically masks your phone number, OTPs, and UPI IDs locally before cloud analysis.",
    bgArtwork: (
      <svg
        viewBox="0 0 420 260"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="h-full w-full"
      >
        <path
          d="M28 -18C-8 62 44 134 156 102C268 70 336 -14 390 -24"
          stroke="currentColor"
          strokeWidth="12"
          strokeLinecap="round"
        />
        <path
          d="M-24 238C28 168 112 152 108 214C104 276 196 244 252 162C308 80 356 178 386 270"
          stroke="currentColor"
          strokeWidth="10"
          strokeLinecap="round"
        />
        <path
          d="M280 218L398 206"
          stroke="currentColor"
          strokeWidth="9"
          strokeLinecap="round"
        />
      </svg>
    ),
    centerArtwork: (
      <svg
        viewBox="0 0 180 140"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="h-28 sm:h-32 w-auto"
      >
        {/* Corner scan brackets */}
        <path
          d="M28 38V20H46M134 20H152V38M152 102V120H134M46 120H28V102"
          stroke="currentColor"
          strokeWidth="3.5"
        />
        {/* High-contrast editorial condensed shield & redaction bars */}
        <path
          d="M90 26L122 39V69C122 92 108 109 90 116C72 109 58 92 58 69V39L90 26Z"
          stroke="currentColor"
          strokeWidth="4"
        />
        <rect x="73" y="60" width="34" height="7" fill="currentColor" />
        <rect x="73" y="74" width="22" height="7" fill="#F97316" />
      </svg>
    ),
  },
  {
    step: "2",
    actionTab: "text",
    title: "Multimodal AI spots fraud",
    description:
      "Multimodal AI inspects spoofed bank UI, fake CBI 'Digital Arrest' audio pressure, phishing domains, and malicious .apk files—scoring fraud risk from 0 to 100.",
    bgArtwork: (
      <svg
        viewBox="0 0 420 260"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="h-full w-full"
      >
        {/* Tall architectural monument strokes inspired by editorial typography */}
        <path
          d="M72 -20V280M52 -16H92M52 276H92"
          stroke="currentColor"
          strokeWidth="22"
        />
        <path
          d="M152 -20V178C152 232 184 256 234 256C284 256 312 228 312 178V-20"
          stroke="currentColor"
          strokeWidth="22"
        />
      </svg>
    ),
    centerArtwork: (
      <svg
        viewBox="0 0 180 140"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="h-28 sm:h-32 w-auto"
      >
        {/* Crisp editorial radar + AI spark */}
        <circle
          cx="90"
          cy="70"
          r="46"
          stroke="currentColor"
          strokeWidth="3.5"
        />
        <circle
          cx="90"
          cy="70"
          r="26"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeDasharray="6 5"
        />
        <path
          d="M90 36C92.5 56 104 67.5 124 70C104 72.5 92.5 84 90 104C87.5 84 76 72.5 56 70C76 67.5 87.5 56 90 36Z"
          fill="currentColor"
        />
        <circle cx="122" cy="38" r="5.5" fill="#F97316" />
      </svg>
    ),
  },
  {
    step: "3",
    actionTab: "audio",
    title: "Listen & file 1930 report",
    description:
      "Hear a plain-language verdict aloud in English, हिन्दी, or मराठी, follow immediate Golden Hour freeze steps, and download a ready-to-submit 1930 cybercrime complaint.",
    bgArtwork: (
      <svg
        viewBox="0 0 420 260"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="h-full w-full"
      >
        {/* Diagonal triple ribbon waves matching reference */}
        <path
          d="M-20 132C96 68 238 82 440 128"
          stroke="currentColor"
          strokeWidth="7"
        />
        <path
          d="M-20 148C96 84 238 98 440 144"
          stroke="currentColor"
          strokeWidth="5"
        />
        <path
          d="M68 280C156 146 254 52 376 -24"
          stroke="currentColor"
          strokeWidth="8"
        />
        <path
          d="M88 286C176 152 274 58 396 -18"
          stroke="currentColor"
          strokeWidth="5"
        />
      </svg>
    ),
    centerArtwork: (
      <svg
        viewBox="0 0 180 140"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="h-28 sm:h-32 w-auto"
      >
        {/* High-contrast acoustic waveform + 1930 action seal */}
        <rect x="38" y="54" width="6" height="32" fill="currentColor" />
        <rect x="54" y="36" width="6" height="68" fill="currentColor" />
        <rect x="70" y="22" width="6" height="96" fill="#F97316" />
        <rect x="86" y="42" width="6" height="56" fill="currentColor" />
        <rect x="102" y="28" width="6" height="84" fill="currentColor" />
        <rect x="118" y="48" width="6" height="44" fill="currentColor" />
        <rect x="134" y="58" width="6" height="24" fill="currentColor" />
      </svg>
    ),
  },
];

export default function HowAnalysisWorksSection({ onOpenAnalyzer }) {
  const header = (
    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
      <div className="space-y-1.5">
        <p className="font-mono text-xs font-semibold uppercase tracking-widest text-[#F97316] dark:text-[#F59E0B]">
          How Satark Works
        </p>
        <h2
          id="how-satark-works-heading"
          className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-950 dark:text-white"
        >
          Spot the scam before money moves
        </h2>
      </div>

      <button
        type="button"
        onClick={() => onOpenAnalyzer?.("text")}
        className="self-start sm:self-auto inline-flex items-center gap-1.5 rounded-full border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 py-2 text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-200 hover:border-[#F97316] hover:text-[#F97316] dark:hover:border-[#F59E0B] dark:hover:text-[#F59E0B] transition-colors cursor-pointer"
      >
        <span>Try Analyzer</span>
        <ArrowUpRight className="h-4 w-4" />
      </button>
    </div>
  );

  return (
    <section aria-labelledby="how-satark-works-heading" className="pt-4">
      <ScrollRevealGridCards
        items={HOW_SATARK_WORKS_STEPS}
        header={header}
        onCardClick={(item) => onOpenAnalyzer?.(item.actionTab || "text")}
      />
    </section>
  );
}
