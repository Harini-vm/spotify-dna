"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
  PieChart, Pie, Cell, Tooltip, ResponsiveContainer,
  RadarChart, PolarGrid, PolarAngleAxis, Radar,
} from "recharts";
import { GenreDNA } from "@/types";

interface Props {
  genreDna: GenreDNA[];
}

export function GenreDNAChart({ genreDna }: Props) {
  const [view, setView] = useState<"pie" | "radar">("pie");
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  return (
    <div className="glass rounded-2xl p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-lg font-semibold text-white">Genre DNA</h3>
          <p className="text-white/40 text-sm">Your musical fingerprint</p>
        </div>
        <div className="flex gap-2">
          {(["pie", "radar"] as const).map((v) => (
            <button
              key={v}
              onClick={() => setView(v)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all
                          ${view === v
                  ? "bg-white/15 text-white"
                  : "text-white/40 hover:text-white"
                }`}
            >
              {v === "pie" ? "Pie" : "Radar"}
            </button>
          ))}
        </div>
      </div>

      {view === "pie" ? (
        <div className="flex flex-col md:flex-row items-center gap-6">
          <div className="w-full md:w-1/2 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={genreDna}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={3}
                  dataKey="percentage"
                  animationBegin={0}
                  animationDuration={1200}
                  onMouseEnter={(_, index) => setActiveIndex(index)}
                  onMouseLeave={() => setActiveIndex(null)}
                >
                  {genreDna.map((entry, index) => (
                    <Cell
                      key={entry.genre}
                      fill={entry.color}
                      opacity={
                        activeIndex === null || activeIndex === index
                          ? 1
                          : 0.4
                      }
                      stroke="transparent"
                    />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: "rgba(0,0,0,0.8)",
                    border: "1px solid rgba(255,255,255,0.1)",
                    borderRadius: "8px",
                    color: "white",
                  }}
                  formatter={(value: number) => [`${value}%`, "Share"]}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          {/* Legend */}
          <div className="w-full md:w-1/2 space-y-3">
            {genreDna.map((g, i) => (
              <motion.div
                key={g.genre}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.08 }}
                className="flex items-center gap-3 group cursor-default"
                onMouseEnter={() => setActiveIndex(i)}
                onMouseLeave={() => setActiveIndex(null)}
              >
                <div
                  className="w-3 h-3 rounded-full flex-shrink-0"
                  style={{ backgroundColor: g.color }}
                />
                <div className="flex-1 flex items-center justify-between">
                  <span className="text-sm text-white/70 group-hover:text-white transition-colors">
                    {g.genre}
                  </span>
                  <span className="text-sm font-semibold text-white/50 group-hover:text-white transition-colors">
                    {g.percentage}%
                  </span>
                </div>
                <div className="w-24 h-1.5 rounded-full bg-white/10 overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${g.percentage}%` }}
                    transition={{ delay: i * 0.08 + 0.3, duration: 0.6 }}
                    className="h-full rounded-full"
                    style={{ backgroundColor: g.color }}
                  />
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      ) : (
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <RadarChart data={genreDna.slice(0, 6)}>
              <PolarGrid
                stroke="rgba(255,255,255,0.1)"
                gridType="polygon"
              />
              <PolarAngleAxis
                dataKey="genre"
                tick={{ fill: "rgba(255,255,255,0.5)", fontSize: 11 }}
              />
              <Radar
                name="Genre"
                dataKey="percentage"
                stroke="#1DB954"
                fill="#1DB954"
                fillOpacity={0.2}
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
                formatter={(value: number) => [`${value}%`, "Genre"]}
              />
            </RadarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}
