"use client";

import { useEffect, useState, useCallback } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Share2, X } from "lucide-react";
import { PERSONALITY_TYPES } from "@/lib/personality";
import type { PersonalityType, MoodSpectrum, GenreDNA, SpotifyArtist, SpotifyTrack } from "@/types";

interface StoryData {
  userName: string;
  userImage: string | null;
  personality: PersonalityType;
  mood: MoodSpectrum;
  genreDna: GenreDNA[];
  topArtist: SpotifyArtist | null;
  topTrack: SpotifyTrack | null;
  totalMinutes: number;
  alterEgoName: string;
  alterEgoQuote: string;
  hiddenTrait: string;
}

const SLIDE_GRADIENTS = [
  "from-[#0f0c29] via-[#302b63] to-[#24243e]",
  "from-[#1a1a2e] via-[#16213e] to-[#0f3460]",
  "from-[#200122] via-[#6f0000] to-[#200122]",
  "from-[#0d0d0d] via-[#1a1a2e] to-[#16213e]",
  "from-[#1c0a2e] via-[#6441a5] to-[#2a0845]",
  "from-[#0d2137] via-[#1a3a5c] to-[#0a1628]",
  "from-[#000428] via-[#004e92] to-[#000428]",
  "from-[#1a1a2e] via-[#e94560] to-[#0f3460]",
  "from-[#24243e] via-[#302b63] to-[#0f0c29]",
  "from-[#16213e] via-[#1a1a2e] to-[#0f3460]",
];

