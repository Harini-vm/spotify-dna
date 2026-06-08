"use client";

import { motion } from "framer-motion";
import { PersonalityType } from "@/types";
import { Sparkles } from "lucide-react";

interface Props {
  personality: PersonalityType;
  rank?: boolean;
}

export function PersonalityCard({ personality, rank }: Props) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass rounded-2xl p-8 relative overflow-hidden"
    >
      {/* Gradient blob */}
      <div
        className={`absolute top-0 right-0 w-64 h-64 bg-gradient-to-br ${personality.gradient}
                    opacity-10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2`}
      />

      <div className="relative z-10">
        {rank && (
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full
                          bg-white/5 border border-white/10 text-xs text-white/50 mb-4">
            <Sparkles className="w-3 h-3" />
            Your Music Personality
          </div>
        )}

        <div className="flex items-start gap-4 mb-6">
          <div
            className={`text-4xl w-16 h-16 rounded-2xl bg-gradient-to-br ${personality.gradient}
                         flex items-center justify-center text-3xl flex-shrink-0`}
          >
            {personality.emoji}
          </div>
          <div>
            <h2 className="text-2xl font-bold text-white">{personality.name}</h2>
            <div className="flex flex-wrap gap-2 mt-2">
              {personality.traits.map((trait) => (
                <span
                  key={trait}
                  className="text-xs px-2.5 py-1 rounded-full bg-white/5
                             border border-white/10 text-white/60"
                >
                  {trait}
                </span>
              ))}
            </div>
          </div>
        </div>

        <p className="text-white/70 leading-relaxed">{personality.description}</p>

        {/* Color accent bar */}
        <div
          className={`mt-6 h-1 rounded-full bg-gradient-to-r ${personality.gradient}`}
        />
      </div>
    </motion.div>
  );
}
