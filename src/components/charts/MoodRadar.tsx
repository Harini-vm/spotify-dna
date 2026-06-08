"use client";

import { motion } from "framer-motion";
import {
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  Radar,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { MoodSpectrum } from "@/types";

interface Props {
  mood: MoodSpectrum;
}

const MOOD_COLORS: Record<keyof MoodSpectrum, string> = {
  happiness: "#FBBF24",
  energy: "#EF4444",
  confidence: "#3B82F6",
  introspection: "#8B5CF6",
  chaos: "#F97316",
  romance: "#EC4899",
};

const MOOD_LABELS: Record<keyof MoodSpectrum, string> = {
  happiness: "Happiness",
  energy: "Energy",
  confidence: "Confidence",
  introspection: "Introspection",
  chaos: "Chaos",
  romance: "Romance",
};

export function MoodRadar({ mood }: Props) {
  const data = Object.entries(mood).map(([key, value]) => ({
    mood: MOOD_LABELS[key as keyof MoodSpectrum],
    value,
    fullMark: 100,
  }));

  return (
    <div className="glass rounded-2xl p-6">
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-white">Mood Spectrum</h3>
        <p className="text-white/40 text-sm">Your emotional audio fingerprint</p>
      </div>

      <div className="h-72">
        <ResponsiveContainer width="100%" height="100%">
          <RadarChart data={data}>
            <PolarGrid stroke="rgba(255,255,255,0.08)" gridType="polygon" />
            <PolarAngleAxis
              dataKey="mood"
              tick={{ fill: "rgba(255,255,255,0.5)", fontSize: 12 }}
            />
            <Radar
              name="Mood"
              dataKey="value"
              stroke="#A78BFA"
              fill="#A78BFA"
              fillOpacity={0.15}
              strokeWidth={2}
              animationBegin={0}
              animationDuration={1200}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: "rgba(0,0,0,0.8)",
                border: "1px solid rgba(255,255,255,0.1)",
                borderRadius: "8px",
                color: "white",
              }}
              formatter={(v: number) => [`${v}%`]}
            />
          </RadarChart>
        </ResponsiveContainer>
      </div>

      {/* Score bars */}
      <div className="mt-4 grid grid-cols-2 gap-3">
        {Object.entries(mood).map(([key, value], i) => (
          <motion.div
            key={key}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.07 }}
            className="flex items-center gap-2"
          >
            <div
              className="w-2 h-2 rounded-full flex-shrink-0"
              style={{ backgroundColor: MOOD_COLORS[key as keyof MoodSpectrum] }}
            />
            <span className="text-xs text-white/50 w-20 flex-shrink-0">
              {MOOD_LABELS[key as keyof MoodSpectrum]}
            </span>
            <div className="flex-1 h-1 rounded-full bg-white/10 overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${value}%` }}
                transition={{ delay: i * 0.07 + 0.3, duration: 0.8 }}
                className="h-full rounded-full"
                style={{
                  backgroundColor: MOOD_COLORS[key as keyof MoodSpectrum],
                }}
              />
            </div>
            <span className="text-xs font-semibold text-white/50 w-8 text-right">
              {value}%
            </span>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
