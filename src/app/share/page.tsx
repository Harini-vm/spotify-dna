"use client";

import { useEffect, useRef, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { Download, Share2, X, Check } from "lucide-react";
import { PERSONALITY_TYPES } from "@/lib/personality";
import type { PersonalityType, MoodSpectrum, GenreDNA } from "@/types";

interface ShareData {
  userName: string;
  userImage: string | null;
  personality: PersonalityType;
  mood: MoodSpectrum;
  genreDna: GenreDNA[];
  alterEgoName: string;
  topGenre: string;
}

export default function SharePage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const cardRef = useRef<HTMLDivElement>(null);
  const [shareData, setShareData] = useState<ShareData | null>(null);
  const [loading, setLoading] = useState(true);
  const [exported, setExported] = useState(false);
  const [copying, setCopying] = useState(false);

  useEffect(() => {
    if (status === "unauthenticated") router.push("/");
  }, [status, router]);

  useEffect(() => {
    async function load() {
      try {
        const [reportRes] = await Promise.all([
          fetch("/api/personality/generate"),
        ]);
        if (!reportRes.ok) { router.push("/dashboard"); return; }

        const reportJson = await reportRes.json();
        const r = reportJson.report;
        const personality = PERSONALITY_TYPES[r.personalityCode as keyof typeof PERSONALITY_TYPES];

        setShareData({
          userName: session?.user?.name ?? "Music Lover",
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
          alterEgoName: r.alterEgoName,
          topGenre: r.genreDna?.[0]?.genre ?? "Music",
        });
      } catch {
        router.push("/dashboard");
      } finally {
        setLoading(false);
      }
    }
    if (status === "authenticated") load();
  }, [status, router, session]);

  async function exportCard() {
    if (!cardRef.current) return;
    try {
      const { default: html2canvas } = await import("html2canvas");
      const canvas = await html2canvas(cardRef.current, {
        scale: 3,
        backgroundColor: null,
        useCORS: true,
        allowTaint: true,
      });
      const link = document.createElement("a");
      link.download = "musicdna-card.png";
      link.href = canvas.toDataURL("image/png");
      link.click();
      setExported(true);
      setTimeout(() => setExported(false), 3000);
    } catch (err) {
      console.error("Export failed:", err);
    }
  }

  async function copyShareLink() {
    setCopying(true);
    try {
      await navigator.clipboard.writeText(window.location.origin + "/results");
    } catch { /* ignore */ }
    setTimeout(() => setCopying(false), 2000);
  }

  if (loading || !shareData) {
    return (
      <div className="min-h-screen bg-[#080612] flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-emerald-400/30 border-t-emerald-400 rounded-full animate-spin" />
      </div>
    );
  }

  const moodEntries = Object.entries(shareData.mood) as [string, number][];
  const topMoods = moodEntries.sort(([, a], [, b]) => b - a).slice(0, 2);

  return (
    <main className="min-h-screen bg-[#080612] relative overflow-hidden">
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-violet-600/15 rounded-full blur-[120px]" />
        <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-emerald-600/10 rounded-full blur-[100px]" />
      </div>

      <nav className="relative z-10 flex items-center justify-between px-6 py-5 border-b border-white/5">
        <Link href="/results" className="p-2 rounded-lg text-white/40 hover:text-white hover:bg-white/5 transition-colors">
          <X className="w-5 h-5" />
        </Link>
        <h1 className="font-semibold text-white">Share Your MusicDNA</h1>
        <div className="w-9" />
      </nav>

      <div className="relative z-10 max-w-lg mx-auto px-4 py-12">
        {/* Share card preview */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <p className="text-center text-white/40 text-sm mb-6">Preview</p>

          {/* The actual card (captured by html2canvas) */}
          <div
            ref={cardRef}
            className="relative rounded-3xl overflow-hidden mx-auto"
            style={{
              width: 360,
              background: "linear-gradient(145deg, #0f0c29 0%, #1a0838 50%, #0d1b2a 100%)",
            }}
          >
            {/* Top aurora glow */}
            <div
              className="absolute top-0 left-0 right-0 h-48 opacity-30"
              style={{
                background: `radial-gradient(ellipse at 50% 0%, ${shareData.personality.accentColor}, transparent 70%)`,
              }}
            />

            <div className="relative z-10 p-8">
              {/* Header */}
              <div className="flex items-center justify-between mb-8">
                <div>
                  <p className="text-white/30 text-xs font-mono tracking-widest">MUSICDNA</p>
                  <p className="text-white/20 text-xs">{new Date().getFullYear()}</p>
                </div>
                {shareData.userImage && (
                  <Image
                    src={shareData.userImage}
                    alt=""
                    width={40}
                    height={40}
                    className="rounded-full border-2 border-white/10"
                  />
                )}
              </div>

              {/* Personality */}
              <div className="mb-8 text-center">
                <div className="text-5xl mb-3">{shareData.personality.emoji}</div>
                <p className="text-white/40 text-xs uppercase tracking-widest mb-1">Personality</p>
                <h2 className="text-2xl font-black text-white">{shareData.personality.name}</h2>
              </div>

              {/* Stats grid */}
              <div className="grid grid-cols-2 gap-3 mb-6">
                <div className="bg-white/5 rounded-2xl p-4 border border-white/5">
                  <p className="text-white/30 text-xs mb-1">Top Genre</p>
                  <p className="text-white font-bold text-sm">{shareData.topGenre}</p>
                </div>
                <div className="bg-white/5 rounded-2xl p-4 border border-white/5">
                  <p className="text-white/30 text-xs mb-1">Alter Ego</p>
                  <p className="text-white font-bold text-sm truncate">{shareData.alterEgoName}</p>
                </div>
              </div>

              {/* Aura scores */}
              <div className="mb-6">
                <p className="text-white/30 text-xs uppercase tracking-widest mb-3">Music Aura</p>
                <div className="space-y-2">
                  {topMoods.map(([key, val]) => (
                    <div key={key} className="flex items-center gap-3">
                      <span className="text-xs text-white/50 capitalize w-20">{key}</span>
                      <div className="flex-1 h-1.5 rounded-full bg-white/10 overflow-hidden">
                        <div
                          className="h-full rounded-full"
                          style={{
                            width: `${val}%`,
                            backgroundColor: shareData.personality.accentColor,
                          }}
                        />
                      </div>
                      <span className="text-xs text-white/50 w-8 text-right">{val}%</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Genre mini bars */}
              <div className="mb-8">
                <p className="text-white/30 text-xs uppercase tracking-widest mb-3">Genre DNA</p>
                <div className="flex gap-1 h-8 rounded-lg overflow-hidden">
                  {shareData.genreDna.slice(0, 6).map((g) => (
                    <div
                      key={g.genre}
                      className="relative group"
                      style={{ width: `${g.percentage}%`, backgroundColor: g.color }}
                      title={`${g.genre}: ${g.percentage}%`}
                    />
                  ))}
                </div>
                <div className="flex gap-2 mt-2 flex-wrap">
                  {shareData.genreDna.slice(0, 4).map((g) => (
                    <div key={g.genre} className="flex items-center gap-1">
                      <div className="w-2 h-2 rounded-full" style={{ backgroundColor: g.color }} />
                      <span className="text-white/30 text-xs">{g.genre}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Footer */}
              <div className="text-center pt-4 border-t border-white/5">
                <p className="text-white/20 text-xs">musicdna.app · Powered by Spotify</p>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Action buttons */}
        <div className="space-y-3">
          <motion.button
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            onClick={exportCard}
            className="w-full flex items-center justify-center gap-3 py-4 rounded-2xl
                       font-semibold text-black text-base
                       bg-gradient-to-r from-emerald-400 to-teal-400
                       hover:opacity-90 transition-all shadow-lg"
          >
            {exported ? (
              <>
                <Check className="w-5 h-5" />
                Downloaded!
              </>
            ) : (
              <>
                <Download className="w-5 h-5" />
                Save as Image
              </>
            )}
          </motion.button>

          <motion.button
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            onClick={copyShareLink}
            className="w-full flex items-center justify-center gap-3 py-4 rounded-2xl
                       font-semibold text-white text-base
                       bg-white/5 border border-white/10 hover:bg-white/10 transition-all"
          >
            {copying ? (
              <>
                <Check className="w-5 h-5 text-emerald-400" />
                <span className="text-emerald-400">Link copied!</span>
              </>
            ) : (
              <>
                <Share2 className="w-5 h-5" />
                Copy Share Link
              </>
            )}
          </motion.button>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="text-center"
          >
            <p className="text-white/30 text-xs">
              Share your MusicDNA card on Instagram, Twitter, or anywhere!
            </p>
          </motion.div>
        </div>
      </div>
    </main>
  );
}
