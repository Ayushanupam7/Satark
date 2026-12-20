"use client";

import { Shield, Lock, PhoneCall, ExternalLink } from "lucide-react";

const OFFICIAL_LINKS = [
  { name: "1930", href: "tel:1930", external: false },
  { name: "cybercrime.gov.in", href: "https://cybercrime.gov.in", external: true },
  { name: "Chakshu", href: "https://sancharsaathi.gov.in/sfc/", external: true },
  { name: "RBI Sachet", href: "https://sachet.rbi.org.in", external: true },
];

export default function Footer({
  onOpenAnalyzer,
  onOpenRescue,
  onOpenHistory,
  onOpenDrafts,
}) {
  return (
    <footer className="mt-8 border-t border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#070B16]">
      <div className="mx-auto max-w-6xl px-4 sm:px-8 py-4 space-y-3">
        {/* Row 1: Brand + Quick Actions + Official Portals */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#F59E0B]/15 border border-[#F59E0B]/35 text-[#F59E0B]">
              <Shield className="h-3.5 w-3.5" />
            </div>
            <span className="text-sm font-extrabold tracking-tight text-slate-900 dark:text-white">
              Satark
            </span>
            <span className="hidden sm:inline-flex items-center gap-1 rounded-full border border-emerald-500/25 bg-emerald-500/8 px-2 py-0.5 text-[10px] font-medium text-emerald-700 dark:text-emerald-300">
              <Lock className="h-2.5 w-2.5" />
              <span>Zero OTPs / PINs stored</span>
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs font-medium text-slate-600 dark:text-slate-300">
            <button
              type="button"
              onClick={() => onOpenAnalyzer?.("text")}
              className="hover:text-[#F59E0B] transition-colors cursor-pointer"
            >
              Analyse
            </button>
            <button
              type="button"
              onClick={() => onOpenRescue?.()}
              className="text-rose-600 dark:text-rose-400 font-semibold hover:underline cursor-pointer"
            >
              Lost Money?
            </button>
            <button
              type="button"
              onClick={() => onOpenHistory?.()}
              className="hover:text-[#F59E0B] transition-colors cursor-pointer"
            >
              History
            </button>
            <button
              type="button"
              onClick={() => onOpenDrafts?.()}
              className="hover:text-[#F59E0B] transition-colors cursor-pointer"
            >
              Drafts
            </button>
          </div>
        </div>

        {/* Row 2: Copyright + Official Indian Portals */}
        <div className="pt-2.5 border-t border-slate-100 dark:border-slate-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400">
          <p>
            © 2026 Satark •{" "}
            <span className="font-semibold text-amber-700 dark:text-[#F59E0B]">
              Gemini 4 Sprints — AI for India
            </span>
          </p>

          <div className="flex flex-wrap items-center gap-2">
            {OFFICIAL_LINKS.map((link) => (
              <a
                key={link.name}
                href={link.href}
                target={link.external ? "_blank" : undefined}
                rel={link.external ? "noopener noreferrer" : undefined}
                className="inline-flex items-center gap-1 rounded-md border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 px-2 py-0.5 font-mono text-[10px] text-slate-600 dark:text-slate-300 hover:border-[#F59E0B] hover:text-[#F59E0B] transition-colors"
              >
                {link.external ? (
                  <ExternalLink className="h-2.5 w-2.5" />
                ) : (
                  <PhoneCall className="h-2.5 w-2.5 text-[#F59E0B]" />
                )}
                <span>{link.name}</span>
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
