import React from "react";

interface ChipProps {
  children: React.ReactNode;
  active?: boolean;
  onClick?: () => void;
  variant?: "default" | "sport" | "status" | "prime";
}

export function Chip({ children, active, onClick, variant = "default" }: ChipProps) {
  const baseClasses =
    "px-3 py-1 rounded-full text-sm font-medium transition-all duration-200";

  const variantClasses = {
    default: active
      ? "bg-emerald-500 text-white"
      : "bg-slate-800 text-slate-400 hover:bg-slate-700",
    sport: active
      ? "bg-emerald-500 text-white"
      : "bg-slate-800 text-slate-400 hover:bg-slate-700",
    status:
      "bg-slate-800 text-slate-300 border border-slate-600",
    prime: "bg-gradient-to-r from-yellow-500 to-yellow-600 text-black font-bold",
  };

  const clickableClasses = onClick ? "cursor-pointer" : "";

  return (
    <span
      onClick={onClick}
      className={`${baseClasses} ${variantClasses[variant]} ${clickableClasses}`}
    >
      {children}
    </span>
  );
}
