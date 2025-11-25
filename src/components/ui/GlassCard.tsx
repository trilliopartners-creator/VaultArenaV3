import React from "react";

interface GlassCardProps {
  children: React.ReactNode;
  className?: string;
  hover?: boolean;
}

export function GlassCard({ children, className = "", hover = false }: GlassCardProps) {
  return (
    <div
      className={`
        bg-slate-900/50 backdrop-blur-lg border border-slate-700/60 rounded-xl shadow-xl
        ${hover ? "card-hover-lift hover:bg-slate-900/70 hover:border-emerald-500/40 cursor-pointer" : ""}
        ${className}
      `}
    >
      {children}
    </div>
  );
}
