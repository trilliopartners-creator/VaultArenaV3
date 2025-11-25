import React from "react";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "ghost" | "danger";
  children: React.ReactNode;
}

export function Button({
  variant = "primary",
  children,
  className = "",
  ...props
}: ButtonProps) {
  const baseClasses =
    "px-5 py-2.5 rounded-lg font-bold transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed transform active:scale-95";

  const variantClasses = {
    primary:
      "bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-white shadow-lg shadow-emerald-500/40 hover:shadow-emerald-500/60 hover:shadow-xl",
    secondary:
      "bg-slate-700/80 hover:bg-slate-600 text-white border-2 border-slate-600 hover:border-slate-500 backdrop-blur-sm",
    ghost:
      "bg-transparent hover:bg-slate-800/60 text-slate-300 hover:text-white border-2 border-slate-700 hover:border-emerald-500/50",
    danger:
      "bg-gradient-to-r from-red-600 to-red-500 hover:from-red-500 hover:to-red-400 text-white shadow-lg shadow-red-500/40",
  };

  return (
    <button
      className={`${baseClasses} ${variantClasses[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