export default function StoryPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [storyData, setStoryData] = useState<StoryData | null>(null);
  const [loading, setLoading] = useState(true);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [direction, setDirection] = useState(1);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (status === "unauthenticated") router.push("/");
  }, [status, router]);

  useEffect(() => {
    async function load() {
      try {
        const [reportRes, spotifyRes] = await Promise.all([
          fetch("/api/personality/generate"),
          fetch("/api/spotify/analyze"),
        ]);
        if (!reportRes.ok) { router.push("/dashboard"); return; }

        const reportJson = await reportRes.json();
        const spotifyJson = await spotifyRes.json();

        const r = reportJson.report;
        const s = spotifyJson.data ?? {};

        const personality = PERSONALITY_TYPES[r.personalityCode as keyof typeof PERSONALITY_TYPES];
        const topArtists = (s.topArtists ?? []) as SpotifyArtist[];
        const topTracks = (s.topTracks ?? []) as SpotifyTrack[];

        setStoryData({
          userName: session?.user?.name ?? "You",
          userImage: session?.user?.image ?? null,
          personality,
          mood: {
            happiness: r.happinessScore,
            energy: r.energyScore,
            confidence: r.confidenceScore,
            introspection: r.introspectionScore,
            chaos: r.chaosScore,
            romance: r.romanceScore,
          },
          genreDna: r.genreDna ?? [],
          topArtist: topArtists[0] ?? null,
          topTrack: topTracks[0] ?? null,
          totalMinutes: s.totalListeningMinutes ?? 0,
          alterEgoName: r.alterEgoName,
          alterEgoQuote: r.alterEgoQuote,
          hiddenTrait: r.hiddenTraits,
        });
      } catch {
        router.push("/dashboard");
      } finally {
        setLoading(false);
      }
    }
    if (status === "authenticated") load();
  }, [status, router, session]);

  const totalSlides = 10;

  const next = useCallback(() => {
    if (currentSlide < totalSlides - 1) {
      setDirection(1);
      setCurrentSlide((s) => s + 1);
    }
  }, [currentSlide]);

  const prev = useCallback(() => {
    if (currentSlide > 0) {
      setDirection(-1);
      setCurrentSlide((s) => s - 1);
    }
  }, [currentSlide]);

  // Auto-advance
  useEffect(() => {
    if (paused || !storyData) return;
    const timer = setTimeout(() => {
      if (currentSlide < totalSlides - 1) next();
    }, 4000);
    return () => clearTimeout(timer);
  }, [currentSlide, paused, storyData, next]);

  if (loading || !storyData) {
    return (
      <div className="min-h-screen bg-[#080612] flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-emerald-400/30 border-t-emerald-400 rounded-full animate-spin" />
      </div>
    );
  }

  const slides = buildSlides(storyData);

  return (
    <div className="min-h-screen bg-black flex items-center justify-center">
      {/* Back button */}
      <Link
        href="/results"
        className="fixed top-6 left-6 z-50 p-2 rounded-full bg-white/10 text-white hover:bg-white/20 transition-all"
      >
        <X className="w-5 h-5" />
      </Link>

      {/* Share button */}
      <Link
        href="/share"
        className="fixed top-6 right-6 z-50 flex items-center gap-2 px-4 py-2
                   rounded-full bg-white/10 text-white text-sm hover:bg-white/20 transition-all"
      >
        <Share2 className="w-4 h-4" />
        Share
      </Link>

      {/* Story container — phone aspect ratio */}
      <div
        className="relative w-full max-w-sm mx-auto"
        style={{ aspectRatio: "9/16" }}
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
      >
        {/* Progress bars */}
        <div className="absolute top-4 left-4 right-4 z-20 flex gap-1">
          {slides.map((_, i) => (
            <div key={i} className="flex-1 h-0.5 rounded-full bg-white/20 overflow-hidden">
              {i < currentSlide ? (
                <div className="h-full w-full bg-white" />
              ) : i === currentSlide ? (
                <motion.div
                  className="h-full bg-white"
                  initial={{ width: "0%" }}
                  animate={{ width: paused ? undefined : "100%" }}
                  transition={{ duration: 4, ease: "linear" }}
                  key={currentSlide}
                />
              ) : null}
            </div>
          ))}
        </div>

        {/* Slide content */}
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={currentSlide}
            initial={{ x: direction > 0 ? "100%" : "-100%", opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: direction > 0 ? "-100%" : "100%", opacity: 0 }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
            className={`absolute inset-0 rounded-3xl overflow-hidden bg-gradient-to-br ${SLIDE_GRADIENTS[currentSlide % SLIDE_GRADIENTS.length]}`}
          >
            {slides[currentSlide]}
          </motion.div>
        </AnimatePresence>

        {/* Nav zones */}
        <div className="absolute inset-0 z-10 flex">
          <button className="flex-1 h-full" onClick={prev} />
          <button className="flex-1 h-full" onClick={next} />
        </div>

        {/* Arrow hints */}
        {currentSlide > 0 && (
          <button
            onClick={prev}
            className="absolute left-3 top-1/2 -translate-y-1/2 z-20 p-2
                       rounded-full bg-white/10 text-white hover:bg-white/20"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
        )}
        {currentSlide < totalSlides - 1 && (
          <button
            onClick={next}
            className="absolute right-3 top-1/2 -translate-y-1/2 z-20 p-2
                       rounded-full bg-white/10 text-white hover:bg-white/20"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
}

// ─── Slide Builder ────────────────────────────────────────────────────────────

function buildSlides(d: StoryData): React.ReactNode[] {
  const brand = (
    <div className="absolute bottom-8 left-0 right-0 text-center z-20">
      <p className="text-white/30 text-xs font-medium tracking-widest">MUSICDNA</p>
    </div>
  );

  return [
    /* 0: Welcome */
    <div key="welcome" className="relative h-full flex flex-col items-center justify-center p-10 text-center">
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ type: "spring", delay: 0.2 }}
        className="text-6xl mb-6"
      >
        🎵
      </motion.div>
      {d.userImage && (
        <Image src={d.userImage} alt="" width={64} height={64}
          className="rounded-full border-2 border-white/20 mb-4" />
      )}
      <motion.h1
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="text-3xl font-bold text-white mb-2"
      >
        {d.userName.split(" ")[0]}&apos;s
      </motion.h1>
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.6 }}
        className="text-5xl font-black text-transparent bg-clip-text"
        style={{ backgroundImage: "linear-gradient(135deg,#1DB954,#A78BFA,#06B6D4)" }}
      >
        MusicDNA
      </motion.p>
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.9 }}
        className="text-white/50 text-sm mt-4"
      >
        2024 · 2025
      </motion.p>
      {brand}
    </div>,

    /* 1: Top Artist */
    <div key="artist" className="relative h-full flex flex-col items-center justify-center p-8 text-center">
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="text-white/50 text-xs uppercase tracking-widest mb-8"
      >
        #1 Most Played Artist
      </motion.p>
      {d.topArtist?.images?.[0] && (
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="relative mb-6"
        >
          <div className="absolute inset-0 rounded-full blur-2xl opacity-50"
            style={{ backgroundColor: "#1DB954" }} />
          <Image src={d.topArtist.images[0].url} alt={d.topArtist.name}
            width={160} height={160}
            className="rounded-full relative z-10 border-4 border-white/10" />
        </motion.div>
      )}
      <motion.h2
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="text-4xl font-black text-white"
      >
        {d.topArtist?.name ?? "—"}
      </motion.h2>
      {brand}
    </div>,

    /* 2: Top Song */
    <div key="song" className="relative h-full flex flex-col items-center justify-center p-8 text-center">
      <p className="text-white/50 text-xs uppercase tracking-widest mb-8">#1 Top Track</p>
      {d.topTrack?.album?.images?.[0] && (
        <motion.div
          initial={{ rotate: -5, scale: 0.9, opacity: 0 }}
          animate={{ rotate: 0, scale: 1, opacity: 1 }}
          transition={{ delay: 0.2, type: "spring" }}
          className="relative mb-6"
        >
          <div className="absolute -inset-2 rounded-xl blur-xl opacity-30 bg-purple-500" />
          <Image src={d.topTrack.album.images[0].url} alt={d.topTrack.name}
            width={180} height={180}
            className="rounded-2xl relative z-10 shadow-2xl" />
        </motion.div>
      )}
      <motion.h2
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="text-2xl font-black text-white mb-2"
      >
        {d.topTrack?.name ?? "—"}
      </motion.h2>
      <p className="text-white/50">
        {d.topTrack?.artists?.map(a => a.name).join(", ")}
      </p>
      {brand}
    </div>,

    /* 3: Listening Hours */
    <div key="hours" className="relative h-full flex flex-col items-center justify-center p-8 text-center">
      <p className="text-white/50 text-xs uppercase tracking-widest mb-6">You spent</p>
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ type: "spring", delay: 0.2 }}
        className="text-8xl font-black text-white mb-2"
      >
        {Math.round(d.totalMinutes / 60).toLocaleString()}
      </motion.div>
      <p className="text-4xl font-bold text-white/60 mb-8">hours listening</p>
      <p className="text-white/30 text-sm">
        That&apos;s {Math.round(d.totalMinutes / 60 / 24)} full days of music.
      </p>
      {brand}
    </div>,

    /* 4: Genre DNA */
    <div key="genre" className="relative h-full flex flex-col items-center justify-center p-8 text-center">
      <p className="text-white/50 text-xs uppercase tracking-widest mb-8">Your Genre DNA</p>
      <div className="space-y-4 w-full max-w-xs">
        {d.genreDna.slice(0, 5).map((g, i) => (
          <motion.div
            key={g.genre}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.1 + 0.2 }}
            className="flex items-center gap-3"
          >
            <div className="w-3 h-3 rounded-full flex-shrink-0" style={{ backgroundColor: g.color }} />
            <div className="flex-1 h-2 rounded-full bg-white/10 overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${g.percentage}%` }}
                transition={{ delay: i * 0.1 + 0.5, duration: 0.8 }}
                className="h-full rounded-full"
                style={{ backgroundColor: g.color }}
              />
            </div>
            <span className="text-sm text-white font-semibold w-12 text-right">{g.percentage}%</span>
            <span className="text-xs text-white/50 w-24 text-left truncate">{g.genre}</span>
          </motion.div>
        ))}
      </div>
      {brand}
    </div>,

    /* 5: Mood */
    <div key="mood" className="relative h-full flex flex-col items-center justify-center p-8 text-center">
      <p className="text-white/50 text-xs uppercase tracking-widest mb-8">Mood Spectrum</p>
      <div className="w-full max-w-xs space-y-3">
        {(Object.entries(d.mood) as [string, number][]).map(([key, val], i) => (
          <motion.div
            key={key}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: i * 0.08 }}
            className="flex items-center gap-3"
          >
            <span className="text-xs text-white/50 w-20 text-right capitalize">{key}</span>
            <div className="flex-1 h-2 rounded-full bg-white/10 overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${val}%` }}
                transition={{ delay: i * 0.08 + 0.3, duration: 0.8 }}
                className="h-full rounded-full bg-gradient-to-r from-violet-400 to-cyan-400"
              />
            </div>
            <span className="text-xs text-white font-semibold w-8">{val}%</span>
          </motion.div>
        ))}
      </div>
      {brand}
    </div>,

    /* 6: Personality */
    <div key="personality" className="relative h-full flex flex-col items-center justify-center p-8 text-center">
      <p className="text-white/50 text-xs uppercase tracking-widest mb-6">You are</p>
      <motion.div
        initial={{ scale: 0.5, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", delay: 0.2 }}
        className="text-7xl mb-4"
      >
        {d.personality.emoji}
      </motion.div>
      <motion.h2
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="text-4xl font-black text-white mb-4"
      >
        {d.personality.name}
      </motion.h2>
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.6 }}
        className="text-white/60 text-sm leading-relaxed"
      >
        {d.personality.description.slice(0, 100)}...
      </motion.p>
      {brand}
    </div>,

    /* 7: Alter Ego */
    <div key="alter" className="relative h-full flex flex-col items-center justify-center p-8 text-center">
      <p className="text-white/50 text-xs uppercase tracking-widest mb-4">Your Alter Ego</p>
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 0.2 }}
        className="text-6xl mb-4"
      >
        🌌
      </motion.div>
      <motion.h2
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="text-3xl font-black text-white mb-6"
      >
        {d.alterEgoName}
      </motion.h2>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.6 }}
        className="px-4 py-3 rounded-xl bg-white/5 border border-white/10"
      >
        <p className="text-white/70 text-sm italic leading-relaxed">{d.alterEgoQuote}</p>
      </motion.div>
      {brand}
    </div>,

    /* 8: Hidden Trait */
    <div key="hidden" className="relative h-full flex flex-col items-center justify-center p-8 text-center">
      <p className="text-white/50 text-xs uppercase tracking-widest mb-4">Hidden Trait</p>
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ type: "spring", delay: 0.2 }}
        className="text-6xl mb-6"
      >
        🔮
      </motion.div>
      <motion.p
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="text-white/80 text-lg leading-relaxed"
      >
        {d.hiddenTrait}
      </motion.p>
      {brand}
    </div>,

    /* 9: Summary */
    <div key="summary" className="relative h-full flex flex-col items-center justify-center p-8 text-center">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.2 }}
        className="space-y-4"
      >
        <p className="text-5xl">✨</p>
        <h2 className="text-3xl font-black text-white">That&apos;s your</h2>
        <p
          className="text-4xl font-black bg-clip-text text-transparent"
          style={{ backgroundImage: "linear-gradient(135deg,#1DB954,#A78BFA,#06B6D4)" }}
        >
          MusicDNA
        </p>
        <p className="text-white/50 text-sm mt-4 leading-relaxed">
          {d.personality.name} · {d.genreDna[0]?.genre} ·<br />
          {d.alterEgoName}
        </p>
        <div className="pt-4">
          <p className="text-white/30 text-xs">musicdna.app</p>
        </div>
      </motion.div>
      {brand}
    </div>,
  ];
}
