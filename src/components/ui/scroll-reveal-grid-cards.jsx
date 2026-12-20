"use client";

import React, { useRef } from "react";
import {
  motion,
  useScroll,
  useTransform,
  useSpring,
  useReducedMotion,
} from "framer-motion";
import { cn } from "@/lib/utils";

/**
 * Desktop Column inside the 3-column continuous horizontal scroll-reveal stepper.
 * Layout matches the Skiper editorial reference:
 *  1. Top cropped graphic canvas with oversized faint vector strokes + sharp central emblem
 *  2. Unbroken horizontal progress beam connecting [1] ────── [2] ────── [3] ──────
 *  3. Bold editorial title + clean muted description below
 */
function DesktopRevealColumn({
  item,
  index,
  isLast,
  smoothProgress,
  onSelect,
}) {
  const prefersReducedMotion = useReducedMotion();

  // Scroll windows for 3 sequential stages across [0.02 .. 0.94]
  const stepStart = index === 0 ? 0.02 : index === 1 ? 0.35 : 0.67;
  const revealEnd = stepStart + 0.18;
  const lineStart = stepStart + 0.06;
  const lineEnd = index === 0 ? 0.36 : index === 1 ? 0.68 : 0.95;

  // Graphic canvas reveal
  const cardOpacity = useTransform(
    smoothProgress,
    [Math.max(0, stepStart - 0.05), revealEnd],
    prefersReducedMotion ? [1, 1] : [index === 0 ? 0.45 : 0.16, 1]
  );
  const cardY = useTransform(
    smoothProgress,
    [stepStart, revealEnd],
    prefersReducedMotion ? [0, 0] : [24, 0]
  );
  const emblemScale = useTransform(
    smoothProgress,
    [stepStart, revealEnd],
    prefersReducedMotion ? [1, 1] : [0.88, 1]
  );
  const bgDriftX = useTransform(
    smoothProgress,
    [0, 1],
    prefersReducedMotion ? ["0%", "0%"] : ["4%", "-4%"]
  );

  // Number badge activation (fades vibrant orange/amber overlay in when reached)
  const badgeActiveOpacity = useTransform(
    smoothProgress,
    [Math.max(0, stepStart - 0.02), stepStart + 0.05],
    prefersReducedMotion ? [1, 1] : [index === 0 ? 1 : 0, 1]
  );
  const badgeScale = useTransform(
    smoothProgress,
    [Math.max(0, stepStart - 0.02), stepStart + 0.04, stepStart + 0.1],
    prefersReducedMotion ? [1, 1, 1] : [0.92, 1.08, 1]
  );

  // Continuous horizontal connector line scaleX (0 -> 1 from left to right)
  const lineScaleX = useTransform(
    smoothProgress,
    [lineStart, lineEnd],
    prefersReducedMotion ? [1, 1] : [0, 1]
  );

  // Text block reveal
  const textOpacity = useTransform(
    smoothProgress,
    [stepStart + 0.02, revealEnd + 0.04],
    prefersReducedMotion ? [1, 1] : [index === 0 ? 0.5 : 0.18, 1]
  );
  const textY = useTransform(
    smoothProgress,
    [stepStart + 0.02, revealEnd + 0.04],
    prefersReducedMotion ? [0, 0] : [18, 0]
  );

  return (
    <div
      onClick={() => onSelect?.(item)}
      className="group flex flex-col cursor-pointer select-none"
    >
      {/* 1. Top Editorial Artwork Canvas (88% width creates clean column gutter while timeline spans 100%) */}
      <motion.div
        style={{ opacity: cardOpacity, y: cardY }}
        className="relative w-[90%] aspect-[16/10] overflow-hidden rounded-sm bg-slate-200/55 dark:bg-slate-900/75 border border-slate-200/70 dark:border-slate-800/70 transition-colors group-hover:border-[#F97316]/50"
      >
        {/* Oversized Faint Background Vector Watermark (bleeds off edges like reference) */}
        <motion.div
          style={{ x: bgDriftX }}
          aria-hidden="true"
          className="pointer-events-none absolute -inset-4 flex items-center justify-center text-slate-900/[0.08] dark:text-white/[0.07]"
        >
          {item.bgArtwork}
        </motion.div>

        {/* Sharp High-Contrast Centerpiece Emblem */}
        <motion.div
          style={{ scale: emblemScale }}
          className="relative z-10 flex h-full w-full items-center justify-center p-6 text-slate-950 dark:text-white"
        >
          {item.centerArtwork}
        </motion.div>
      </motion.div>

      {/* 2. Continuous Unbroken Stepper Badge + Horizontal Line */}
      <div
        className={cn(
          "relative mt-8 flex items-center",
          isLast ? "w-[90%]" : "w-full"
        )}
      >
        {/* Square Number Badge [1], [2], [3] */}
        <motion.div
          style={{ scale: badgeScale }}
          className="relative z-10 flex h-7 w-7 shrink-0 items-center justify-center bg-slate-200 dark:bg-slate-800 font-sans text-xs font-semibold text-slate-500 dark:text-slate-400"
        >
          <span>{index + 1}</span>

          {/* Active Orange/Amber Fill Overlay */}
          <motion.div
            style={{ opacity: badgeActiveOpacity }}
            className="absolute inset-0 flex items-center justify-center bg-[#F97316] text-white font-semibold shadow-sm shadow-orange-500/25"
          >
            <span>{index + 1}</span>
          </motion.div>
        </motion.div>

        {/* Horizontal Track Rail (connects seamlessly into next column's badge) */}
        <div className="relative h-[2.5px] flex-1 bg-slate-200 dark:bg-slate-800 overflow-hidden">
          <motion.div
            style={{ scaleX: lineScaleX, transformOrigin: "left center" }}
            className="absolute inset-0 bg-[#F97316]"
          />
        </div>
      </div>

      {/* 3. Editorial Heading & Description */}
      <motion.div
        style={{ opacity: textOpacity, y: textY }}
        className="mt-7 pr-8 sm:pr-10 space-y-3"
      >
        <h3 className="text-xl xl:text-2xl font-bold tracking-tight text-slate-950 dark:text-white group-hover:text-[#F97316] dark:group-hover:text-[#F59E0B] transition-colors">
          {item.title}
        </h3>
        <p className="text-sm xl:text-[15px] leading-relaxed text-slate-500 dark:text-slate-400">
          {item.description}
        </p>
      </motion.div>
    </div>
  );
}

