"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Play,
  Pause,
  RotateCcw,
  Upload,
  Link2,
  X,
  Film,
  Check,
  Shield,
  ShieldAlert,
  Lock,
  Volume2,
  VolumeX,
  PhoneCall,
  MessageCircle,
  FileText,
} from "lucide-react";

const DEMO_VIDEO_STORAGE_KEY = "satark-demo-video-url-v1";
const REEL_DURATION_SEC = 28;

const REEL_SCENES = [
  {
    id: "problem",
    start: 0,
    end: 7,
    timeLabel: "0:00",
    title: "The Crisis in India",
    shortDesc: "₹22,495 Cr lost in 2025 (MHA/NCRP) across WhatsApp & calls.",
    icon: ShieldAlert,
    clips: [
      {
        src: "/alerts/digital-arrest.png",
        scaleFrom: 1.0,
        scaleTo: 1.12,
        xFrom: "0%",
        xTo: "-2%",
      },
      {
        src: "/alerts/fake-apk.png",
        scaleFrom: 1.08,
        scaleTo: 1.0,
        xFrom: "2%",
        xTo: "0%",
      },
    ],
    narration:
      "In 2025, India lost over twenty-two thousand crore rupees to cyber fraud hidden inside screenshots, calls, and fake links.",
  },
  {
    id: "privacy",
    start: 7,
    end: 14,
    timeLabel: "0:07",
    title: "Privacy Mode (Gemma)",
    shortDesc: "Phone numbers, OTPs & UPI IDs masked locally first.",
    icon: Lock,
    clips: [
      {
        src: "/alerts/ott-phishing.png",
        scaleFrom: 1.02,
        scaleTo: 1.14,
        xFrom: "-2%",
        xTo: "1%",
      },
      {
        src: "/alerts/mule-account.png",
        scaleFrom: 1.1,
        scaleTo: 1.0,
        xFrom: "1%",
        xTo: "-1%",
      },
    ],
    narration:
      "With Satark Privacy Mode, phone numbers, OTPs, and UPI IDs are redacted on your device before analysis begins.",
  },
  {
    id: "scan",
    start: 14,
    end: 21,
    timeLabel: "0:14",
    title: "AI Scan & Spoken Verdict",
    shortDesc: "Spots Digital Arrest, KYC & APK scams in 6 languages.",
    icon: Volume2,
    clips: [
      {
        src: "/alerts/new-year-links.png",
        scaleFrom: 1.0,
        scaleTo: 1.12,
        xFrom: "0%",
        xTo: "2%",
      },
      {
        src: "/alerts/digital-arrest.png",
        scaleFrom: 1.12,
        scaleTo: 1.02,
        xFrom: "-2%",
        xTo: "0%",
      },
    ],
    narration:
      "Satark spots phishing and Digital Arrest scams in seconds and speaks the warning aloud in your regional language.",
  },
  {
    id: "rescue",
    start: 21,
    end: 28,
    timeLabel: "0:21",
    title: "Golden Hour 1930 Rescue",
    shortDesc: "Dial 1930, freeze bank, Warn Family & file draft.",
    icon: PhoneCall,
    clips: [
      {
        src: "/alerts/fake-apk.png",
        scaleFrom: 1.02,
        scaleTo: 1.12,
        xFrom: "-1%",
        xTo: "2%",
      },
      {
        src: "/alerts/new-year-links.png",
        scaleFrom: 1.1,
        scaleTo: 1.0,
        xFrom: "1%",
        xTo: "0%",
      },
    ],
    narration:
      "Act fast with one-tap 1930 rescue, bank freeze numbers, WhatsApp family alerts, and an auto-filled complaint draft.",
  },
];

