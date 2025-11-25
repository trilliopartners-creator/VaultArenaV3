import React from "react";
import { GlassCard } from "./GlassCard";

interface StatCardProps {
  icon: React.ReactNode;
  label: string;
  value: string | number;
  accent?: "emerald" | "cyan" | "gold" | "red";
}

export function StatCard({ icon, label, value, accent = "emerald" }: StatCardProps) {
  const accentClasses = {
    emerald: "text-emerald-400",
    cyan: "text-cyan-400",
    gold: "text-yellow-400",
    red: "text-red-400",
  };

  return (
    <GlassCard className="p-4">
      <div className="flex items-center gap-3">
        <div className={`${accentClasses[accent]} text-2xl`}>{icon}</div>
        <div>
          <div className="text-slate-400 text-sm">{label}</div>
          <div className="text-white text-xl font-bold">{value}</div>
        </div>
      </div>
    </GlassCard>
  );
}
