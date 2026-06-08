"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import {
  Music2, Share2, Play, BookOpen, Layers, ArrowRight,
  Star, Film, Users, Mic2, Clock, Disc3
} from "lucide-react";
import { GenreDNAChart } from "@/components/charts/GenreDNAChart";
import { MoodRadar } from "@/components/charts/MoodRadar";
import { PersonalityCard } from "@/components/cards/PersonalityCard";
import { AlterEgoCard } from "@/components/cards/AlterEgoCard";
import { PERSONALITY_TYPES } from "@/lib/personality";
import type {
  PersonalityType, MoodSpectrum, AlterEgo, GenreDNA,
  SpotifyArtist, SpotifyTrack
} from "@/types";

interface ReportData {
  personality: PersonalityType;
  mood: MoodSpectrum;
  alterEgo: AlterEgo;
  aiReport: {
    whoYouAre: string;
    emotionalProfile: string;
    socialEnergy: string;
    creativityIndex: string;
    hiddenTraits: string;
    musicSuperpower: string;
    musicWeakness: string;
    idealConcert: string;
    movieCharacter: string;
    celebrityTwin?: string;
    fictionalCharMatch?: string;
  };
  genreDna: GenreDNA[];
  topArtists: SpotifyArtist[];
  topTracks: SpotifyTrack[];
  totalListeningMinutes: number;
  uniqueArtists: number;
}

const AI_SECTIONS = [
  { key: "whoYouAre", title: "Who You Are Through Music", icon: Music2, color: "text-emerald-400" },
  { key: "emotionalProfile", title: "Emotional Profile", icon: Layers, color: "text-violet-400" },
  { key: "socialEnergy", title: "Social Energy", icon: Users, color: "text-cyan-400" },
  { key: "creativityIndex", title: "Creativity Index", icon: Star, color: "text-amber-400" },
  { key: "hiddenTraits", title: "Hidden Traits", icon: BookOpen, color: "text-pink-400" },
  { key: "musicSuperpower", title: "Music Superpower", icon: Mic2, color: "text-emerald-400" },
  { key: "musicWeakness", title: "Music Weakness", icon: Disc3, color: "text-red-400" },
  { key: "idealConcert", title: "Ideal Concert Experience", icon: Play, color: "text-yellow-400" },
  { key: "movieCharacter", title: "If You Were a Movie Character", icon: Film, color: "text-indigo-400" },
] as const;