function parseVideoEmbed(url = "") {
  const clean = url.trim();
  if (!clean) return null;

  const ytMatch = clean.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{6,})/
  );
  if (ytMatch) {
    return {
      kind: "iframe",
      src: `https://www.youtube.com/embed/${ytMatch[1]}?rel=0`,
      label: "YouTube Demo",
    };
  }

  const driveMatch = clean.match(/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/);
  if (driveMatch) {
    return {
      kind: "iframe",
      src: `https://drive.google.com/file/d/${driveMatch[1]}/preview`,
      label: "Google Drive Demo",
    };
  }

  return {
    kind: "video",
    src: clean,
    label: "Demo Video",
  };
}

function formatClock(sec) {
  const s = Math.max(0, Math.floor(sec));
  return `0:${String(s).padStart(2, "0")}`;
}

export default function DemoVideoSection({ onOpenAnalyzer, onOpenRescue }) {
  const [videoUrl, setVideoUrl] = useState("");
  const [localBlobUrl, setLocalBlobUrl] = useState("");
  const [localFileName, setLocalFileName] = useState("");
  const [showUrlEditor, setShowUrlEditor] = useState(false);
  const [urlInput, setUrlInput] = useState("");
  const [savedNotice, setSavedNotice] = useState(false);
  const fileInputRef = useRef(null);
  const sectionRef = useRef(null);
  const videoElRef = useRef(null);

  // Playback & Sound state — always plays in a loop; auto-unmutes when scrolled into view
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(true);
  const [reelTime, setReelTime] = useState(0);

  const audioCtxRef = useRef(null);
  const lastNarratedSceneRef = useRef(-1);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(DEMO_VIDEO_STORAGE_KEY);
      if (saved) {
        setVideoUrl(saved);
        setUrlInput(saved);
      }
    } catch {
      // ignore storage restrictions
    }
  }, []);

  useEffect(() => {
    return () => {
      if (localBlobUrl) URL.revokeObjectURL(localBlobUrl);
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
      if (audioCtxRef.current) {
        audioCtxRef.current.close().catch(() => {});
      }
    };
  }, [localBlobUrl]);

  // Subtle Web Audio API transition chime / sound effect per scene
  const playSceneChime = useCallback(
    (sceneIdx) => {
      if (isMuted || typeof window === "undefined") return;
      try {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return;
        if (!audioCtxRef.current) {
          audioCtxRef.current = new AudioCtx();
        }
        const ctx = audioCtxRef.current;
        if (ctx.state === "suspended") {
          ctx.resume().catch(() => {});
        }

        const now = ctx.currentTime;
        const notes =
          sceneIdx === 0
            ? [196, 293.66] // tense low interval
            : sceneIdx === 1
              ? [329.63, 440] // calm shield tone
              : sceneIdx === 2
                ? [523.25, 392] // alert scan ping
                : [392, 523.25, 659.25]; // uplifting rescue chord

        notes.forEach((freq, i) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = sceneIdx === 2 ? "triangle" : "sine";
          osc.frequency.setValueAtTime(freq, now + i * 0.11);
          gain.gain.setValueAtTime(0.0001, now + i * 0.11);
          gain.gain.exponentialRampToValueAtTime(0.045, now + i * 0.11 + 0.04);
          gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.11 + 0.55);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now + i * 0.11);
          osc.stop(now + i * 0.11 + 0.6);
        });
      } catch {
        // ignore audio errors in restricted contexts
      }
    },
    [isMuted]
  );

  // Spoken narration synchronized to each scene
  const speakSceneNarration = useCallback(
    (sceneIdx) => {
      if (isMuted || typeof window === "undefined" || !("speechSynthesis" in window)) {
        return;
      }
      const scene = REEL_SCENES[sceneIdx];
      if (!scene?.narration) return;
      try {
        window.speechSynthesis.cancel();
        const utt = new SpeechSynthesisUtterance(scene.narration);
        utt.lang = "en-IN";
        utt.rate = 1.02;
        utt.pitch = 1.0;

        const voices = window.speechSynthesis.getVoices();
        const match =
          voices.find((v) => v.lang.toLowerCase() === "en-in") ||
          voices.find((v) => v.lang.toLowerCase().startsWith("en"));
        if (match) utt.voice = match;
        window.speechSynthesis.speak(utt);
      } catch {
        // ignore speech errors
      }
    },
    [isMuted]
  );

  const stopAllAudio = useCallback(() => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
  }, []);

  // Auto-unmute when scrolled into the video section, auto-mute when scrolled up/away
  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsMuted(false);
          if (videoElRef.current) {
            videoElRef.current.muted = false;
            videoElRef.current.play().catch(() => {});
          }
        } else {
          setIsMuted(true);
          stopAllAudio();
          if (videoElRef.current) {
            videoElRef.current.muted = true;
          }
        }
      },
      { threshold: 0.35 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [stopAllAudio]);

  // Keep custom <video> mute state synced
  useEffect(() => {
    if (videoElRef.current) {
      videoElRef.current.muted = isMuted;
    }
  }, [isMuted]);

  // Playback timer — loops continuously, never stops
  useEffect(() => {
    if (!isPlaying) return;
    const tickMs = 80;
    const timer = setInterval(() => {
      setReelTime((prev) => {
        const next = prev + tickMs / 1000;
        if (next >= REEL_DURATION_SEC) {
          lastNarratedSceneRef.current = -1;
          return 0;
        }
        return next;
      });
    }, tickMs);
    return () => clearInterval(timer);
  }, [isPlaying]);

  const activeMedia = localBlobUrl
    ? { kind: "video", src: localBlobUrl, label: localFileName || "Local Demo" }
    : parseVideoEmbed(videoUrl);

  const activeSceneIndex = Math.min(
    REEL_SCENES.length - 1,
    Math.floor(reelTime / 7)
  );
  const activeScene = REEL_SCENES[activeSceneIndex];
  const subClipIndex = Math.floor((reelTime % 7) / 3.5) % activeScene.clips.length;
  const activeClip = activeScene.clips[subClipIndex];
  const progressPct = Math.min(100, (reelTime / REEL_DURATION_SEC) * 100);

  // Trigger audio chime + voiceover when entering a new scene or when unmuted
  useEffect(() => {
    if (!isPlaying || activeMedia || isMuted) return;
    if (lastNarratedSceneRef.current !== activeSceneIndex) {
      lastNarratedSceneRef.current = activeSceneIndex;
      playSceneChime(activeSceneIndex);
      speakSceneNarration(activeSceneIndex);
    }
  }, [isPlaying, isMuted, activeMedia, activeSceneIndex, playSceneChime, speakSceneNarration]);

  // Reset narration marker when muting so unmuting immediately replays current scene audio
  useEffect(() => {
    if (isMuted) {
      lastNarratedSceneRef.current = -1;
      stopAllAudio();
    }
  }, [isMuted, stopAllAudio]);

  const handleTogglePlay = () => {
    if (isPlaying) {
      setIsPlaying(false);
      stopAllAudio();
      return;
    }
    if (reelTime >= REEL_DURATION_SEC) {
      lastNarratedSceneRef.current = -1;
      setReelTime(0);
    } else {
      lastNarratedSceneRef.current = -1;
    }
    setIsPlaying(true);
  };

  const handleToggleMute = () => {
    setIsMuted((prev) => {
      const next = !prev;
      if (next) stopAllAudio();
      return next;
    });
  };

  const handleJumpScene = (startSec) => {
    lastNarratedSceneRef.current = -1;
    setReelTime(startSec);
    setIsPlaying(true);
  };

  const handleSaveUrl = (e) => {
    e.preventDefault();
    const trimmed = urlInput.trim();
    if (!trimmed) return;
    stopAllAudio();
    if (localBlobUrl) {
      URL.revokeObjectURL(localBlobUrl);
      setLocalBlobUrl("");
      setLocalFileName("");
    }
    setVideoUrl(trimmed);
    setIsPlaying(false);
    try {
      window.localStorage.setItem(DEMO_VIDEO_STORAGE_KEY, trimmed);
    } catch {
      // ignore
    }
    setShowUrlEditor(false);
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2000);
  };

  const handleFileSelect = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    stopAllAudio();
    if (localBlobUrl) URL.revokeObjectURL(localBlobUrl);
    const blob = URL.createObjectURL(file);
    setLocalBlobUrl(blob);
    setLocalFileName(file.name);
    setIsPlaying(false);
    setShowUrlEditor(false);
  };

  const handleClearVideo = () => {
    if (localBlobUrl) {
      URL.revokeObjectURL(localBlobUrl);
      setLocalBlobUrl("");
      setLocalFileName("");
    }
    setVideoUrl("");
    setUrlInput("");
    try {
      window.localStorage.removeItem(DEMO_VIDEO_STORAGE_KEY);
    } catch {
      // ignore
    }
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  return (
    <section
      ref={sectionRef}
      id="demo-video"
      aria-label="Satark Demo Video"
      className="pt-4"
    >
      {/* Centered 16:9 Video Player Frame */}
      <div className="mx-auto max-w-4xl overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 bg-[#060A14] shadow-2xl">
        {activeMedia ? (
          <div className="relative aspect-video w-full bg-black">
            {activeMedia.kind === "iframe" ? (
              <iframe
                src={activeMedia.src}
                title="Satark Demo Video"
                className="h-full w-full"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            ) : (
              <video
                ref={videoElRef}
                src={activeMedia.src}
                controls
                autoPlay
                loop
                muted={isMuted}
                playsInline
                className="h-full w-full object-contain"
              />
            )}
          </div>
        ) : (
          /* Cinematic Clips + Sound Demo Reel */
          <div className="relative aspect-video max-h-[70vh] w-full overflow-hidden bg-[#050811] text-white select-none">
            {/* Crossfading Ken Burns Background Clips (8 visual cuts across 28s) */}
            <AnimatePresence mode="wait">
              <motion.img
                key={`${activeScene.id}-${subClipIndex}`}
                src={activeClip.src}
                alt={activeScene.title}
                initial={{
                  opacity: 0,
                  scale: activeClip.scaleFrom,
                  x: activeClip.xFrom,
                }}
                animate={{
                  opacity: 0.72,
                  scale: activeClip.scaleTo,
                  x: activeClip.xTo,
                }}
                exit={{ opacity: 0 }}
                transition={{
                  opacity: { duration: 0.45 },
                  scale: { duration: 3.6, ease: "linear" },
                  x: { duration: 3.6, ease: "linear" },
                }}
                className="absolute inset-0 h-full w-full object-cover object-center will-change-transform"
              />
            </AnimatePresence>

            {/* Cinema Contrast Scrim */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#050811] via-[#0B1120]/62 to-[#050811]/45"
            />

            {/* Top Player Bar */}
            <div className="absolute inset-x-0 top-0 z-20 flex items-center justify-between gap-2 px-2.5 sm:px-5 py-2 sm:py-3">
              <div className="inline-flex min-w-0 items-center gap-1.5 sm:gap-2 rounded-full border border-white/15 bg-black/50 backdrop-blur-md px-2 sm:px-2.5 py-0.5 sm:py-1 text-[10px] sm:text-[11px] font-mono text-slate-200">
                <Shield className="h-3 w-3 sm:h-3.5 sm:w-3.5 shrink-0 text-[#F59E0B]" />
                <span className="font-bold text-white shrink-0">SATARK</span>
                <span className="text-slate-400 hidden sm:inline">•</span>
                <span className="text-[#F59E0B] truncate max-w-[140px] sm:max-w-none hidden sm:inline">
                  {activeScene.title}
                </span>
              </div>

              <span className="inline-flex shrink-0 items-center gap-1 sm:gap-1.5 rounded-full border border-white/15 bg-black/50 backdrop-blur-md px-2 sm:px-2.5 py-0.5 sm:py-1 font-mono text-[9px] sm:text-[10px] uppercase tracking-wider text-slate-200">
                {isPlaying && !isMuted ? (
                  <span className="flex items-end gap-0.5 h-2.5 sm:h-3">
                    {[0.4, 1, 0.6].map((h, i) => (
                      <motion.span
                        key={i}
                        animate={{ scaleY: [h, 1, 0.35, h] }}
                        transition={{ repeat: Infinity, duration: 0.6, delay: i * 0.1 }}
                        className="w-0.5 h-2 sm:h-2.5 bg-[#F59E0B] origin-bottom rounded-full"
                      />
                    ))}
                  </span>
                ) : null}
                <span className="sm:hidden">
                  {isMuted ? "Muted" : isPlaying ? "Loop" : "Paused"}
                </span>
                <span className="hidden sm:inline">
                  {isMuted ? "Muted • Scroll to Unmute" : isPlaying ? "Audio On • Loop" : "Paused"}
                </span>
              </span>
            </div>

            {/* Scene Overlay (clean lower-third / visual badge instead of wall of text) */}
            <div className="absolute inset-0 z-10 flex items-center justify-center px-3 sm:px-10 pb-11 sm:pb-14 pt-8 sm:pt-10">
              <AnimatePresence mode="wait">
                {activeScene.id === "problem" && (
                  <motion.div
                    key="scene-problem"
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -12 }}
                    transition={{ duration: 0.35 }}
                    className="text-center space-y-1 sm:space-y-2 drop-shadow-xl"
                  >
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-rose-500/50 bg-rose-500/20 backdrop-blur-md px-2.5 sm:px-3 py-0.5 font-mono text-[9px] sm:text-[11px] font-bold text-rose-200">
                      <span className="h-1.5 w-1.5 sm:h-2 sm:w-2 rounded-full bg-rose-500 animate-ping" />
                      MHA / NCRP 2025
                    </span>
                    <h3 className="text-2xl sm:text-5xl font-black tracking-tight text-white">
                      ₹22,495 Cr <span className="text-rose-400">Lost</span>
                    </h3>
                  </motion.div>
                )}

                {activeScene.id === "privacy" && (
                  <motion.div
                    key="scene-privacy"
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -12 }}
                    transition={{ duration: 0.35 }}
                    className="w-full max-w-[300px] sm:max-w-md rounded-xl sm:rounded-2xl border border-emerald-500/40 bg-slate-950/80 backdrop-blur-md p-2.5 sm:p-4 font-mono text-[10px] sm:text-xs space-y-1 sm:space-y-2 shadow-2xl"
                  >
                    <p className="text-rose-300/80 line-through truncate">
                      +91 98204 51923 • OTP 482910 • cbi@okaxis
                    </p>
                    <p className="text-emerald-300 font-bold truncate">
                      ✓ [REDACTED] • OTP [REDACTED] • [REDACTED]
                    </p>
                  </motion.div>
                )}

                {activeScene.id === "scan" && (
                  <motion.div
                    key="scene-scan"
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -12 }}
                    transition={{ duration: 0.35 }}
                    className="relative overflow-hidden w-full max-w-[300px] sm:max-w-md rounded-xl sm:rounded-2xl border border-rose-500/45 bg-slate-950/80 backdrop-blur-md p-2.5 sm:p-4 space-y-1 sm:space-y-2 shadow-2xl"
                  >
                    <motion.div
                      animate={{ top: ["0%", "96%", "0%"] }}
                      transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                      className="pointer-events-none absolute inset-x-0 h-0.5 bg-gradient-to-r from-transparent via-[#F59E0B] to-transparent shadow-[0_0_14px_2px_rgba(245,158,11,0.8)]"
                    />
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[10px] sm:text-xs font-bold text-rose-300">
                        HIGH RISK • 98 / 100
                      </span>
                      <span className="rounded bg-[#F59E0B] px-1.5 sm:px-2 py-0.5 text-[9px] sm:text-[10px] font-bold text-slate-950 whitespace-nowrap">
                        6 Languages
                      </span>
                    </div>
                    <p className="text-[11px] sm:text-sm font-semibold text-white">
                      Digital Arrest Extortion Blocked
                    </p>
                  </motion.div>
                )}

                {activeScene.id === "rescue" && (
                  <motion.div
                    key="scene-rescue"
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -12 }}
                    transition={{ duration: 0.35 }}
                    className="grid grid-cols-3 gap-1.5 sm:gap-2.5 w-full max-w-[310px] sm:max-w-md"
                  >
                    <div className="rounded-lg sm:rounded-xl border border-rose-500/45 bg-slate-950/75 backdrop-blur-md p-2 sm:p-3 text-center space-y-0.5 sm:space-y-1">
                      <PhoneCall className="h-4 w-4 sm:h-5 sm:w-5 text-rose-400 mx-auto" />
                      <p className="text-[10px] sm:text-xs font-bold text-white leading-tight">Dial 1930</p>
                    </div>
                    <div className="rounded-lg sm:rounded-xl border border-emerald-500/45 bg-slate-950/75 backdrop-blur-md p-2 sm:p-3 text-center space-y-0.5 sm:space-y-1">
                      <MessageCircle className="h-4 w-4 sm:h-5 sm:w-5 text-emerald-400 mx-auto" />
                      <p className="text-[10px] sm:text-xs font-bold text-white leading-tight">Warn Family</p>
                    </div>
                    <div className="rounded-lg sm:rounded-xl border border-amber-500/45 bg-slate-950/75 backdrop-blur-md p-2 sm:p-3 text-center space-y-0.5 sm:space-y-1">
                      <FileText className="h-4 w-4 sm:h-5 sm:w-5 text-[#F59E0B] mx-auto" />
                      <p className="text-[10px] sm:text-xs font-bold text-white leading-tight">1930 Draft</p>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Center Play Button overlay only when manually paused */}
              {!isPlaying && (
                <button
                  type="button"
                  onClick={handleTogglePlay}
                  aria-label="Play Satark demo video with sound"
                  className="absolute inset-0 z-30 flex items-center justify-center bg-black/20 hover:bg-black/10 transition-colors cursor-pointer"
                >
                  <span className="flex h-12 w-12 sm:h-16 sm:w-16 items-center justify-center rounded-full bg-[#F59E0B] text-slate-950 shadow-2xl shadow-amber-500/35 hover:scale-105 transition-transform">
                    <Play className="h-5 w-5 sm:h-7 sm:w-7 fill-current ml-0.5" />
                  </span>
                </button>
              )}
            </div>

            {/* Bottom Playback Bar */}
            <div className="absolute inset-x-0 bottom-0 z-40 bg-gradient-to-t from-black/95 via-black/75 to-transparent px-2.5 sm:px-4 pb-2 sm:pb-3 pt-3 sm:pt-5 space-y-1.5 sm:space-y-2">
              <div
                onClick={(e) => {
                  const rect = e.currentTarget.getBoundingClientRect();
                  const ratio = Math.min(
                    1,
                    Math.max(0, (e.clientX - rect.left) / rect.width)
                  );
                  lastNarratedSceneRef.current = -1;
                  setReelTime(ratio * REEL_DURATION_SEC);
                }}
                className="h-1.5 w-full cursor-pointer rounded-full bg-white/25 overflow-hidden"
              >
                <div
                  className="h-full rounded-full bg-[#F59E0B] transition-all duration-75"
                  style={{ width: `${progressPct}%` }}
                />
              </div>

              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1 sm:gap-1.5">
                  <button
                    type="button"
                    onClick={handleTogglePlay}
                    className="inline-flex items-center gap-1 sm:gap-1.5 rounded-lg bg-[#F59E0B] px-2 sm:px-3 py-1 text-[11px] sm:text-xs font-extrabold text-slate-950 hover:bg-amber-400 transition-colors cursor-pointer"
                  >
                    {isPlaying ? (
                      <>
                        <Pause className="h-3 w-3 sm:h-3.5 sm:w-3.5 fill-current" />
                        <span className="hidden sm:inline">Pause</span>
                      </>
                    ) : (
                      <>
                        <Play className="h-3 w-3 sm:h-3.5 sm:w-3.5 fill-current" />
                        <span className="hidden sm:inline">
                          {reelTime >= REEL_DURATION_SEC ? "Replay" : "Play"}
                        </span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={handleToggleMute}
                    title={isMuted ? "Unmute narration & SFX" : "Mute sound"}
                    className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-white/10 px-2 py-1 text-xs font-semibold text-white hover:bg-white/20 cursor-pointer"
                  >
                    {isMuted ? (
                      <VolumeX className="h-3.5 w-3.5 text-rose-300" />
                    ) : (
                      <Volume2 className="h-3.5 w-3.5 text-[#F59E0B]" />
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      lastNarratedSceneRef.current = -1;
                      setReelTime(0);
                      setIsPlaying(true);
                    }}
                    title="Restart"
                    className="rounded-lg border border-white/15 bg-white/10 p-1 text-white hover:bg-white/20 cursor-pointer"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                  </button>

                  <span className="font-mono text-[10px] sm:text-[11px] text-slate-300 tabular-nums ml-0.5 sm:ml-1">
                    {formatClock(reelTime)} / {formatClock(REEL_DURATION_SEC)}
                  </span>
                </div>

                <div className="hidden sm:flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => onOpenAnalyzer?.("text")}
                    className="rounded-lg border border-white/20 bg-white/10 px-2.5 py-1 text-[11px] font-semibold text-white hover:border-[#F59E0B] cursor-pointer"
                  >
                    Analyzer
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenRescue?.()}
                    className="rounded-lg border border-rose-500/40 bg-rose-500/15 px-2.5 py-1 text-[11px] font-semibold text-rose-200 hover:bg-rose-500/25 cursor-pointer"
                  >
                    Rescue
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Compact Clickable Chapter Strip — uniform dividers on mobile 2x2 & desktop 4x1 */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-px border-t border-slate-800 bg-slate-800">
          {REEL_SCENES.map((ch, idx) => {
            const Icon = ch.icon;
            const isCurrent = !activeMedia && activeSceneIndex === idx;
            return (
              <button
                key={ch.id}
                type="button"
                onClick={() => {
                  if (!activeMedia) handleJumpScene(ch.start);
                }}
                className={`flex items-center gap-2 sm:gap-2.5 px-2.5 sm:px-3 py-2 sm:py-2.5 text-left transition-colors cursor-pointer ${
                  isCurrent ? "bg-[#1a160c]" : "bg-[#070C18] hover:bg-slate-900/90"
                }`}
              >
                <div
                  className={`flex h-6 w-6 sm:h-7 sm:w-7 shrink-0 items-center justify-center rounded-md ${
                    isCurrent
                      ? "bg-[#F59E0B] text-slate-950"
                      : "bg-[#F59E0B]/15 text-[#F59E0B]"
                  }`}
                >
                  <Icon className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                </div>
                <div className="min-w-0">
                  <span className="block font-mono text-[9px] sm:text-[10px] font-bold text-[#F59E0B] leading-none">
                    {ch.timeLabel}
                  </span>
                  <p className="text-[11px] sm:text-xs font-bold text-white truncate mt-0.5">
                    {ch.title}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
