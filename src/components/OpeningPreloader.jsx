"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { Shield } from "lucide-react";

const SATARK_WORDS = [
  "Stay Satark",
  "सतर्क रहें",
  "सावध राहा",
  "விழித்திரு",
  "అప్రమత్తంగా",
  "সতর্ক থাকুন",
  "Satark • AI Scam Shield",
];

const slideUpVariants = {
  initial: {
    top: 0,
  },
  exit: {
    top: "-100vh",
    transition: {
      duration: 0.82,
      ease: [0.76, 0, 0.24, 1],
      delay: 0.12,
    },
  },
};

const wordFadeVariants = {
  initial: {
    opacity: 0,
    y: 10,
  },
  enter: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.22, ease: [0.16, 1, 0.3, 1] },
  },
};

export default function OpeningPreloader() {
  const prefersReducedMotion = useReducedMotion();
  const [isVisible, setIsVisible] = useState(true);
  const [wordIndex, setWordIndex] = useState(0);
  const [dimension, setDimension] = useState({ width: 0, height: 0 });

  useEffect(() => {
    if (prefersReducedMotion) {
      setIsVisible(false);
      return;
    }

    const updateSize = () => {
      setDimension({
        width: window.innerWidth,
        height: window.innerHeight,
      });
    };
    updateSize();
    window.addEventListener("resize", updateSize);
    return () => window.removeEventListener("resize", updateSize);
  }, [prefersReducedMotion]);

  // Lock body scroll briefly while curtain is visible
  useEffect(() => {
    if (!isVisible) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [isVisible]);

  // Step rapidly through Indian multilingual greetings, then lift curtain
  useEffect(() => {
    if (!isVisible) return;

    if (wordIndex >= SATARK_WORDS.length - 1) {
      const finishTimer = setTimeout(() => {
        setIsVisible(false);
      }, 360);
      return () => clearTimeout(finishTimer);
    }

    const stepDelay = wordIndex === 0 ? 460 : 175;
    const timer = setTimeout(() => {
      setWordIndex((prev) => prev + 1);
    }, stepDelay);

    return () => clearTimeout(timer);
  }, [wordIndex, isVisible]);

  const progressPct = Math.round(
    ((wordIndex + 1) / SATARK_WORDS.length) * 100
  );

  // Curved bottom Bezier path that flattens cleanly as the curtain lifts up
  const initialPath =
    dimension.width > 0
      ? `M0 0 L${dimension.width} 0 L${dimension.width} ${dimension.height} Q${dimension.width / 2
      } ${dimension.height + 260} 0 ${dimension.height} L0 0`
      : "";

  const targetPath =
    dimension.width > 0
      ? `M0 0 L${dimension.width} 0 L${dimension.width} ${dimension.height} Q${dimension.width / 2
      } ${dimension.height} 0 ${dimension.height} L0 0`
      : "";

  const curveVariants = {
    initial: {
      d: initialPath,
      transition: { duration: 0.7, ease: [0.76, 0, 0.24, 1] },
    },
    exit: {
      d: targetPath,
      transition: { duration: 0.75, ease: [0.76, 0, 0.24, 1], delay: 0.18 },
    },
  };

  return (
    <AnimatePresence mode="wait">
      {isVisible && (
        <motion.div
          key="satark-opening-preloader"
          variants={slideUpVariants}
          initial="initial"
          exit="exit"
          onClick={() => setIsVisible(false)}
          title="Click anywhere to skip intro"
          className="fixed inset-0 z-[100] flex h-screen w-screen flex-col justify-between bg-white text-slate-950 select-none cursor-pointer"
        >
          {/* Top Subtle Showcase Metadata */}
          <div className="relative z-20 flex items-center justify-between px-6 sm:px-10 pt-6 text-xs font-mono text-slate-500">
            <span className="inline-flex items-center gap-2">
              <Shield className="h-4 w-4 text-[#F59E0B]" />
              <span className="uppercase tracking-widest font-semibold text-slate-900">
                Satark
              </span>
            </span>
            <span className="uppercase tracking-widest hidden sm:inline">
              Gemini 4 Sprints • AI for India
            </span>
          </div>

          {/* Center Multilingual Greeting Sequence */}
          <div className="relative z-20 flex items-center justify-center px-6">
            <motion.p
              key={wordIndex}
              variants={wordFadeVariants}
              initial="initial"
              animate="enter"
              className="flex items-center gap-3.5 text-3xl sm:text-5xl md:text-6xl font-bold tracking-tight text-slate-950"
            >
              <span className="h-3 w-3 sm:h-3.5 sm:w-3.5 rounded-full bg-[#F59E0B] shrink-0" />
              <span>{SATARK_WORDS[wordIndex]}</span>
            </motion.p>
          </div>

          {/* Bottom Counter & Progress Line */}
          <div className="relative z-20 flex items-end justify-between px-6 sm:px-10 pb-8">
            <span className="font-mono text-[11px] uppercase tracking-widest text-slate-500">
              Initialising Fraud Shield...
            </span>
            <span className="font-mono text-2xl sm:text-4xl font-bold tabular-nums text-slate-950">
              {String(progressPct).padStart(2, "0")}%
            </span>
          </div>

          {/* Curved SVG Curtain Backdrop */}
          {dimension.width > 0 && (
            <svg
              aria-hidden="true"
              className="pointer-events-none absolute top-0 left-0 w-full h-[calc(100%+300px)] fill-white drop-shadow-[0_12px_28px_rgba(15,23,42,0.12)]"
            >
              <motion.path
                variants={curveVariants}
                initial="initial"
                exit="exit"
              />
            </svg>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
