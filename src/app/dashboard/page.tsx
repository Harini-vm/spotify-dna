"use client";

import { useSession, signOut } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import Image from "next/image";
import {
  Music2, Zap, BarChart3, LogOut, Play, Clock, Users
} from "lucide-react";

export default function DashboardPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [analyzing, setAnalyzing] = useState(false);
  const [step, setStep] = useState(0);
  const [timeRange, setTimeRange] = useState<"short_term" | "medium_term" | "long_term">("medium_term");

  useEffect(() => {
    if (status === "unauthenticated") router.push("/");
  }, [status, router]);

  const STEPS = [
    "Connecting to Spotify...",
    "Fetching your top artists...",
    "Analyzing listening patterns...",
    "Calculating genre DNA...",
    "Running personality algorithm...",
    "Generating AI report...",
    "Almost ready...",
  ];

  async function startAnalysis() {
    setAnalyzing(true);
    setStep(0);

    try {
      // Step through animation
      for (let i = 0; i < STEPS.length - 2; i++) {
        setStep(i);
        await new Promise((r) => setTimeout(r, 600));
      }

      // Fetch Spotify data
      const spotifyRes = await fetch("/api/spotify/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ timeRange }),
      });

      if (!spotifyRes.ok) throw new Error("Spotify fetch failed");

      setStep(STEPS.length - 2);
      await new Promise((r) => setTimeout(r, 500));

      // Generate personality
      const personalityRes = await fetch("/api/personality/generate", {
        method: "POST",
      });

      if (!personalityRes.ok) throw new Error("Personality generation failed");

      setStep(STEPS.length - 1);
      await new Promise((r) => setTimeout(r, 800));

      router.push("/results");
    } catch (err) {
      console.error(err);
      setAnalyzing(false);
      setStep(0);
    }
  }

  if (status === "loading") {
    return (
      <div className="min-h-screen bg-[#080612] flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-emerald-400/30 border-t-emerald-400 rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-[#080612] relative overflow-hidden">
      {/* Background */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-violet-600/15 rounded-full blur-[120px]" />
        <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-emerald-600/10 rounded-full blur-[100px]" />
      </div>

      {/* Navbar */}
      <nav className="relative z-10 flex items-center justify-between px-6 py-5 border-b border-white/5">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-emerald-400 to-cyan-400 flex items-center justify-center">
            <Music2 className="w-4 h-4 text-black" />
          </div>
          <span className="font-bold text-white text-lg">MusicDNA</span>
        </div>

        <div className="flex items-center gap-4">
          {session?.user?.image && (
            <Image
              src={session.user.image}
              alt={session.user.name ?? "User"}
              width={36}
              height={36}
              className="rounded-full border-2 border-white/10"
            />
          )}
          <span className="text-white/60 text-sm hidden sm:block">
            {session?.user?.name}
          </span>
          <button
            onClick={() => signOut({ callbackUrl: "/" })}
            className="p-2 rounded-lg text-white/40 hover:text-white hover:bg-white/5 transition-colors"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </nav>

      <div className="relative z-10 max-w-4xl mx-auto px-4 py-16">
        {analyzing ? (
          /* ── Loading state ── */
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center"
          >
            <div className="relative w-32 h-32 mx-auto mb-12">
              {/* Outer ring */}
              <div className="absolute inset-0 rounded-full border-2 border-emerald-400/20 animate-spin-slow" />
              {/* Middle ring */}
              <div
                className="absolute inset-4 rounded-full border-2 border-violet-400/30"
                style={{ animationDuration: "4s", animation: "spin 4s linear infinite reverse" }}
              />
              {/* Inner icon */}
              <div className="absolute inset-8 rounded-full bg-gradient-to-br from-emerald-400/20 to-violet-400/20 flex items-center justify-center">
                <Music2 className="w-8 h-8 text-white/80" />
              </div>
              {/* Pulse rings */}
              <div className="absolute inset-0 rounded-full border border-emerald-400/10 animate-ping" />
            </div>

            <h2 className="text-2xl font-bold text-white mb-4">
              Decoding your MusicDNA
            </h2>

            <div className="flex flex-col gap-2 max-w-xs mx-auto">
              {STEPS.map((s, i) => (
                <motion.div
                  key={s}
                  className={`flex items-center gap-3 text-sm transition-all duration-300
                              ${i === step ? "text-white" : i < step ? "text-white/40" : "text-white/20"}`}
                >
                  <div
                    className={`w-1.5 h-1.5 rounded-full flex-shrink-0 transition-colors duration-300
                                ${i === step ? "bg-emerald-400 animate-pulse" : i < step ? "bg-emerald-400/40" : "bg-white/10"}`}
                  />
                  {s}
                </motion.div>
              ))}
            </div>
          </motion.div>
        ) : (
          /* ── Ready state ── */
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center"
          >
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full
                            bg-emerald-400/10 border border-emerald-400/20 text-emerald-400 text-sm mb-8">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              Spotify connected
            </div>

            <h1 className="text-5xl md:text-6xl font-bold text-white mb-4">
              Welcome back,{" "}
              <span
                className="bg-clip-text text-transparent"
                style={{ backgroundImage: "linear-gradient(135deg, #1DB954, #A78BFA)" }}
              >
                {session?.user?.name?.split(" ")[0]}
              </span>
            </h1>

            <p className="text-white/50 text-xl mb-12 max-w-lg mx-auto">
              Ready to discover what your music says about you? Choose your
              listening window and let&apos;s decode your DNA.
            </p>

            {/* Time range selector */}
            <div className="flex flex-wrap justify-center gap-3 mb-12">
              {(
                [
                  { value: "short_term", label: "Last 4 weeks", icon: Zap },
                  { value: "medium_term", label: "Last 6 months", icon: BarChart3 },
                  { value: "long_term", label: "All time", icon: Clock },
                ] as const
              ).map(({ value, label, icon: Icon }) => (
                <button
                  key={value}
                  onClick={() => setTimeRange(value)}
                  className={`flex items-center gap-2 px-5 py-3 rounded-xl font-medium text-sm
                              transition-all duration-200 border
                              ${
                                timeRange === value
                                  ? "bg-emerald-400/15 border-emerald-400/40 text-emerald-400"
                                  : "bg-white/5 border-white/10 text-white/50 hover:bg-white/10 hover:text-white"
                              }`}
                >
                  <Icon className="w-4 h-4" />
                  {label}
                </button>
              ))}
            </div>

            {/* What we analyze */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-12 text-left">
              {[
                { icon: Music2, label: "Top 50 tracks" },
                { icon: Users, label: "Top 50 artists" },
                { icon: BarChart3, label: "Genre breakdown" },
                { icon: Play, label: "Audio features" },
              ].map(({ icon: Icon, label }) => (
                <div
                  key={label}
                  className="glass rounded-xl p-4 flex items-center gap-3"
                >
                  <Icon className="w-4 h-4 text-white/40 flex-shrink-0" />
                  <span className="text-sm text-white/60">{label}</span>
                </div>
              ))}
            </div>

            {/* Start button */}
            <button
              onClick={startAnalysis}
              className="inline-flex items-center gap-3 px-10 py-5
                         rounded-full font-semibold text-black text-xl
                         bg-[#1DB954] hover:bg-[#1ed760] transition-all duration-300
                         shadow-[0_0_40px_rgba(29,185,84,0.3)] hover:shadow-[0_0_60px_rgba(29,185,84,0.5)]
                         hover:scale-105 active:scale-95"
            >
              <Zap className="w-5 h-5" />
              Analyze My MusicDNA
            </button>

            <p className="text-white/30 text-sm mt-6">
              Takes about 30 seconds. No data is ever sold.
            </p>
          </motion.div>
        )}
      </div>
    </main>
  );
}