/**
 * Mobile Stacked Scroll-Reveal Item (< md screens)
 */
function MobileRevealItem({ item, index, isLast, onSelect }) {
  const itemRef = useRef(null);
  const prefersReducedMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: itemRef,
    offset: ["start 88%", "end 60%"],
  });

  const smooth = useSpring(scrollYProgress, {
    stiffness: 130,
    damping: 25,
    mass: 0.2,
  });

  const opacity = useTransform(smooth, [0, 0.5], prefersReducedMotion ? [1, 1] : [0.25, 1]);
  const y = useTransform(smooth, [0, 0.5], prefersReducedMotion ? [0, 0] : [20, 0]);
  const lineScaleX = useTransform(smooth, [0.1, 0.85], prefersReducedMotion ? [1, 1] : [0, 1]);

  return (
    <motion.div
      ref={itemRef}
      style={{ opacity, y }}
      onClick={() => onSelect?.(item)}
      className={cn("space-y-5 cursor-pointer", !isLast && "pb-4")}
    >
      {/* Artwork Canvas */}
      <div className="relative w-full aspect-[16/9] overflow-hidden rounded-sm bg-slate-200/55 dark:bg-slate-900/75 border border-slate-200/70 dark:border-slate-800/70">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-4 flex items-center justify-center text-slate-900/[0.08] dark:text-white/[0.07]"
        >
          {item.bgArtwork}
        </div>
        <div className="relative z-10 flex h-full w-full items-center justify-center p-5 text-slate-950 dark:text-white">
          {item.centerArtwork}
        </div>
      </div>

      {/* Badge + Horizontal Progress Line */}
      <div className="flex items-center w-full">
        <div className="flex h-7 w-7 shrink-0 items-center justify-center bg-[#F97316] text-xs font-semibold text-white">
          {index + 1}
        </div>
        <div className="relative h-[2.5px] flex-1 bg-slate-200 dark:bg-slate-800 overflow-hidden">
          <motion.div
            style={{ scaleX: lineScaleX, transformOrigin: "left center" }}
            className="absolute inset-0 bg-[#F97316]"
          />
        </div>
      </div>

      {/* Copy */}
      <div className="space-y-2">
        <h3 className="text-xl font-bold tracking-tight text-slate-950 dark:text-white">
          {item.title}
        </h3>
        <p className="text-sm leading-relaxed text-slate-500 dark:text-slate-400">
          {item.description}
        </p>
      </div>
    </motion.div>
  );
}

/**
 * ScrollRevealGridCards
 * 3-column continuous timeline scroll-reveal matching the Skiper editorial showcase.
 */
export function ScrollRevealGridCards({
  items = [],
  header,
  onCardClick,
  className,
}) {
  const containerRef = useRef(null);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start 25%", "end 92%"],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 110,
    damping: 26,
    mass: 0.25,
  });

  return (
    <div className={cn("w-full", className)}>
      {/* Desktop Sticky Scroll-Scrubbed 3-Column Stage */}
      <div ref={containerRef} className="hidden md:block relative min-h-[195vh]">
        <div className="sticky top-24 py-6 space-y-10">
          {header}

          <div className="grid grid-cols-3 gap-0 items-start">
            {items.map((item, idx) => (
              <DesktopRevealColumn
                key={item.step || idx}
                item={item}
                index={idx}
                isLast={idx === items.length - 1}
                smoothProgress={smoothProgress}
                onSelect={onCardClick}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Mobile Scroll-Scrubbed Stack */}
      <div className="md:hidden space-y-8">
        {header}
        <div className="space-y-10">
          {items.map((item, idx) => (
            <MobileRevealItem
              key={item.step || idx}
              item={item}
              index={idx}
              isLast={idx === items.length - 1}
              onSelect={onCardClick}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
