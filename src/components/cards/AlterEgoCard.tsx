"use client";

import { motion } from "framer-motion";
import { AlterEgo } from "@/types";
import { Quote, Zap, AlertTriangle } from "lucide-react";

interface Props {
  alterEgo: AlterEgo;
}

export function AlterEgoCard({ alterEgo }: Props) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={`rounded-2xl p-8 relative overflow-hidden bg-gradient-to-br ${alterEgo.gradient}`}
    >
      {/* Overlay */}
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />

      {/* Particles */}
      <div className="absolute inset-0 overflow-hidden">
        {Array.from({ length: 20 }).map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-1 h-1 rounded-full bg-white"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
            }}
            animate={{
              opacity: [0, 0.5, 0],
              scale: [0, 1, 0],
            }}
            transition={{
              duration: 2 + Math.random() * 3,
              delay: Math.random() * 2,
              repeat: Infinity,
            }}
          />
        ))}
      </div>

      <div className="relative z-10">
        <p className="text-white/50 text-xs uppercase tracking-widest mb-3 font-medium">
          Your Music Alter Ego
        </p>

        <h2 className="text-3xl font-bold text-white mb-4">{alterEgo.name}</h2>

        <p className="text-white/80 leading-relaxed mb-8">{alterEgo.description}</p>

        {/* Quote */}
        <div className="flex items-start gap-3 mb-8 p-4 rounded-xl bg-white/5 border border-white/10">
          <Quote className="w-4 h-4 text-white/40 flex-shrink-0 mt-1" />
          <p className="text-white/70 italic text-sm leading-relaxed">
            {alterEgo.quote}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Strengths */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <Zap className="w-4 h-4 text-emerald-400" />
              <h4 className="text-sm font-semibold text-white">Strengths</h4>
            </div>
            <ul className="space-y-2">
              {alterEgo.strengths.map((s) => (
                <li key={s} className="flex items-start gap-2 text-sm text-white/70">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 mt-1.5 flex-shrink-0" />
                  {s}
                </li>
              ))}
            </ul>
          </div>

          {/* Weaknesses */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <AlertTriangle className="w-4 h-4 text-amber-400" />
              <h4 className="text-sm font-semibold text-white">Blind Spots</h4>
            </div>
            <ul className="space-y-2">
              {alterEgo.weaknesses.map((w) => (
                <li key={w} className="flex items-start gap-2 text-sm text-white/70">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-400 mt-1.5 flex-shrink-0" />
                  {w}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
