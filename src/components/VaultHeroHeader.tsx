import React from "react";
import { GlassCard } from "./ui/GlassCard";

interface VaultHeroHeaderProps {
  title: string;
  visual?: React.ReactNode;
  stats?: Array<{
    label: string;
    value: string | number;
  }>;
}

export function VaultHeroHeader({ title, visual, stats }: VaultHeroHeaderProps) {
  return (
    <GlassCard className="p-6 mb-6 relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-r from-emerald-500/10 via-cyan-500/10 to-emerald-500/10 animate-pulse" />
      <div className="relative z-10 flex flex-col md:flex-row items-center gap-6">
        {visual && (
          <div className="flex-shrink-0">
            {visual}
          </div>
        )}
        <div className="flex-1 text-center md:text-left">
          <h1 className="text-3xl md:text-4xl font-bold text-white mb-4">
            {title}
          </h1>
          {stats && stats.length > 0 && (
            <div className="flex flex-wrap gap-6 justify-center md:justify-start">
              {stats.map((stat, index) => (
                <div key={index}>
                  <div className="text-slate-400 text-sm">{stat.label}</div>
                  <div className="text-emerald-400 text-2xl font-bold">{stat.value}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </GlassCard>
  );
}
