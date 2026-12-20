"use client";

import { useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import { TECH_STACK } from "@/lib/samples";

export default function TechStackSection() {
  const [expanded, setExpanded] = useState(false);

  return (
    <section
      aria-label="Architecture and Google AI Stack"
      className="rounded-2xl border border-slate-200 dark:border-slate-800/80 bg-white/80 dark:bg-slate-900/50 overflow-hidden"
    >
      <button
        type="button"
        onClick={() => setExpanded((prev) => !prev)}
        className="w-full px-5 sm:px-6 py-4 flex items-center justify-between gap-4 text-left hover:bg-slate-50 dark:hover:bg-slate-900/80 transition-colors cursor-pointer"
      >
        <div>
          <p className="text-sm sm:text-base font-semibold text-slate-900 dark:text-white">
            Built with Google AI &amp; Cloud Stack
          </p>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            Gemini API • Gemini Live API • Function Calling / ADK • On-Device Gemma • Safe Browsing • Cloud Run
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-800 px-3 py-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 shrink-0">
          <span>{expanded ? "Hide" : "Architecture"}</span>
          {expanded ? (
            <ChevronUp className="h-4 w-4" />
          ) : (
            <ChevronDown className="h-4 w-4" />
          )}
        </span>
      </button>

      {expanded && (
        <div className="px-5 sm:px-6 pb-6 pt-2 border-t border-slate-200 dark:border-slate-800/80 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {TECH_STACK.map((item) => (
            <div
              key={item.capability}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 p-4 space-y-1.5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                  {item.capability}
                </h3>
                <span className="rounded-md border border-amber-500/30 bg-amber-500/10 px-2 py-0.5 font-mono text-xs font-medium text-amber-700 dark:text-amber-300 shrink-0">
                  {item.tech}
                </span>
              </div>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                {item.detail}
              </p>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