export default function ResultsPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [data, setData] = useState<ReportData | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"overview" | "report" | "story">("overview");

  useEffect(() => {
    if (status === "unauthenticated") { router.push("/"); return; }
  }, [status, router]);

  useEffect(() => {
    async function load() {
      try {
        const [reportRes, spotifyRes] = await Promise.all([
          fetch("/api/personality/generate"),
          fetch("/api/spotify/analyze"),
        ]);

        if (!reportRes.ok || !spotifyRes.ok) {
          router.push("/dashboard");
          return;
        }

        const reportJson = await reportRes.json();
        const spotifyJson = await spotifyRes.json();

        const r = reportJson.report;
        const s = spotifyJson.data;

        // Re-hydrate personality from code
        const personalityType = PERSONALITY_TYPES[r.personalityCode as keyof typeof PERSONALITY_TYPES];

        setData({
          personality: personalityType,
          mood: {
            happiness: r.happinessScore,
            energy: r.energyScore,
            confidence: r.confidenceScore,
            introspection: r.introspectionScore,
            chaos: r.chaosScore,
            romance: r.romanceScore,
          },
          alterEgo: {
            name: r.alterEgoName,
            description: r.alterEgoDesc,
            strengths: r.alterEgoStrengths,
            weaknesses: r.alterEgoWeakness,
            quote: r.alterEgoQuote,
            gradient: "from-indigo-900 via-purple-900 to-violet-900",
          },
          aiReport: {
            whoYouAre: r.whoYouAre,
            emotionalProfile: r.emotionalProfile,
            socialEnergy: r.socialEnergy,
            creativityIndex: r.creativityIndex,
            hiddenTraits: r.hiddenTraits,
            musicSuperpower: r.musicSuperpower,
            musicWeakness: r.musicWeakness,
            idealConcert: r.idealConcert,
            movieCharacter: r.movieCharacter,
            celebrityTwin: r.celebrityTwin,
            fictionalCharMatch: r.fictionalCharMatch,
          },
          genreDna: r.genreDna,
          topArtists: s.topArtists as SpotifyArtist[],
          topTracks: s.topTracks as SpotifyTrack[],
          totalListeningMinutes: s.totalListeningMinutes,
          uniqueArtists: s.uniqueArtistCount,
        });
      } catch {
        router.push("/dashboard");
      } finally {
        setLoading(false);
      }
    }
    if (status === "authenticated") load();
  }, [status, router]);

  if (loading || !data) {
    return (
      <div className="min-h-screen bg-[#080612] flex items-center justify-center">
        <div className="text-center">
          <div className="w-10 h-10 border-2 border-emerald-400/30 border-t-emerald-400 rounded-full animate-spin mx-auto mb-4" />
          <p className="text-white/40 text-sm">Loading your report...</p>
        </div>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-[#080612] relative">
      {/* Ambient background */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div
          className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[400px] opacity-20 rounded-full blur-[100px]"
          style={{
            background: `radial-gradient(ellipse, ${data.personality.accentColor} 0%, transparent 70%)`,
          }}
        />
      </div>

      {/* Navbar */}
      <nav className="sticky top-0 z-50 flex items-center justify-between px-6 py-4
                      border-b border-white/5 bg-[#080612]/80 backdrop-blur-xl">
        <Link href="/dashboard" className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-emerald-400 to-cyan-400 flex items-center justify-center">
            <Music2 className="w-4 h-4 text-black" />
          </div>
          <span className="font-bold text-white">MusicDNA</span>
        </Link>

        <div className="flex items-center gap-2">
          <Link
            href="/story"
            className="flex items-center gap-2 px-4 py-2 rounded-xl
                       bg-white/5 border border-white/10 text-sm text-white/70
                       hover:bg-white/10 hover:text-white transition-all"
          >
            <Play className="w-4 h-4" />
            Story Mode
          </Link>
          <Link
            href="/share"
            className="flex items-center gap-2 px-4 py-2 rounded-xl
                       bg-emerald-500/10 border border-emerald-500/20 text-sm text-emerald-400
                       hover:bg-emerald-500/20 transition-all"
          >
            <Share2 className="w-4 h-4" />
            Share
          </Link>
        </div>
      </nav>

      <div className="relative z-10 max-w-5xl mx-auto px-4 py-12">
        {/* Hero: Personality */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <p className="text-white/40 text-sm uppercase tracking-widest mb-4">Your MusicDNA Report</p>
          <div className="text-6xl mb-4">{data.personality.emoji}</div>
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-3">
            {data.personality.name}
          </h1>
          <p className="text-white/50 text-lg max-w-2xl mx-auto">
            {data.personality.description}
          </p>
        </motion.div>

        {/* Quick stats */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10"
        >
          {[
            {
              icon: Clock,
              label: "Listening Hours",
              value: Math.round(data.totalListeningMinutes / 60).toLocaleString(),
              suffix: "hrs",
            },
            { icon: Users, label: "Artists", value: data.uniqueArtists, suffix: "" },
            {
              icon: Disc3,
              label: "Top Genre",
              value: data.genreDna[0]?.genre ?? "—",
              suffix: "",
              small: true,
            },
            {
              icon: Star,
              label: "Music Aura",
              value: data.mood.happiness > 60 ? "Bright" : data.mood.introspection > 60 ? "Deep" : "Complex",
              suffix: "",
              small: true,
            },
          ].map(({ icon: Icon, label, value, suffix, small }) => (
            <div key={label} className="glass rounded-xl p-5 text-center">
              <Icon className="w-4 h-4 text-white/30 mx-auto mb-2" />
              <div className={`font-bold text-white mb-1 ${small ? "text-lg" : "text-2xl"}`}>
                {value}{suffix && <span className="text-sm text-white/40 ml-1">{suffix}</span>}
              </div>
              <div className="text-xs text-white/40">{label}</div>
            </div>
          ))}
        </motion.div>

        {/* Tab nav */}
        <div className="flex gap-1 p-1 rounded-xl bg-white/5 border border-white/5 mb-8 w-fit mx-auto">
          {(["overview", "report", "story"] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-5 py-2.5 rounded-lg text-sm font-medium capitalize transition-all
                          ${activeTab === tab
                  ? "bg-white/10 text-white"
                  : "text-white/40 hover:text-white"
                }`}
            >
              {tab === "story" ? "Story Mode" : tab.charAt(0).toUpperCase() + tab.slice(1)}
            </button>
          ))}
        </div>

        <AnimatePresence mode="wait">
          {activeTab === "overview" && (
            <motion.div
              key="overview"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-6"
            >
              {/* Personality deep-dive */}
              <PersonalityCard personality={data.personality} rank />

              {/* Charts row */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <GenreDNAChart genreDna={data.genreDna} />
                <MoodRadar mood={data.mood} />
              </div>

              {/* Alter ego */}
              <AlterEgoCard alterEgo={data.alterEgo} />

              {/* Top artists */}
              <div className="glass rounded-2xl p-6">
                <h3 className="text-lg font-semibold text-white mb-4">Top Artists</h3>
                <div className="flex flex-wrap gap-3">
                  {data.topArtists.slice(0, 10).map((artist, i) => (
                    <motion.a
                      key={artist.id}
                      href={artist.external_urls.spotify}
                      target="_blank"
                      rel="noopener noreferrer"
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: i * 0.05 }}
                      className="flex items-center gap-2 px-3 py-2 rounded-xl
                                 bg-white/5 border border-white/10 hover:bg-white/10
                                 transition-all group"
                    >
                      {artist.images[0] && (
                        <Image
                          src={artist.images[0].url}
                          alt={artist.name}
                          width={28}
                          height={28}
                          className="rounded-full"
                        />
                      )}
                      <span className="text-sm text-white/70 group-hover:text-white transition-colors">
                        {artist.name}
                      </span>
                    </motion.a>
                  ))}
                </div>
              </div>

              {/* Top tracks */}
              <div className="glass rounded-2xl p-6">
                <h3 className="text-lg font-semibold text-white mb-4">Top Tracks</h3>
                <div className="space-y-3">
                  {data.topTracks.slice(0, 8).map((track, i) => (
                    <motion.a
                      key={track.id}
                      href={track.external_urls.spotify}
                      target="_blank"
                      rel="noopener noreferrer"
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.04 }}
                      className="flex items-center gap-4 p-3 rounded-xl hover:bg-white/5
                                 transition-all group cursor-pointer"
                    >
                      <span className="text-xs text-white/20 w-5 text-right font-mono">
                        {i + 1}
                      </span>
                      {track.album.images[0] && (
                        <Image
                          src={track.album.images[0].url}
                          alt={track.name}
                          width={40}
                          height={40}
                          className="rounded-lg flex-shrink-0"
                        />
                      )}
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-white/80 group-hover:text-white
                                       truncate transition-colors">
                          {track.name}
                        </p>
                        <p className="text-xs text-white/40 truncate">
                          {track.artists.map((a) => a.name).join(", ")}
                        </p>
                      </div>
                      <div className="text-xs text-white/20">
                        {Math.floor(track.duration_ms / 60000)}:
                        {String(Math.floor((track.duration_ms % 60000) / 1000)).padStart(2, "0")}
                      </div>
                    </motion.a>
                  ))}
                </div>
              </div>

              {/* Bonus: celebrity twin */}
              {data.aiReport.celebrityTwin && (
                <div className="glass rounded-2xl p-6 flex items-center gap-6">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-amber-400 to-orange-400 flex items-center justify-center text-2xl">
                    🌟
                  </div>
                  <div>
                    <p className="text-xs text-white/40 uppercase tracking-wide mb-1">Celebrity Music Twin</p>
                    <p className="text-lg font-semibold text-white">{data.aiReport.celebrityTwin}</p>
                  </div>
                  {data.aiReport.fictionalCharMatch && (
                    <>
                      <div className="w-px h-10 bg-white/10 mx-2" />
                      <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-indigo-400 to-purple-400 flex items-center justify-center text-2xl">
                        🎬
                      </div>
                      <div>
                        <p className="text-xs text-white/40 uppercase tracking-wide mb-1">Fictional Character Match</p>
                        <p className="text-sm font-medium text-white/80">{data.aiReport.fictionalCharMatch}</p>
                      </div>
                    </>
                  )}
                </div>
              )}

              {/* CTA to report */}
              <button
                onClick={() => setActiveTab("report")}
                className="w-full glass rounded-2xl p-5 flex items-center justify-between
                           hover:bg-white/10 transition-all group"
              >
                <div className="flex items-center gap-3">
                  <BookOpen className="w-5 h-5 text-violet-400" />
                  <div className="text-left">
                    <p className="text-sm font-semibold text-white">Read Your Full AI Report</p>
                    <p className="text-xs text-white/40">9 deep sections about who you are through music</p>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-white/40 group-hover:text-white group-hover:translate-x-1 transition-all" />
              </button>
            </motion.div>
          )}

          {activeTab === "report" && (
            <motion.div
              key="report"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-4"
            >
              {AI_SECTIONS.map(({ key, title, icon: Icon, color }, i) => (
                <motion.div
                  key={key}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.08 }}
                  className="glass rounded-2xl p-6"
                >
                  <div className="flex items-center gap-3 mb-4">
                    <Icon className={`w-5 h-5 ${color}`} />
                    <h3 className="font-semibold text-white">{title}</h3>
                  </div>
                  <p className="text-white/70 leading-relaxed">
                    {data.aiReport[key]}
                  </p>
                </motion.div>
              ))}
            </motion.div>
          )}

          {activeTab === "story" && (
            <motion.div
              key="story"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="text-center"
            >
              <p className="text-white/50 mb-8">
                Your story has been generated. Tap below to view your Instagram-ready slides.
              </p>
              <Link
                href="/story"
                className="inline-flex items-center gap-3 px-8 py-4
                           rounded-full font-semibold text-black text-lg
                           bg-gradient-to-r from-emerald-400 to-cyan-400
                           hover:scale-105 active:scale-95 transition-all shadow-lg"
              >
                <Play className="w-5 h-5" />
                Open Story Mode
              </Link>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </main>
  );
}
